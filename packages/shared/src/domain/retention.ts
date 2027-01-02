function parseDateOnly(value: string): Date | null {
  const date = new Date(`${value.slice(0, 10)}T00:00:00.000Z`);
  return Number.isNaN(date.getTime()) ? null : date;
}

/** Add calendar months in UTC, clamping dates such as January 31 to month end. */
export function addUtcCalendarMonths(value: string, months: number): string | null {
  const source = parseDateOnly(value);
  if (!source || !Number.isInteger(months)) return null;

  const targetMonthIndex = source.getUTCFullYear() * 12 + source.getUTCMonth() + months;
  const targetYear = Math.floor(targetMonthIndex / 12);
  const targetMonth = targetMonthIndex - targetYear * 12;
  const lastDay = new Date(Date.UTC(targetYear, targetMonth + 1, 0)).getUTCDate();
  const targetDay = Math.min(source.getUTCDate(), lastDay);
  return new Date(Date.UTC(targetYear, targetMonth, targetDay)).toISOString().slice(0, 10);
}

export function getEventDataPurgeDate(eventEndDate: string): string | null {
  return addUtcCalendarMonths(eventEndDate, 3);
}

export function getCancelledTournamentPurgeDate(cancelledAt: string): string | null {
  return addUtcCalendarMonths(cancelledAt, 3);
}

export function getEffectiveEventPurgeDate(
  eventEndDate: string,
  cancelledAt?: string,
): string | null {
  const endPurge = getEventDataPurgeDate(eventEndDate);
  const cancelPurge = cancelledAt
    ? getCancelledTournamentPurgeDate(cancelledAt)
    : null;
  if (endPurge && cancelPurge) {
    return cancelPurge < endPurge ? cancelPurge : endPurge;
  }
  return cancelPurge ?? endPurge;
}
