import {
  resolveTournamentMatches,
} from '@pitcheetah/shared/domain/standings';
import type {
  Group,
  GroupStandingResult,
  Match,
  ResolvedMatch,
  SlotSource,
  Tournament,
} from '@pitcheetah/shared/domain/types';
import type { PublicTeamDto } from './types';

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
