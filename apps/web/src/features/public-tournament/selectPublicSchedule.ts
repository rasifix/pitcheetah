import type { ResolvedMatch } from '@pitcheetah/shared';
import type { PublicTournamentSnapshotDto } from '../../api/types';

export function selectPublicSchedule(
  snapshot: PublicTournamentSnapshotDto,
  resolvedMatches: ResolvedMatch[],
  selectedTeamId: string,
) {
  const filteredMatches =
    selectedTeamId === 'ALL'
      ? resolvedMatches
      : resolvedMatches.filter(
          (match) =>
            match.homeTeamId === selectedTeamId ||
            match.awayTeamId === selectedTeamId,
        );
  const nextMatch =
    selectedTeamId === 'ALL'
      ? undefined
      : filteredMatches.find(
          (match) => match.status === 'LIVE' || match.status === 'SCHEDULED',
        );
  const groupMatches = filteredMatches.filter(
    (match) => match.stage === 'GROUP',
  );
  const knockoutMatches = filteredMatches.filter(
    (match) => match.stage !== 'GROUP',
  );
  const teamIds = new Set(snapshot.teams.map((team) => team.id));

  return {
    filteredMatches,
    nextMatch,
    groupMatches,
    knockoutMatches,
    hasTeam: (teamId: string) => teamIds.has(teamId),
  };
}
