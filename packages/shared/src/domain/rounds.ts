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
 * True once at least one match has been started (LIVE or FINISHED).
 * Distinct from pre-kickoff FORFEITED matches (e.g. matchday NO_SHOW before Round 1 starts).
 */
export function hasTournamentMatchesStarted(
  matches: ReadonlyArray<Pick<Match, 'status'>>,
): boolean {
  return matches.some((m) => m.status === 'LIVE' || m.status === 'FINISHED');
}

const swissDateFormatter = new Intl.DateTimeFormat('sv-SE', {
  timeZone: 'Europe/Zurich',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

export function getZurichDateIso(now: Date = new Date()): string {
  return swissDateFormatter.format(now);
}

/**
 * Shows the Matchday control tab only on or after match day (Europe/Zurich),
 * or once matches have already started/finished so Organizers can adjust results afterwards.
 */
export function isTournamentMatchdayVisible(
  tournament: {
    date?: string;
    matches: ReadonlyArray<Pick<Match, 'status'>>;
  },
  now: Date = new Date(),
): boolean {
  if (hasTournamentMatchesStarted(tournament.matches)) return true;
  if (!tournament.date) return false;
  return getZurichDateIso(now) >= tournament.date;
}

/**
 * Organizer single-match forfeit / team NO_SHOW guard (UC-20):
 * Allowed once schedule is published (and tournament is not cancelled), including on matchday before Round 1 starts.
 */
export function canOrganizerForfeitMatch(tournament: {
  schedulePublished: boolean;
  cancelled?: boolean;
  registrationStatus?: Tournament['registrationStatus'];
}): boolean {
  return (
    Boolean(tournament.schedulePublished) &&
    !tournament.cancelled &&
    tournament.registrationStatus !== 'CANCELLED'
  );
}

/**
 * Organizer result/status override guard (UI-20):
 * Allowed only once the schedule is published AND the tournament has started (LIVE or FINISHED, including afterwards).
 */
export function canOrganizerModifyMatchResults(tournament: {
  schedulePublished: boolean;
  cancelled?: boolean;
  registrationStatus?: Tournament['registrationStatus'];
  matches: ReadonlyArray<Pick<Match, 'status'>>;
}): boolean {
  return (
    canOrganizerForfeitMatch(tournament) &&
    hasTournamentMatchesStarted(tournament.matches)
  );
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
 * Enforces the Score Lock & Start Guard Invariants (UC-17):
 * Scorekeeper may only edit already-started matches (status !== SCHEDULED, not FORFEITED)
 * belonging to the currently active round while the tournament is not FINISHED/CANCELLED,
 * and NEVER any match from a previous round once the round has advanced.
 */
export function canScorekeeperEditMatch(
  tournament: Pick<Tournament, 'activeRoundIndex' | 'matches'> & {
    schedulePublished?: boolean;
    registrationStatus?: Tournament['registrationStatus'];
  },
  matchId: string,
): boolean {
  if (
    tournament.schedulePublished === false ||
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
  if (!match || match.status === 'SCHEDULED' || match.status === 'FORFEITED') {
    return false;
  }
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

/**
 * Returns only the next upcoming SCHEDULED match for each numbered field (1..fieldCount),
 * ordered by fieldNumber ascending. Matches further down the schedule are omitted.
 */
export function getNextScheduledMatchesPerField<M extends Match>(
  matches: ReadonlyArray<M>,
  fieldCount: number,
): M[] {
  const scheduled = [...matches]
    .filter((m) => m.status === 'SCHEDULED')
    .sort(
      (a, b) =>
        a.kickoffTime.localeCompare(b.kickoffTime) ||
        a.fieldNumber - b.fieldNumber,
    );

  const byField = new Map<number, M>();
  for (const match of scheduled) {
    if (
      match.fieldNumber >= 1 &&
      match.fieldNumber <= fieldCount &&
      !byField.has(match.fieldNumber)
    ) {
      byField.set(match.fieldNumber, match);
    }
  }

  return [...byField.values()].sort(
    (a, b) =>
      a.fieldNumber - b.fieldNumber ||
      a.kickoffTime.localeCompare(b.kickoffTime),
  );
}
