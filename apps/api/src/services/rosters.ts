import type { ApiDatabase, EventDoc, RegistrationDoc, TournamentDoc } from '../db/types.js';
import { ApiError } from '../lib/errors.js';
import { generateId } from '../lib/security.js';

export function rosterEnabled(event: EventDoc, tour: TournamentDoc): boolean {
  return tour.eventId === event._id && tour.playerListRequired &&
    !tour.rosterClosingId && !event.retentionPurgePending && !event.playerListsPurgePending && !event.playerListsPurgedAt;
}

export async function purgeEventPlayers(db: ApiDatabase, eventId: string): Promise<void> {
  // Fail closed even if the process stops partway through the bulk update.
  await db.events.update(eventId, { playerListsPurgePending: true });
  await db.registrations.clearPlayersForEvent(eventId, generateId('revision'));
  const now = new Date().toISOString();
  await db.events.update(eventId, {
    playerListsPurgePending: undefined, playerListsPurgedAt: now, updatedAt: now,
  });
}

export async function updateTournamentPolicy(
  db: ApiDatabase,
  tour: TournamentDoc,
  patch: Partial<Omit<TournamentDoc, '_id'>>,
): Promise<TournamentDoc> {
  const conflict = () => new ApiError(409, 'INVALID_STATE_TRANSITION', 'Das Turnier wurde geändert. Bitte neu laden.');
  if (patch.playerListRequired === undefined ||
      (patch.playerListRequired && tour.playerListRequired && !tour.rosterClosingId)) {
    const updated = await db.tournaments.update(tour._id, patch);
    if (!updated) throw conflict();
    return updated;
  }

  // Stop new writes, then invalidate in-flight saves, including saves of a
  // previously empty list. Only this operation may release its own barrier.
  const id = generateId('revision');
  if (!await db.tournaments.update(tour._id, { rosterClosingId: id })) throw conflict();
  try {
    await db.registrations.invalidateRosterWrites(tour._id, id);
    const registrations = await db.registrations.listByTournamentId(tour._id);
    if (registrations.some((reg) => reg.players.length > 0)) {
      throw new ApiError(409, 'INVALID_STATE_TRANSITION', 'Bitte lösche zuerst die bestehenden Spielerlisten.');
    }
    const updated = await db.tournaments.update(tour._id, { ...patch, rosterClosingId: undefined }, id);
    if (!updated) throw conflict();
    return updated;
  } catch (error) {
    await db.tournaments.update(tour._id, { rosterClosingId: undefined }, id);
    throw error;
  }
}

export async function savePlayers(
  db: ApiDatabase,
  reg: RegistrationDoc,
  event: EventDoc,
  tour: TournamentDoc,
  players: RegistrationDoc['players'],
): Promise<RegistrationDoc> {
  if (reg.eventId !== event._id || reg.tournamentId !== tour._id || !rosterEnabled(event, tour)) {
    throw new ApiError(409, 'PLAYER_LIST_DISABLED', 'Für dieses Turnier wird keine Spielerliste geführt.');
  }
  const updated = await db.registrations.update(reg._id, {
    players, updatedAt: new Date().toISOString(),
  }, {
    status: reg.status, trainerEmail: reg.trainerEmail, trainerEmailVerified: reg.trainerEmailVerified,
    submitterUserId: reg.submitterUserId, rosterRevision: reg.rosterRevision,
  });
  if (!updated) throw new ApiError(409, 'INVALID_STATE_TRANSITION', 'Anmeldung wurde geändert. Bitte neu laden.');
  return updated;
}
