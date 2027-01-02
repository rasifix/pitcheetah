import { reserveSecurityEmail } from '../lib/rateLimits.js';
import type { FastifyInstance } from 'fastify';
import {
  acceptAccountDeletionHandoverBodySchema,
  createAccountDeletionRequestBodySchema,
  updateAccountDeletionHandoverBodySchema,
} from '@pitcheetah/shared';
import type {
  AccountDeletionHandoverDoc,
  AccountDeletionRequestDoc,
  EventDoc,
  RegistrationDoc,
  TournamentDoc,
  UserDoc,
} from '../db/types.js';
import { isVerifiedCoach } from '../db/types.js';
import { ApiError, parseWithSchema } from '../lib/errors.js';
import { clearSessionCookie, generateId } from '../lib/security.js';
import { deleteEventShiftData } from '../services/domainSync.js';
import type { RouteDeps } from '../services/domainSync.js';
import { buildAccountDeletionHandoverEmail } from '../services/email.js';
import { requireUserSession, requireVerifiedUser } from './identity.js';

const DELETED_ACCOUNT_REFERENCE = 'deleted-account';

interface HandoverRequirement {
  scopeId: string;
  scopeName: string;
  role: AccountDeletionHandoverDoc['role'];
}

function isActiveTournamentForHandover(tournament: TournamentDoc): boolean {
  return (
    tournament.registrationStatus !== 'CANCELLED' &&
    tournament.registrationStatus !== 'FINISHED'
  );
}

async function getHandoverRequirements(
  deps: RouteDeps,
  user: UserDoc,
): Promise<HandoverRequirement[]> {
  const requirements = new Map<string, HandoverRequirement>();
  const organizerEvents = await deps.db.events.listByOrganizerUserId(user._id);

  for (const event of organizerEvents) {
    if (event.cancelled) continue;
    // Another verified Co-Organizer already preserves continuity -> no handover needed
    if (event.organizerUserIds.some((id) => id !== user._id)) continue;
    const tournaments = await deps.db.tournaments.listByEventId(event._id);
    if (tournaments.some(isActiveTournamentForHandover)) {
      requirements.set(`${event._id}:ORGANIZER`, {
        scopeId: event._id,
        scopeName: event.name,
        role: 'ORGANIZER',
      });
    }
  }

  const registrations = await deps.db.registrations.listForUser(user._id, user.emailVerified ? user.email : undefined);
  const eventsById = new Map<string, EventDoc>();
  const tournamentsById = new Map<string, TournamentDoc | null>();
  for (const registration of registrations) {
    if (registration.status === 'CANCELLED') continue;
    const isSubmitter = registration.submitterUserId === user._id;
    if (!isSubmitter && !isVerifiedCoach(user, registration)) continue;

    let tournament = tournamentsById.get(registration.tournamentId);
    if (tournament === undefined) {
      tournament = await deps.db.tournaments.findById(registration.tournamentId);
      tournamentsById.set(registration.tournamentId, tournament);
    }
    if (!tournament || !isActiveTournamentForHandover(tournament)) continue;

    let event = eventsById.get(registration.eventId);
    if (!event) {
      event = await deps.db.events.findById(registration.eventId) ?? undefined;
      if (!event) continue;
      eventsById.set(event._id, event);
    }
    if (event.cancelled) continue;
    requirements.set(`${event._id}:TRAINER`, {
      scopeId: event._id,
      scopeName: event.name,
      role: 'TRAINER',
    });
  }

  return [...requirements.values()].sort((a, b) =>
    a.scopeName.localeCompare(b.scopeName) || a.role.localeCompare(b.role),
  );
}

// Older requests may have included email-only trainer roles for an unverified owner.
async function visibleHandovers(deps: RouteDeps, owner: UserDoc, request: AccountDeletionRequestDoc) {
  if (owner.emailVerified) return request.handovers;
  const current = await getHandoverRequirements(deps, owner);
  return request.handovers.filter((entry) => current.some(
    (role) => role.scopeId === entry.eventId && role.role === entry.role,
  ));
}

// Sweep all requests, including those orphaned by a previous partial purge.
// A concurrent acceptance or reassignment must never be overwritten.
export async function pruneObsoleteHandovers(deps: RouteDeps, now: string) {
  const store = deps.db.accountDeletionRequests;
  for (const request of await store.listAll()) {
    const owner = await deps.db.users.findById(request.userId);
    const required = owner ? await getHandoverRequirements(deps, owner) : [];
    const keys = new Set(required.map((r) => expectedKey(r.scopeId, r.role)));
    const remaining = request.handovers.filter((h) => keys.has(expectedKey(h.eventId, h.role)));
    if (remaining.length === request.handovers.length && remaining.length > 0) continue;
    if (!await store.prune(request, remaining, now) && await store.findById(request._id)) {
      throw new Error('Handover changed during retention cleanup. Retry purge.');
    }
  }
}

function toRequestDto(request: AccountDeletionRequestDoc) {
  return {
    id: request._id,
    status: request.status,
    createdAt: request.createdAt,
    handovers: request.handovers.map((handover) => ({
      id: handover._id,
      scopeId: handover.eventId,
      ...(handover.eventName ? { scopeName: handover.eventName } : {}),
      role: handover.role,
      successorEmail: handover.successorEmail,
      status: handover.status,
      ...(handover.acceptedAt ? { acceptedAt: handover.acceptedAt } : {}),
    })),
  };
}

function expectedKey(scopeId: string, role: string) {
  return `${scopeId}:${role}`;
}

async function isLastPlatformAdmin(deps: RouteDeps, user: UserDoc): Promise<boolean> {
  if (user.platformAdmin !== true) return false;
  const admins = await deps.db.users.findPlatformAdmins();
  return admins.length <= 1;
}

async function updateOwnedRegistration(
  deps: RouteDeps,
  registration: RegistrationDoc,
  patch: Partial<Omit<RegistrationDoc, '_id'>>,
) {
  const { status, submitterUserId, trainerEmail, trainerEmailVerified } = registration;
  const updated = await deps.db.registrations.update(registration._id, patch, {
    status, submitterUserId, trainerEmail, trainerEmailVerified,
  });
  if (!updated) {
    throw new ApiError(409, 'ROLE_HANDOVER_REQUIRED', 'Die Zuständigkeit hat sich geändert. Bitte prüfe die Übergaben erneut.');
  }
}

async function transferTrainerRole(
  deps: RouteDeps,
  owner: UserDoc,
  successor: UserDoc,
  eventId: string,
): Promise<void> {
  const tournaments = await deps.db.tournaments.listByEventId(eventId);
  const activeTournamentIds = new Set(
    tournaments.filter(isActiveTournamentForHandover).map((tournament) => tournament._id),
  );
  if (activeTournamentIds.size === 0) return;

  for (const registration of await deps.db.registrations.listByEventId(eventId)) {
    if (registration.status === 'CANCELLED') continue;
    if (!activeTournamentIds.has(registration.tournamentId)) continue;
    const isSubmitter = registration.submitterUserId === owner._id;
    const isCoach = isVerifiedCoach(owner, registration);
    if (!isSubmitter && !isCoach) continue;

    await updateOwnedRegistration(deps, registration, {
      ...(isSubmitter
        ? {
            submitterUserId: successor._id,
            ...(registration.registeredByEmail?.toLowerCase() === owner.email.toLowerCase()
              ? { registeredByName: successor.name, registeredByEmail: successor.email }
              : {}),
          }
        : {}),
      ...(isCoach
        ? {
            trainerName: successor.name,
            trainerEmail: successor.email,
            trainerEmailVerified: true,
            trainerPhone: successor.phone ?? '',
          }
        : {}),
      updatedAt: new Date().toISOString(),
    });
  }
}

async function validateReadyForFinalDeletion(
  deps: RouteDeps,
  request: AccountDeletionRequestDoc | null,
  owner: UserDoc,
): Promise<Map<string, UserDoc>> {
  if (await isLastPlatformAdmin(deps, owner)) {
    throw new ApiError(409, 'LAST_PLATFORM_ADMIN', 'Ernenne zuerst einen weiteren Platform Admin.');
  }
  const successorsById = new Map<string, UserDoc>();
  if (request) {
    const nowRequired = await getHandoverRequirements(deps, owner);
    const acceptedKeys = new Set(request.handovers.map((handover) => expectedKey(handover.eventId, handover.role)));
    if (nowRequired.some((requirement) => !acceptedKeys.has(expectedKey(requirement.scopeId, requirement.role)))) {
      throw new ApiError(409, 'ROLE_HANDOVER_REQUIRED', 'Seit Beginn der Löschanfrage sind neue aktive Rollen hinzugekommen. Brich die Anfrage ab und bestimme auch dafür Nachfolger.');
    }
    for (const handover of request.handovers) {
      const successor = await deps.db.users.findById(handover.successorUserId);
      if (!successor || !successor.emailVerified || successor.email !== handover.successorEmail) {
        throw new ApiError(409, 'SUCCESSOR_NOT_ELIGIBLE', 'Der bestätigte Nachfolger ist nicht mehr verfügbar.');
      }
      successorsById.set(handover.successorUserId, successor);
    }
  }
  return successorsById;
}

async function finishAccountDeletion(
  deps: RouteDeps,
  request: AccountDeletionRequestDoc | null,
  owner: UserDoc,
): Promise<void> {
  if (request && request.handovers.some((handover) => handover.status !== 'ACCEPTED')) {
    throw new ApiError(409, 'ROLE_HANDOVER_REQUIRED', 'Alle Nachfolger müssen die Rollenübernahme zuerst bestätigen.');
  }
  const successorsById = await validateReadyForFinalDeletion(deps, request, owner);

  for (const handover of request?.handovers ?? []) {
    const successor = successorsById.get(handover.successorUserId)!;
    const event = await deps.db.events.findById(handover.eventId);
    if (!event) continue;
    const tournaments = await deps.db.tournaments.listByEventId(event._id);
    if (!tournaments.some(isActiveTournamentForHandover)) continue;

    if (handover.role === 'ORGANIZER' && event.organizerUserIds.includes(owner._id)) {
      await deps.db.events.addOrganizer(event._id, successor._id, successor.email);
      await deps.db.events.removeOrganizer(event._id, owner._id, owner.email);
    } else if (handover.role === 'TRAINER') {
      await transferTrainerRole(deps, owner, successor, event._id);
    }
  }

  for (const event of await deps.db.events.listByOrganizerUserId(owner._id)) {
    const isSoleOrganizer =
      event.organizerUserIds.length === 1 && event.organizerUserIds[0] === owner._id;
    if (!event.published && isSoleOrganizer) {
      const eventTournaments = await deps.db.tournaments.listByEventId(event._id);
      if (eventTournaments.length === 0) {
        await deps.snapshots.removeEvent(event._id);
        await deps.db.registrations.deleteByEventId(event._id);
        await deps.db.activityLogs.deleteByEventId(event._id);
        await deps.db.organizerInvitations.deleteByEventId(event._id);
        await deps.db.emailVerifications.deleteForTarget('EVENT_CONTACT', event._id);
        await deps.db.surveyResponses.deleteByEventId(event._id);
        await deps.db.surveyInvitations.deleteByEventId(event._id);
        await deps.db.eventSurveys.deleteByEventId(event._id);
        await deleteEventShiftData(deps.db, event._id);
        await deps.db.events.delete(event._id);
        continue;
      }
    }
    await deps.db.events.removeOrganizer(event._id, owner._id, owner.email);
  }

  for (const registration of await deps.db.registrations.listForUser(owner._id, owner.emailVerified ? owner.email : undefined)) {
    const patch: Partial<Omit<RegistrationDoc, '_id'>> = {};
    if (registration.submitterUserId === owner._id) {
      patch.submitterUserId = DELETED_ACCOUNT_REFERENCE;
      if (registration.registeredByName !== undefined) patch.registeredByName = undefined;
      if (registration.registeredByEmail !== undefined) patch.registeredByEmail = undefined;
    }
    if (isVerifiedCoach(owner, registration)) {
      patch.trainerEmailVerified = false;
    }
    if (Object.keys(patch).length > 0) {
      patch.updatedAt = new Date().toISOString();
      await updateOwnedRegistration(deps, registration, patch);
    }
  }

  await deps.db.emailVerifications.deleteForTarget('ACCOUNT', owner._id);
  await deps.db.oauthGrants.revokeAllForUser(owner._id, new Date().toISOString());
  await deps.db.users.delete(owner._id);
  if (request) await deps.db.accountDeletionRequests.deleteById(request._id);
}

async function sendHandoverEmails(
  deps: RouteDeps,
  request: AccountDeletionRequestDoc,
  owner: UserDoc,
): Promise<void> {
  for (const handover of request.handovers) {
    const event = await deps.db.events.findById(handover.eventId);
    if (!event) continue;
    await deps.emailService.send(buildAccountDeletionHandoverEmail({
      appBaseUrl: deps.config.APP_BASE_URL,
      to: handover.successorEmail,
      requesterName: owner.name,
      eventName: event.name,
      role: handover.role,
      requestId: request._id,
      handoverId: handover._id,
    }));
  }
}

export async function registerAccountDeletionRoutes(
  app: FastifyInstance,
  deps: RouteDeps,
): Promise<void> {
  const isProd = deps.config.NODE_ENV === 'production';

  app.get('/api/account-deletion-impact', async (request) => {
    const user = await requireUserSession(request, deps);
    const items = await getHandoverRequirements(deps, user);
    return { items };
  });

  app.post('/api/users/me/account-deletion-requests', async (request, reply) => {
    const user = await requireUserSession(request, deps);
    const body = parseWithSchema(createAccountDeletionRequestBodySchema, request.body);
    if (await deps.db.accountDeletionRequests.findByUserId(user._id)) {
      throw new ApiError(409, 'ACCOUNT_DELETION_PENDING', 'Für dieses Konto gibt es bereits eine offene Löschanfrage.');
    }
    if (await isLastPlatformAdmin(deps, user)) {
      throw new ApiError(409, 'LAST_PLATFORM_ADMIN', 'Ernenne zuerst einen weiteren Platform Admin.');
    }

    const requirements = await getHandoverRequirements(deps, user);
    const required = new Map(requirements.map((item) => [expectedKey(item.scopeId, item.role), item]));
    const submitted = new Map(body.handovers.map((handover) => [expectedKey(handover.scopeId, handover.role), handover]));
    if (required.size !== submitted.size || [...required.keys()].some((key) => !submitted.has(key))) {
      throw new ApiError(409, 'ROLE_HANDOVER_REQUIRED', 'Die Nachfolgerangaben müssen alle aktuell erforderlichen Rollen enthalten.');
    }

    const handovers: AccountDeletionHandoverDoc[] = [];
    for (const requirement of requirements) {
      const assignment = submitted.get(expectedKey(requirement.scopeId, requirement.role));
      if (!assignment) continue;
      const successor = await deps.db.users.findByEmail(assignment.successorEmail);
      if (!successor || !successor.emailVerified || successor._id === user._id) {
        throw new ApiError(409, 'SUCCESSOR_NOT_ELIGIBLE', 'Jeder Nachfolger muss ein anderes bestehendes Konto mit bestätigter E-Mail-Adresse haben.');
      }
      handovers.push({
        _id: generateId('handover'),
        eventId: requirement.scopeId,
        eventName: requirement.scopeName,
        role: requirement.role,
        successorUserId: successor._id,
        successorEmail: successor.email,
        status: 'PENDING',
      });
    }

    if (handovers.length === 0) {
      await finishAccountDeletion(deps, null, user);
      clearSessionCookie(reply, isProd);
      return reply.code(200).send({ deletionCompleted: true });
    }

    const now = new Date().toISOString();
    const deletionRequest: AccountDeletionRequestDoc = {
      _id: generateId('delreq'),
      userId: user._id,
      status: 'PENDING_HANDOVERS',
      handovers,
      createdAt: now,
      updatedAt: now,
    };
    await reserveSecurityEmail(deps, ...handovers.map((h) => h.successorEmail));
    await deps.db.accountDeletionRequests.insert(deletionRequest);
    try {
      await sendHandoverEmails(deps, deletionRequest, user);
    } catch {
      await deps.db.accountDeletionRequests.deleteById(deletionRequest._id);
      throw new ApiError(502, 'EMAIL_SEND_FAILED', 'Die Nachfolger konnten nicht benachrichtigt werden. Die Löschanfrage wurde nicht angelegt.');
    }
    reply.header('Location', `/api/users/me/account-deletion-requests`);
    return reply.code(201).send(toRequestDto(deletionRequest));
  });

  app.get('/api/users/me/account-deletion-requests', async (request) => {
    const user = await requireUserSession(request, deps);
    const deletionRequest = await deps.db.accountDeletionRequests.findByUserId(user._id);
    if (!deletionRequest) return { request: null };
    const handovers = await visibleHandovers(deps, user, deletionRequest);
    return { request: toRequestDto({ ...deletionRequest, handovers }) };
  });

  app.delete('/api/users/me/account-deletion-requests', async (request, reply) => {
    const user = await requireUserSession(request, deps);
    const deletionRequest = await deps.db.accountDeletionRequests.findByUserId(user._id);
    if (!deletionRequest) throw new ApiError(404, 'NOT_FOUND', 'Keine offene Löschanfrage gefunden.');
    await deps.db.accountDeletionRequests.deleteById(deletionRequest._id);
    return reply.code(204).send();
  });

  app.patch<{ Params: { requestId: string; handoverId: string } }>(
    '/api/users/me/account-deletion-requests/:requestId/handovers/:handoverId',
    async (request) => {
      const user = await requireUserSession(request, deps);
      const body = parseWithSchema(updateAccountDeletionHandoverBodySchema, request.body);
      const deletionRequest = await deps.db.accountDeletionRequests.findById(request.params.requestId);
      if (!deletionRequest || deletionRequest.userId !== user._id) throw new ApiError(404, 'NOT_FOUND', 'Übergabe nicht gefunden.');
      const handovers = await visibleHandovers(deps, user, deletionRequest);
      const handover = handovers.find((entry) => entry._id === request.params.handoverId);
      if (!handover || handover.status !== 'PENDING') throw new ApiError(409, 'INVALID_STATE_TRANSITION', 'Diese Übergabe kann nicht mehr geändert werden.');
      const successor = await deps.db.users.findByEmail(body.successorEmail);
      if (!successor || !successor.emailVerified || successor._id === user._id) {
        throw new ApiError(409, 'SUCCESSOR_NOT_ELIGIBLE', 'Der Nachfolger muss ein anderes bestehendes Konto mit bestätigter E-Mail-Adresse haben.');
      }
      await reserveSecurityEmail(deps, successor.email);
      const previousSuccessor = {
        successorUserId: handover.successorUserId,
        successorEmail: handover.successorEmail,
      };
      const updated = await deps.db.accountDeletionRequests.updateHandover(
        deletionRequest._id,
        handover._id,
        { successorUserId: successor._id, successorEmail: successor.email },
        new Date().toISOString(),
      );
      if (!updated) throw new ApiError(409, 'INVALID_STATE_TRANSITION', 'Diese Übergabe wurde zwischenzeitlich geändert.');
      try {
        await sendHandoverEmails(deps, {
          ...updated,
          handovers: updated.handovers.filter((entry) => entry._id === handover._id),
        }, user);
      } catch {
        await deps.db.accountDeletionRequests.updateHandover(
          deletionRequest._id,
          handover._id,
          previousSuccessor,
          new Date().toISOString(),
        );
        throw new ApiError(502, 'EMAIL_SEND_FAILED', 'Die neue Nachfolgerbenachrichtigung konnte nicht versendet werden.');
      }
      return {
        id: handover._id,
        scopeId: handover.eventId,
        scopeName: (await deps.db.events.findById(handover.eventId))?.name ?? '',
        role: handover.role,
        successorEmail: successor.email,
        status: 'PENDING',
      };
    },
  );

  app.post('/api/account-deletion-handover-acceptances', async (request) => {
    const successor = await requireVerifiedUser(request, deps);
    const body = parseWithSchema(acceptAccountDeletionHandoverBodySchema, request.body);
    const deletionRequest = await deps.db.accountDeletionRequests.findById(body.requestId);
    const handover = deletionRequest?.handovers.find((entry) => entry._id === body.handoverId);
    if (!deletionRequest || !handover) throw new ApiError(404, 'NOT_FOUND', 'Übergabe nicht gefunden.');
    if (handover.successorEmail !== successor.email || handover.successorUserId !== successor._id) {
      throw new ApiError(403, 'FORBIDDEN', 'Diese Übergabe ist einem anderen Benutzerkonto zugeordnet.');
    }
    if (handover.status !== 'PENDING') {
      throw new ApiError(409, 'INVALID_STATE_TRANSITION', 'Diese Übergabe wurde bereits bestätigt.');
    }
    const owner = await deps.db.users.findById(deletionRequest.userId);
    if (!owner) {
      await deps.db.accountDeletionRequests.deleteById(deletionRequest._id);
      throw new ApiError(404, 'NOT_FOUND', 'Das Konto zur Löschanfrage existiert nicht mehr.');
    }

    const eligible = await visibleHandovers(deps, owner, deletionRequest);
    if (eligible.length !== deletionRequest.handovers.length) {
      throw new ApiError(409, 'ROLE_HANDOVER_REQUIRED', 'Die Zuständigkeit hat sich geändert. Bitte prüfe die Übergaben erneut.');
    }

    const wouldComplete = deletionRequest.handovers.every((entry) =>
      entry._id === handover._id || entry.status === 'ACCEPTED',
    );
    if (wouldComplete) {
      await validateReadyForFinalDeletion(deps, deletionRequest, owner);
    }

    const updated = await deps.db.accountDeletionRequests.acceptHandover(
      deletionRequest._id,
      handover._id,
      successor._id,
      new Date().toISOString(),
    );
    if (!updated) throw new ApiError(409, 'INVALID_STATE_TRANSITION', 'Diese Übergabe wurde bereits verarbeitet.');
    const deletionCompleted = updated.handovers.every((entry) => entry.status === 'ACCEPTED');
    if (deletionCompleted) await finishAccountDeletion(deps, updated, owner);
    return { accepted: true, deletionCompleted };
  });
}
