import { limitAuthentication, reserveSecurityEmail } from '../lib/rateLimits.js';
import type { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import {
  confirmEmailVerificationBodySchema,
  createEmailVerificationRequestBodySchema,
  createPasswordResetBodySchema,
  createPasswordResetRequestBodySchema,
  createSessionBodySchema,
  createUserBodySchema,
  evaluatePasswordStrength,
  getPasswordIssueMessageDe,
  invitationTokenBodySchema,
  updateUserProfileBodySchema,
} from '@pitcheetah/shared';
import type { OAuthScope } from '@pitcheetah/shared';
import type { UserSessionPayload } from '../lib/security.js';
import type { OrganizerInvitationDoc, UserDoc } from '../db/types.js';
import { toAuthUserDto } from '../db/types.js';
import { ApiError, parseWithSchema } from '../lib/errors.js';
import {
  clearSessionCookie,
  extractBearerToken,
  generateId,
  generateOpaqueToken,
  hashPassword,
  hashToken,
  SESSION_COOKIE_NAME,
  setSessionCookie,
  signSessionToken,
  verifyOAuthAccessToken,
  verifyPassword,
  verifySessionToken,
} from '../lib/security.js';
import { issueVerificationToken } from '../services/domainSync.js';
import type { RouteDeps } from '../services/domainSync.js';
import { buildPasswordResetEmail } from '../services/email.js';

// Same scrypt format and derived key length as real accounts. Never grants access.
const DUMMY_PASSWORD_HASH = `scrypt$${'0'.repeat(32)}$${'0'.repeat(128)}`;
const PASSWORD_RESET_TTL_MS = 60 * 60 * 1000; // 1 hour

async function grantOrganizerAccess(deps: RouteDeps, user: UserDoc, invite: OrganizerInvitationDoc) {
  if (!await deps.db.users.verifyEmail(user._id, invite.email, new Date().toISOString())) {
    throw new ApiError(409, 'INVITATION_EMAIL_MISMATCH', 'Diese Einladung gehört zu einer anderen Adresse.');
  }
  await deps.db.events.addOrganizer(invite.eventId, user._id, invite.email);
}

async function issueUserSession(reply: FastifyReply, deps: RouteDeps, user: UserDoc) {
  const sid = generateOpaqueToken();
  const jwt = await signSessionToken(
    { typ: 'user', sub: user._id, email: user.email, sid },
    deps.config.SESSION_SECRET,
  );
  // A reset during password verification must also invalidate this sign-in.
  if (!await deps.db.users.addSession(user._id, user.passwordHash, sid)) {
    throw new ApiError(401, 'INVALID_CREDENTIALS', 'E-Mail oder Passwort ungültig.');
  }
  setSessionCookie(reply, jwt, deps.config.NODE_ENV === 'production');
}

export interface RequestAuthContext {
  user: UserDoc;
  authType: 'cookie' | 'oauth';
  scopes?: OAuthScope[];
  grantId?: string;
}

export interface AuthGuardOptions {
  oauthScope?: OAuthScope | 'any';
  requireVerified?: boolean;
}

export async function requireAuthContext(
  request: FastifyRequest,
  deps: RouteDeps,
  options: AuthGuardOptions = {},
): Promise<RequestAuthContext> {
  const bearerToken = extractBearerToken(request.headers.authorization);
  if (bearerToken) {
    if (!options.oauthScope) {
      throw new ApiError(
        403,
        'INSUFFICIENT_SCOPE',
        'Dieser Endpunkt ist für OAuth-Clients nicht freigegeben.',
      );
    }
    const payload = await verifyOAuthAccessToken(
      bearerToken,
      deps.config.SESSION_SECRET,
    );
    if (!payload) {
      throw new ApiError(401, 'UNAUTHORIZED', 'Ungültiges oder abgelaufenes OAuth-Token.');
    }
    const nowIso = new Date().toISOString();
    const grant = await deps.db.oauthGrants.findById(payload.grantId);
    if (
      !grant ||
      grant.revokedAt ||
      grant.expiresAt <= nowIso ||
      grant.userId !== payload.sub
    ) {
      throw new ApiError(401, 'UNAUTHORIZED', 'OAuth-Verbindung wurde widerrufen oder ist abgelaufen.');
    }
    const user = await deps.db.users.findById(payload.sub);
    if (!user) {
      throw new ApiError(401, 'UNAUTHORIZED', 'Konto nicht gefunden.');
    }
    if (!user.emailVerified) {
      throw new ApiError(
        403,
        'EMAIL_NOT_VERIFIED',
        'Bitte bestätige zuerst deine E-Mail-Adresse.',
      );
    }
    const activeScopes = grant.scopes.filter((s) => payload.scopes.includes(s));
    if (
      options.oauthScope !== 'any' &&
      !activeScopes.includes(options.oauthScope)
    ) {
      throw new ApiError(
        403,
        'INSUFFICIENT_SCOPE',
        `Fehlende OAuth-Berechtigung: ${options.oauthScope}.`,
      );
    }
    void deps.db.oauthGrants.touchLastUsed(grant._id, nowIso);
    return {
      user,
      authType: 'oauth',
      scopes: activeScopes,
      grantId: grant._id,
    };
  }

  const cookieToken = request.cookies[SESSION_COOKIE_NAME];
  if (!cookieToken) {
    throw new ApiError(401, 'UNAUTHORIZED', 'Anmeldung erforderlich.');
  }
  const session = await verifySessionToken(
    cookieToken,
    deps.config.SESSION_SECRET,
  );
  if (!session || session.typ !== 'user') {
    throw new ApiError(401, 'UNAUTHORIZED', 'Ungültige oder abgelaufene Sitzung.');
  }
  const user = await requireActiveAccount(session, deps);
  if (options.requireVerified && !user.emailVerified) {
    throw new ApiError(
      403,
      'EMAIL_NOT_VERIFIED',
      'Bitte bestätige zuerst deine E-Mail-Adresse.',
    );
  }
  return { user, authType: 'cookie' };
}

export async function requireUserSession(
  request: FastifyRequest,
  deps: RouteDeps,
): Promise<UserDoc> {
  return (await requireAuthContext(request, deps, { requireVerified: false })).user;
}

export async function requireActiveAccount(session: UserSessionPayload, deps: RouteDeps): Promise<UserDoc> {
  const user = await deps.db.users.findById(session.sub);
  if (!user?.sessionIds?.includes(session.sid)) {
    throw new ApiError(401, 'UNAUTHORIZED', 'Ungültige oder abgelaufene Sitzung.');
  }
  return user;
}

export async function requireVerifiedUser(
  request: FastifyRequest,
  deps: RouteDeps,
): Promise<UserDoc> {
  return (await requireAuthContext(request, deps, { requireVerified: true })).user;
}

export async function requireVerifiedAuth(
  request: FastifyRequest,
  deps: RouteDeps,
  oauthScope: OAuthScope | 'any',
): Promise<RequestAuthContext> {
  return requireAuthContext(request, deps, {
    oauthScope,
    requireVerified: true,
  });
}

export async function getOptionalVerifiedUser(
  request: FastifyRequest,
  deps: RouteDeps,
): Promise<UserDoc | null> {
  const cookieToken = request.cookies[SESSION_COOKIE_NAME];
  if (!cookieToken) return null;
  const session = await verifySessionToken(
    cookieToken,
    deps.config.SESSION_SECRET,
  );
  if (!session || session.typ !== 'user') return null;
  const user = await deps.db.users.findById(session.sub);
  if (!user || !user.emailVerified || !user.sessionIds?.includes(session.sid)) {
    return null;
  }
  return user;
}

export async function registerIdentityRoutes(
  app: FastifyInstance,
  deps: RouteDeps,
): Promise<void> {
  const isProd = deps.config.NODE_ENV === 'production';

  // GET /api/health
  app.get('/api/health', async () => {
    const ok = await deps.db.ping();
    if (!ok) {
      throw new ApiError(503, 'INTERNAL_ERROR', 'Database unavailable.');
    }
    return {
      status: 'ok',
      db: 'connected',
      timestamp: new Date().toISOString(),
    };
  });

  // POST /api/users — Create Unified Pitcheetah Account (UC-01)
  app.post('/api/users', async (request, reply) => {
    const body = parseWithSchema(createUserBodySchema, request.body);
    await limitAuthentication(deps, request.ip, 'signup', body.email);
    const existing = await deps.db.users.findByEmail(body.email);
    if (existing) {
      throw new ApiError(
        409,
        'EMAIL_ALREADY_EXISTS',
        'Für diese E-Mail-Adresse existiert bereits ein Konto.',
      );
    }

    if (await deps.passwordBreachChecker.isCompromised(body.password)) {
      throw new ApiError(
        400,
        'VALIDATION_ERROR',
        'Dieses Passwort stammt aus einem bekannten Datenleck. Bitte wähle ein anderes Passwort.',
      );
    }

    const nowIso = new Date().toISOString();
    let acceptedEventId: string | undefined;
    let invitationToAccept: OrganizerInvitationDoc | undefined;
    let pilotInvitationIdToAccept: string | undefined;

    if (body.invitationToken) {
      const invitation = await deps.db.organizerInvitations.findByTokenHash(
        hashToken(body.invitationToken),
      );
      if (
        !invitation ||
        invitation.status !== 'PENDING' ||
        Date.parse(invitation.expiresAt) < Date.now()
      ) {
        throw new ApiError(
          409,
          'INVITATION_EXPIRED_OR_USED',
          'Diese Einladung ist ungültig, abgelaufen oder wurde bereits eingelöst.',
        );
      }
      if (invitation.email !== body.email) {
        throw new ApiError(
          409,
          'INVITATION_EMAIL_MISMATCH',
          'Die E-Mail-Adresse muss mit der eingeladenen Adresse übereinstimmen.',
        );
      }
      acceptedEventId = invitation.eventId;
      invitationToAccept = invitation;
    }

    if (body.pilotInvitationToken) {
      const pilotInvitation = await deps.db.pilotInvitations.findByTokenHash(
        hashToken(body.pilotInvitationToken),
      );
      if (
        !pilotInvitation ||
        pilotInvitation.status !== 'PENDING' ||
        Date.parse(pilotInvitation.expiresAt) < Date.now()
      ) {
        throw new ApiError(409, 'INVITATION_EXPIRED_OR_USED', 'Diese Einladung ist ungültig, abgelaufen oder wurde bereits eingelöst.');
      }
      if (pilotInvitation.email !== body.email) {
        throw new ApiError(409, 'INVITATION_EMAIL_MISMATCH', 'Die E-Mail-Adresse muss mit der eingeladenen Adresse übereinstimmen.');
      }
      pilotInvitationIdToAccept = pilotInvitation._id;
    }

    const userId = generateId('usr');
    const passwordHash = await hashPassword(body.password);

    const fullName = `${body.firstName} ${body.lastName}`.trim();
    const newUser: UserDoc = {
      _id: userId,
      email: body.email,
      passwordHash,
      firstName: body.firstName,
      lastName: body.lastName,
      name: fullName,
      ...(body.phone ? { phone: body.phone } : {}),
      ...(body.defaultClubName ? { defaultClubName: body.defaultClubName } : {}),
      ...(body.defaultClubSfvClubNumber
        ? { defaultClubSfvClubNumber: body.defaultClubSfvClubNumber }
        : {}),
      emailVerified: false,
      platformAdmin: false,
      canCreateEvents: false,
      savedTeams: [],
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    if (!invitationToAccept && !pilotInvitationIdToAccept) await reserveSecurityEmail(deps, newUser.email);
    await deps.db.users.insert(newUser);

    if (pilotInvitationIdToAccept) {
      const accepted = await deps.db.pilotInvitations.accept(pilotInvitationIdToAccept, newUser.email, new Date().toISOString());
      if (!accepted) {
        await deps.db.users.delete(userId);
        throw new ApiError(409, 'INVITATION_EXPIRED_OR_USED', 'Diese Einladung ist ungültig, abgelaufen oder wurde bereits eingelöst.');
      }
      const updated = await deps.db.users.update(userId, { emailVerified: true, canCreateEvents: true, updatedAt: nowIso });
      if (updated) Object.assign(newUser, updated);
      await deps.db.platformAdminAudit.insert({
        _id: generateId('pada'), actorType: 'USER', actorUserId: userId,
        action: 'PILOT_INVITATION_ACCEPTED', invitationId: pilotInvitationIdToAccept, targetUserId: userId, createdAt: nowIso,
      });
    }

    if (invitationToAccept && acceptedEventId) {
      if (!await deps.db.organizerInvitations.claim(invitationToAccept, new Date().toISOString())) {
        await deps.db.users.delete(userId);
        throw new ApiError(409, 'INVITATION_EXPIRED_OR_USED', 'Diese Einladung ist nicht mehr gültig.');
      }
      await grantOrganizerAccess(deps, newUser, invitationToAccept);
      newUser.emailVerified = true;
    } else if (!pilotInvitationIdToAccept) {
      await issueVerificationToken(deps, {
        purpose: 'ACCOUNT',
        targetId: userId,
        email: newUser.email,
        recipientName: newUser.name,
      });
    }

    await issueUserSession(reply, deps, newUser);
    reply.header('Location', '/api/users/me');

    return reply.code(201).send({
      user: toAuthUserDto(newUser),
      ...(pilotInvitationIdToAccept ? { pilotAccessGranted: true } : {}),
      ...(acceptedEventId ? { acceptedEventId } : {}),
    });
  });

  app.post('/api/pilot-invitation-previews', async (request) => {
    const body = parseWithSchema(invitationTokenBodySchema, request.body);
    const invitation = await deps.db.pilotInvitations.findByTokenHash(hashToken(body.token));
    if (!invitation || invitation.status !== 'PENDING' || Date.parse(invitation.expiresAt) < Date.now()) {
      throw new ApiError(409, 'INVITATION_EXPIRED_OR_USED', 'Diese Einladung ist ungültig, abgelaufen oder wurde bereits eingelöst.');
    }
    const existingUser = await deps.db.users.findByEmail(invitation.email);
    return { email: invitation.email, expiresAt: invitation.expiresAt, accountExists: Boolean(existingUser) };
  });

  app.post('/api/pilot-invitation-acceptances', async (request, reply) => {
    const user = await requireUserSession(request, deps);
    const body = parseWithSchema(invitationTokenBodySchema, request.body);
    const invitation = await deps.db.pilotInvitations.findByTokenHash(hashToken(body.token));
    if (!invitation || invitation.status !== 'PENDING' || Date.parse(invitation.expiresAt) < Date.now()) {
      throw new ApiError(409, 'INVITATION_EXPIRED_OR_USED', 'Diese Einladung ist ungültig, abgelaufen oder wurde bereits eingelöst.');
    }
    if (invitation.email !== user.email) {
      throw new ApiError(409, 'INVITATION_EMAIL_MISMATCH', 'Die E-Mail-Adresse muss mit der eingeladenen Adresse übereinstimmen.');
    }
    const nowIso = new Date().toISOString();
    const accepted = await deps.db.pilotInvitations.accept(invitation._id, user.email, nowIso);
    if (!accepted) throw new ApiError(409, 'INVITATION_EXPIRED_OR_USED', 'Diese Einladung ist ungültig, abgelaufen oder wurde bereits eingelöst.');
    const updated = await deps.db.users.update(user._id, { emailVerified: true, canCreateEvents: true, updatedAt: nowIso });
    if (!updated) throw new ApiError(404, 'NOT_FOUND', 'Benutzerkonto nicht gefunden.');
    await deps.db.platformAdminAudit.insert({
      _id: generateId('pada'), actorType: 'USER', actorUserId: user._id,
      action: 'PILOT_INVITATION_ACCEPTED', invitationId: invitation._id, targetUserId: user._id, createdAt: nowIso,
    });
    return reply.code(201).send(toAuthUserDto(updated));
  });

  // GET /api/users/me
  app.get('/api/users/me', async (request) => {
    const { user, authType, scopes } = await requireAuthContext(request, deps, {
      oauthScope: 'any',
      requireVerified: false,
    });
    const dto = toAuthUserDto(user);
    return authType === 'oauth' ? { ...dto, oauthScopes: scopes } : dto;
  });

  // PATCH /api/users/me
  app.patch('/api/users/me', async (request) => {
    const user = await requireUserSession(request, deps);
    const body = parseWithSchema(updateUserProfileBodySchema, request.body);
    const existingDto = toAuthUserDto(user);
    const nextFirstName = body.firstName ?? existingDto.firstName;
    const nextLastName = body.lastName ?? existingDto.lastName;
    const nameChanged =
      body.firstName !== undefined || body.lastName !== undefined;
    const updated = await deps.db.users.update(user._id, {
      ...(nameChanged
        ? {
            firstName: nextFirstName,
            lastName: nextLastName,
            name: `${nextFirstName} ${nextLastName}`.trim(),
          }
        : {}),
      ...(body.phone !== undefined
        ? { phone: body.phone || undefined }
        : {}),
      ...(body.defaultClubName !== undefined
        ? { defaultClubName: body.defaultClubName || undefined }
        : {}),
      ...(body.defaultClubName !== undefined ||
      body.defaultClubSfvClubNumber !== undefined
        ? {
            defaultClubSfvClubNumber:
              body.defaultClubSfvClubNumber || undefined,
          }
        : {}),
      updatedAt: new Date().toISOString(),
    });
    if (!updated) {
      throw new ApiError(404, 'NOT_FOUND', 'Benutzerkonto nicht gefunden.');
    }
    return toAuthUserDto(updated);
  });

  // POST /api/sessions — Sign in (UC-01)
  app.post('/api/sessions', async (request, reply) => {
    const body = parseWithSchema(createSessionBodySchema, request.body);
    await limitAuthentication(deps, request.ip, 'account', body.email);
    const user = await deps.db.users.findByEmail(body.email);
    const valid = await verifyPassword(body.password, user?.passwordHash ?? DUMMY_PASSWORD_HASH);
    if (!user || !valid) {
      throw new ApiError(
        401,
        'INVALID_CREDENTIALS',
        'E-Mail oder Passwort ungültig.',
      );
    }

    await issueUserSession(reply, deps, user);
    reply.header('Location', '/api/sessions/current');
    return reply.code(201).send(toAuthUserDto(user));
  });

  // DELETE /api/sessions/current — Sign out
  app.delete('/api/sessions/current', async (request, reply) => {
    const token = request.cookies[SESSION_COOKIE_NAME];
    const session = token && await verifySessionToken(token, deps.config.SESSION_SECRET);
    if (session && session.typ === 'user') {
      await deps.db.users.revokeSession(session.sub, session.sid);
    }
    clearSessionCookie(reply, isProd);
    return reply.code(204).send();
  });

  // POST /api/email-verification-requests — Request/resend verification email
  app.post('/api/email-verification-requests', async (request, reply) => {
    const user = await requireUserSession(request, deps);
    const body = parseWithSchema(
      createEmailVerificationRequestBodySchema,
      request.body,
    );

    if (body.purpose === 'ACCOUNT') {
      if (!user.emailVerified) {
        await reserveSecurityEmail(deps, user.email);
        await issueVerificationToken(deps, {
          purpose: 'ACCOUNT',
          targetId: user._id,
          email: user.email,
          recipientName: user.name,
        });
      }
      return reply.code(202).send({ accepted: true });
    }

    if (body.purpose === 'EVENT_CONTACT' && body.targetId) {
      const event = await deps.db.events.findById(body.targetId);
      if (!event) {
        throw new ApiError(404, 'NOT_FOUND', 'Anlass nicht gefunden.');
      }
      if (!event.organizerUserIds.includes(user._id)) {
        throw new ApiError(403, 'FORBIDDEN', 'Kein Zugriff auf diesen Anlass.');
      }
      if (!event.contactEmailVerified) {
        await reserveSecurityEmail(deps, event.contactEmail);
        await issueVerificationToken(deps, {
          purpose: 'EVENT_CONTACT',
          targetId: event._id,
          email: event.contactEmail,
          contextName: event.name,
        });
      }
      return reply.code(202).send({ accepted: true });
    }

    if (body.purpose === 'TEAM_COACH' && body.targetId) {
      const reg = await deps.db.registrations.findById(body.targetId);
      if (!reg) {
        throw new ApiError(404, 'NOT_FOUND', 'Anmeldung nicht gefunden.');
      }
      const event = await deps.db.events.findById(reg.eventId);
      const isSubmitter = reg.submitterUserId === user._id;
      const isOrganizer = Boolean(event?.organizerUserIds.includes(user._id));
      if (!isSubmitter && !isOrganizer) {
        throw new ApiError(
          403,
          'FORBIDDEN',
          'Kein Zugriff auf diese Anmeldung.',
        );
      }
      if (!reg.trainerEmailVerified) {
        await reserveSecurityEmail(deps, reg.trainerEmail);
        await issueVerificationToken(deps, {
          purpose: 'TEAM_COACH',
          targetId: reg._id,
          email: reg.trainerEmail,
        });
      }
      return reply.code(202).send({ accepted: true });
    }

    throw new ApiError(400, 'VALIDATION_ERROR', 'Ungültige Anfrage.');
  });

  // POST /api/email-verifications — Confirm verification token
  app.post('/api/email-verifications', async (request, reply) => {
    const body = parseWithSchema(
      confirmEmailVerificationBodySchema,
      request.body,
    );
    const verification = await deps.db.emailVerifications.findByTokenHash(
      hashToken(body.token),
    );
    const nowIso = new Date().toISOString();
    const invalid = new ApiError(400, 'VALIDATION_ERROR', 'Der Bestätigungslink ist ungültig oder abgelaufen.');
    if (!verification || !await deps.db.emailVerifications.claim(verification, nowIso)) throw invalid;

    const { purpose, targetId, email } = verification;
    if (purpose === 'ACCOUNT') {
      if (!await deps.db.users.verifyEmail(targetId, email, nowIso)) throw invalid;
    } else if (purpose === 'EVENT_CONTACT') {
      const event = await deps.db.events.markContactEmailVerified(targetId, email);
      if (!event) throw invalid;
      if (event.published) {
        await deps.snapshots.publishEvent(event._id);
        await deps.db.events.update(event._id, { snapshotSyncPending: undefined });
      }
    } else if (!await deps.db.registrations.markTrainerEmailVerified(targetId, email)) {
      throw invalid;
    }

    return reply.code(201).send({
      verified: true,
      purpose: verification.purpose,
      email: verification.email,
    });
  });

  // POST /api/password-reset-requests — Neutral 202 response
  app.post('/api/password-reset-requests', async (request, reply) => {
    const body = parseWithSchema(
      createPasswordResetRequestBodySchema,
      request.body,
    );
    await limitAuthentication(deps, request.ip, 'reset', body.email);
    const user = await deps.db.users.findByEmail(body.email);
    if (user) {
      const rawToken = generateOpaqueToken();
      const now = new Date();
      await deps.db.users.update(user._id, {
        resetTokenHash: hashToken(rawToken),
        resetExpiresAt: new Date(
          now.getTime() + PASSWORD_RESET_TTL_MS,
        ).toISOString(),
        updatedAt: now.toISOString(),
      });
      await deps.emailService.send(
        buildPasswordResetEmail({
          appBaseUrl: deps.config.APP_BASE_URL,
          to: user.email,
          token: rawToken,
          recipientName: user.name,
        }),
      );
    }
    return reply.code(202).send({ accepted: true });
  });

  // POST /api/password-resets — Complete password reset
  app.post('/api/password-resets', async (request, reply) => {
    const body = parseWithSchema(createPasswordResetBodySchema, request.body);
    const user = await deps.db.users.findByResetTokenHash(
      hashToken(body.token),
    );
    if (
      !user ||
      !user.resetExpiresAt ||
      Date.parse(user.resetExpiresAt) < Date.now()
    ) {
      throw new ApiError(
        400,
        'VALIDATION_ERROR',
        'Der Passwort-Reset-Link ist ungültig oder abgelaufen.',
      );
    }

    const passwordEval = evaluatePasswordStrength(body.newPassword, {
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
    });
    if (!passwordEval.isValid) {
      throw new ApiError(
        400,
        'VALIDATION_ERROR',
        getPasswordIssueMessageDe(passwordEval.issues[0] ?? 'too_short'),
      );
    }

    if (await deps.passwordBreachChecker.isCompromised(body.newPassword)) {
      throw new ApiError(
        400,
        'VALIDATION_ERROR',
        'Dieses Passwort stammt aus einem bekannten Datenleck. Bitte wähle ein anderes Passwort.',
      );
    }

    const passwordHash = await hashPassword(body.newPassword);
    const resetAt = new Date().toISOString();
    const changed = await deps.db.users.resetPassword(
      user._id, hashToken(body.token), passwordHash, resetAt,
    );
    if (!changed) {
      throw new ApiError(400, 'VALIDATION_ERROR', 'Der Passwort-Reset-Link ist ungültig oder abgelaufen.');
    }
    await deps.db.oauthGrants.revokeAllForUser(user._id, resetAt);

    return reply.code(201).send({ updated: true });
  });

  // POST /api/organizer-invitation-previews — Inspect Co-Organizer invitation
  app.post('/api/organizer-invitation-previews', async (request) => {
    const body = parseWithSchema(invitationTokenBodySchema, request.body);
    const invitation = await deps.db.organizerInvitations.findByTokenHash(
      hashToken(body.token),
    );
    if (
      !invitation ||
      invitation.status !== 'PENDING' ||
      Date.parse(invitation.expiresAt) < Date.now()
    ) {
      throw new ApiError(
        409,
        'INVITATION_EXPIRED_OR_USED',
        'Diese Einladung ist ungültig, abgelaufen oder wurde bereits eingelöst.',
      );
    }
    const event = await deps.db.events.findById(invitation.eventId);
    if (!event) {
      throw new ApiError(404, 'NOT_FOUND', 'Anlass nicht gefunden.');
    }
    const existingAccount = await deps.db.users.findByEmail(invitation.email);
    return {
      email: invitation.email,
      eventName: event.name,
      clubName: event.clubName,
      accountExists: Boolean(existingAccount),
      expiresAt: invitation.expiresAt,
    };
  });

  // POST /api/organizer-invitation-acceptances — Existing user accepts invite
  app.post('/api/organizer-invitation-acceptances', async (request, reply) => {
    const user = await requireUserSession(request, deps);
    const body = parseWithSchema(invitationTokenBodySchema, request.body);
    const invitation = await deps.db.organizerInvitations.findByTokenHash(
      hashToken(body.token),
    );
    if (
      !invitation ||
      invitation.status !== 'PENDING' ||
      Date.parse(invitation.expiresAt) < Date.now()
    ) {
      throw new ApiError(
        409,
        'INVITATION_EXPIRED_OR_USED',
        'Diese Einladung ist ungültig, abgelaufen oder wurde bereits eingelöst.',
      );
    }
    if (invitation.email !== user.email) {
      throw new ApiError(
        409,
        'INVITATION_EMAIL_MISMATCH',
        'Bitte melde dich mit der eingeladenen E-Mail-Adresse an.',
      );
    }

    const event = await deps.db.events.findById(invitation.eventId);
    if (!event) {
      throw new ApiError(404, 'NOT_FOUND', 'Anlass nicht gefunden.');
    }

    if (!await deps.db.organizerInvitations.claim(invitation, new Date().toISOString())) {
      throw new ApiError(409, 'INVITATION_EXPIRED_OR_USED', 'Diese Einladung ist nicht mehr gültig.');
    }
    await grantOrganizerAccess(deps, user, invitation);

    return reply.code(201).send({
      eventId: event._id,
      eventName: event.name,
      emailVerified: true,
    });
  });
}
