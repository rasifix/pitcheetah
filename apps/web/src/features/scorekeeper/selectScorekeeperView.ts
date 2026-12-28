import { isMatchDone } from '@pitcheetah/shared/domain/rounds';
import type { Group, SlotSource } from '@pitcheetah/shared/domain/types';
import { projectDeskRounds } from '../../api/projections';
import type { DeskTournamentViewDto } from '../../api/types';

export function selectScorekeeperView(
  deskData: DeskTournamentViewDto,
  formatSlotPlaceholder: (slot: SlotSource, groups: Group[]) => string,
) {
  const base = projectDeskRounds(deskData, formatSlotPlaceholder);
  const { standings, rounds, activeRoundIndex, currentRoundMatches } = base;
  const hasAnyUnresolvedTie = standings.some((g) => g.hasUnresolvedTie);
  const hasNextRound = activeRoundIndex < rounds.length - 1;
  const hasStartableMatches = currentRoundMatches.some(
    (m) => m.status === 'SCHEDULED' && Boolean(m.homeTeamId && m.awayTeamId),
  );
  const allCurrentRoundDone =
    currentRoundMatches.length > 0 &&
    currentRoundMatches.every((m) => isMatchDone(m));

  return {
    ...base,
    hasAnyUnresolvedTie,
    hasNextRound,
    hasStartableMatches,
    allCurrentRoundDone,
  };
}
