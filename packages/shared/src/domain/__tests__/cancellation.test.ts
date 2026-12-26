import { expect, it } from 'vitest';
import { cancellationCharge } from '../sfv';

it('uses Swiss calendar days across the DST change and locks at kickoff', () => {
  const now = new Date('2027-02-28T23:30:00Z');
  const charge = (date: string) => cancellationCharge('PAID', date, '09:00', now);
  expect(charge('2027-03-31')).toBe(0);
  expect(charge('2027-03-30')).toBe(50);
  expect(charge('2027-03-08')).toBe(50);
  expect(charge('2027-03-07')).toBe(100);
  expect(charge('2027-03-01')).toBe(100);
  expect(charge('2027-02-28')).toBeNull();
  expect(cancellationCharge('CONFIRMED', '2027-03-01', '00:30', now)).toBeNull();
  expect(cancellationCharge('PENDING', '2027-03-01', '09:00', now)).toBe(0);
  expect(cancellationCharge('WAITLISTED', '2027-03-01', '09:00', now)).toBe(0);
  expect(cancellationCharge('CONFIRMED', '', '', now)).toBe(0);
  expect(cancellationCharge('CANCELLED', '2027-03-31', '09:00', now)).toBeNull();
});
