import { limitAuthentication } from '../lib/rateLimits.js';
import type { FastifyInstance, FastifyRequest } from 'fastify';
import {
  buildTournamentRounds,
  canFinishMatch,
  canScorekeeperEditMatch,
  createDeskSessionBodySchema,
  deskMatchUpdateBodySchema,
  deskRoundTransitionBodySchema,
  getActiveRoundIndex,
  isActiveConfirmedRegistration,
  isMatchDone,
} from '@pitcheetah/shared';
import { rosterEnabled } from '../services/rosters.js';
import { requireActiveAccount } from './identity.js';
import type { Tournament } from '@pitcheetah/shared';
import type { EventDoc, TournamentDoc } from '../db/types.js';
import { ApiError, parseWithSchema } from '../lib/errors.js';
import {
  clearSessionCookie,
  SESSION_COOKIE_NAME,
  setSessionCookie,
  signSessionToken,
  verifyPassword,
  verifySessionToken,
} from '../lib/security.js';
import {
  deriveStatusForDoc,
  toOrganizerTournamentDto,
} from '../services/domainSync.js';
import type { RouteDeps } from '../services/domainSync.js';
import {
  buildPublicEventSnapshotPayload,
  computeTournamentStandings,
} from '../services/snapshots.js';

async function requireDeskEvent(
  request: FastifyRequest,
  deps: RouteDeps,
  expectedEventId?: string,
): Promise<EventDoc> {
  const cookieToken = request.cookies[SESSION_COOKIE_NAME];
  if (!cookieToken) {
    throw new ApiError(401, 'UNAUTHORIZED', 'Turnierleitung-Login erforderlich.');
  }
  const session = await verifySessionToken(
    cookieToken,
    deps.config.SESSION_SECRET,
  );
  if (!session) {
    throw new ApiError(401, 'UNAUTHORIZED', 'Ungültige oder abgelaufene Sitzung.');
  }

  if (session.typ === 'desk') {
    const event = await deps.db.events.findById(session.eventId);
    if (!event || event.sharedDesk.tokenVersion !== session.tokenVersion) {
      throw new ApiError(
        401,
        'UNAUTHORIZED',
        'Das Desk-Passwort wurde geändert. Bitte neu anmelden.',
      );
    }
    if (expectedEventId && event._id !== expectedEventId) {
      throw new ApiError(403, 'FORBIDDEN', 'Kein Zugriff auf diesen Anlass.');
    }
    return event;
  }

  // Verified Event Organizer may also operate Matchday Desk directly
  const user = await requireActiveAccount(session, deps);
  if (!user.emailVerified) {
    throw new ApiError(401, 'UNAUTHORIZED', 'Anmeldung erforderlich.');
  }
  if (!expectedEventId) {
    throw new ApiError(
      403,
      'FORBIDDEN',
      'Bitte melde dich mit dem Shared Desk Login für einen Anlass an.',
    );
  }
  const event = await deps.db.events.findById(expectedEventId);
  if (!event || !event.organizerUserIds.includes(user._id)) {
    throw new ApiError(403, 'FORBIDDEN', 'Kein Zugriff auf diesen Anlass.');
  }
  return event;
}

function buildDeskTournamentView(event: EventDoc, tour: TournamentDoc) {
  const { groupStandings, finalStandings } = computeTournamentStandings(tour);
  return {
    eventId: event._id,
    eventName: event.name,
    tournament: toOrganizerTournamentDto(tour),
    groupStandings,
    finalStandings,
  };
}

export async function registerDeskRoutes(
  app: FastifyInstance,
  deps: RouteDeps,
): Promise<void> {
  const isProd = deps.config.NODE_ENV === 'production';

  // POST /api/desk-sessions (UC-16)
  app.post('/api/desk-sessions', async (request, reply) => {
    const body = parseWithSchema(createDeskSessionBodySchema, request.body);
    await limitAuthentication(deps, request.ip, 'desk', body.eventCode);
    const event = await deps.db.events.findByDeskCode(body.eventCode);
    if (!event) {
      throw new ApiError(
        401,
        'INVALID_CREDENTIALS',
        'Anlass-Code oder Desk-Passwort ungültig.',
      );
    }
    const ok = await verifyPassword(body.password, event.sharedDesk.passwordHash);
    if (!ok) {
      throw new ApiError(
        401,
        'INVALID_CREDENTIALS',
        'Anlass-Code oder Desk-Passwort ungültig.',
      );
    }

    const jwt = await signSessionToken(
      {
        typ: 'desk',
        eventId: event._id,
        tokenVersion: event.sharedDesk.tokenVersion,
      },
      deps.config.SESSION_SECRET,
    );
    setSessionCookie(reply, jwt, isProd);
    reply.header('Location', '/api/desk-sessions/current');
    return reply.code(201).send({
      eventId: event._id,
      eventName: event.name,
    });
  });

  // DELETE /api/desk-sessions/current
  app.delete('/api/desk-sessions/current', async (_request, reply) => {
    clearSessionCookie(reply, isProd);
    return reply.code(204).send();
  });

  // GET /api/desk/event — Desk Event Hub (UI-10)
  app.get('/api/desk/event', async (request) => {
    const event = await requireDeskEvent(request, deps);
    const tours = await deps.db.tournaments.listByEventId(event._id);
    const publishedTours = tours.filter((t) => t.schedulePublished);
    return buildPublicEventSnapshotPayload(event, publishedTours);
  });

  // GET /api/desk/tournaments/:tournamentId — Live Scorekeeper / Speaker view
  app.get<{ Params: { tournamentId: string } }>(
    '/api/desk/tournaments/:tournamentId',
    async (request) => {
      const tour = await deps.db.tournaments.findById(
        request.params.tournamentId,
      );
      if (!tour) {
        throw new ApiError(404, 'NOT_FOUND', 'Turnier nicht gefunden.');
      }
      const event = await requireDeskEvent(request, deps, tour.eventId);
      return buildDeskTournamentView(event, tour);
    },
  );

  // PATCH /api/desk/tournaments/:tournamentId/rounds/:roundIndex (UC-17)
  app.patch<{ Params: { tournamentId: string; roundIndex: string } }>(
    '/api/desk/tournaments/:tournamentId/rounds/:roundIndex',
    async (request) => {
      const tour = await deps.db.tournaments.findById(
        request.params.tournamentId,
      );
      if (!tour) {
        throw new ApiError(404, 'NOT_FOUND', 'Turnier nicht gefunden.');
      }
      const event = await requireDeskEvent(request, deps, tour.eventId);
      if (
        !tour.schedulePublished ||
        event.cancelled ||
        tour.cancelled ||
        tour.registrationStatus === 'FINISHED' ||
        tour.registrationStatus === 'CANCELLED'
      ) {
        throw new ApiError(
          409,
          'INVALID_STATE_TRANSITION',
          'Dieses Turnier ist für den Resultatdienst nicht aktiv.',
        );
      }
      const body = parseWithSchema(deskRoundTransitionBodySchema, request.body);

      const roundIdx = Number.parseInt(request.params.roundIndex, 10);
      const rounds = buildTournamentRounds(tour.matches);
      const activeIdx = getActiveRoundIndex(tour as unknown as Tournament);

      if (
        Number.isNaN(roundIdx) ||
        roundIdx < 0 ||
        roundIdx >= rounds.length ||
        roundIdx !== activeIdx
      ) {
        throw new ApiError(
          409,
          'ROUND_LOCKED',
          'Nur die aktuell aktive Runde kann gestartet oder abgeschlossen werden.',
        );
      }

      const currentRound = rounds[activeIdx];
      const idsInRound = new Set(currentRound.matches.map((m) => m.id));
      let nextMatches = tour.matches;
      let nextActiveIdx = activeIdx;

      if (body.status === 'LIVE') {
        const hasKnockoutOrPlacement = currentRound.matches.some(
          (m) => m.stage !== 'GROUP',
        );
        if (hasKnockoutOrPlacement) {
          const { groupStandings } = computeTournamentStandings(tour);
          if (groupStandings.some((gs) => gs.hasUnresolvedTie)) {
            throw new ApiError(
              409,
              'INVALID_STATE_TRANSITION',
              'Unentschiedene Gruppenrangliste muss zuerst vom Organisator aufgelöst werden.',
            );
          }
        }
        nextMatches = tour.matches.map((m) =>
          idsInRound.has(m.id) && m.status === 'SCHEDULED'
            ? {
                ...m,
                status: 'LIVE' as const,
                regularScore: m.regularScore ?? { home: 0, away: 0 },
              }
            : m,
        );
      } else {
        // COMPLETED: require all matches in round done before advancing cursor
        if (!currentRound.matches.every((m) => isMatchDone(m))) {
          throw new ApiError(
            409,
            'INVALID_STATE_TRANSITION',
            'Zuerst müssen alle Spiele dieser Runde beendet werden.',
          );
        }
        nextActiveIdx = Math.min(activeIdx + 1, rounds.length - 1);
      }

      const draft: TournamentDoc = {
        ...tour,
        matches: nextMatches,
        activeRoundIndex: nextActiveIdx,
      };
      const nextRegStatus = deriveStatusForDoc(event, draft);
      const updated = (await deps.db.tournaments.update(tour._id, {
        matches: nextMatches,
        activeRoundIndex: nextActiveIdx,
        registrationStatus: nextRegStatus,
        updatedAt: new Date().toISOString(),
      }))!;

      await deps.snapshots.publishTournament(updated._id);
      if (nextRegStatus !== tour.registrationStatus) {
        await deps.snapshots.publishEvent(event._id);
        await deps.snapshots.publishDirectory();
      }

      return buildDeskTournamentView(event, updated);
    },
  );

  // PATCH /api/desk/tournaments/:tournamentId/matches/:matchId (UC-17, UC-18; round-locked)
  app.patch<{ Params: { tournamentId: string; matchId: string } }>(
    '/api/desk/tournaments/:tournamentId/matches/:matchId',
    async (request) => {
      const tour = await deps.db.tournaments.findById(
        request.params.tournamentId,
      );
      if (!tour) {
        throw new ApiError(404, 'NOT_FOUND', 'Turnier nicht gefunden.');
      }
      const event = await requireDeskEvent(request, deps, tour.eventId);
      if (
        !tour.schedulePublished ||
        event.cancelled ||
        tour.cancelled ||
        tour.registrationStatus === 'FINISHED' ||
        tour.registrationStatus === 'CANCELLED'
      ) {
        throw new ApiError(
          409,
          'INVALID_STATE_TRANSITION',
          !tour.schedulePublished
            ? 'Der Spielplan wurde noch nicht veröffentlicht.'
            : 'Dieses Turnier ist für den Resultatdienst nicht aktiv.',
        );
      }
      const body = parseWithSchema(deskMatchUpdateBodySchema, request.body);

      const match = tour.matches.find((m) => m.id === request.params.matchId);
      if (!match) {
        throw new ApiError(404, 'NOT_FOUND', 'Spiel nicht gefunden.');
      }
      if (match.status === 'FORFEITED') {
        throw new ApiError(
          409,
          'INVALID_STATE_TRANSITION',
          'Forfait-Spiele können nur durch den Organisator angepasst werden.',
        );
      }
      if (match.status === 'SCHEDULED') {
        throw new ApiError(
          409,
          'INVALID_STATE_TRANSITION',
          'Die Runde muss zuerst gestartet werden, bevor Resultate erfasst werden können.',
        );
      }

      // Enforce strict round lock for Scorekeeper
      if (!canScorekeeperEditMatch(tour as unknown as Tournament, match.id)) {
        throw new ApiError(
          409,
          'ROUND_LOCKED',
          'Vergangene oder abgeschlossene Runden sind für den Resultatdienst gesperrt.',
        );
      }

      const nextRegular =
        body.regularScore !== undefined
          ? body.regularScore
          : body.status === 'LIVE' && !match.regularScore
            ? { home: 0, away: 0 }
            : match.regularScore;

      const nextPenalty =
        body.penaltyScore === null
          ? undefined
          : body.penaltyScore !== undefined
            ? body.penaltyScore
            : nextRegular && nextRegular.home !== nextRegular.away
              ? undefined
              : match.penaltyScore;

      const nextStatus = body.status ?? match.status;
      const candidateMatch = {
        ...match,
        status: nextStatus,
        regularScore: nextRegular,
        penaltyScore: nextPenalty,
      };

      if (nextStatus === 'FINISHED' && !canFinishMatch(candidateMatch)) {
        throw new ApiError(
          409,
          'PENALTY_SCORE_REQUIRED',
          'Unentschieden in Final-/Platzierungsspiel: Bitte eindeutiges Penalty-Resultat erfassen.',
        );
      }

      const nextMatches = tour.matches.map((m) =>
        m.id === match.id ? candidateMatch : m,
      );
      const draft: TournamentDoc = { ...tour, matches: nextMatches };
      const nextRegStatus = deriveStatusForDoc(event, draft);

      const updated = (await deps.db.tournaments.update(tour._id, {
        matches: nextMatches,
        registrationStatus: nextRegStatus,
        updatedAt: new Date().toISOString(),
      }))!;

      await deps.snapshots.publishTournament(updated._id);
      if (nextRegStatus !== tour.registrationStatus) {
        await deps.snapshots.publishEvent(event._id);
        await deps.snapshots.publishDirectory();
      }

      return buildDeskTournamentView(event, updated);
    },
  );

  // GET /api/desk/tournaments/:tournamentId/rosters — Speaker Read-Only (UC-21; ZERO DOB!)
  app.get<{ Params: { tournamentId: string } }>(
    '/api/desk/tournaments/:tournamentId/rosters',
    async (request) => {
      const tour = await deps.db.tournaments.findById(
        request.params.tournamentId,
      );
      if (!tour) {
        throw new ApiError(404, 'NOT_FOUND', 'Turnier nicht gefunden.');
      }
      const event = await requireDeskEvent(request, deps, tour.eventId);

      if (!rosterEnabled(event, tour)) {
        return { playerListRequired: false, items: [] };
      }

      const regs = await deps.db.registrations.listByTournamentId(tour._id);
      const activeRegs = regs.filter((r) =>
        isActiveConfirmedRegistration(r.status),
      );
      const scheduledTeamIdByRegId = new Map<string, string>();
      for (const team of tour.teams) {
        scheduledTeamIdByRegId.set(team.registrationId ?? team.id, team.id);
      }

      return {
        playerListRequired: true,
        items: activeRegs.map((r) => ({
          teamId: scheduledTeamIdByRegId.get(r._id) ?? r._id,
          teamName: r.teamName,
          players: [...r.players]
            .sort((a, b) => a.jerseyNumber - b.jerseyNumber)
            .map((p) => ({
              id: p.id,
              firstName: p.firstName,
              lastName: p.lastName,
              jerseyNumber: p.jerseyNumber,
              // dateOfBirth is STRICTLY omitted for Speaker privacy
            })),
        })),
      };
    },
  );
}
