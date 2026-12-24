import type { FastifyInstance } from 'fastify';
import { getCancelledTournamentPurgeDate, getEventDataPurgeDate } from '@pitcheetah/shared';
import { ApiError } from '../lib/errors.js';
import type { RouteDeps } from '../services/domainSync.js';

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

    // In production behind Cloud Run IAM, Cloud Scheduler supplies a verified OIDC token;
    // in dev/test (or defense-in-depth), we verify INTERNAL_JOB_SECRET.
    if (!bearer || bearer !== deps.config.INTERNAL_JOB_SECRET) {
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
        await deps.snapshots.removeEvent(ev._id);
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
