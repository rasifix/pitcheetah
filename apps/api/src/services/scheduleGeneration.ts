import { generateTournamentSchedule } from '@pitcheetah/shared/domain/schedule';
import type { Team } from '@pitcheetah/shared';
import type { ApiDatabase, EventDoc, TournamentDoc } from '../db/types.js';
import { syncTournamentFromRegistrations } from './domainSync.js';

export async function generateTournamentScheduleDraft(
  db: ApiDatabase,
  event: EventDoc,
  tournament: TournamentDoc,
): Promise<TournamentDoc> {
  const synced = await syncTournamentFromRegistrations(db, event, tournament);
  const slotPrefix = `${synced._id}-slot-`;
  const assignedTeams = synced.teams.filter(
    (team) => Boolean(team.registrationId) || !team.id.startsWith(slotPrefix),
  );
  const teamSlotCount = Math.max(2, synced.maxTeams, assignedTeams.length);
  const domainTeams: Team[] = Array.from(
    { length: teamSlotCount },
    (_, index) => {
      const assignedTeam = assignedTeams[index];
      return {
        id: `${slotPrefix}${String(index + 1).padStart(3, '0')}`,
        name: assignedTeam?.name ?? `Team ${index + 1}`,
        clubName: assignedTeam?.clubName ?? '',
        groupId: '',
        players: [],
      };
    },
  );
  const groupCount = Math.min(
    Math.max(1, synced.groupCount),
    Math.max(1, Math.floor(teamSlotCount / 2)),
  );
  const generated = generateTournamentSchedule({
    tournamentId: synced._id,
    startTime: synced.startTime || '09:00',
    playTimeMinutes: synced.playTimeMinutes,
    pauseMinutes: synced.pauseMinutes,
    fieldCount: synced.fieldCount,
    groupCount,
    playingMode: synced.playingMode,
    includeLowerPlacementGames: synced.includeLowerPlacementGames,
    teams: domainTeams,
  });

  const groupByTeamId = new Map<string, string>();
  for (const group of generated.groups) {
    for (const teamId of group.teamIds) groupByTeamId.set(teamId, group.id);
  }
  const nextTeams = domainTeams.map((team, index) => {
    const assignedTeam = assignedTeams[index];
    const registrationId = assignedTeam?.registrationId ??
      (assignedTeam && !assignedTeam.id.startsWith(slotPrefix)
        ? assignedTeam.id
        : undefined);
    return {
      id: team.id,
      name: team.name,
      clubName: team.clubName,
      groupId: groupByTeamId.get(team.id) ?? '',
      ...(registrationId ? { registrationId } : {}),
    };
  });

  const updated = await db.tournaments.update(synced._id, {
    teams: nextTeams,
    groups: generated.groups,
    matches: generated.matches,
    activeRoundIndex: 0,
    updatedAt: new Date().toISOString(),
  });
  const saved = updated ?? {
    ...synced,
    teams: nextTeams,
    groups: generated.groups,
    matches: generated.matches,
    activeRoundIndex: 0,
  };
  return syncTournamentFromRegistrations(db, event, saved);
}

export async function ensureTournamentSchedule(
  db: ApiDatabase,
  event: EventDoc,
  tournament: TournamentDoc,
): Promise<TournamentDoc> {
  return tournament.matches.length > 0
    ? tournament
    : generateTournamentScheduleDraft(db, event, tournament);
}
