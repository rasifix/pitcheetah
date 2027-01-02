import { reserveSecurityEmail } from '../lib/rateLimits.js';
import { z } from 'zod';
import { rosterEnabled, savePlayers } from '../services/rosters.js';
import { cancelRegistration } from '../services/cancellation.js';
import type { FastifyInstance } from 'fastify';
import {
  createTrainerTeamBodySchema,
  formatFullTeamName,
  isActiveConfirmedRegistration,
  playerInputSchema,
  replacePlayersBodySchema,
  submitEventRegistrationsBodySchema,
  teamCoachInputSchema,
  updatePlayerBodySchema,
  updateTrainerTeamBodySchema,
} from '@pitcheetah/shared';
import type { TrainerTeam } from '@pitcheetah/shared';
import type { RegistrationDoc, UserDoc } from '../db/types.js';
import { ApiError, parseWithSchema } from '../lib/errors.js';
import { generateId } from '../lib/security.js';
import {
  hasTournamentStarted,
  isRegistrationWindowOpenNow,
  issueVerificationToken,
  logEventActivity,
  syncTournamentFromRegistrations,
  toRegistrationDto,
} from '../services/domainSync.js';
import type { RouteDeps } from '../services/domainSync.js';
import { buildRegistrationReceivedEmail } from '../services/email.js';
import { isVerifiedCoach, verifiedContact } from '../db/types.js';
import { requireVerifiedAuth, requireVerifiedUser } from './identity.js';

function projectTeamForAuth(team: TrainerTeam, authType: 'cookie' | 'oauth') {
  return {
    ...team,
    playerCount: team.players.length,
    players: authType === 'oauth' ? [] : team.players,
  };
}

function projectRegistrationForAuth(
  dto: ReturnType<typeof toRegistrationDto>,
  authType: 'cookie' | 'oauth',
) {
  return {
    ...dto,
    playerCount: dto.players.length,
    players: authType === 'oauth' ? [] : dto.players,
  };
}

function assertTrainerCanAccessRegistration(
  user: UserDoc,
  reg: RegistrationDoc,
): 'COACH' | 'SUBMITTER' {
  if (isVerifiedCoach(user, reg)) return 'COACH';
  if (reg.submitterUserId === user._id) return 'SUBMITTER';
  throw new ApiError(403, 'FORBIDDEN', 'Kein Zugriff auf diese Anmeldung.');
}

export async function registerTrainerRoutes(
  app: FastifyInstance,
  deps: RouteDeps,
): Promise<void> {
  // =========================================================================
  // SAVED TEAMS & MASTER SQUADS (UI-07b)
  // =========================================================================

  // GET /api/trainer/teams
  app.get('/api/trainer/teams', async (request) => {
    const auth = await requireVerifiedAuth(request, deps, 'trainer:read');
    return {
      items: auth.user.savedTeams.map((team) =>
        projectTeamForAuth(team, auth.authType),
      ),
    };
  });

  // POST /api/trainer/teams
  app.post('/api/trainer/teams', async (request, reply) => {
    const user = await requireVerifiedUser(request, deps);
    const body = parseWithSchema(createTrainerTeamBodySchema, request.body);
    const newTeam: TrainerTeam = {
      id: generateId('team'),
      clubName: body.clubName,
      ...(body.teamSuffix ? { teamSuffix: body.teamSuffix } : {}),
      sfvCategory: body.sfvCategory,
      players: [],
    };
    await deps.db.users.update(user._id, {
      savedTeams: [...user.savedTeams, newTeam],
      updatedAt: new Date().toISOString(),
    });
    reply.header('Location', `/api/trainer/teams/${newTeam.id}`);
    return reply.code(201).send(newTeam);
  });

  // PATCH /api/trainer/teams/:teamId
  app.patch<{ Params: { teamId: string } }>(
    '/api/trainer/teams/:teamId',
    async (request) => {
      const user = await requireVerifiedUser(request, deps);
      const body = parseWithSchema(updateTrainerTeamBodySchema, request.body);
      const idx = user.savedTeams.findIndex((t) => t.id === request.params.teamId);
      if (idx === -1) {
        throw new ApiError(404, 'NOT_FOUND', 'Team nicht gefunden.');
      }
      const existing = user.savedTeams[idx];
      const updatedTeam: TrainerTeam = {
        ...existing,
        ...(body.clubName !== undefined ? { clubName: body.clubName } : {}),
        ...(body.teamSuffix !== undefined
          ? { teamSuffix: body.teamSuffix || undefined }
          : {}),
        ...(body.sfvCategory !== undefined
          ? { sfvCategory: body.sfvCategory }
          : {}),
      };
      const nextTeams = [...user.savedTeams];
      nextTeams[idx] = updatedTeam;
      await deps.db.users.update(user._id, {
        savedTeams: nextTeams,
        updatedAt: new Date().toISOString(),
      });
      return updatedTeam;
    },
  );

  // DELETE /api/trainer/teams/:teamId
  app.delete<{ Params: { teamId: string } }>(
    '/api/trainer/teams/:teamId',
    async (request, reply) => {
      const user = await requireVerifiedUser(request, deps);
      const exists = user.savedTeams.some((t) => t.id === request.params.teamId);
      if (!exists) {
        throw new ApiError(404, 'NOT_FOUND', 'Team nicht gefunden.');
      }
      await deps.db.users.update(user._id, {
        savedTeams: user.savedTeams.filter((t) => t.id !== request.params.teamId),
        updatedAt: new Date().toISOString(),
      });
      return reply.code(204).send();
    },
  );

  // POST /api/trainer/teams/:teamId/players
  app.post<{ Params: { teamId: string } }>(
    '/api/trainer/teams/:teamId/players',
    async (request, reply) => {
      const user = await requireVerifiedUser(request, deps);
      const body = parseWithSchema(playerInputSchema, request.body);
      const idx = user.savedTeams.findIndex((t) => t.id === request.params.teamId);
      if (idx === -1) {
        throw new ApiError(404, 'NOT_FOUND', 'Team nicht gefunden.');
      }
      const player = {
        id: generateId('pl'),
        ...body,
      };
      const nextTeams = [...user.savedTeams];
      nextTeams[idx] = {
        ...nextTeams[idx],
        players: [...nextTeams[idx].players, player],
      };
      await deps.db.users.update(user._id, {
        savedTeams: nextTeams,
        updatedAt: new Date().toISOString(),
      });
      reply.header(
        'Location',
        `/api/trainer/teams/${request.params.teamId}/players/${player.id}`,
      );
      return reply.code(201).send(player);
    },
  );

  // PATCH /api/trainer/teams/:teamId/players/:playerId
  app.patch<{ Params: { teamId: string; playerId: string } }>(
    '/api/trainer/teams/:teamId/players/:playerId',
    async (request) => {
      const user = await requireVerifiedUser(request, deps);
      const body = parseWithSchema(updatePlayerBodySchema, request.body);
      const teamIdx = user.savedTeams.findIndex(
        (t) => t.id === request.params.teamId,
      );
      if (teamIdx === -1) {
        throw new ApiError(404, 'NOT_FOUND', 'Team nicht gefunden.');
      }
      const team = user.savedTeams[teamIdx];
      const plIdx = team.players.findIndex(
        (p) => p.id === request.params.playerId,
      );
      if (plIdx === -1) {
        throw new ApiError(404, 'NOT_FOUND', 'Spieler/in nicht gefunden.');
      }
      const updatedPlayer = {
        ...team.players[plIdx],
        ...body,
      };
      const nextPlayers = [...team.players];
      nextPlayers[plIdx] = updatedPlayer;
      const nextTeams = [...user.savedTeams];
      nextTeams[teamIdx] = { ...team, players: nextPlayers };
      await deps.db.users.update(user._id, {
        savedTeams: nextTeams,
        updatedAt: new Date().toISOString(),
      });
      return updatedPlayer;
    },
  );

  // DELETE /api/trainer/teams/:teamId/players/:playerId
  app.delete<{ Params: { teamId: string; playerId: string } }>(
    '/api/trainer/teams/:teamId/players/:playerId',
    async (request, reply) => {
      const user = await requireVerifiedUser(request, deps);
      const teamIdx = user.savedTeams.findIndex(
        (t) => t.id === request.params.teamId,
      );
      if (teamIdx === -1) {
        throw new ApiError(404, 'NOT_FOUND', 'Team nicht gefunden.');
      }
      const team = user.savedTeams[teamIdx];
      const exists = team.players.some((p) => p.id === request.params.playerId);
      if (!exists) {
        throw new ApiError(404, 'NOT_FOUND', 'Spieler/in nicht gefunden.');
      }
      const nextTeams = [...user.savedTeams];
      nextTeams[teamIdx] = {
        ...team,
        players: team.players.filter((p) => p.id !== request.params.playerId),
      };
      await deps.db.users.update(user._id, {
        savedTeams: nextTeams,
        updatedAt: new Date().toISOString(),
      });
      return reply.code(204).send();
    },
  );

  // =========================================================================
  // TEAM REGISTRATIONS, COACH, PLAYER LISTS & RECEIPTS (UC-08, UC-11, UC-12b)
  // =========================================================================

  // POST /api/events/:eventId/registrations
  app.post<{ Params: { eventId: string } }>(
    '/api/events/:eventId/registrations',
    async (request, reply) => {
      const auth = await requireVerifiedAuth(request, deps, 'trainer:register');
      const user = auth.user;
      const body = parseWithSchema(
        submitEventRegistrationsBodySchema,
        request.body,
      );

      const event = await deps.db.events.findById(request.params.eventId);
      if (!event || !event.published) {
        throw new ApiError(404, 'NOT_FOUND', 'Anlass nicht gefunden.');
      }
      if (event.cancelled) {
        throw new ApiError(
          409,
          'INVALID_STATE_TRANSITION',
          'Dieser Anlass wurde abgesagt.',
        );
      }
      if (!isRegistrationWindowOpenNow(event)) {
        throw new ApiError(
          409,
          'INVALID_STATE_TRANSITION',
          event.registrationClosesAt &&
          Date.now() >= Date.parse(event.registrationClosesAt)
            ? 'Die Anmeldefrist für diesen Anlass ist abgelaufen.'
            : 'Die Anmeldung für diesen Anlass ist noch nicht geöffnet.',
        );
      }

      const eventTournaments = await deps.db.tournaments.listByEventId(event._id);
      const tourById = new Map(eventTournaments.map((t) => [t._id, t]));

      // Validate all requested tournaments upfront
      for (const item of body.teams) {
        const tour = tourById.get(item.tournamentId);
        if (!tour) {
          throw new ApiError(
            404,
            'NOT_FOUND',
            `Turnier ${item.tournamentId} nicht gefunden.`,
          );
        }
        if (
          tour.cancelled ||
          tour.registrationStatus === 'CANCELLED' ||
          !tour.registrationOpen ||
          tour.schedulePublished
        ) {
          throw new ApiError(
            409,
            'INVALID_STATE_TRANSITION',
            `Anmeldung für «${tour.customName}» ist geschlossen.`,
          );
        }
      }

      const nowIso = new Date().toISOString();
      const recipients = body.teams.map((team) => team.trainerEmail ?? body.trainerEmail);
      await reserveSecurityEmail(deps, ...recipients.filter((email) => email !== user.email));
      const created: RegistrationDoc[] = [];
      const touchedTournamentIds = new Set<string>();

      for (const item of body.teams) {
        const tour = tourById.get(item.tournamentId)!;
        const isFull = tour.confirmedTeamsCount >= tour.maxTeams;
        const initialStatus = isFull ? 'WAITLISTED' : 'PENDING';

        const coachName = item.trainerName ?? body.trainerName;
        const coachEmail = (item.trainerEmail ?? body.trainerEmail)
          .trim()
          .toLowerCase();
        const coachPhone = item.trainerPhone ?? body.trainerPhone;
        const isDistinctCoach =
          coachEmail !== body.trainerEmail || coachName !== body.trainerName;
        const trainerEmailVerified = coachEmail === user.email;

        const reg: RegistrationDoc = {
          _id: generateId('reg'),
          eventId: event._id,
          tournamentId: tour._id,
          submitterUserId: user._id,
          teamName: formatFullTeamName(item.clubName, item.teamSuffix),
          clubName: item.clubName,
          trainerName: coachName,
          trainerEmail: coachEmail,
          trainerEmailVerified,
          trainerPhone: coachPhone,
          ...(isDistinctCoach
            ? {
                registeredByName: body.trainerName,
                registeredByEmail: body.trainerEmail,
              }
            : {}),
          status: initialStatus,
          players: [],
          createdAt: nowIso,
          updatedAt: nowIso,
        };

        await deps.db.registrations.insert(reg);
        created.push(reg);
        touchedTournamentIds.add(tour._id);

        await logEventActivity(deps.db, {
          eventId: event._id,
          tournamentId: tour._id,
          type:
            initialStatus === 'WAITLISTED'
              ? 'REGISTRATION_WAITLISTED'
              : 'REGISTRATION_RECEIVED',
          detail: `${reg.teamName} (${reg.trainerName}) — ${tour.customName}`,
          emailSentTo: reg.trainerEmail,
          actionLink: `/organizer/events/${event._id}/tournaments/${tour._id}`,
        });

        await deps.emailService.send(
          buildRegistrationReceivedEmail({
            appBaseUrl: deps.config.APP_BASE_URL,
            to: user.email,
            teamName: reg.teamName,
            eventName: event.name,
            tournamentName: tour.customName,
            status: initialStatus,
          }),
        );

        if (!trainerEmailVerified) {
          await issueVerificationToken(deps, {
            purpose: 'TEAM_COACH',
            targetId: reg._id,
            email: reg.trainerEmail,
            contextName: `${reg.teamName} (${event.name})`,
          });
        }
      }

      for (const tourId of touchedTournamentIds) {
        const tour = tourById.get(tourId)!;
        await syncTournamentFromRegistrations(deps.db, event, tour);
      }
      await deps.snapshots.publishEvent(event._id);
      await deps.snapshots.publishDirectory();

      return reply.code(201).send({
        items: created.map((reg) =>
          projectRegistrationForAuth(
            toRegistrationDto(reg, event, tourById.get(reg.tournamentId)!),
            auth.authType,
          ),
        ),
      });
    },
  );

  // GET /api/trainer/registrations
  app.get('/api/trainer/registrations', async (request) => {
    const auth = await requireVerifiedAuth(request, deps, 'trainer:read');
    const user = auth.user;
    const regs = await deps.db.registrations.listForUser(user._id, user.email);

    const eventCache = new Map<string, Awaited<ReturnType<typeof deps.db.events.findById>>>();
    const tourCache = new Map<string, Awaited<ReturnType<typeof deps.db.tournaments.findById>>>();

    const entries = [];
    for (const reg of regs) {
      if (!eventCache.has(reg.eventId)) {
        eventCache.set(reg.eventId, await deps.db.events.findById(reg.eventId));
      }
      if (!tourCache.has(reg.tournamentId)) {
        tourCache.set(
          reg.tournamentId,
          await deps.db.tournaments.findById(reg.tournamentId),
        );
      }
      const event = eventCache.get(reg.eventId);
      const tour = tourCache.get(reg.tournamentId);
      if (!event || !tour) continue;

      entries.push({
        role: isVerifiedCoach(user, reg) ? 'COACH' : 'SUBMITTER',
        event: {
          id: event._id,
          name: event.name,
          clubName: event.clubName,
          venue: event.venue,
          startDate: event.startDate,
          endDate: event.endDate,
          ...(event.registrationClosesAt
            ? { registrationClosesAt: event.registrationClosesAt }
            : {}),
          ...(event.cancelled ? { cancelled: true } : {}),
          ...(event.cancelledAt ? { cancelledAt: event.cancelledAt } : {}),
          ...(event.cancellationReason
            ? { cancellationReason: event.cancellationReason }
            : {}),
        },
        tournament: {
          id: tour._id,
          customName: tour.customName,
          sfvCategory: tour.sfvCategory,
          date: tour.date,
          startTime: tour.startTime,
          maxSquadSize: tour.maxSquadSize,
          ...(tour.entryFeeChf !== undefined
            ? { entryFeeChf: tour.entryFeeChf }
            : {}),
          playerListRequired: rosterEnabled(event, tour),
          registrationStatus: tour.registrationStatus,
          schedulePublished: tour.schedulePublished,
          showScoresPublicly: tour.showScoresPublicly,
          ...(tour.cancelled || tour.registrationStatus === 'CANCELLED' || (event.cancelled && tour.registrationStatus !== 'FINISHED')
            ? {
                cancelled: true,
                ...(tour.cancelledAt ?? event.cancelledAt
                  ? { cancelledAt: tour.cancelledAt ?? event.cancelledAt }
                  : {}),
                ...(tour.cancellationReason ?? event.cancellationReason
                  ? { cancellationReason: tour.cancellationReason ?? event.cancellationReason }
                  : {}),
              }
            : {}),
        },
        registration: projectRegistrationForAuth(
          toRegistrationDto(reg, event, tour),
          auth.authType,
        ),
      });
    }

    entries.sort((a, b) =>
      `${a.event.startDate}-${a.tournament.date}`.localeCompare(
        `${b.event.startDate}-${b.tournament.date}`,
      ),
    );
    return { items: entries };
  });

  // GET /api/trainer/registrations/:registrationId
  app.get<{ Params: { registrationId: string } }>(
    '/api/trainer/registrations/:registrationId',
    async (request) => {
      const auth = await requireVerifiedAuth(request, deps, 'trainer:read');
      const user = auth.user;
      const reg = await deps.db.registrations.findById(
        request.params.registrationId,
      );
      if (!reg) {
        throw new ApiError(404, 'NOT_FOUND', 'Anmeldung nicht gefunden.');
      }
      const role = assertTrainerCanAccessRegistration(user, reg);
      const [event, tour] = await Promise.all([
        deps.db.events.findById(reg.eventId),
        deps.db.tournaments.findById(reg.tournamentId),
      ]);
      if (!event || !tour) {
        throw new ApiError(404, 'NOT_FOUND', 'Zugehöriges Turnier nicht gefunden.');
      }

      return {
        role,
        event: {
          id: event._id,
          name: event.name,
          clubName: event.clubName,
          venue: event.venue,
          startDate: event.startDate,
          endDate: event.endDate,
          ...(event.registrationClosesAt
            ? { registrationClosesAt: event.registrationClosesAt }
            : {}),
          ...(event.cancelled ? { cancelled: true } : {}),
          ...(event.cancelledAt ? { cancelledAt: event.cancelledAt } : {}),
          ...(event.cancellationReason
            ? { cancellationReason: event.cancellationReason }
            : {}),
        },
        tournament: {
          id: tour._id,
          customName: tour.customName,
          sfvCategory: tour.sfvCategory,
          date: tour.date,
          startTime: tour.startTime,
          maxSquadSize: tour.maxSquadSize,
          ...(tour.entryFeeChf !== undefined
            ? { entryFeeChf: tour.entryFeeChf }
            : {}),
          playerListRequired: rosterEnabled(event, tour),
          registrationStatus: tour.registrationStatus,
          schedulePublished: tour.schedulePublished,
          showScoresPublicly: tour.showScoresPublicly,
          ...(tour.cancelled || tour.registrationStatus === 'CANCELLED' || (event.cancelled && tour.registrationStatus !== 'FINISHED')
            ? {
                cancelled: true,
                ...(tour.cancelledAt ?? event.cancelledAt
                  ? { cancelledAt: tour.cancelledAt ?? event.cancelledAt }
                  : {}),
                ...(tour.cancellationReason ?? event.cancellationReason
                  ? { cancellationReason: tour.cancellationReason ?? event.cancellationReason }
                  : {}),
              }
            : {}),
        },
        registration: projectRegistrationForAuth(
          toRegistrationDto(reg, event, tour),
          auth.authType,
        ),
      };
    },
  );

  // PATCH /api/trainer/registrations/:registrationId — Update Team Coach before kickoff
  app.patch<{ Params: { registrationId: string } }>(
    '/api/trainer/registrations/:registrationId',
    async (request) => {
      const user = await requireVerifiedUser(request, deps);
      const body = parseWithSchema(teamCoachInputSchema, request.body);
      const reg = await deps.db.registrations.findById(
        request.params.registrationId,
      );
      if (!reg) {
        throw new ApiError(404, 'NOT_FOUND', 'Anmeldung nicht gefunden.');
      }
      assertTrainerCanAccessRegistration(user, reg);

      const tour = await deps.db.tournaments.findById(reg.tournamentId);
      if (!tour) {
        throw new ApiError(404, 'NOT_FOUND', 'Turnier nicht gefunden.');
      }
      if (reg.status === 'CANCELLED' || tour.cancelled || tour.registrationStatus === 'CANCELLED') {
        throw new ApiError(
          409,
          'INVALID_STATE_TRANSITION',
          'Eine annullierte Anmeldung kann nicht mehr bearbeitet werden.',
        );
      }
      if (hasTournamentStarted(tour)) {
        throw new ApiError(
          409,
          'KICKOFF_LOCKED',
          'Das Turnier hat bereits begonnen — Änderungen bitte direkt beim Organisator melden.',
        );
      }

      const emailChanged = body.trainerEmail !== reg.trainerEmail;
      const nextVerified =
        body.trainerEmail === user.email
          ? true
          : emailChanged
            ? false
            : reg.trainerEmailVerified;

      if (emailChanged && !nextVerified) await reserveSecurityEmail(deps, body.trainerEmail);
      const updated = await deps.db.registrations.update(reg._id, {
        trainerName: body.trainerName,
        trainerEmail: body.trainerEmail,
        trainerEmailVerified: nextVerified,
        trainerPhone: body.trainerPhone,
        updatedAt: new Date().toISOString(),
      });

      const event = await deps.db.events.findById(reg.eventId);
      if (!event) throw new ApiError(404, 'NOT_FOUND', 'Anlass nicht gefunden.');
      if (emailChanged && !nextVerified) {
        await issueVerificationToken(deps, {
          purpose: 'TEAM_COACH',
          targetId: reg._id,
          email: body.trainerEmail,
          contextName: `${reg.teamName}${event ? ` (${event.name})` : ''}`,
        });
      }

      await logEventActivity(deps.db, {
        eventId: reg.eventId,
        tournamentId: reg.tournamentId,
        type: 'COACH_UPDATED',
        detail: `${reg.teamName} → ${body.trainerName} (${body.trainerEmail})`,
        actionLink: `/organizer/events/${reg.eventId}/tournaments/${reg.tournamentId}`,
      });

      return toRegistrationDto(updated!, event, tour);
    },
  );

  app.post<{ Params: { registrationId: string } }>(
    '/api/trainer/registrations/:registrationId/cancellation',
    async (request) => {
      const user = await requireVerifiedUser(request, deps);
      const body = parseWithSchema(z.object({ policyAccepted: z.boolean() }), request.body);
      const reg = await deps.db.registrations.findById(request.params.registrationId);
      if (!reg) throw new ApiError(404, 'NOT_FOUND', 'Anmeldung nicht gefunden.');
      if (assertTrainerCanAccessRegistration(user, reg) !== 'COACH') {
        throw new ApiError(403, 'FORBIDDEN', 'Nur die Teamverantwortung kann annullieren.');
      }
      return cancelRegistration(deps, reg, body.policyAccepted);
    },
  );

  // PUT /api/trainer/registrations/:registrationId/players
  app.put<{ Params: { registrationId: string } }>(
    '/api/trainer/registrations/:registrationId/players',
    async (request) => {
      const user = await requireVerifiedUser(request, deps);
      const body = parseWithSchema(replacePlayersBodySchema, request.body);
      const reg = await deps.db.registrations.findById(
        request.params.registrationId,
      );
      if (!reg) {
        throw new ApiError(404, 'NOT_FOUND', 'Anmeldung nicht gefunden.');
      }
      assertTrainerCanAccessRegistration(user, reg);

      if (!isActiveConfirmedRegistration(reg.status)) {
        throw new ApiError(409, 'INVALID_STATE_TRANSITION', 'Die Spielerliste erfordert eine bestätigte Anmeldung.');
      }
      const tour = await deps.db.tournaments.findById(reg.tournamentId);
      if (!tour) {
        throw new ApiError(404, 'NOT_FOUND', 'Turnier nicht gefunden.');
      }
      const event = await deps.db.events.findById(reg.eventId);
      if (!event) throw new ApiError(404, 'NOT_FOUND', 'Anlass nicht gefunden.');
      if (!rosterEnabled(event, tour)) {
        throw new ApiError(409, 'PLAYER_LIST_DISABLED', 'Für dieses Turnier wird keine Spielerliste geführt.');
      }
      if (hasTournamentStarted(tour)) {
        throw new ApiError(
          409,
          'KICKOFF_LOCKED',
          'Das Turnier hat bereits begonnen — Änderungen an der Spielerliste bitte beim Organisator melden.',
        );
      }

      const normalizedPlayers = body.items.map((item) => ({
        ...item,
        id: item.id ?? generateId('pl'),
      }));
      const updated = await savePlayers(deps.db, reg, event, tour, normalizedPlayers);

      await logEventActivity(deps.db, {
        eventId: reg.eventId,
        tournamentId: reg.tournamentId,
        type: 'PLAYER_LIST_UPDATED',
        detail: `${reg.teamName} — ${tour.customName} (${body.items.length} Spieler:innen)`,
        actionLink: `/organizer/events/${reg.eventId}/tournaments/${reg.tournamentId}`,
      });

      return toRegistrationDto(updated, event, tour);
    },
  );

  // GET /api/trainer/registrations/:registrationId/receipt (UC-12b)
  app.get<{ Params: { registrationId: string } }>(
    '/api/trainer/registrations/:registrationId/receipt',
    async (request) => {
      const user = await requireVerifiedUser(request, deps);
      const reg = await deps.db.registrations.findById(
        request.params.registrationId,
      );
      if (!reg) {
        throw new ApiError(404, 'NOT_FOUND', 'Anmeldung nicht gefunden.');
      }
      assertTrainerCanAccessRegistration(user, reg);

      const [event, tour] = await Promise.all([
        deps.db.events.findById(reg.eventId),
        deps.db.tournaments.findById(reg.tournamentId),
      ]);
      if (!event || !tour) {
        throw new ApiError(404, 'NOT_FOUND', 'Turnier nicht gefunden.');
      }

      if (
        tour.registrationStatus !== 'FINISHED' ||
        reg.status !== 'PAID' ||
        !tour.entryFeeChf ||
        tour.entryFeeChf <= 0
      ) {
        throw new ApiError(
          409,
          'RECEIPT_UNAVAILABLE',
          'Die Quittung ist erst nach Turnierende für bezahlte Teams verfügbar.',
        );
      }

      const organizerEmail = verifiedContact(event);
      if (!organizerEmail) {
        throw new ApiError(409, 'RECEIPT_UNAVAILABLE', 'Die Kontaktadresse ist noch nicht bestätigt.');
      }
      const shortId = reg._id.replace(/[^a-zA-Z0-9]/g, '').slice(-6).toUpperCase();
      const dateCompact = (tour.date || event.endDate).replace(/-/g, '');
      return {
        receiptNumber: `Q-${dateCompact}-${shortId}`,
        issuedAt: new Date().toISOString(),
        organizingClub: event.clubName,
        organizerEmail,
        eventName: event.name,
        venue: event.venue,
        tournamentName: tour.customName,
        sfvCategory: tour.sfvCategory,
        tournamentDate: tour.date || event.startDate,
        teamName: reg.teamName,
        clubName: reg.clubName,
        trainerName: reg.trainerName,
        entryFeeChf: tour.entryFeeChf,
      };
    },
  );
}
