import type { Group, Match, PlayingMode, SlotSource, Team, Tournament } from './types.js';

function addMinutesToTime(hhmm: string, minutesToAdd: number): string {
  const [hStr, mStr] = hhmm.split(':');
  const total =
    Number.parseInt(hStr, 10) * 60 + Number.parseInt(mStr, 10) + minutesToAdd;
  const hours = Math.floor(total / 60) % 24;
  const mins = total % 60;
  return `${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')}`;
}

export function generateRoundRobinPairings(
  teamIds: string[],
): Array<[string, string]> {
  const list = [...teamIds];
  if (list.length % 2 === 1) {
    list.push('__BYE__');
  }

  const rounds: Array<Array<[string, string]>> = [];
  const n = list.length;

  for (let r = 0; r < n - 1; r++) {
    const roundPairs: Array<[string, string]> = [];
    for (let i = 0; i < n / 2; i++) {
      const home = list[i];
      const away = list[n - 1 - i];
      if (home !== '__BYE__' && away !== '__BYE__') {
        roundPairs.push(r % 2 === 0 ? [home, away] : [away, home]);
      }
    }
    rounds.push(roundPairs);
    const fixed = list[0];
    const rotated = [fixed, list[n - 1], ...list.slice(1, n - 1)];
    for (let i = 0; i < n; i++) list[i] = rotated[i];
  }

  return rounds.flat();
}

export interface ScheduleGeneratorInput {
  tournamentId: string;
  startTime: string;
  playTimeMinutes: number;
  pauseMinutes: number;
  fieldCount: number;
  groupCount: number;
  playingMode: PlayingMode;
  includeLowerPlacementGames: boolean;
  teams: Team[];
}

export interface GeneratedSchedule {
  groups: Group[];
  matches: Match[];
}

interface PendingPostMatch {
  id: string;
  stage: Match['stage'];
  placementRank?: number;
  homeSlot: SlotSource;
  awaySlot: SlotSource;
}

export function generateScheduleForGroups(
  input: Omit<ScheduleGeneratorInput, 'groupCount' | 'teams'>,
  groups: Group[],
): GeneratedSchedule {
  const {
    tournamentId,
    startTime,
    playTimeMinutes,
    pauseMinutes,
    fieldCount,
    playingMode,
    includeLowerPlacementGames,
  } = input;

  const groupCount = groups.length;

  // Interleave round-robin matches across groups so teams get maximum rest
  const perGroupQueue = groups.map((group) => ({
    groupId: group.id,
    pairs: generateRoundRobinPairings(group.teamIds),
  }));

  const unscheduledGroupMatches: Array<{
    groupId: string;
    homeId: string;
    awayId: string;
  }> = [];

  let remaining = true;
  while (remaining) {
    remaining = false;
    for (const q of perGroupQueue) {
      const pair = q.pairs.shift();
      if (pair) {
        remaining = true;
        unscheduledGroupMatches.push({
          groupId: q.groupId,
          homeId: pair[0],
          awayId: pair[1],
        });
      }
    }
  }

  // Assign time slots & numbered fields while minimizing back-to-back team games
  const slotLength = playTimeMinutes + pauseMinutes;
  const matches: Match[] = [];
  const pool = [...unscheduledGroupMatches];
  let slotIndex = 0;
  let lastSlotTeams = new Set<string>();
  let matchSeq = 1;

  while (pool.length > 0) {
    const currentSlotTeams = new Set<string>();
    const kickoffTime = addMinutesToTime(startTime, slotIndex * slotLength);

    for (let field = 1; field <= fieldCount && pool.length > 0; field++) {
      let chosenIndex = pool.findIndex(
        (m) =>
          !currentSlotTeams.has(m.homeId) &&
          !currentSlotTeams.has(m.awayId) &&
          !lastSlotTeams.has(m.homeId) &&
          !lastSlotTeams.has(m.awayId),
      );

      if (chosenIndex === -1) {
        chosenIndex = pool.findIndex(
          (m) =>
            !currentSlotTeams.has(m.homeId) && !currentSlotTeams.has(m.awayId),
        );
      }

      if (chosenIndex === -1) break;

      const [picked] = pool.splice(chosenIndex, 1);
      currentSlotTeams.add(picked.homeId);
      currentSlotTeams.add(picked.awayId);

      matches.push({
        id: `${tournamentId}-m-${matchSeq++}`,
        tournamentId,
        stage: 'GROUP',
        groupId: picked.groupId,
        fieldNumber: field,
        kickoffTime,
        homeSlot: { type: 'TEAM', teamId: picked.homeId },
        awaySlot: { type: 'TEAM', teamId: picked.awayId },
        status: 'SCHEDULED',
      });
    }

    lastSlotTeams = currentSlotTeams;
    slotIndex += 1;
  }

  /**
   * Schedules a wave of independent post-group matches in parallel across available fields.
   */
  const pushWave = (wave: PendingPostMatch[]) => {
    if (wave.length === 0) return;
    let fieldCursor = 1;
    for (const item of wave) {
      matches.push({
        id: item.id,
        tournamentId,
        stage: item.stage,
        placementRank: item.placementRank,
        fieldNumber: fieldCursor,
        kickoffTime: addMinutesToTime(startTime, slotIndex * slotLength),
        homeSlot: item.homeSlot,
        awaySlot: item.awaySlot,
        status: 'SCHEDULED',
      });
      if (fieldCursor < fieldCount) {
        fieldCursor += 1;
      } else {
        fieldCursor = 1;
        slotIndex += 1;
      }
    }
    if (fieldCursor > 1) {
      slotIndex += 1;
    }
  };

  // ---- Post-Group Stage Generation ----
  if (groupCount === 1 && playingMode === 'GROUP_AND_PLACEMENT') {
    const pairs = Math.floor(groups[0].teamIds.length / 2);
    const wave: PendingPostMatch[] = [];
    for (let idx = pairs; idx >= 1; idx--) {
      const rankHigh = idx * 2 - 1;
      const rankLow = idx * 2;
      wave.push({
        id: `${tournamentId}-m-p${rankHigh}`,
        stage:
          rankHigh === 1
            ? 'FINAL'
            : rankHigh === 3
              ? 'THIRD_PLACE'
              : 'PLACEMENT',
        placementRank: rankHigh,
        homeSlot: { type: 'GROUP_RANK', groupId: groups[0].id, rank: rankHigh },
        awaySlot: { type: 'GROUP_RANK', groupId: groups[0].id, rank: rankLow },
      });
    }
    pushWave(wave);
  } else if (groupCount === 2 && playingMode === 'GROUP_AND_PLACEMENT') {
    const maxRank = Math.min(groups[0].teamIds.length, groups[1].teamIds.length);
    const wave: PendingPostMatch[] = [];
    for (let r = maxRank; r >= 1; r--) {
      wave.push({
        id: `${tournamentId}-m-p${r * 2 - 1}`,
        stage: r === 1 ? 'FINAL' : r === 2 ? 'THIRD_PLACE' : 'PLACEMENT',
        placementRank: r * 2 - 1,
        homeSlot: { type: 'GROUP_RANK', groupId: groups[0].id, rank: r },
        awaySlot: { type: 'GROUP_RANK', groupId: groups[1].id, rank: r },
      });
    }
    pushWave(wave);
  } else if (
    groupCount === 2 &&
    (playingMode === 'GROUP_AND_KNOCKOUT' ||
      playingMode === 'GROUP_AND_KNOCKOUT_PLACEMENT')
  ) {
    const withPlacement = playingMode === 'GROUP_AND_KNOCKOUT_PLACEMENT';
    const maxRank = Math.min(
      groups[0].teamIds.length,
      groups[1].teamIds.length,
    );

    if (withPlacement && maxRank >= 4) {
      // Full 12-match KO bracket for 2 groups (≥ 4 teams/group):
      // 4 Quarterfinals (1A-4B, 2A-3B, 3A-2B, 4A-1B)
      // + 2 Consolation Semifinals (Verlierer-Halbfinal: L VF1-L VF4, L VF2-L VF3)
      // + 2 Semifinals (W VF1-W VF3, W VF2-W VF4)
      // + 7th/8th & 5th/6th in parallel + 3rd Place & Final = 12 KO matches!
      const qf1Id = `${tournamentId}-m-qf1`;
      const qf2Id = `${tournamentId}-m-qf2`;
      const qf3Id = `${tournamentId}-m-qf3`;
      const qf4Id = `${tournamentId}-m-qf4`;
      const csf1Id = `${tournamentId}-m-csf1`;
      const csf2Id = `${tournamentId}-m-csf2`;
      const sf1Id = `${tournamentId}-m-sf1`;
      const sf2Id = `${tournamentId}-m-sf2`;

      // Wave 1: Quarterfinals (VF1..VF4)
      pushWave([
        {
          id: qf1Id,
          stage: 'QUARTERFINAL',
          homeSlot: { type: 'GROUP_RANK', groupId: groups[0].id, rank: 1 },
          awaySlot: { type: 'GROUP_RANK', groupId: groups[1].id, rank: 4 },
        },
        {
          id: qf2Id,
          stage: 'QUARTERFINAL',
          homeSlot: { type: 'GROUP_RANK', groupId: groups[0].id, rank: 2 },
          awaySlot: { type: 'GROUP_RANK', groupId: groups[1].id, rank: 3 },
        },
        {
          id: qf3Id,
          stage: 'QUARTERFINAL',
          homeSlot: { type: 'GROUP_RANK', groupId: groups[0].id, rank: 3 },
          awaySlot: { type: 'GROUP_RANK', groupId: groups[1].id, rank: 2 },
        },
        {
          id: qf4Id,
          stage: 'QUARTERFINAL',
          homeSlot: { type: 'GROUP_RANK', groupId: groups[0].id, rank: 4 },
          awaySlot: { type: 'GROUP_RANK', groupId: groups[1].id, rank: 1 },
        },
      ]);

      // Wave 2: Verlierer-Halbfinals + Halbfinals
      pushWave([
        {
          id: csf1Id,
          stage: 'CONSOLATION_SEMI',
          homeSlot: { type: 'MATCH_LOSER', matchId: qf1Id },
          awaySlot: { type: 'MATCH_LOSER', matchId: qf4Id },
        },
        {
          id: csf2Id,
          stage: 'CONSOLATION_SEMI',
          homeSlot: { type: 'MATCH_LOSER', matchId: qf2Id },
          awaySlot: { type: 'MATCH_LOSER', matchId: qf3Id },
        },
        {
          id: sf1Id,
          stage: 'SEMIFINAL',
          homeSlot: { type: 'MATCH_WINNER', matchId: qf1Id },
          awaySlot: { type: 'MATCH_WINNER', matchId: qf3Id },
        },
        {
          id: sf2Id,
          stage: 'SEMIFINAL',
          homeSlot: { type: 'MATCH_WINNER', matchId: qf2Id },
          awaySlot: { type: 'MATCH_WINNER', matchId: qf4Id },
        },
      ]);

      // Optional extra placement matches if > 4 teams per group (9th/10th, etc.)
      if (maxRank >= 5) {
        const extraLower: PendingPostMatch[] = [];
        for (let r = maxRank; r >= 5; r--) {
          extraLower.push({
            id: `${tournamentId}-m-p${r * 2 - 1}`,
            stage: 'PLACEMENT',
            placementRank: r * 2 - 1,
            homeSlot: { type: 'GROUP_RANK', groupId: groups[0].id, rank: r },
            awaySlot: { type: 'GROUP_RANK', groupId: groups[1].id, rank: r },
          });
        }
        pushWave(extraLower);
      }

      // Wave 3: 7th/8th & 5th/6th in parallel
      pushWave([
        {
          id: `${tournamentId}-m-p7`,
          stage: 'PLACEMENT',
          placementRank: 7,
          homeSlot: { type: 'MATCH_LOSER', matchId: csf1Id },
          awaySlot: { type: 'MATCH_LOSER', matchId: csf2Id },
        },
        {
          id: `${tournamentId}-m-p5`,
          stage: 'PLACEMENT',
          placementRank: 5,
          homeSlot: { type: 'MATCH_WINNER', matchId: csf1Id },
          awaySlot: { type: 'MATCH_WINNER', matchId: csf2Id },
        },
      ]);

      // Wave 4: Final (Field 1) & 3rd Place (Field 2)
      const thirdMatch: PendingPostMatch = {
        id: `${tournamentId}-m-third`,
        stage: 'THIRD_PLACE',
        homeSlot: { type: 'MATCH_LOSER', matchId: sf1Id },
        awaySlot: { type: 'MATCH_LOSER', matchId: sf2Id },
      };
      const finalMatch: PendingPostMatch = {
        id: `${tournamentId}-m-final`,
        stage: 'FINAL',
        homeSlot: { type: 'MATCH_WINNER', matchId: sf1Id },
        awaySlot: { type: 'MATCH_WINNER', matchId: sf2Id },
      };
      pushWave(fieldCount >= 2 ? [finalMatch, thirdMatch] : [thirdMatch, finalMatch]);
    } else {
      const sf1Id = `${tournamentId}-m-sf1`;
      const sf2Id = `${tournamentId}-m-sf2`;

      // Wave 1: Semifinals
      pushWave([
        {
          id: sf1Id,
          stage: 'SEMIFINAL',
          homeSlot: { type: 'GROUP_RANK', groupId: groups[0].id, rank: 1 },
          awaySlot: { type: 'GROUP_RANK', groupId: groups[1].id, rank: 2 },
        },
        {
          id: sf2Id,
          stage: 'SEMIFINAL',
          homeSlot: { type: 'GROUP_RANK', groupId: groups[1].id, rank: 1 },
          awaySlot: { type: 'GROUP_RANK', groupId: groups[0].id, rank: 2 },
        },
      ]);

      // Wave 2: Lower placement games (e.g. 5th/6th for 2 groups of 3, or optional under GROUP_AND_KNOCKOUT)
      if (withPlacement || includeLowerPlacementGames) {
        const lowerWave: PendingPostMatch[] = [];
        for (let r = maxRank; r >= 3; r--) {
          lowerWave.push({
            id: `${tournamentId}-m-p${r * 2 - 1}`,
            stage: 'PLACEMENT',
            placementRank: r * 2 - 1,
            homeSlot: { type: 'GROUP_RANK', groupId: groups[0].id, rank: r },
            awaySlot: { type: 'GROUP_RANK', groupId: groups[1].id, rank: r },
          });
        }
        pushWave(lowerWave);
      }

      // Wave 3: 3rd Place (Loser HF1 vs Loser HF2) + Final
      const finalWave: PendingPostMatch[] = [];
      if (withPlacement || includeLowerPlacementGames) {
        finalWave.push({
          id: `${tournamentId}-m-third`,
          stage: 'THIRD_PLACE',
          homeSlot: { type: 'MATCH_LOSER', matchId: sf1Id },
          awaySlot: { type: 'MATCH_LOSER', matchId: sf2Id },
        });
      }
      finalWave.push({
        id: `${tournamentId}-m-final`,
        stage: 'FINAL',
        homeSlot: { type: 'MATCH_WINNER', matchId: sf1Id },
        awaySlot: { type: 'MATCH_WINNER', matchId: sf2Id },
      });
      // Put Final on Field 1 when running parallel with 3rd Place
      if (finalWave.length === 2 && fieldCount >= 2) {
        pushWave([finalWave[1], finalWave[0]]);
      } else {
        pushWave(finalWave);
      }
    }
  } else if (
    groupCount === 3 &&
    (playingMode === 'GROUP_AND_KNOCKOUT' ||
      playingMode === 'GROUP_AND_KNOCKOUT_PLACEMENT')
  ) {
    const withPlacement = playingMode === 'GROUP_AND_KNOCKOUT_PLACEMENT';
    const sf1Id = `${tournamentId}-m-sf1`;
    const sf2Id = `${tournamentId}-m-sf2`;

    // Wave 1: Semifinals (1A vs Best 2nd, 1B vs 1C)
    pushWave([
      {
        id: sf1Id,
        stage: 'SEMIFINAL',
        homeSlot: { type: 'GROUP_RANK', groupId: groups[0].id, rank: 1 },
        awaySlot: { type: 'BEST_GROUP_RANK', rank: 2, order: 1 },
      },
      {
        id: sf2Id,
        stage: 'SEMIFINAL',
        homeSlot: { type: 'GROUP_RANK', groupId: groups[1].id, rank: 1 },
        awaySlot: { type: 'GROUP_RANK', groupId: groups[2].id, rank: 1 },
      },
    ]);

    // Wave 2: Lower placement games for remaining 2nd & 3rd placed teams
    if (withPlacement) {
      const lowerWave: PendingPostMatch[] = [
        {
          id: `${tournamentId}-m-p5`,
          stage: 'PLACEMENT',
          placementRank: 5,
          homeSlot: { type: 'BEST_GROUP_RANK', rank: 2, order: 2 },
          awaySlot: { type: 'BEST_GROUP_RANK', rank: 2, order: 3 },
        },
      ];
      const minGroupLen = Math.min(...groups.map((g) => g.teamIds.length));
      if (minGroupLen >= 3) {
        lowerWave.push({
          id: `${tournamentId}-m-p7`,
          stage: 'PLACEMENT',
          placementRank: 7,
          homeSlot: { type: 'BEST_GROUP_RANK', rank: 3, order: 1 },
          awaySlot: { type: 'BEST_GROUP_RANK', rank: 3, order: 2 },
        });
      }
      pushWave(lowerWave);
    }

    // Wave 3: 3rd Place (Loser HF1 vs Loser HF2) + Final
    if (withPlacement) {
      pushWave([
        {
          id: `${tournamentId}-m-final`,
          stage: 'FINAL',
          homeSlot: { type: 'MATCH_WINNER', matchId: sf1Id },
          awaySlot: { type: 'MATCH_WINNER', matchId: sf2Id },
        },
        {
          id: `${tournamentId}-m-third`,
          stage: 'THIRD_PLACE',
          homeSlot: { type: 'MATCH_LOSER', matchId: sf1Id },
          awaySlot: { type: 'MATCH_LOSER', matchId: sf2Id },
        },
      ]);
    } else {
      pushWave([
        {
          id: `${tournamentId}-m-final`,
          stage: 'FINAL',
          homeSlot: { type: 'MATCH_WINNER', matchId: sf1Id },
          awaySlot: { type: 'MATCH_WINNER', matchId: sf2Id },
        },
      ]);
    }
  } else if (
    groupCount === 4 &&
    (playingMode === 'GROUP_AND_KNOCKOUT' ||
      playingMode === 'GROUP_AND_KNOCKOUT_PLACEMENT')
  ) {
    const withPlacement = playingMode === 'GROUP_AND_KNOCKOUT_PLACEMENT';
    const qf1Id = `${tournamentId}-m-qf1`;
    const qf2Id = `${tournamentId}-m-qf2`;
    const qf3Id = `${tournamentId}-m-qf3`;
    const qf4Id = `${tournamentId}-m-qf4`;
    const sf1Id = `${tournamentId}-m-sf1`;
    const sf2Id = `${tournamentId}-m-sf2`;
    const csf1Id = `${tournamentId}-m-csf1`;
    const csf2Id = `${tournamentId}-m-csf2`;

    // Quarterfinals: VF1 (1A-2B), VF2 (1C-2D), VF3 (1B-2A), VF4 (1D-2C)
    pushWave([
      {
        id: qf1Id,
        stage: 'QUARTERFINAL',
        homeSlot: { type: 'GROUP_RANK', groupId: groups[0].id, rank: 1 },
        awaySlot: { type: 'GROUP_RANK', groupId: groups[1].id, rank: 2 },
      },
      {
        id: qf2Id,
        stage: 'QUARTERFINAL',
        homeSlot: { type: 'GROUP_RANK', groupId: groups[2].id, rank: 1 },
        awaySlot: { type: 'GROUP_RANK', groupId: groups[3].id, rank: 2 },
      },
      {
        id: qf3Id,
        stage: 'QUARTERFINAL',
        homeSlot: { type: 'GROUP_RANK', groupId: groups[1].id, rank: 1 },
        awaySlot: { type: 'GROUP_RANK', groupId: groups[0].id, rank: 2 },
      },
      {
        id: qf4Id,
        stage: 'QUARTERFINAL',
        homeSlot: { type: 'GROUP_RANK', groupId: groups[3].id, rank: 1 },
        awaySlot: { type: 'GROUP_RANK', groupId: groups[2].id, rank: 2 },
      },
    ]);

    // Semifinals + Classification Semifinals (Verlierer VF1-VF4, Verlierer VF2-VF3)
    const semiWave: PendingPostMatch[] = [
      {
        id: sf1Id,
        stage: 'SEMIFINAL',
        homeSlot: { type: 'MATCH_WINNER', matchId: qf1Id },
        awaySlot: { type: 'MATCH_WINNER', matchId: qf2Id },
      },
      {
        id: sf2Id,
        stage: 'SEMIFINAL',
        homeSlot: { type: 'MATCH_WINNER', matchId: qf3Id },
        awaySlot: { type: 'MATCH_WINNER', matchId: qf4Id },
      },
    ];

    if (withPlacement) {
      semiWave.push(
        {
          id: csf1Id,
          stage: 'CONSOLATION_SEMI',
          homeSlot: { type: 'MATCH_LOSER', matchId: qf1Id },
          awaySlot: { type: 'MATCH_LOSER', matchId: qf4Id },
        },
        {
          id: csf2Id,
          stage: 'CONSOLATION_SEMI',
          homeSlot: { type: 'MATCH_LOSER', matchId: qf2Id },
          awaySlot: { type: 'MATCH_LOSER', matchId: qf3Id },
        },
      );
    }
    pushWave(semiWave);

    // Placement Matches: 7th/8th and 5th/6th in parallel
    if (withPlacement) {
      pushWave([
        {
          id: `${tournamentId}-m-p7`,
          stage: 'PLACEMENT',
          placementRank: 7,
          homeSlot: { type: 'MATCH_LOSER', matchId: csf1Id },
          awaySlot: { type: 'MATCH_LOSER', matchId: csf2Id },
        },
        {
          id: `${tournamentId}-m-p5`,
          stage: 'PLACEMENT',
          placementRank: 5,
          homeSlot: { type: 'MATCH_WINNER', matchId: csf1Id },
          awaySlot: { type: 'MATCH_WINNER', matchId: csf2Id },
        },
      ]);
    }

    // 3rd Place (Verlierer HF1 vs Verlierer HF2) + Final
    if (withPlacement) {
      pushWave([
        {
          id: `${tournamentId}-m-final`,
          stage: 'FINAL',
          homeSlot: { type: 'MATCH_WINNER', matchId: sf1Id },
          awaySlot: { type: 'MATCH_WINNER', matchId: sf2Id },
        },
        {
          id: `${tournamentId}-m-third`,
          stage: 'THIRD_PLACE',
          homeSlot: { type: 'MATCH_LOSER', matchId: sf1Id },
          awaySlot: { type: 'MATCH_LOSER', matchId: sf2Id },
        },
      ]);
    } else {
      pushWave([
        {
          id: `${tournamentId}-m-final`,
          stage: 'FINAL',
          homeSlot: { type: 'MATCH_WINNER', matchId: sf1Id },
          awaySlot: { type: 'MATCH_WINNER', matchId: sf2Id },
        },
      ]);
    }
  }

  return { groups, matches };
}

export function createEmptyGroups(
  tournamentId: string,
  groupCount: number,
): Group[] {
  const letters = ['A', 'B', 'C', 'D'];
  const count = Math.max(1, groupCount);
  return Array.from({ length: count }, (_, idx) => ({
    id: `${tournamentId}-grp-${letters[idx] ?? idx + 1}`,
    name: letters[idx] ?? String(idx + 1),
    teamIds: [],
  }));
}

export function generateTournamentSchedule(
  input: ScheduleGeneratorInput,
): GeneratedSchedule {
  const { tournamentId, groupCount, teams } = input;
  const groups = createEmptyGroups(tournamentId, groupCount);

  teams.forEach((team, idx) => {
    const targetGroup = groups[idx % groupCount];
    targetGroup.teamIds.push(team.id);
  });

  return generateScheduleForGroups(input, groups);
}

export function moveTeamBetweenGroups(
  groups: Group[],
  teamId: string,
  targetGroupId: string,
  targetIndex?: number,
): Group[] {
  return groups.map((g) => {
    const without = g.teamIds.filter((id) => id !== teamId);
    if (g.id === targetGroupId) {
      if (targetIndex === undefined) {
        return {
          ...g,
          teamIds: [...without, teamId],
          manualRankOrder: undefined,
        };
      }
      const clamped = Math.max(0, Math.min(without.length, targetIndex));
      const nextIds = [...without];
      nextIds.splice(clamped, 0, teamId);
      return { ...g, teamIds: nextIds, manualRankOrder: undefined };
    }
    return { ...g, teamIds: without, manualRankOrder: undefined };
  });
}

/**
 * Swaps two teams' exact group slots in one step:
 * - Works across different groups (A[1] <-> B[2])
 * - Works within the same group (A[0] <-> A[3])
 * - Works between an unassigned team and a seated team (unassigned replaces seated team's slot)
 */
export function swapTeamsInGroups(
  groups: Group[],
  teamIdA: string,
  teamIdB: string,
): Group[] {
  if (!teamIdA || !teamIdB || teamIdA === teamIdB) return groups;
  return groups.map((g) => {
    const hasA = g.teamIds.includes(teamIdA);
    const hasB = g.teamIds.includes(teamIdB);
    if (!hasA && !hasB) return g;
    return {
      ...g,
      teamIds: g.teamIds.map((id) =>
        id === teamIdA ? teamIdB : id === teamIdB ? teamIdA : id,
      ),
      manualRankOrder: undefined,
    };
  });
}

export interface PreviewScheduleResult {
  teams: Team[];
  groups: Group[];
  matches: Match[];
  estimatedEndTime: string;
  totalDurationMinutes: number;
}

/**
 * Generates a live schedule preview even when 0 teams are registered yet,
 * filling open slots up to `maxTeams` with placeholder names ("Team 1", "Team 2", ...).
 */
export function generatePreviewSchedule(
  config: Pick<
    Tournament,
    | 'id'
    | 'startTime'
    | 'maxTeams'
    | 'groupCount'
    | 'fieldCount'
    | 'playingMode'
    | 'includeLowerPlacementGames'
    | 'playTimeMinutes'
    | 'pauseMinutes'
  >,
  confirmedTeams: Team[] = [],
): PreviewScheduleResult {
  const targetCount = Math.max(2, config.maxTeams, confirmedTeams.length);
  const previewTeams: Team[] = [...confirmedTeams];
  for (let i = previewTeams.length + 1; i <= targetCount; i++) {
    previewTeams.push({
      id: `${config.id}-placeholder-${i}`,
      name: `Team ${i}`,
      clubName: '',
      groupId: '',
      players: [],
    });
  }

  const effectiveGroups = Math.min(
    Math.max(1, config.groupCount),
    Math.max(1, Math.floor(previewTeams.length / 2)),
  );

  const effectiveStartTime =
    config.startTime && config.startTime.includes(':')
      ? config.startTime
      : '00:00';

  const generated = generateTournamentSchedule({
    tournamentId: config.id,
    startTime: effectiveStartTime,
    playTimeMinutes: config.playTimeMinutes,
    pauseMinutes: config.pauseMinutes,
    fieldCount: Math.max(1, config.fieldCount),
    groupCount: effectiveGroups,
    playingMode: config.playingMode,
    includeLowerPlacementGames: config.includeLowerPlacementGames,
    teams: previewTeams,
  });

  const teamsWithGroup = previewTeams.map((tm) => {
    const grp = generated.groups.find((g) => g.teamIds.includes(tm.id));
    return { ...tm, groupId: grp?.id ?? '' };
  });

  const lastKickoff =
    generated.matches[generated.matches.length - 1]?.kickoffTime ??
    effectiveStartTime;
  const estimatedEndTime = addMinutesToTime(
    lastKickoff,
    config.playTimeMinutes,
  );

  const startMins = parseHHMM(effectiveStartTime);
  const lastKickoffMins = parseHHMM(lastKickoff);
  const rawDiff =
    lastKickoffMins >= startMins
      ? lastKickoffMins - startMins
      : lastKickoffMins + 24 * 60 - startMins;
  const totalDurationMinutes =
    generated.matches.length > 0 ? rawDiff + config.playTimeMinutes : 0;

  return {
    teams: teamsWithGroup,
    groups: generated.groups,
    matches: generated.matches,
    estimatedEndTime,
    totalDurationMinutes,
  };
}

export const MIN_TEAM_PLAYTIME_MINUTES = 50;
export const MAX_TEAM_PRESENCE_MINUTES = 180; // 3 hours

export interface TournamentTimeGuidelines {
  minMatchesPerTeam: number;
  minPlayTimeMinutes: number;
  maxPresenceMinutes: number;
  isPlayTimeTooShort: boolean;
  isPresenceTimeTooLong: boolean;
  hasWarning: boolean;
}

function parseHHMM(hhmm: string): number {
  const [h, m] = hhmm.split(':').map((v) => Number.parseInt(v, 10));
  return (Number.isNaN(h) ? 0 : h) * 60 + (Number.isNaN(m) ? 0 : m);
}

/**
 * Evaluates youth tournament planning guidelines for a tournament (or preview config):
 * - Every team should play at least 50 minutes total (`minPlayTimeMinutes >= 50`).
 * - A team's venue presence time should not exceed 3 hours (`maxPresenceMinutes <= 180`).
 */
export function evaluateTournamentTimeGuidelines(
  config: Pick<
    Tournament,
    | 'id'
    | 'startTime'
    | 'maxTeams'
    | 'groupCount'
    | 'fieldCount'
    | 'playingMode'
    | 'includeLowerPlacementGames'
    | 'playTimeMinutes'
    | 'pauseMinutes'
  > & {
    groups?: Group[];
    matches?: Match[];
  },
): TournamentTimeGuidelines {
  const hasRealSchedule =
    Boolean(config.matches && config.matches.length > 0) &&
    Boolean(config.groups && config.groups.length > 0);

  const schedule = hasRealSchedule
    ? { groups: config.groups!, matches: config.matches! }
    : generatePreviewSchedule(config);

  const { groups, matches } = schedule;
  const postMatches = matches.filter((m) => m.stage !== 'GROUP');

  const slotReferencesMatch = (
    slot: SlotSource,
    matchId: string,
    outcome: 'WIN' | 'LOSS',
  ): boolean => {
    if (outcome === 'WIN') {
      return slot.type === 'MATCH_WINNER' && slot.matchId === matchId;
    }
    return slot.type === 'MATCH_LOSER' && slot.matchId === matchId;
  };

  const minSubsequentMatches = (
    matchId: string,
    outcome: 'WIN' | 'LOSS',
    depth = 0,
  ): number => {
    if (depth > 8) return 0;
    const nextMatch = postMatches.find(
      (m) =>
        slotReferencesMatch(m.homeSlot, matchId, outcome) ||
        slotReferencesMatch(m.awaySlot, matchId, outcome),
    );
    if (!nextMatch) return 0;
    return (
      1 +
      Math.min(
        minSubsequentMatches(nextMatch.id, 'WIN', depth + 1),
        minSubsequentMatches(nextMatch.id, 'LOSS', depth + 1),
      )
    );
  };

  let minMatchesPerTeam = Infinity;
  for (const grp of groups) {
    const groupSize = grp.teamIds.length;
    const groupMatches = Math.max(0, groupSize - 1);
    for (let rank = 1; rank <= groupSize; rank++) {
      const entryMatches = postMatches.filter(
        (m) =>
          (m.homeSlot.type === 'GROUP_RANK' &&
            m.homeSlot.groupId === grp.id &&
            m.homeSlot.rank === rank) ||
          (m.awaySlot.type === 'GROUP_RANK' &&
            m.awaySlot.groupId === grp.id &&
            m.awaySlot.rank === rank),
      );
      let postCount = 0;
      for (const em of entryMatches) {
        postCount +=
          1 +
          Math.min(
            minSubsequentMatches(em.id, 'WIN'),
            minSubsequentMatches(em.id, 'LOSS'),
          );
      }
      minMatchesPerTeam = Math.min(minMatchesPerTeam, groupMatches + postCount);
    }
  }
  if (!Number.isFinite(minMatchesPerTeam)) {
    minMatchesPerTeam = 0;
  }

  let maxPresenceMinutes = 0;
  if (matches.length > 0) {
    if (postMatches.length === 0) {
      // Group stage only: exact max presence per team from their first kickoff to their last whistle
      const teamIds = groups.flatMap((g) => g.teamIds);
      for (const tid of teamIds) {
        const teamMatches = matches.filter(
          (m) =>
            (m.homeSlot.type === 'TEAM' && m.homeSlot.teamId === tid) ||
            (m.awaySlot.type === 'TEAM' && m.awaySlot.teamId === tid),
        );
        if (teamMatches.length === 0) continue;
        const firstStart = Math.min(
          ...teamMatches.map((m) => parseHHMM(m.kickoffTime)),
        );
        const lastEnd = Math.max(
          ...teamMatches.map(
            (m) => parseHHMM(m.kickoffTime) + config.playTimeMinutes,
          ),
        );
        maxPresenceMinutes = Math.max(maxPresenceMinutes, lastEnd - firstStart);
      }
    } else {
      // Knockout/placement: any team may start in the opening slot and play through to the final whistle
      const firstStart = Math.min(
        ...matches.map((m) => parseHHMM(m.kickoffTime)),
      );
      const lastEnd = Math.max(
        ...matches.map((m) => parseHHMM(m.kickoffTime) + config.playTimeMinutes),
      );
      maxPresenceMinutes = Math.max(0, lastEnd - firstStart);
    }
  }

  const minPlayTimeMinutes = minMatchesPerTeam * config.playTimeMinutes;
  const isPlayTimeTooShort = minPlayTimeMinutes < MIN_TEAM_PLAYTIME_MINUTES;
  const isPresenceTimeTooLong = maxPresenceMinutes > MAX_TEAM_PRESENCE_MINUTES;

  return {
    minMatchesPerTeam,
    minPlayTimeMinutes,
    maxPresenceMinutes,
    isPlayTimeTooShort,
    isPresenceTimeTooLong,
    hasWarning: isPlayTimeTooShort || isPresenceTimeTooLong,
  };
}
