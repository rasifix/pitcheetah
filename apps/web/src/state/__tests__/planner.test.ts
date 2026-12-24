import { describe, expect, it } from 'vitest';
import {
  addDaysIso,
  calculateTournamentDurationMinutes,
  evaluateDaySchedule,
  findNextAvailableSlotOnDay,
  formatEventDaysSummary,
  getEventDays,
  getEventTournamentDays,
  getNextWeekendDates,
  isTournamentScheduled,
  normalizeTournamentDays,
  type PlannerTournamentItem,
} from '@pitcheetah/shared/domain/planner';
import { hasTournamentTimeOverlap } from '@pitcheetah/shared/domain/sfv';
import { createSeedEvents } from '../seed';
import type { Tournament } from '@pitcheetah/shared/domain/types';

function makePlannerItem(
  overrides: Partial<PlannerTournamentItem> = {},
): PlannerTournamentItem {
  return {
    id: 't1',
    date: '',
    startTime: '',
    maxTeams: 8,
    groupCount: 2,
    fieldCount: 2,
    playingMode: 'GROUP_AND_KNOCKOUT_PLACEMENT',
    includeLowerPlacementGames: true,
    playTimeMinutes: 11,
    pauseMinutes: 2,
    ...overrides,
  };
}

describe('Event Day-Slot Planner domain engine', () => {
  it('enumerates all days in an event date range inclusive', () => {
    expect(getEventDays('2027-06-12', '2027-06-13')).toEqual([
      '2027-06-12',
      '2027-06-13',
    ]);
    expect(getEventDays('2027-06-12', '2027-06-12')).toEqual(['2027-06-12']);
    expect(getEventDays('2027-06-12', '2027-06-14')).toEqual([
      '2027-06-12',
      '2027-06-13',
      '2027-06-14',
    ]);
  });

  it('normalizes, deduplicates, sorts, and formats discrete non-contiguous tournament days', () => {
    expect(
      normalizeTournamentDays([
        '2027-01-31',
        '2027-01-16',
        '2027-01-17',
        '2027-01-16',
        '2027-01-30',
        'invalid',
      ]),
    ).toEqual(['2027-01-16', '2027-01-17', '2027-01-30', '2027-01-31']);

    expect(addDaysIso('2027-01-31', 1)).toBe('2027-02-01');
    expect(addDaysIso('2027-01-16', 7)).toBe('2027-01-23');

    const nonContiguous = {
      startDate: '2027-01-16',
      endDate: '2027-01-31',
      tournamentDays: ['2027-01-16', '2027-01-17', '2027-01-30', '2027-01-31'],
    };
    expect(getEventTournamentDays(nonContiguous)).toEqual([
      '2027-01-16',
      '2027-01-17',
      '2027-01-30',
      '2027-01-31',
    ]);
    expect(formatEventDaysSummary(nonContiguous)).toBe(
      '16.01., 17.01., 30.01., 31.01.2027',
    );

    expect(
      formatEventDaysSummary({
        startDate: '2027-05-08',
        endDate: '2027-05-09',
        tournamentDays: ['2027-05-08', '2027-05-09'],
      }),
    ).toBe('08.05. – 09.05.2027');

    expect(
      formatEventDaysSummary({
        startDate: '2027-05-08',
        endDate: '2027-05-08',
        tournamentDays: ['2027-05-08'],
      }),
    ).toBe('08.05.2027');
  });

  it('distinguishes unscheduled (open start time) vs. scheduled tournaments', () => {
    expect(isTournamentScheduled({ date: '', startTime: '' })).toBe(false);
    expect(isTournamentScheduled({ date: '2027-06-12', startTime: '' })).toBe(false);
    expect(isTournamentScheduled({ date: '2027-06-12', startTime: '09:00' })).toBe(true);
  });

  it('calculates exact tournament duration proportional to teams, match length, and mode', () => {
    const shortTour = calculateTournamentDurationMinutes(
      makePlannerItem({
        maxTeams: 4,
        groupCount: 1,
        fieldCount: 2,
        playingMode: 'GROUP_ONLY',
        playTimeMinutes: 10,
        pauseMinutes: 2,
      }),
    );
    const fullKoTour = calculateTournamentDurationMinutes(
      makePlannerItem({
        maxTeams: 8,
        groupCount: 2,
        fieldCount: 2,
        playingMode: 'GROUP_AND_KNOCKOUT_PLACEMENT',
        playTimeMinutes: 11,
        pauseMinutes: 2,
      }),
    );
    // 4 teams, 1 group = 6 matches on 2 fields = 3 rounds -> 2*(10+2) + 10 = 34 min
    expect(shortTour).toBe(34);
    // 8 teams, 2 groups, 12 group + 12 KO = 24 matches across 12 slots -> 11*13 + 11 = 154 min
    expect(fullKoTour).toBe(154);
    expect(fullKoTour).toBeGreaterThan(shortTour);
  });

  it('detects overlaps and day-window overflows accurately', () => {
    const t1 = makePlannerItem({ id: 't1', date: '2027-06-12', startTime: '08:00' }); // 154 min -> 10:34
    const t2Overlap = makePlannerItem({ id: 't2', date: '2027-06-12', startTime: '10:00' }); // overlaps t1!
    const t3Overflow = makePlannerItem({ id: 't3', date: '2027-06-12', startTime: '17:30' }); // ends 20:04 > 19:00!

    const res = evaluateDaySchedule(
      '2027-06-12',
      [t1, t2Overlap, t3Overflow],
      '08:00',
      '19:00',
    );
    expect(res.hasOverlap).toBe(true);
    expect(res.hasOverflow).toBe(true);
    expect(res.hasIssues).toBe(true);
    expect(res.placements.find((p) => p.id === 't1')?.hasOverlap).toBe(true);
    expect(res.placements.find((p) => p.id === 't2')?.hasOverlap).toBe(true);
    expect(res.placements.find((p) => p.id === 't3')?.overflowsDayEnd).toBe(true);
  });

  it('finds the next snapped non-overlapping slot on a day', () => {
    const t1 = makePlannerItem({ id: 't1', date: '2027-06-12', startTime: '08:00' }); // 08:00–10:34
    const nextSlot = findNextAvailableSlotOnDay(
      '2027-06-12',
      154,
      [t1],
      '08:00',
      '19:00',
    );
    // 10:34 snapped up to 15-min boundary = 10:45
    expect(nextSlot).toBe('10:45');
  });

  it('treats unscheduled tournaments as non-overlapping in hasTournamentTimeOverlap', () => {
    const existing = [
      {
        ...makePlannerItem({ id: 'ex1', date: '2027-06-12', startTime: '09:00' }),
      } as unknown as Tournament,
    ];
    expect(
      hasTournamentTimeOverlap(existing, makePlannerItem({ date: '', startTime: '' })),
    ).toBe(false);
    expect(
      hasTournamentTimeOverlap(
        existing,
        makePlannerItem({ date: '2027-06-12', startTime: '09:30' }),
      ),
    ).toBe(true);
  });

  it('schedules all 12 Buchsi-Cup 2027 tournaments across 4 days without overlaps or overflows', () => {
    const buchsicup = createSeedEvents().find((e) => e.id === 'buchsicup-2027')!;
    expect(buchsicup.tournamentDays).toEqual([
      '2027-01-16',
      '2027-01-17',
      '2027-01-30',
      '2027-01-31',
    ]);
    const day1 = evaluateDaySchedule(
      '2027-01-16',
      buchsicup.tournaments,
      buchsicup.dayStartTime,
      buchsicup.dayEndTime,
    );
    expect(day1.placements).toHaveLength(4);
    for (const d of buchsicup.tournamentDays) {
      const evaluated = evaluateDaySchedule(
        d,
        buchsicup.tournaments,
        buchsicup.dayStartTime,
        buchsicup.dayEndTime,
      );
      expect(evaluated.hasOverlap).toBe(false);
      expect(evaluated.hasOverflow).toBe(false);
    }
  });

  it('computes Saturday+Sunday of the next weekend cleanly from weekday, Saturday, or Sunday', () => {
    // Sunday 2027-01-17 -> next weekend is Sat 2027-01-23 & Sun 2027-01-24
    expect(getNextWeekendDates('2027-01-17')).toEqual([
      '2027-01-23',
      '2027-01-24',
    ]);
    // Saturday 2027-01-16 -> next weekend is Sat 2027-01-23 & Sun 2027-01-24
    expect(getNextWeekendDates('2027-01-16')).toEqual([
      '2027-01-23',
      '2027-01-24',
    ]);
    // Wednesday 2027-01-13 -> upcoming weekend is Sat 2027-01-16 & Sun 2027-01-17
    expect(getNextWeekendDates('2027-01-13')).toEqual([
      '2027-01-16',
      '2027-01-17',
    ]);
    // Month boundary: Sunday 2027-01-24 -> Sat 2027-01-30 & Sun 2027-01-31
    expect(getNextWeekendDates('2027-01-24')).toEqual([
      '2027-01-30',
      '2027-01-31',
    ]);
  });
});
