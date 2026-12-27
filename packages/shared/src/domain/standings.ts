import type {
  FinalRankingRow,
  Group,
  GroupStandingResult,
  Match,
  ResolvedMatch,
  SlotSource,
  StandingRow,
  Team,
  TiebreakerCriterion,
  Tournament,
} from './types.js';

interface TeamStats {
  teamId: string;
  teamName: string;
  clubName: string;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  goalsFor: number;
  goalsAgainst: number;
  goalDifference: number;
  points: number;
}

function isFinalizedMatch(match: Match): boolean {
  return (
    (match.status === 'FINISHED' || match.status === 'FORFEITED') &&
    match.regularScore !== undefined
  );
}

function isStandingsMatch(match: Match): boolean {
  return (
    (match.status === 'LIVE' ||
      match.status === 'FINISHED' ||
      match.status === 'FORFEITED') &&
    match.regularScore !== undefined
  );
}

function getTeamIdFromSlot(slot: SlotSource): string | undefined {
  return slot.type === 'TEAM' ? slot.teamId : undefined;
}

function computeStats(teams: Team[], matches: Match[]): Map<string, TeamStats> {
  const stats = new Map<string, TeamStats>();
  for (const team of teams) {
    stats.set(team.id, {
      teamId: team.id,
      teamName: team.name,
      clubName: team.clubName,
      played: 0,
      won: 0,
      drawn: 0,
      lost: 0,
      goalsFor: 0,
      goalsAgainst: 0,
      goalDifference: 0,
      points: 0,
    });
  }

  for (const match of matches) {
    if (!isStandingsMatch(match) || !match.regularScore) continue;
    const homeId = getTeamIdFromSlot(match.homeSlot);
    const awayId = getTeamIdFromSlot(match.awaySlot);
    if (!homeId || !awayId) continue;

    const home = stats.get(homeId);
    const away = stats.get(awayId);
    if (!home || !away) continue;

    const { home: hg, away: ag } = match.regularScore;
    home.played += 1;
    away.played += 1;
    home.goalsFor += hg;
    home.goalsAgainst += ag;
    away.goalsFor += ag;
    away.goalsAgainst += hg;

    if (hg > ag) {
      home.won += 1;
      home.points += 3;
      away.lost += 1;
    } else if (hg < ag) {
      away.won += 1;
      away.points += 3;
      home.lost += 1;
    } else {
      home.drawn += 1;
      away.drawn += 1;
      home.points += 1;
      away.points += 1;
    }

    home.goalDifference = home.goalsFor - home.goalsAgainst;
    away.goalDifference = away.goalsFor - away.goalsAgainst;
  }

  return stats;
}

function metricValue(stat: TeamStats, criterion: TiebreakerCriterion): number {
  switch (criterion) {
    case 'POINTS':
      return stat.points;
    case 'GOAL_DIFFERENCE':
      return stat.goalDifference;
    case 'GOALS_SCORED':
      return stat.goalsFor;
    case 'GOALS_CONCEDED':
      return -stat.goalsAgainst; // fewer conceded is better
    case 'HEAD_TO_HEAD':
      return 0;
  }
}

interface PartitionResult {
  buckets: TeamStats[][];
}

function partitionByTiebreakers(
  cohort: TeamStats[],
  criteria: TiebreakerCriterion[],
  groupMatches: Match[],
  teamsById: Map<string, Team>,
): PartitionResult {
  if (cohort.length <= 1 || criteria.length === 0) {
    return { buckets: [cohort] };
  }

  const [current, ...rest] = criteria;

  if (current === 'HEAD_TO_HEAD') {
    const cohortIds = new Set(cohort.map((c) => c.teamId));
    const h2hMatches = groupMatches.filter((m) => {
      const h = getTeamIdFromSlot(m.homeSlot);
      const a = getTeamIdFromSlot(m.awaySlot);
      return h && a && cohortIds.has(h) && cohortIds.has(a) && isStandingsMatch(m);
    });

    if (h2hMatches.length === 0) {
      return partitionByTiebreakers(cohort, rest, groupMatches, teamsById);
    }

    const cohortTeams = cohort
      .map((c) => teamsById.get(c.teamId))
      .filter((t): t is Team => Boolean(t));
    const miniStats = computeStats(cohortTeams, h2hMatches);

    const sorted = [...cohort].sort((a, b) => {
      const ma = miniStats.get(a.teamId)!;
      const mb = miniStats.get(b.teamId)!;
      if (mb.points !== ma.points) return mb.points - ma.points;
      if (mb.goalDifference !== ma.goalDifference) {
        return mb.goalDifference - ma.goalDifference;
      }
      return mb.goalsFor - ma.goalsFor;
    });

    const subBuckets: TeamStats[][] = [];
    for (const item of sorted) {
      const last = subBuckets[subBuckets.length - 1];
      if (!last) {
        subBuckets.push([item]);
      } else {
        const prev = miniStats.get(last[0].teamId)!;
        const curr = miniStats.get(item.teamId)!;
        const equal =
          prev.points === curr.points &&
          prev.goalDifference === curr.goalDifference &&
          prev.goalsFor === curr.goalsFor;
        if (equal) {
          last.push(item);
        } else {
          subBuckets.push([item]);
        }
      }
    }

    const finalBuckets: TeamStats[][] = [];
    for (const bucket of subBuckets) {
      if (bucket.length > 1) {
        finalBuckets.push(
          ...partitionByTiebreakers(bucket, rest, groupMatches, teamsById).buckets,
        );
      } else {
        finalBuckets.push(bucket);
      }
    }
    return { buckets: finalBuckets };
  }

  const sorted = [...cohort].sort(
    (a, b) => metricValue(b, current) - metricValue(a, current),
  );

  const subBuckets: TeamStats[][] = [];
  for (const item of sorted) {
    const last = subBuckets[subBuckets.length - 1];
    if (!last) {
      subBuckets.push([item]);
    } else if (metricValue(last[0], current) === metricValue(item, current)) {
      last.push(item);
    } else {
      subBuckets.push([item]);
    }
  }

  const finalBuckets: TeamStats[][] = [];
  for (const bucket of subBuckets) {
    if (bucket.length > 1) {
      finalBuckets.push(
        ...partitionByTiebreakers(bucket, rest, groupMatches, teamsById).buckets,
      );
    } else {
      finalBuckets.push(bucket);
    }
  }
  return { buckets: finalBuckets };
}

export function calculateGroupStandings(
  group: Group,
  teams: Team[],
  allMatches: Match[],
  tiebreakers: TiebreakerCriterion[],
): GroupStandingResult {
  const groupTeams = teams.filter((t) => group.teamIds.includes(t.id));
  const teamsById = new Map(groupTeams.map((t) => [t.id, t]));
  const groupMatches = allMatches.filter(
    (m) => m.stage === 'GROUP' && m.groupId === group.id,
  );

  const allMatchesFinished =
    groupMatches.length > 0 && groupMatches.every((m) => isFinalizedMatch(m));

  const statsMap = computeStats(groupTeams, groupMatches);
  const initialList = groupTeams.map((t) => statsMap.get(t.id)!);

  const criteria: TiebreakerCriterion[] =
    tiebreakers[0] === 'POINTS' ? tiebreakers : ['POINTS', ...tiebreakers];

  const { buckets } = partitionByTiebreakers(
    initialList,
    criteria,
    groupMatches,
    teamsById,
  );

  const manualOrder = group.manualRankOrder;
  const rows: StandingRow[] = [];
  let hasUnresolvedTie = false;
  let currentRank = 1;

  for (const bucket of buckets) {
    if (bucket.length === 1) {
      const s = bucket[0];
      rows.push({ ...s, rank: currentRank, isTiedUnresolved: false });
      currentRank += 1;
      continue;
    }

    const canApplyManualOrder =
      manualOrder &&
      bucket.every((item) => manualOrder.includes(item.teamId));

    if (canApplyManualOrder && manualOrder) {
      const ordered = [...bucket].sort(
        (a, b) => manualOrder.indexOf(a.teamId) - manualOrder.indexOf(b.teamId),
      );
      for (const s of ordered) {
        rows.push({ ...s, rank: currentRank, isTiedUnresolved: false });
        currentRank += 1;
      }
    } else {
      const unresolved = allMatchesFinished;
      if (unresolved) hasUnresolvedTie = true;
      const alphabetical = [...bucket].sort((a, b) =>
        a.teamName.localeCompare(b.teamName),
      );
      for (const s of alphabetical) {
        rows.push({ ...s, rank: currentRank, isTiedUnresolved: unresolved });
      }
      currentRank += bucket.length;
    }
  }

  return {
    groupId: group.id,
    groupName: group.name,
    rows,
    allMatchesFinished,
    hasUnresolvedTie,
  };
}

export function getMatchOutcome(
  match: Match,
  homeTeamId?: string,
  awayTeamId?: string,
): { winnerTeamId?: string; loserTeamId?: string } {
  if (!isFinalizedMatch(match) || !match.regularScore || !homeTeamId || !awayTeamId) {
    return {};
  }

  const { home, away } = match.regularScore;
  if (home > away) {
    return { winnerTeamId: homeTeamId, loserTeamId: awayTeamId };
  }
  if (away > home) {
    return { winnerTeamId: awayTeamId, loserTeamId: homeTeamId };
  }

  // Draw in regular time — check penalty shootout score
  if (match.penaltyScore && match.penaltyScore.home !== match.penaltyScore.away) {
    return match.penaltyScore.home > match.penaltyScore.away
      ? { winnerTeamId: homeTeamId, loserTeamId: awayTeamId }
      : { winnerTeamId: awayTeamId, loserTeamId: homeTeamId };
  }

  return {};
}

export function isKnockoutOrPlacementStage(match: Match): boolean {
  return match.stage !== 'GROUP';
}

export function canFinishMatch(match: Match): boolean {
  if (!match.regularScore) return false;
  if (!isKnockoutOrPlacementStage(match)) return true;

  if (match.regularScore.home !== match.regularScore.away) return true;
  return (
    match.penaltyScore !== undefined &&
    match.penaltyScore.home !== match.penaltyScore.away
  );
}

export function applyForfeitScore(
  match: Match,
  absentSide: 'HOME' | 'AWAY',
  forfeitRule: { winner: number; loser: number },
): Match {
  const regularScore =
    absentSide === 'HOME'
      ? { home: forfeitRule.loser, away: forfeitRule.winner }
      : { home: forfeitRule.winner, away: forfeitRule.loser };

  return {
    ...match,
    status: 'FORFEITED',
    forfeitedSide: absentSide,
    regularScore,
    penaltyScore: undefined,
  };
}

export function resolveTournamentMatches(
  tournament: Tournament,
  groupStandings: GroupStandingResult[],
  formatSlotPlaceholder?: (slot: SlotSource, groups: Group[]) => string,
): ResolvedMatch[] {
  const teamsById = new Map(tournament.teams.map((t) => [t.id, t]));
  const standingsByGroupId = new Map(groupStandings.map((g) => [g.groupId, g]));
  const resolvedById = new Map<string, ResolvedMatch>();

  const defaultPlaceholder = (slot: SlotSource): string => {
    if (formatSlotPlaceholder) return formatSlotPlaceholder(slot, tournament.groups);
    switch (slot.type) {
      case 'TEAM':
        return teamsById.get(slot.teamId)?.name ?? 'TBD';
      case 'GROUP_RANK': {
        const gName =
          tournament.groups.find((g) => g.id === slot.groupId)?.name ?? '?';
        return `${slot.rank}. Gr. ${gName}`;
      }
      case 'BEST_GROUP_RANK':
        return `${slot.order}. best ${slot.rank}.`;
      case 'MATCH_WINNER':
        return `W(${slot.matchId})`;
      case 'MATCH_LOSER':
        return `L(${slot.matchId})`;
    }
  };

  const resolveSlot = (
    slot: SlotSource,
  ): { teamId?: string; displayName: string } => {
    if (slot.type === 'TEAM') {
      const team = teamsById.get(slot.teamId);
      return { teamId: slot.teamId, displayName: team?.name ?? 'TBD' };
    }

    if (slot.type === 'GROUP_RANK') {
      const gs = standingsByGroupId.get(slot.groupId);
      if (gs && gs.allMatchesFinished && !gs.hasUnresolvedTie) {
        const row = gs.rows[slot.rank - 1];
        if (row) {
          return { teamId: row.teamId, displayName: row.teamName };
        }
      }
      return { displayName: defaultPlaceholder(slot) };
    }

    if (slot.type === 'BEST_GROUP_RANK') {
      const allReady =
        groupStandings.length > 0 &&
        groupStandings.every((g) => g.allMatchesFinished && !g.hasUnresolvedTie);
      if (allReady) {
        const candidates = groupStandings
          .map((g) => g.rows[slot.rank - 1])
          .filter((r): r is NonNullable<typeof r> => Boolean(r))
          .sort((a, b) => {
            if (b.points !== a.points) return b.points - a.points;
            if (b.goalDifference !== a.goalDifference) {
              return b.goalDifference - a.goalDifference;
            }
            return b.goalsFor - a.goalsFor;
          });
        const chosen = candidates[slot.order - 1];
        if (chosen) {
          return { teamId: chosen.teamId, displayName: chosen.teamName };
        }
      }
      return { displayName: defaultPlaceholder(slot) };
    }

    if (slot.type === 'MATCH_WINNER') {
      const prev = resolvedById.get(slot.matchId);
      if (prev?.winnerTeamId) {
        const team = teamsById.get(prev.winnerTeamId);
        return { teamId: prev.winnerTeamId, displayName: team?.name ?? 'TBD' };
      }
      return { displayName: defaultPlaceholder(slot) };
    }

    const prev = resolvedById.get(slot.matchId);
    if (prev?.loserTeamId) {
      const team = teamsById.get(prev.loserTeamId);
      return { teamId: prev.loserTeamId, displayName: team?.name ?? 'TBD' };
    }
    return { displayName: defaultPlaceholder(slot) };
  };

  const resolvedList: ResolvedMatch[] = [];
  for (const match of tournament.matches) {
    const home = resolveSlot(match.homeSlot);
    const away = resolveSlot(match.awaySlot);
    const outcome = getMatchOutcome(match, home.teamId, away.teamId);
    const resolved: ResolvedMatch = {
      ...match,
      homeTeamId: home.teamId,
      awayTeamId: away.teamId,
      homeDisplayName: home.displayName,
      awayDisplayName: away.displayName,
      winnerTeamId: outcome.winnerTeamId,
      loserTeamId: outcome.loserTeamId,
    };
    resolvedById.set(match.id, resolved);
    resolvedList.push(resolved);
  }

  return resolvedList;
}

export function isTournamentCompleted(matches: Match[]): boolean {
  return matches.length > 0 && matches.every((m) => isFinalizedMatch(m));
}

/**
 * Computes the overall Final Standings (Schlussrangliste) after final & placement matches:
 * - FINAL winner/loser -> ranks 1 & 2
 * - THIRD_PLACE winner/loser -> ranks 3 & 4
 * - PLACEMENT match (placementRank) winner/loser -> placementRank & placementRank + 1
 * - GROUP_ONLY (1 group) once finished -> group order 1..N
 * - Remaining teams (e.g. knockout without lower placement games) ranked underneath by group rank, points, GD, GF.
 */
export function calculateFinalRankings(
  tournament: Tournament,
  groupStandings: GroupStandingResult[],
  resolvedMatches: ResolvedMatch[],
): FinalRankingRow[] {
  const teamsById = new Map(tournament.teams.map((t) => [t.id, t]));
  const placedByRank = new Map<number, string>();
  const placedTeamIds = new Set<string>();

  const assignRank = (rank: number, teamId?: string) => {
    if (!teamId || placedTeamIds.has(teamId) || placedByRank.has(rank)) return;
    placedByRank.set(rank, teamId);
    placedTeamIds.add(teamId);
  };

  const postGroupMatches = resolvedMatches.filter((m) => m.stage !== 'GROUP');

  for (const m of postGroupMatches) {
    if (!m.winnerTeamId || !m.loserTeamId) continue;
    if (m.stage === 'FINAL') {
      assignRank(1, m.winnerTeamId);
      assignRank(2, m.loserTeamId);
    } else if (m.stage === 'THIRD_PLACE') {
      assignRank(3, m.winnerTeamId);
      assignRank(4, m.loserTeamId);
    } else if (m.stage === 'PLACEMENT' && m.placementRank) {
      assignRank(m.placementRank, m.winnerTeamId);
      assignRank(m.placementRank + 1, m.loserTeamId);
    }
  }

  const completed = isTournamentCompleted(resolvedMatches);

  // Single-group round-robin completed -> final standings = group table order
  if (
    completed &&
    postGroupMatches.length === 0 &&
    groupStandings.length === 1 &&
    !groupStandings[0].hasUnresolvedTie
  ) {
    groupStandings[0].rows.forEach((row, idx) => {
      assignRank(idx + 1, row.teamId);
    });
  }

  // If tournament is completed and any teams didn't have a placement game, fill remaining ranks cleanly
  if (completed && placedTeamIds.size > 0 && placedTeamIds.size < tournament.teams.length) {
    const remainingRows = groupStandings
      .flatMap((g) => g.rows)
      .filter((r) => !placedTeamIds.has(r.teamId))
      .sort((a, b) => {
        if (a.rank !== b.rank) return a.rank - b.rank;
        if (b.points !== a.points) return b.points - a.points;
        if (b.goalDifference !== a.goalDifference) {
          return b.goalDifference - a.goalDifference;
        }
        return b.goalsFor - a.goalsFor;
      });

    let cursor = 1;
    for (const r of remainingRows) {
      while (placedByRank.has(cursor)) cursor += 1;
      assignRank(cursor, r.teamId);
    }
  }

  return [...placedByRank.entries()]
    .sort((a, b) => a[0] - b[0])
    .map(([rank, teamId]) => {
      const team = teamsById.get(teamId);
      return {
        rank,
        teamId,
        teamName: team?.name ?? teamId,
        clubName: team?.clubName ?? '',
      };
    });
}
