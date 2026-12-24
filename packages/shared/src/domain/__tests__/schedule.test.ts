import { describe, expect, it } from 'vitest';
import {
  evaluateTournamentTimeGuidelines,
  generatePreviewSchedule,
  generateTournamentSchedule,
} from '../schedule';
import type { Team } from '../types';

function makeTeams(count: number): Team[] {
  return Array.from({ length: count }, (_, idx) => ({
    id: `t-${idx + 1}`,
    name: `Team ${idx + 1}`,
    clubName: `Club ${idx + 1}`,
    groupId: '',
    players: [],
  }));
}

describe('schedule generator', () => {
  it('generates 12 KO matches for 2 groups (1A-4B, 2A-3B, 3A-2B, 4A-1B -> Verlierer-HF, HF, 7/8, 5/6, 3/4, Final)', () => {
    const result = generateTournamentSchedule({
      tournamentId: 'd7',
      startTime: '09:00',
      playTimeMinutes: 10,
      pauseMinutes: 2,
      fieldCount: 2,
      groupCount: 2,
      playingMode: 'GROUP_AND_KNOCKOUT_PLACEMENT',
      includeLowerPlacementGames: true,
      teams: makeTeams(8),
    });

    expect(result.groups).toHaveLength(2);
    expect(result.groups[0].teamIds).toHaveLength(4);
    expect(result.groups[1].teamIds).toHaveLength(4);

    // 12 group + 12 KO (4 QF + 2 Verlierer-HF + 2 HF + 7/8 + 5/6 + 3/4 + Final) = 24
    const koMatches = result.matches.filter((m) => m.stage !== 'GROUP');
    expect(koMatches).toHaveLength(12);
    expect(result.matches).toHaveLength(24);
    expect(result.matches[0].kickoffTime).toBe('09:00');
    expect(result.matches[0].fieldNumber).toBe(1);
    expect(result.matches[1].kickoffTime).toBe('09:00');
    expect(result.matches[1].fieldNumber).toBe(2);
    expect(result.matches[2].kickoffTime).toBe('09:12');

    // Verify QF pairings: 1A-4B, 2A-3B, 3A-2B, 4A-1B
    const qfs = result.matches.filter((m) => m.stage === 'QUARTERFINAL');
    expect(qfs).toHaveLength(4);
    expect(qfs[0].homeSlot).toEqual({ type: 'GROUP_RANK', groupId: result.groups[0].id, rank: 1 });
    expect(qfs[0].awaySlot).toEqual({ type: 'GROUP_RANK', groupId: result.groups[1].id, rank: 4 });
    expect(qfs[1].homeSlot).toEqual({ type: 'GROUP_RANK', groupId: result.groups[0].id, rank: 2 });
    expect(qfs[1].awaySlot).toEqual({ type: 'GROUP_RANK', groupId: result.groups[1].id, rank: 3 });
    expect(qfs[2].homeSlot).toEqual({ type: 'GROUP_RANK', groupId: result.groups[0].id, rank: 3 });
    expect(qfs[2].awaySlot).toEqual({ type: 'GROUP_RANK', groupId: result.groups[1].id, rank: 2 });
    expect(qfs[3].homeSlot).toEqual({ type: 'GROUP_RANK', groupId: result.groups[0].id, rank: 4 });
    expect(qfs[3].awaySlot).toEqual({ type: 'GROUP_RANK', groupId: result.groups[1].id, rank: 1 });

    // Verlierer-Halbfinals: Loser VF1 vs Loser VF4, Loser VF2 vs Loser VF3
    const csfs = result.matches.filter((m) => m.stage === 'CONSOLATION_SEMI');
    expect(csfs).toHaveLength(2);
    expect(csfs[0].homeSlot).toEqual({ type: 'MATCH_LOSER', matchId: 'd7-m-qf1' });
    expect(csfs[0].awaySlot).toEqual({ type: 'MATCH_LOSER', matchId: 'd7-m-qf4' });
    expect(csfs[1].homeSlot).toEqual({ type: 'MATCH_LOSER', matchId: 'd7-m-qf2' });
    expect(csfs[1].awaySlot).toEqual({ type: 'MATCH_LOSER', matchId: 'd7-m-qf3' });

    // 7th/8th and 5th/6th placement matches run in parallel on Field 1 & Field 2
    const p7 = result.matches.find((m) => m.placementRank === 7);
    const p5 = result.matches.find((m) => m.placementRank === 5);
    expect(p7?.kickoffTime).toBe(p5?.kickoffTime);
    expect(p7?.fieldNumber).toBe(1);
    expect(p5?.fieldNumber).toBe(2);
    expect(p7?.homeSlot).toEqual({ type: 'MATCH_LOSER', matchId: 'd7-m-csf1' });
    expect(p5?.homeSlot).toEqual({ type: 'MATCH_WINNER', matchId: 'd7-m-csf1' });

    // 3rd place is Loser HF1 vs Loser HF2
    const third = result.matches.find((m) => m.stage === 'THIRD_PLACE');
    expect(third?.homeSlot).toEqual({ type: 'MATCH_LOSER', matchId: 'd7-m-sf1' });
    expect(third?.awaySlot).toEqual({ type: 'MATCH_LOSER', matchId: 'd7-m-sf2' });
  });

  it('generates 4-group Quarterfinals with Loser VF1-VF4, Loser VF2-VF3, Rank 5/6, Rank 7/8, 3rd Place, and Final', () => {
    const result = generateTournamentSchedule({
      tournamentId: 'big',
      startTime: '09:00',
      playTimeMinutes: 10,
      pauseMinutes: 2,
      fieldCount: 2,
      groupCount: 4,
      playingMode: 'GROUP_AND_KNOCKOUT_PLACEMENT',
      includeLowerPlacementGames: true,
      teams: makeTeams(16),
    });

    const qfs = result.matches.filter((m) => m.stage === 'QUARTERFINAL');
    expect(qfs).toHaveLength(4);

    const csfs = result.matches.filter((m) => m.stage === 'CONSOLATION_SEMI');
    expect(csfs).toHaveLength(2);
    // Verlierer VF1 vs Verlierer VF4
    expect(csfs[0].homeSlot).toEqual({ type: 'MATCH_LOSER', matchId: 'big-m-qf1' });
    expect(csfs[0].awaySlot).toEqual({ type: 'MATCH_LOSER', matchId: 'big-m-qf4' });
    // Verlierer VF2 vs Verlierer VF3
    expect(csfs[1].homeSlot).toEqual({ type: 'MATCH_LOSER', matchId: 'big-m-qf2' });
    expect(csfs[1].awaySlot).toEqual({ type: 'MATCH_LOSER', matchId: 'big-m-qf3' });

    // Rank 7/8 and Rank 5/6 played in parallel
    const p7 = result.matches.find((m) => m.placementRank === 7);
    const p5 = result.matches.find((m) => m.placementRank === 5);
    expect(p7?.homeSlot).toEqual({ type: 'MATCH_LOSER', matchId: 'big-m-csf1' });
    expect(p7?.awaySlot).toEqual({ type: 'MATCH_LOSER', matchId: 'big-m-csf2' });
    expect(p5?.homeSlot).toEqual({ type: 'MATCH_WINNER', matchId: 'big-m-csf1' });
    expect(p5?.awaySlot).toEqual({ type: 'MATCH_WINNER', matchId: 'big-m-csf2' });
    expect(p7?.kickoffTime).toBe(p5?.kickoffTime);

    // 3rd Place (Loser HF1 vs Loser HF2) + Final
    const third = result.matches.find((m) => m.stage === 'THIRD_PLACE');
    expect(third?.homeSlot).toEqual({ type: 'MATCH_LOSER', matchId: 'big-m-sf1' });
    expect(third?.awaySlot).toEqual({ type: 'MATCH_LOSER', matchId: 'big-m-sf2' });
    expect(result.matches.some((m) => m.stage === 'FINAL')).toBe(true);
  });

  it('generates a complete placeholder schedule (Team 1 .. Team N) even with 0 registered teams', () => {
    const preview = generatePreviewSchedule({
      id: 'draft-1',
      startTime: '09:00',
      maxTeams: 8,
      groupCount: 2,
      fieldCount: 2,
      playingMode: 'GROUP_AND_KNOCKOUT_PLACEMENT',
      includeLowerPlacementGames: true,
      playTimeMinutes: 10,
      pauseMinutes: 2,
    });

    expect(preview.teams.map((t) => t.name)).toEqual([
      'Team 1',
      'Team 2',
      'Team 3',
      'Team 4',
      'Team 5',
      'Team 6',
      'Team 7',
      'Team 8',
    ]);
    expect(preview.matches).toHaveLength(24);
    expect(preview.estimatedEndTime).toBe('11:22');
  });

  it('flags tournaments with < 50 min min playing time or > 3h presence time per team', () => {
    // 8 teams, 2 groups, Direct Placement (3 group + 1 placement = 4 matches), 11 min play -> 44 min (< 50 min!)
    const tooShort = evaluateTournamentTimeGuidelines({
      id: 'short-1',
      startTime: '09:00',
      maxTeams: 8,
      groupCount: 2,
      fieldCount: 2,
      playingMode: 'GROUP_AND_PLACEMENT',
      includeLowerPlacementGames: true,
      playTimeMinutes: 11,
      pauseMinutes: 2,
    });
    expect(tooShort.minMatchesPerTeam).toBe(4);
    expect(tooShort.minPlayTimeMinutes).toBe(44);
    expect(tooShort.isPlayTimeTooShort).toBe(true);
    expect(tooShort.isPresenceTimeTooLong).toBe(false);
    expect(tooShort.hasWarning).toBe(true);

    // 8 teams, 2 groups, Knockout+Placement (3 group + 3 KO = 6 matches), 11 min play, 2 min pause, 2 fields:
    // 6 matches * 11 min = 66 min (>= 50 OK), presence = 12 slots * 13 - 2 = 154 min (<= 180 OK)
    const compliant = evaluateTournamentTimeGuidelines({
      id: 'ok-1',
      startTime: '09:00',
      maxTeams: 8,
      groupCount: 2,
      fieldCount: 2,
      playingMode: 'GROUP_AND_KNOCKOUT_PLACEMENT',
      includeLowerPlacementGames: true,
      playTimeMinutes: 11,
      pauseMinutes: 2,
    });
    expect(compliant.minMatchesPerTeam).toBe(6);
    expect(compliant.minPlayTimeMinutes).toBe(66);
    expect(compliant.isPlayTimeTooShort).toBe(false);
    expect(compliant.isPresenceTimeTooLong).toBe(false);
    expect(compliant.hasWarning).toBe(false);

    // 16 teams, 4 groups, Knockout+Placement, 15 min play, 3 min pause, 2 fields:
    // 32 matches across 2 fields = 16+ slots * 18 min > 3h (180 min!)
    const tooLong = evaluateTournamentTimeGuidelines({
      id: 'long-1',
      startTime: '09:00',
      maxTeams: 16,
      groupCount: 4,
      fieldCount: 2,
      playingMode: 'GROUP_AND_KNOCKOUT_PLACEMENT',
      includeLowerPlacementGames: true,
      playTimeMinutes: 15,
      pauseMinutes: 3,
    });
    expect(tooLong.maxPresenceMinutes).toBeGreaterThan(180);
    expect(tooLong.isPresenceTimeTooLong).toBe(true);
    expect(tooLong.hasWarning).toBe(true);
  });
});
