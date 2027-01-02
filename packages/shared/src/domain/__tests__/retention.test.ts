import { describe, expect, it } from 'vitest';
import {
  addUtcCalendarMonths,
  getCancelledTournamentPurgeDate,
  getEffectiveEventPurgeDate,
  getEventDataPurgeDate,
} from '../retention';

describe('event data retention dates', () => {
  it('purges event data three calendar months after event end', () => {
    expect(getEventDataPurgeDate('2027-01-15')).toBe('2027-04-15');
  });

  it('clamps month-end dates to the last valid day', () => {
    expect(addUtcCalendarMonths('2027-01-31', 3)).toBe('2027-04-30');
  });

  it('accepts timestamps when a tournament was cancelled', () => {
    expect(getCancelledTournamentPurgeDate('2027-02-28T13:45:00.000Z')).toBe('2027-05-28');
  });

  it('uses the earlier of endDate + 3m and cancelledAt + 3m for cancelled events', () => {
    expect(getEffectiveEventPurgeDate('2027-06-15', '2027-02-01T10:00:00.000Z')).toBe('2027-05-01');
    expect(getEffectiveEventPurgeDate('2027-01-15', '2027-02-01T10:00:00.000Z')).toBe('2027-04-15');
    expect(getEffectiveEventPurgeDate('2027-06-15')).toBe('2027-09-15');
  });

  it('returns null for invalid dates or month amounts', () => {
    expect(getEventDataPurgeDate('not-a-date')).toBeNull();
    expect(addUtcCalendarMonths('2027-01-01', 1.5)).toBeNull();
  });
});
