import { describe, expect, it } from 'vitest';
import {
  buildTournamentRounds,
  canScorekeeperEditMatch,
  getActiveRoundIndex,
  getFieldSnapshotsForSpeaker,
} from '../rounds';
import type { Match, ResolvedMatch } from '../types';

function makeMatch(
  id: string,
  kickoffTime: string,
  fieldNumber: number,
  status: Match['status'],
): ResolvedMatch {
  return {
    id,
    tournamentId: 't1',
    stage: 'GROUP',
    groupId: 'gA',
    fieldNumber,
    kickoffTime,
    homeSlot: { type: 'TEAM', teamId: 'a' },
    awaySlot: { type: 'TEAM', teamId: 'b' },
    status,
    homeTeamId: 'a',
    awayTeamId: 'b',
    homeDisplayName: 'Team A',
    awayDisplayName: 'Team B',
  };
}

describe('round progression & scorekeeper lock', () => {
  it('groups matches into synchronized rounds ordered by kickoffTime and fieldNumber', () => {
    const matches = [
      makeMatch('m2', '09:00', 2, 'FINISHED'),
      makeMatch('m1', '09:00', 1, 'FINISHED'),
      makeMatch('m3', '09:12', 1, 'LIVE'),
      makeMatch('m4', '09:12', 2, 'LIVE'),
      makeMatch('m5', '09:24', 1, 'SCHEDULED'),
    ];

    const rounds = buildTournamentRounds(matches);
    expect(rounds).toHaveLength(3);
    expect(rounds[0].matches.map((m) => m.id)).toEqual(['m1', 'm2']);
    expect(getActiveRoundIndex({ matches })).toBe(1);
  });

  it('prevents Scorekeeper from editing previous rounds once the next round is active', () => {
    const matches = [
      makeMatch('m1', '09:00', 1, 'FINISHED'),
      makeMatch('m2', '09:12', 1, 'LIVE'),
      makeMatch('m3', '09:24', 1, 'SCHEDULED'),
    ];

    expect(canScorekeeperEditMatch({ matches, activeRoundIndex: 1 }, 'm1')).toBe(
      false,
    );
    expect(canScorekeeperEditMatch({ matches, activeRoundIndex: 1 }, 'm2')).toBe(
      true,
    );
    expect(canScorekeeperEditMatch({ matches, activeRoundIndex: 1 }, 'm3')).toBe(
      false,
    );
    expect(
      canScorekeeperEditMatch(
        { matches, activeRoundIndex: 1, registrationStatus: 'FINISHED' },
        'm2',
      ),
    ).toBe(false);
    expect(
      canScorekeeperEditMatch(
        {
          matches: [makeMatch('m-forfeit', '09:00', 1, 'FORFEITED')],
          activeRoundIndex: 0,
        },
        'm-forfeit',
      ),
    ).toBe(false);
  });

  it('builds per-field current + next match snapshots for the Speaker Console', () => {
    const matches = [
      makeMatch('r1f1', '09:00', 1, 'FINISHED'),
      makeMatch('r2f1', '09:12', 1, 'LIVE'),
      makeMatch('r2f2', '09:12', 2, 'LIVE'),
      makeMatch('r3f1', '09:24', 1, 'SCHEDULED'),
      makeMatch('r3f2', '09:24', 2, 'SCHEDULED'),
    ];

    const snapshots = getFieldSnapshotsForSpeaker(
      { fieldCount: 2, activeRoundIndex: 1, matches },
      matches,
    );

    expect(snapshots).toHaveLength(2);
    expect(snapshots[0].currentMatch?.id).toBe('r2f1');
    expect(snapshots[0].nextMatch?.id).toBe('r3f1');
    expect(snapshots[1].currentMatch?.id).toBe('r2f2');
    expect(snapshots[1].nextMatch?.id).toBe('r3f2');
  });
});
