/**
 * Fixed fictional "now" timestamp for the Pitcheetah interactive prototype:
 * Saturday, 16 January 2027 at 09:00 (Day 1 morning of 29. Buchsicup).
 * All tournament statuses, registration opening windows, clocks, and
 * timestamps orient around this point in time.
 */
export const PROTOTYPE_NOW_ISO = '2027-01-16T09:00:00';
export const PROTOTYPE_NOW_DATE = '2027-01-16';
export const PROTOTYPE_NOW_TIME = '09:00';
export const PROTOTYPE_NOW_DISPLAY = '16.01.2027 · 09:00';

export function getPrototypeNow(): Date {
  return new Date(PROTOTYPE_NOW_ISO);
}

export function getPrototypeNowIso(): string {
  return PROTOTYPE_NOW_ISO;
}
