import type { FastifyInstance, FastifyRequest } from 'fastify';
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
import type { UserDoc } from '../db/types.js';
import { toAuthUserDto } from '../db/types.js';
import { ApiError, parseWithSchema } from '../lib/errors.js';
import {
  clearSessionCookie,
  generateId,
  generateOpaqueToken,
  hashPassword,
  hashToken,
  SESSION_COOKIE_NAME,
  setSessionCookie,
  signSessionToken,
  verifyPassword,
  verifySessionToken,
} from '../lib/security.js';
import { issueVerificationToken } from '../services/domainSync.js';
import type { RouteDeps } from '../services/domainSync.js';
import { buildPasswordResetEmail } from '../services/email.js';

const PASSWORD_RESET_TTL_MS = 60 * 60 * 1000; // 1 hour

export async function requireUserSession(
  request: FastifyRequest,
  deps: RouteDeps,
): Promise<UserDoc> {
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
  const user = await deps.db.users.findById(session.sub);
  if (!user) {
    throw new ApiError(401, 'UNAUTHORIZED', 'Benutzerkonto nicht gefunden.');
  }
  return user;
}

export async function requireVerifiedUser(
  request: FastifyRequest,
  deps: RouteDeps,
): Promise<UserDoc> {
  const user = await requireUserSession(request, deps);
  if (!user.emailVerified) {
    throw new ApiError(
      403,
      'EMAIL_NOT_VERIFIED',
      'Bitte bestätige zuerst deine E-Mail-Adresse.',
    );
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
    let invitationIdToAccept: string | undefined;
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
      invitationIdToAccept = invitation._id;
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

    // Opening & redeeming an invitation email proves ownership of the address
    const emailVerified = Boolean(invitationIdToAccept);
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
      emailVerified,
      platformAdmin: false,
      canCreateEvents: false,
      savedTeams: [],
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    await deps.db.users.insert(newUser);

    if (pilotInvitationIdToAccept) {
      const accepted = await deps.db.pilotInvitations.accept(pilotInvitationIdToAccept, newUser.email, nowIso);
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

    if (invitationIdToAccept && acceptedEventId) {
      await deps.db.organizerInvitations.markAccepted(
        invitationIdToAccept,
        nowIso,
      );
      await deps.db.events.addOrganizer(acceptedEventId, userId, newUser.email);
    } else if (!pilotInvitationIdToAccept) {
      await issueVerificationToken(deps, {
        purpose: 'ACCOUNT',
        targetId: userId,
        email: newUser.email,
        recipientName: newUser.name,
      });
    }

    const jwt = await signSessionToken(
      { typ: 'user', sub: newUser._id, email: newUser.email },
      deps.config.SESSION_SECRET,
    );
    setSessionCookie(reply, jwt, isProd);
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
    const user = await requireUserSession(request, deps);
    return toAuthUserDto(user);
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
    const user = await deps.db.users.findByEmail(body.email);
    if (!user) {
      throw new ApiError(
        401,
        'INVALID_CREDENTIALS',
        'E-Mail oder Passwort ungültig.',
      );
    }
    const valid = await verifyPassword(body.password, user.passwordHash);
    if (!valid) {
      throw new ApiError(
        401,
        'INVALID_CREDENTIALS',
        'E-Mail oder Passwort ungültig.',
      );
    }

    const jwt = await signSessionToken(
      { typ: 'user', sub: user._id, email: user.email },
      deps.config.SESSION_SECRET,
    );
    setSessionCookie(reply, jwt, isProd);
    reply.header('Location', '/api/sessions/current');
    return reply.code(201).send(toAuthUserDto(user));
  });

  // DELETE /api/sessions/current — Sign out
  app.delete('/api/sessions/current', async (_request, reply) => {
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
    if (
      !verification ||
      verification.verifiedAt ||
      Date.parse(verification.expiresAt) < Date.now()
    ) {
      throw new ApiError(
        400,
        'VALIDATION_ERROR',
        'Der Bestätigungslink ist ungültig oder abgelaufen.',
      );
    }

    const nowIso = new Date().toISOString();
    await deps.db.emailVerifications.markVerified(verification._id, nowIso);

    if (verification.purpose === 'ACCOUNT') {
      await deps.db.users.update(verification.targetId, {
        emailVerified: true,
        updatedAt: nowIso,
      });
    } else if (verification.purpose === 'EVENT_CONTACT') {
      await deps.db.events.markContactEmailVerified(verification.targetId);
    } else if (verification.purpose === 'TEAM_COACH') {
      await deps.db.registrations.markTrainerEmailVerified(
        verification.targetId,
      );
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
    await deps.db.users.update(user._id, {
      passwordHash,
      emailVerified: true, // Redeeming a reset email also verifies email ownership
      resetTokenHash: undefined,
      resetExpiresAt: undefined,
      updatedAt: new Date().toISOString(),
    });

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

    const nowIso = new Date().toISOString();
    if (!user.emailVerified) {
      await deps.db.users.update(user._id, {
        emailVerified: true,
        updatedAt: nowIso,
      });
    }
    await deps.db.organizerInvitations.markAccepted(invitation._id, nowIso);
    await deps.db.events.addOrganizer(event._id, user._id, user.email);

    return reply.code(201).send({
      eventId: event._id,
      eventName: event.name,
      emailVerified: true,
    });
  });
}
