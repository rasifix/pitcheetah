import { reserveSecurityEmail } from '../lib/rateLimits.js';
import type { FastifyInstance, FastifyRequest } from 'fastify';
import type { PilotInvitationDoc, PlatformAdminAuditDoc, UserDoc } from '../db/types.js';
import { isVerifiedCoach } from '../db/types.js';
import { ApiError } from '../lib/errors.js';
import { generateId, generateOpaqueToken, hashToken } from '../lib/security.js';
import type { RouteDeps } from '../services/domainSync.js';
import { buildPilotInvitationEmail } from '../services/email.js';
import { requireVerifiedUser } from './identity.js';

async function requirePlatformAdmin(request: FastifyRequest, deps: RouteDeps): Promise<UserDoc> {
  const user = await requireVerifiedUser(request, deps);
  if (user.platformAdmin !== true) throw new ApiError(403, 'FORBIDDEN', 'Platform-Admin-Berechtigung erforderlich.');
  return user;
}

function pageParams(request: FastifyRequest) {
  const query = request.query as { pageSize?: string; pageToken?: string; q?: string; club?: string; status?: string };
  const limit = Math.min(100, Math.max(1, Number(query.pageSize) || 25));
  const offset = Math.max(0, Number(query.pageToken) || 0);
  return { limit, offset, q: query.q?.trim() || undefined, club: query.club?.trim() || undefined, status: query.status };
}

function mergeTrainerRelationship(
  prev: 'SUBMITTER' | 'ASSIGNED_COACH' | 'BOTH' | undefined,
  isSubmitter: boolean,
  isCoach: boolean,
): 'SUBMITTER' | 'ASSIGNED_COACH' | 'BOTH' {
  const hasSub = isSubmitter || prev === 'SUBMITTER' || prev === 'BOTH';
  const hasCoach = isCoach || prev === 'ASSIGNED_COACH' || prev === 'BOTH';
  if (hasSub && hasCoach) return 'BOTH';
  return hasSub ? 'SUBMITTER' : 'ASSIGNED_COACH';
}

async function accountView(deps: RouteDeps, users: UserDoc[]) {
  const userIds = users.map((user) => user._id);
  const emails = users.filter((user) => user.emailVerified).map((user) => user.email);
  const [events, registrations] = await Promise.all([
    deps.db.events.listByOrganizerUserIds(userIds),
    deps.db.registrations.listRoleRefsForUsers(userIds, emails),
  ]);
  const tournamentCountByEvent = await deps.db.tournaments.countByEventIds(events.map((event) => event._id));
  const organizerIds = new Set(userIds);
  const organizedTournamentCounts = new Map<string, number>();
  for (const event of events) {
    const count = tournamentCountByEvent[event._id] ?? 0;
    for (const organizerId of event.organizerUserIds) {
      if (organizerIds.has(organizerId)) {
        organizedTournamentCounts.set(organizerId, (organizedTournamentCounts.get(organizerId) ?? 0) + count);
      }
    }
  }
  const registeredTeamCounts = new Map<string, number>();
  for (const registration of registrations) {
    if (organizerIds.has(registration.submitterUserId) && registration.status !== 'CANCELLED') {
      registeredTeamCounts.set(registration.submitterUserId, (registeredTeamCounts.get(registration.submitterUserId) ?? 0) + 1);
    }
  }
  const eventsById = new Map(events.map((event) => [event._id, event]));
  const result = [];
  for (const user of users) {
    const roles: Array<{ eventId: string; eventName: string; roles: Array<'ORGANIZER' | 'TRAINER'>; trainerRelationship?: 'SUBMITTER' | 'ASSIGNED_COACH' | 'BOTH' }> = [];
    for (const event of events) {
      if (event.organizerUserIds.includes(user._id)) roles.push({ eventId: event._id, eventName: event.name, roles: ['ORGANIZER'] });
    }
    const eventRoleMap = new Map(roles.map((role) => [role.eventId, role]));
    for (const reg of registrations) {
      const isSubmitter = reg.submitterUserId === user._id;
      const isCoach = isVerifiedCoach(user, reg);
      if (!isSubmitter && !isCoach) continue;
      const event = eventsById.get(reg.eventId) ?? await deps.db.events.findById(reg.eventId);
      if (!event) continue;
      const existing = eventRoleMap.get(event._id);
      const relationship = mergeTrainerRelationship(
        existing?.trainerRelationship,
        isSubmitter,
        isCoach,
      );
      if (existing) {
        if (!existing.roles.includes('TRAINER')) existing.roles.push('TRAINER');
        existing.trainerRelationship = relationship;
      }
      else {
        const role = { eventId: event._id, eventName: event.name, roles: ['TRAINER' as const], trainerRelationship: relationship };
        roles.push(role);
        eventRoleMap.set(event._id, role);
      }
    }
    result.push({
      id: user._id, email: user.email, name: user.name, createdAt: user.createdAt, emailVerified: user.emailVerified,
      platformAdmin: user.platformAdmin === true, canCreateEvents: user.canCreateEvents === true,
      organizedTournamentCount: organizedTournamentCounts.get(user._id) ?? 0,
      registeredTeamCount: registeredTeamCounts.get(user._id) ?? 0,
      ...(user.defaultClubName ? { defaultClubName: user.defaultClubName } : {}),
      ...(user.defaultClubSfvClubNumber ? { defaultClubSfvClubNumber: user.defaultClubSfvClubNumber } : {}),
      eventRoles: roles,
    });
  }
  return result;
}

export async function registerPlatformAdminRoutes(app: FastifyInstance, deps: RouteDeps): Promise<void> {
  app.get('/api/platform-admin/pilot-invitations', async (request) => {
    await requirePlatformAdmin(request, deps);
    const { limit, offset, status } = pageParams(request);
    const now = Date.now();
    const needsTimeFilter = status === 'PENDING' || status === 'EXPIRED';
    const dbStatus =
      status === 'EXPIRED'
        ? 'PENDING'
        : status === 'PENDING' || status === 'ACCEPTED' || status === 'REVOKED'
          ? status
          : undefined;
    const records = await deps.db.pilotInvitations.listPage(
      dbStatus,
      needsTimeFilter ? 10000 : limit + 1,
      needsTimeFilter ? 0 : offset,
    );
    const filtered =
      status === 'EXPIRED'
        ? records.filter((entry) => Date.parse(entry.expiresAt) <= now)
        : status === 'PENDING'
          ? records.filter((entry) => Date.parse(entry.expiresAt) > now)
          : records;
    const page = needsTimeFilter
      ? filtered.slice(offset, offset + limit)
      : filtered.slice(0, limit);
    const hasMore = needsTimeFilter
      ? filtered.length > offset + limit
      : filtered.length > limit;
    const inviters = await deps.db.users.findByIds([...new Set(page.map((entry) => entry.invitedByUserId))]);
    const names = new Map(inviters.map((user) => [user._id, user.name]));
    return {
      items: page.map((entry) => ({
        id: entry._id, email: entry.email,
        status: entry.status === 'PENDING' && Date.parse(entry.expiresAt) <= now ? 'EXPIRED' : entry.status,
        invitedBy: names.get(entry.invitedByUserId) ?? '—', createdAt: entry.createdAt, expiresAt: entry.expiresAt,
      })),
      ...(hasMore ? { nextPageToken: String(offset + limit) } : {}),
    };
  });

  app.post('/api/platform-admin/pilot-invitations', async (request, reply) => {
    const actor = await requirePlatformAdmin(request, deps);
    const body = request.body as { email?: unknown; expiresInDays?: unknown };
    const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new ApiError(400, 'VALIDATION_ERROR', 'Bitte gib eine gültige E-Mail-Adresse ein.');
    const days = body.expiresInDays === undefined ? 14 : Number(body.expiresInDays);
    if (!Number.isInteger(days) || days < 1 || days > 30) throw new ApiError(400, 'VALIDATION_ERROR', 'Die Gültigkeit muss zwischen 1 und 30 Tagen liegen.');
    const pending = await deps.db.pilotInvitations.findPendingByEmail(email);
    if (pending && Date.parse(pending.expiresAt) > Date.now()) throw new ApiError(409, 'INVITATION_ALREADY_PENDING', 'Für diese E-Mail-Adresse gibt es bereits eine offene Einladung.');
    await reserveSecurityEmail(deps, email);
    const token = generateOpaqueToken();
    const nowIso = new Date().toISOString();
    const invitation: PilotInvitationDoc = {
      _id: generateId('pinv'), email, tokenHash: hashToken(token), invitedByUserId: actor._id,
      status: 'PENDING', createdAt: nowIso, expiresAt: new Date(Date.now() + days * 86400000).toISOString(),
    };
    await deps.db.pilotInvitations.insert(invitation);
    try {
      await deps.emailService.send(buildPilotInvitationEmail({ appBaseUrl: deps.config.APP_BASE_URL, to: email, token, expiresAt: invitation.expiresAt }));
    } catch {
      await deps.db.pilotInvitations.revoke(invitation._id);
      throw new ApiError(502, 'EMAIL_SEND_FAILED', 'Die Einladung konnte nicht per E-Mail versendet werden.');
    }
    const audit: PlatformAdminAuditDoc = { _id: generateId('pada'), actorUserId: actor._id, actorType: 'PLATFORM_ADMIN', action: 'PILOT_INVITATION_CREATED', invitationId: invitation._id, createdAt: nowIso };
    await deps.db.platformAdminAudit.insert(audit);
    reply.header('Location', `/api/platform-admin/pilot-invitations/${invitation._id}`);
    return reply.code(201).send({
      id: invitation._id,
      email,
      status: 'PENDING',
      createdAt: invitation.createdAt,
      expiresAt: invitation.expiresAt,
      invitedBy: actor.name,
    });
  });

  app.delete('/api/platform-admin/pilot-invitations/:invitationId', async (request, reply) => {
    const actor = await requirePlatformAdmin(request, deps);
    const { invitationId } = request.params as { invitationId: string };
    const revoked = await deps.db.pilotInvitations.revoke(invitationId);
    if (!revoked) {
      const existing = await deps.db.pilotInvitations.findById(invitationId);
      if (existing) {
        throw new ApiError(409, 'INVALID_STATE_TRANSITION', 'Diese Einladung kann nicht mehr widerrufen werden.');
      }
      throw new ApiError(404, 'NOT_FOUND', 'Offene Einladung nicht gefunden.');
    }
    await deps.db.platformAdminAudit.insert({ _id: generateId('pada'), actorUserId: actor._id, actorType: 'PLATFORM_ADMIN', action: 'PILOT_INVITATION_REVOKED', invitationId, createdAt: new Date().toISOString() });
    return reply.code(204).send();
  });

  app.get('/api/platform-admin/users', async (request) => {
    await requirePlatformAdmin(request, deps);
    const { limit, offset, q, club } = pageParams(request);
    const records = await deps.db.users.listPage(q, limit + 1, offset, club);
    const hasMore = records.length > limit;
    return { items: await accountView(deps, records.slice(0, limit)), ...(hasMore ? { nextPageToken: String(offset + limit) } : {}) };
  });

  app.get('/api/platform-admin/users/:userId', async (request) => {
    await requirePlatformAdmin(request, deps);
    const { userId } = request.params as { userId: string };
    const user = await deps.db.users.findById(userId);
    if (!user) throw new ApiError(404, 'NOT_FOUND', 'Benutzerkonto nicht gefunden.');
    return (await accountView(deps, [user]))[0];
  });

  app.put('/api/platform-admin/users/:userId/platform-admin', async (request) => {
    const actor = await requirePlatformAdmin(request, deps);
    const { userId } = request.params as { userId: string };
    const target = await deps.db.users.findById(userId);
    if (!target) throw new ApiError(404, 'NOT_FOUND', 'Benutzerkonto nicht gefunden.');
    if (!target.emailVerified) throw new ApiError(409, 'EMAIL_NOT_VERIFIED', 'Nur bestätigte Benutzerkonten können Platform Admin werden.');
    const updated = await deps.db.users.assignPlatformAdmin(userId);
    if (!updated) throw new ApiError(409, 'EMAIL_NOT_VERIFIED', 'Nur bestätigte Benutzerkonten können Platform Admin werden.');
    await deps.db.platformAdminAudit.insert({ _id: generateId('pada'), actorUserId: actor._id, actorType: 'PLATFORM_ADMIN', action: 'PLATFORM_ADMIN_APPOINTED', targetUserId: userId, createdAt: new Date().toISOString() });
    return { userId: updated._id, platformAdmin: true };
  });
}
