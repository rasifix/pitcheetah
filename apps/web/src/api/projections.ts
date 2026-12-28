import {
  buildTournamentRounds,
  getActiveRoundIndex,
  isMatchDone,
  type TournamentRound,
} from '@pitcheetah/shared/domain/rounds';
import {
  resolveTournamentMatches,
} from '@pitcheetah/shared/domain/standings';
import type {
  FinalRankingRow,
  Group,
  GroupStandingResult,
  Match,
  ResolvedMatch,
  SlotSource,
  Tournament,
} from '@pitcheetah/shared/domain/types';
import type {
  DeskTournamentViewDto,
  PublicTeamDto,
  PublicTournamentSnapshotDto,
} from './types';

/**
 * Resolves match display names (team names + knockout slot placeholders) for
 * both public snapshot DTOs and desk/organizer tournament DTOs.
 */
export function resolveDtoMatches(
  input: {
    teams: PublicTeamDto[];
    groups: Group[];
    matches: Match[];
  },
  groupStandings: GroupStandingResult[],
  formatSlotPlaceholder?: (slot: SlotSource, groups: Group[]) => string,
): ResolvedMatch[] {
  const shim = {
    teams: input.teams.map((tm) => ({ ...tm, players: [] })),
    groups: input.groups,
    matches: input.matches,
  } as unknown as Tournament;
  return resolveTournamentMatches(shim, groupStandings, formatSlotPlaceholder);
}

/**
 * Resolves public snapshot match labels and strips scores whenever public
 * score display is disabled for the tournament.
 */
export function resolvePublicSnapshotMatches(
  snapshot: PublicTournamentSnapshotDto,
  formatSlotPlaceholder?: (slot: SlotSource, groups: Group[]) => string,
): ResolvedMatch[] {
  const resolved = resolveDtoMatches(
    snapshot,
    snapshot.groupStandings ?? [],
    formatSlotPlaceholder,
  );
  if (snapshot.tournament.showScoresPublicly) return resolved;
  return resolved.map((match) => ({
    ...match,
    regularScore: undefined,
    penaltyScore: undefined,
  }));
}

export interface DeskRoundsProjection {
  standings: GroupStandingResult[];
  finalRankings: FinalRankingRow[];
  resolvedMatches: ResolvedMatch[];
  rounds: TournamentRound[];
  activeRoundIndex: number;
  currentRound: TournamentRound | undefined;
  nextRound: TournamentRound | undefined;
  currentRoundMatches: ResolvedMatch[];
  finishedCount: number;
  allRoundsFinished: boolean;
}

export function projectDeskRounds(
  deskData: DeskTournamentViewDto,
  formatSlotPlaceholder: (slot: SlotSource, groups: Group[]) => string,
): DeskRoundsProjection {
  const activeTournament = deskData.tournament;
  const standings = deskData.groupStandings;
  const resolvedMatches = resolveDtoMatches(
    activeTournament,
    standings,
    formatSlotPlaceholder,
  );
  const rounds = buildTournamentRounds(resolvedMatches);
  const activeRoundIndex = getActiveRoundIndex(activeTournament);
  const currentRound = rounds[activeRoundIndex];
  const nextRound = rounds[activeRoundIndex + 1];
  const currentRoundMatches = currentRound?.matches ?? [];
  const finishedCount = currentRoundMatches.filter((m) => isMatchDone(m)).length;
  const allRoundsFinished =
    rounds.length > 0 &&
    rounds.every((r) => r.matches.every((m) => isMatchDone(m)));

  return {
    standings,
    finalRankings: deskData.finalStandings,
    resolvedMatches,
    rounds,
    activeRoundIndex,
    currentRound,
    nextRound,
    currentRoundMatches,
    finishedCount,
    allRoundsFinished,
  };
}
