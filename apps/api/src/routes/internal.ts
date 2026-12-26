import { timingSafeEqual } from 'node:crypto';
import type { FastifyInstance } from 'fastify';
import { createRemoteJWKSet, jwtVerify } from 'jose';
import { getCancelledTournamentPurgeDate, getEventDataPurgeDate } from '@pitcheetah/shared';
import { ApiError } from '../lib/errors.js';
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
    expectedServiceAccount?: string;
    keyOrJwks?: OidcVerifyKey;
  },
): Promise<boolean> {
  try {
    const keySource = options.keyOrJwks ?? googleJwks;
    const { payload } = await jwtVerify(token, keySource as never, {
      issuer: GOOGLE_OIDC_ISSUERS,
      audience: options.audience,
    });

    if (options.expectedServiceAccount) {
      const email =
        typeof payload.email === 'string' ? payload.email.toLowerCase() : '';
      if (
        payload.email_verified !== true ||
        email !== options.expectedServiceAccount.toLowerCase()
      ) {
        return false;
      }
    }
    return true;
  } catch {
    return false;
  }
}

async function isAuthorizedInternalJob(
  bearer: string,
  deps: RouteDeps,
): Promise<boolean> {
  if (!bearer) return false;
  if (isMatchingSecret(bearer, deps.config.INTERNAL_JOB_SECRET)) {
    return true;
  }
  if (deps.verifyInternalOidcToken) {
    return deps.verifyInternalOidcToken(bearer);
  }
  if (deps.config.INTERNAL_JOB_OIDC_AUDIENCE) {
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

    const events = await deps.db.events.listAll();
    let eventsPurged = 0;
    let tournamentsPurged = 0;
    let registrationsDeleted = 0;
    let snapshotsDeleted = 0;
    let snapshotsChanged = false;

    for (const ev of events) {
      const purgeDate = getEventDataPurgeDate(ev.endDate);
      if (purgeDate && purgeDate <= todayIso) {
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
        for (const tournament of eventTournaments) await deps.db.tournaments.delete(tournament._id);
        await deps.db.events.delete(ev._id);
        eventsPurged++;
        tournamentsPurged += eventTournaments.length;
        snapshotsDeleted += eventTournaments.length + (ev.published ? 1 : 0);
        snapshotsChanged = true;
        continue;
      }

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
        await deps.db.tournaments.delete(tournament._id);
        tournamentsPurged++;
        snapshotsDeleted++;
        snapshotsChanged = true;
        if (ev.published) await deps.snapshots.publishEvent(ev._id);
      }
    }

    if (snapshotsChanged) await deps.snapshots.publishDirectory();

    return reply.code(201).send({
      executedAt,
      eventsPurged,
      tournamentsPurged,
      registrationsDeleted,
      snapshotsDeleted,
    });
  });
}
