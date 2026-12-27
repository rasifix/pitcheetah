import { describe, expect, it } from 'vitest';
import {
  buildTournamentRounds,
  canOrganizerForfeitMatch,
  canOrganizerModifyMatchResults,
  canScorekeeperEditMatch,
  getActiveRoundIndex,
  getFieldSnapshotsForSpeaker,
  getNextScheduledMatchesPerField,
  isTournamentMatchdayVisible,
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
    expect(
      canScorekeeperEditMatch(
        {
          matches: [makeMatch('m-sched', '09:00', 1, 'SCHEDULED')],
          activeRoundIndex: 0,
          schedulePublished: true,
        },
        'm-sched',
      ),
    ).toBe(false);
    expect(
      canScorekeeperEditMatch(
        {
          matches: [makeMatch('m-unpub', '09:00', 1, 'LIVE')],
          activeRoundIndex: 0,
          schedulePublished: false,
        },
        'm-unpub',
      ),
    ).toBe(false);
  });

  it('enforces organizer forfeit vs. result-modification start guards and matchday tab visibility', () => {
    const scheduled = [makeMatch('m1', '09:00', 1, 'SCHEDULED')];
    const forfeitedOnly = [
      makeMatch('m1', '09:00', 1, 'FORFEITED'),
      makeMatch('m2', '09:00', 2, 'SCHEDULED'),
    ];
    const live = [makeMatch('m1', '09:00', 1, 'LIVE')];
    const finished = [makeMatch('m1', '09:00', 1, 'FINISHED')];

    expect(
      canOrganizerForfeitMatch({ schedulePublished: false }),
    ).toBe(false);
    expect(
      canOrganizerForfeitMatch({ schedulePublished: true }),
    ).toBe(true);
    expect(
      canOrganizerForfeitMatch({
        schedulePublished: true,
        registrationStatus: 'CANCELLED',
      }),
    ).toBe(false);

    expect(
      canOrganizerModifyMatchResults({
        schedulePublished: false,
        matches: live,
      }),
    ).toBe(false);
    expect(
      canOrganizerModifyMatchResults({
        schedulePublished: true,
        matches: scheduled,
      }),
    ).toBe(false);
    expect(
      canOrganizerModifyMatchResults({
        schedulePublished: true,
        matches: forfeitedOnly,
      }),
    ).toBe(false);
    expect(
      canOrganizerModifyMatchResults({
        schedulePublished: true,
        matches: live,
      }),
    ).toBe(true);
    expect(
      canOrganizerModifyMatchResults({
        schedulePublished: true,
        registrationStatus: 'FINISHED',
        matches: finished,
      }),
    ).toBe(true);

    const dec26 = new Date('2026-12-26T12:00:00Z');
    expect(
      isTournamentMatchdayVisible({ date: '', matches: scheduled }, dec26),
    ).toBe(false);
    expect(
      isTournamentMatchdayVisible(
        { date: '2027-01-16', matches: scheduled },
        dec26,
      ),
    ).toBe(false);
    expect(
      isTournamentMatchdayVisible(
        { date: '2026-12-26', matches: scheduled },
        dec26,
      ),
    ).toBe(true);
    expect(
      isTournamentMatchdayVisible(
        { date: '2026-12-25', matches: scheduled },
        dec26,
      ),
    ).toBe(true);
    expect(
      isTournamentMatchdayVisible(
        { date: '2027-01-16', matches: live },
        dec26,
      ),
    ).toBe(true);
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

  it('returns only the single next scheduled match per field for Venue TV', () => {
    const matches = [
      makeMatch('r1f1', '09:00', 1, 'FINISHED'),
      makeMatch('r2f1', '09:12', 1, 'LIVE'),
      makeMatch('r2f2', '09:12', 2, 'LIVE'),
      makeMatch('r3f2', '09:24', 2, 'SCHEDULED'),
      makeMatch('r3f1', '09:24', 1, 'SCHEDULED'),
      makeMatch('r4f1', '09:36', 1, 'SCHEDULED'),
      makeMatch('r4f2', '09:36', 2, 'SCHEDULED'),
      makeMatch('r5f1', '09:48', 1, 'SCHEDULED'),
    ];

    const nextPerField = getNextScheduledMatchesPerField(matches, 2);
    expect(nextPerField.map((m) => m.id)).toEqual(['r3f1', 'r3f2']);

    // When only field 1 still has a scheduled match (e.g. Final), omit idle fields and later matches
    const singleFinal = [
      makeMatch('sf1', '11:00', 1, 'LIVE'),
      makeMatch('final', '11:15', 1, 'SCHEDULED'),
      makeMatch('extra', '11:30', 1, 'SCHEDULED'),
    ];
    expect(getNextScheduledMatchesPerField(singleFinal, 2).map((m) => m.id)).toEqual([
      'final',
    ]);
  });
});
