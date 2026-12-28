import {
  getFieldSnapshotsForSpeaker,
  isMatchDone,
} from '@pitcheetah/shared/domain/rounds';
import type {
  Group,
  ResolvedMatch,
  SlotSource,
  SpeakerPlayer,
} from '@pitcheetah/shared/domain/types';
import { projectDeskRounds } from '../../api/projections';
import type { DeskRostersDto, DeskTournamentViewDto } from '../../api/types';

export type SpeakerMatchFilter = 'all' | 'past' | 'upcoming';

export function selectSpeakerView(
  deskData: DeskTournamentViewDto,
  formatSlotPlaceholder: (slot: SlotSource, groups: Group[]) => string,
) {
  const base = projectDeskRounds(deskData, formatSlotPlaceholder);
  const activeTournament = deskData.tournament;
  const { resolvedMatches, currentRoundMatches } = base;
  const fieldSnapshots = getFieldSnapshotsForSpeaker(
    activeTournament,
    resolvedMatches,
  );
  const liveCount = currentRoundMatches.filter(
    (m) => m.status === 'LIVE',
  ).length;
  const hasLiveGroupMatch = resolvedMatches.some(
    (m) => m.stage === 'GROUP' && m.status === 'LIVE',
  );
  const earliestNextKickoff = fieldSnapshots
    .map((f) => f.nextMatch?.kickoffTime)
    .filter((time): time is string => Boolean(time))
    .sort((a, b) => a.localeCompare(b))[0];

  const pastMatches = resolvedMatches.filter((m) => isMatchDone(m));
  const upcomingMatches = resolvedMatches.filter(
    (m) => m.status === 'SCHEDULED' || m.status === 'LIVE',
  );

  return {
    ...base,
    fieldSnapshots,
    liveCount,
    hasLiveGroupMatch,
    earliestNextKickoff,
    pastMatches,
    upcomingMatches,
  };
}

export function filterSpeakerMatches(
  matchFilter: SpeakerMatchFilter,
  resolvedMatches: ResolvedMatch[],
  pastMatches: ResolvedMatch[],
  upcomingMatches: ResolvedMatch[],
): ResolvedMatch[] {
  if (matchFilter === 'past') return [...pastMatches].reverse();
  if (matchFilter === 'upcoming') return upcomingMatches;
  return resolvedMatches;
}

export function selectSpeakerRoster(
  deskData: DeskTournamentViewDto,
  rosters: DeskRostersDto | undefined,
  rosterTeamId: string | null,
): { selectedTeamName?: string; players: SpeakerPlayer[] } {
  if (!rosterTeamId) return { players: [] };
  const team = deskData.tournament.teams.find((tm) => tm.id === rosterTeamId);
  const players =
    rosters?.items.find((r) => r.teamId === rosterTeamId)?.players ?? [];
  return { selectedTeamName: team?.name, players };
}
