import { expect, it } from 'vitest';
import { cancellationCharge } from '../sfv';

it('applies 0% before registrationClosesAt, 50% >=14 Swiss days after deadline, 100% <14 days, and locks at kickoff', () => {
  // 2027-02-28T23:30:00Z is 2027-03-01 00:30 in Europe/Zurich
  const now = new Date('2027-02-28T23:30:00Z');
  const pastDeadline = '2027-02-28T23:00:00Z';
  const futureDeadline = '2027-03-05T18:00:00Z';

  // Before registration deadline -> always 0% (even within 14 days of tournament)
  expect(cancellationCharge('PAID', '2027-03-06', '09:00', now, futureDeadline)).toBe(0);
  expect(cancellationCharge('CONFIRMED', '2027-03-02', '09:00', now, futureDeadline)).toBe(0);
  // Missing registration deadline -> 0%
  expect(cancellationCharge('PAID', '2027-03-06', '09:00', now)).toBe(0);

  // After registration deadline -> 50% at >= 14 calendar days, 100% at < 14 days
  const chargeAfterDeadline = (date: string) =>
    cancellationCharge('PAID', date, '09:00', now, pastDeadline);
  expect(chargeAfterDeadline('2027-03-31')).toBe(50);
  expect(chargeAfterDeadline('2027-03-15')).toBe(50); // exactly 14 days after 2027-03-01
  expect(chargeAfterDeadline('2027-03-14')).toBe(100); // 13 days after 2027-03-01
  expect(chargeAfterDeadline('2027-03-01')).toBe(100); // matchday before kickoff

  // Past date / at kickoff -> locked (null)
  expect(chargeAfterDeadline('2027-02-28')).toBeNull();
  expect(cancellationCharge('CONFIRMED', '2027-03-01', '00:30', now, pastDeadline)).toBeNull();

  // Pending / waitlisted / unscheduled -> always 0%
  expect(cancellationCharge('PENDING', '2027-03-01', '09:00', now, pastDeadline)).toBe(0);
  expect(cancellationCharge('WAITLISTED', '2027-03-01', '09:00', now, pastDeadline)).toBe(0);
  expect(cancellationCharge('CONFIRMED', '', '', now, pastDeadline)).toBe(0);

  // Terminal states -> null
  expect(cancellationCharge('CANCELLED', '2027-03-31', '09:00', now, pastDeadline)).toBeNull();
});
