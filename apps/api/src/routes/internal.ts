import { pruneObsoleteHandovers } from './accountDeletion.js';
import { timingSafeEqual } from 'node:crypto';
import type { FastifyInstance } from 'fastify';
import { createRemoteJWKSet, jwtVerify } from 'jose';
import {
  getCancelledTournamentPurgeDate,
  getEffectiveEventPurgeDate,
} from '@pitcheetah/shared';
import { purgeEventPlayers } from '../services/rosters.js';
import { ApiError } from '../lib/errors.js';
import { deleteEventShiftData } from '../services/domainSync.js';
import type { RouteDeps } from '../services/domainSync.js';

type OidcVerifyKey = Parameters<typeof jwtVerify>[1];

const GOOGLE_OIDC_ISSUERS = ['https://accounts.google.com', 'accounts.google.com'];
const googleJwks = createRemoteJWKSet(
  new URL('https://www.googleapis.com/oauth2/v3/certs'),
);

function isMatchingSecret(provided: string, expected: string): boolean {
  const a = Buffer.from(provided, 'utf8');
  const b = Buffer.from(expected, 'utf8');
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

export async function verifyGoogleOidcJwt(
  token: string,
  options: {
    audience: string;
    expectedServiceAccount: string;
    keyOrJwks?: OidcVerifyKey;
  },
): Promise<boolean> {
  try {
    const keySource = options.keyOrJwks ?? googleJwks;
    const { payload } = await jwtVerify(token, keySource as never, {
      issuer: GOOGLE_OIDC_ISSUERS,
      algorithms: ['RS256'],
      requiredClaims: ['exp', 'email', 'email_verified'],
      audience: options.audience,
    });

    return payload.email_verified === true && typeof payload.email === 'string' &&
      payload.email.toLowerCase() === options.expectedServiceAccount.toLowerCase();
  } catch {
    return false;
  }
}

async function isAuthorizedInternalJob(
  bearer: string,
  deps: RouteDeps,
): Promise<boolean> {
  if (!bearer) return false;
  if (deps.config.NODE_ENV !== 'production' && isMatchingSecret(bearer, deps.config.INTERNAL_JOB_SECRET)) {
    return true;
  }
  if (deps.verifyInternalOidcToken) {
    return deps.verifyInternalOidcToken(bearer);
  }
  if (deps.config.INTERNAL_JOB_OIDC_AUDIENCE && deps.config.INTERNAL_JOB_OIDC_SERVICE_ACCOUNT) {
    return verifyGoogleOidcJwt(bearer, {
      audience: deps.config.INTERNAL_JOB_OIDC_AUDIENCE,
      expectedServiceAccount: deps.config.INTERNAL_JOB_OIDC_SERVICE_ACCOUNT,
    });
  }
  return false;
}

export async function registerInternalRoutes(
  app: FastifyInstance,
  deps: RouteDeps,
): Promise<void> {
  // POST /api/internal/player-list-purges (Cloud Scheduler daily full retention purge)
  app.post('/api/internal/player-list-purges', async (request, reply) => {
    const authHeader = request.headers.authorization ?? '';
    const bearer = authHeader.startsWith('Bearer ')
      ? authHeader.slice('Bearer '.length).trim()
      : '';

    if (!(await isAuthorizedInternalJob(bearer, deps))) {
      throw new ApiError(401, 'UNAUTHORIZED', 'Ungültige Job-Authentifizierung.');
    }

    const now = new Date();
    const todayIso = now.toISOString().slice(0, 10);
    const executedAt = now.toISOString();

    await deps.db.rateLimits.purgeExpired(executedAt);
    await deps.db.shiftAssignments.deleteExpiredPending(executedAt);
    const events = await deps.db.events.listAll();
    let eventsPurged = 0;
    let tournamentsPurged = 0;
    let registrationsDeleted = 0;
    let snapshotsDeleted = 0;
    const failures: unknown[] = [];

    for (const ev of events) {
      try {
        const purgeDate = getEffectiveEventPurgeDate(
          ev.endDate,
          ev.cancelled ? (ev.cancelledAt ?? ev.updatedAt) : undefined,
        );
        if (ev.retentionPurgePending || (purgeDate && purgeDate <= todayIso)) {
          await deps.db.events.update(ev._id, { published: false, retentionPurgePending: true });
          const eventTournaments = await deps.db.tournaments.listByEventId(ev._id);
          const eventRegs = await deps.db.registrations.listByEventId(ev._id);
          await deps.snapshots.removeEvent(ev._id);
          for (const reg of eventRegs) {
            await deps.db.emailVerifications.deleteForTarget('TEAM_COACH', reg._id);
          }
          registrationsDeleted += await deps.db.registrations.deleteByEventId(ev._id);
          await deps.db.activityLogs.deleteByEventId(ev._id);
          await deps.db.organizerInvitations.deleteByEventId(ev._id);
          await deps.db.emailVerifications.deleteForTarget('EVENT_CONTACT', ev._id);
          await deps.db.surveyResponses.deleteByEventId(ev._id);
          await deps.db.surveyInvitations.deleteByEventId(ev._id);
          await deps.db.eventSurveys.deleteByEventId(ev._id);
          await deleteEventShiftData(deps.db, ev._id);
          for (const tournament of eventTournaments) await deps.db.tournaments.delete(tournament._id);
          await deps.db.events.delete(ev._id);
          eventsPurged++;
          tournamentsPurged += eventTournaments.length;
          snapshotsDeleted += eventTournaments.length + (ev.published ? 1 : 0);
          continue;
        }

        let syncEvent = ev.snapshotSyncPending;
        if (ev.playerListsPurgePending) await purgeEventPlayers(deps.db, ev._id);
        const eventTournaments = await deps.db.tournaments.listByEventId(ev._id);
        for (const tournament of eventTournaments) {
          if (tournament.registrationStatus !== 'CANCELLED') continue;
          const cancellationDate = tournament.cancelledAt ?? tournament.updatedAt;
          const tournamentPurgeDate = getCancelledTournamentPurgeDate(cancellationDate);
          if (!tournamentPurgeDate || tournamentPurgeDate > todayIso) continue;
          await deps.snapshots.removeTournament(tournament._id);
          const tourRegs = await deps.db.registrations.listByTournamentId(tournament._id);
          for (const reg of tourRegs) {
            await deps.db.emailVerifications.deleteForTarget('TEAM_COACH', reg._id);
          }
          registrationsDeleted += await deps.db.registrations.deleteByTournamentId(tournament._id);
          await deps.db.activityLogs.deleteByTournamentId(tournament._id);
          if (ev.published && !syncEvent) {
            await deps.db.events.update(ev._id, { snapshotSyncPending: true });
            syncEvent = true;
          }
          await deps.db.tournaments.delete(tournament._id);
          tournamentsPurged++;
          snapshotsDeleted++;
        }
        if (syncEvent) {
          // publishEvent removes snapshots for private events and rebuilds published parents.
          await deps.snapshots.publishEvent(ev._id);
          await deps.db.events.update(ev._id, { snapshotSyncPending: undefined });
        }
      } catch (error) {
        // Continue independent events but never acknowledge a partial purge.
        failures.push(error);
      }
    }

    try {
      await pruneObsoleteHandovers(deps, executedAt);
    } catch (error) {
      failures.push(error);
    }

    // A previous invocation may have deleted the last source record before
    // its directory upload failed. Retrying must repair that index too.
    await deps.snapshots.publishDirectory();
    if (failures.length) throw new AggregateError(failures, 'Retention purge incomplete');

    return reply.code(201).send({
      executedAt,
      eventsPurged,
      tournamentsPurged,
      registrationsDeleted,
      snapshotsDeleted,
    });
  });
}
