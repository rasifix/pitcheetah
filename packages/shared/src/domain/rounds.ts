import type { Match, ResolvedMatch, Tournament } from './types.js';

export interface TournamentRound<M extends Match = ResolvedMatch> {
  roundIndex: number; // 0-based
  roundNumber: number; // 1-based
  kickoffTime: string;
  matches: M[];
}

export interface FieldSpeakerSnapshot {
  fieldNumber: number;
  currentMatch?: ResolvedMatch;
  nextMatch?: ResolvedMatch;
}

export function isMatchDone(match: Match): boolean {
  return match.status === 'FINISHED' || match.status === 'FORFEITED';
}

/**
 * Groups matches chronologically by kickoffTime into synchronized Tournament Rounds.
 * Matches within each round are ordered by fieldNumber ascending.
 */
export function buildTournamentRounds<M extends Match>(
  matches: M[],
): TournamentRound<M>[] {
  const map = new Map<string, M[]>();
  for (const m of matches) {
    const bucket = map.get(m.kickoffTime) ?? [];
    bucket.push(m);
    map.set(m.kickoffTime, bucket);
  }

  const sortedTimes = [...map.keys()].sort((a, b) => a.localeCompare(b));
  return sortedTimes.map((kickoffTime, roundIndex) => ({
    roundIndex,
    roundNumber: roundIndex + 1,
    kickoffTime,
    matches: (map.get(kickoffTime) ?? []).sort(
      (a, b) => a.fieldNumber - b.fieldNumber,
    ),
  }));
}

/**
 * Resolves the active round index for a tournament.
 * Uses the explicit `activeRoundIndex` when set; otherwise derives the first round
 * that still has LIVE or SCHEDULED matches (or the final round if all finished).
 */
export function getActiveRoundIndex(
  tournament: Pick<Tournament, 'activeRoundIndex' | 'matches'>,
): number {
  const rounds = buildTournamentRounds(tournament.matches);
  if (rounds.length === 0) return 0;

  if (
    tournament.activeRoundIndex !== undefined &&
    tournament.activeRoundIndex >= 0 &&
    tournament.activeRoundIndex < rounds.length
  ) {
    return tournament.activeRoundIndex;
  }

  const liveIdx = rounds.findIndex((r) =>
    r.matches.some((m) => m.status === 'LIVE'),
  );
  if (liveIdx !== -1) return liveIdx;

  const scheduledIdx = rounds.findIndex((r) =>
    r.matches.some((m) => m.status === 'SCHEDULED'),
  );
  if (scheduledIdx !== -1) return scheduledIdx;

  return rounds.length - 1;
}

/**
 * Enforces the Score Lock Invariant (UC-17):
 * Scorekeeper may only edit matches belonging to the currently active round,
 * and NEVER any match from a previous round once the round has advanced / next round started.
 */
export function canScorekeeperEditMatch(
  tournament: Pick<Tournament, 'activeRoundIndex' | 'matches'> & {
    registrationStatus?: Tournament['registrationStatus'];
  },
  matchId: string,
): boolean {
  if (
    tournament.registrationStatus === 'FINISHED' ||
    tournament.registrationStatus === 'CANCELLED'
  ) {
    return false;
  }
  const rounds = buildTournamentRounds(tournament.matches);
  const activeIdx = getActiveRoundIndex(tournament);
  const matchRoundIdx = rounds.findIndex((r) =>
    r.matches.some((m) => m.id === matchId),
  );
  if (matchRoundIdx === -1 || matchRoundIdx !== activeIdx) return false;
  const match = rounds[matchRoundIdx].matches.find((m) => m.id === matchId);
  if (!match || match.status === 'FORFEITED') return false;
  return true;
}

/**
 * Builds the focused per-field snapshot for the Speaker Console (UI-12):
 * For each numbered field (1..fieldCount), returns the current round's match on that field
 * and the next upcoming match on that same field.
 */
export function getFieldSnapshotsForSpeaker(
  tournament: Pick<Tournament, 'fieldCount' | 'activeRoundIndex' | 'matches'>,
  resolvedMatches: ResolvedMatch[],
): FieldSpeakerSnapshot[] {
  const rounds = buildTournamentRounds(resolvedMatches);
  const activeIdx = getActiveRoundIndex(tournament);
  const currentRound = rounds[activeIdx];
  const futureRounds = rounds.slice(activeIdx + 1);

  return Array.from({ length: tournament.fieldCount }, (_, i) => {
    const fieldNumber = i + 1;
    const currentMatch = currentRound?.matches.find(
      (m) => m.fieldNumber === fieldNumber,
    );
    const nextMatch = futureRounds
      .flatMap((r) => r.matches)
      .find((m) => m.fieldNumber === fieldNumber);

    return {
      fieldNumber,
      currentMatch,
      nextMatch,
    };
  });
}
