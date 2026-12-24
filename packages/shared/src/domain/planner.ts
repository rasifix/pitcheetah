import { generatePreviewSchedule } from './schedule.js';
import type { Locale, Tournament, TournamentEvent } from './types.js';

export const DEFAULT_DAY_START_TIME = '08:00';
export const DEFAULT_DAY_END_TIME = '19:00';
export const PLANNER_SNAP_MINUTES = 15;

export type PlannerDurationConfig = Pick<
  Tournament,
  | 'maxTeams'
  | 'groupCount'
  | 'fieldCount'
  | 'playingMode'
  | 'includeLowerPlacementGames'
  | 'playTimeMinutes'
  | 'pauseMinutes'
> & { id?: string };

export interface PlannerTournamentItem extends PlannerDurationConfig {
  id: string;
  date: string;
  startTime: string;
}

export function parseTimeMinutes(hhmm: string): number {
  if (!hhmm || !hhmm.includes(':')) return 0;
  const [hStr, mStr] = hhmm.split(':');
  const h = Number.parseInt(hStr, 10);
  const m = Number.parseInt(mStr, 10);
  return (Number.isNaN(h) ? 0 : h) * 60 + (Number.isNaN(m) ? 0 : m);
}

export function formatTimeMinutes(totalMinutes: number): string {
  const clamped = Math.max(0, Math.min(23 * 60 + 59, Math.round(totalMinutes)));
  const h = Math.floor(clamped / 60);
  const m = clamped % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function snapTimeMinutes(
  minutes: number,
  step: number = PLANNER_SNAP_MINUTES,
): number {
  return Math.round(minutes / step) * step;
}

export function isTournamentScheduled(
  t: Pick<Tournament, 'date' | 'startTime'>,
): boolean {
  return Boolean(t.date && t.date.trim() && t.startTime && t.startTime.includes(':'));
}

/**
 * Adds `deltaDays` calendar days to an ISO YYYY-MM-DD string using UTC math.
 */
export function addDaysIso(isoDate: string, deltaDays: number): string {
  const base = new Date(`${isoDate}T00:00:00Z`);
  if (Number.isNaN(base.getTime())) return isoDate;
  base.setUTCDate(base.getUTCDate() + deltaDays);
  return base.toISOString().slice(0, 10);
}

/**
 * Returns the [Saturday, Sunday] ISO dates of the next weekend strictly after `isoDate`:
 * - Mon–Fri -> upcoming Saturday & Sunday of the same week
 * - Saturday -> next week's Saturday (+7) & Sunday (+8)
 * - Sunday -> next week's Saturday (+6) & Sunday (+7)
 */
export function getNextWeekendDates(isoDate: string): [string, string] {
  const base = new Date(`${isoDate}T12:00:00Z`);
  if (Number.isNaN(base.getTime())) return [isoDate, isoDate];
  const dow = base.getUTCDay(); // 0=Sun, 1=Mon, ..., 6=Sat
  const daysUntilNextSat = dow === 6 ? 7 : dow === 0 ? 6 : 6 - dow;
  const sat = addDaysIso(isoDate, daysUntilNextSat);
  const sun = addDaysIso(sat, 1);
  return [sat, sun];
}

/**
 * Normalizes a list of YYYY-MM-DD tournament days: trims, filters valid ISO dates,
 * deduplicates, and sorts chronologically ascending.
 */
export function normalizeTournamentDays(days: string[]): string[] {
  const valid = new Set<string>();
  for (const raw of days) {
    const trimmed = raw.trim();
    if (!/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) continue;
    const dt = new Date(`${trimmed}T00:00:00Z`);
    if (Number.isNaN(dt.getTime())) continue;
    valid.add(dt.toISOString().slice(0, 10));
  }
  return Array.from(valid).sort((a, b) => a.localeCompare(b));
}

/**
 * Returns every YYYY-MM-DD date from startDate to endDate inclusive (capped at 14 days).
 */
export function getEventDays(startDate: string, endDate: string): string[] {
  if (!startDate) return [];
  const start = new Date(`${startDate}T00:00:00Z`);
  const end = new Date(`${endDate || startDate}T00:00:00Z`);
  if (Number.isNaN(start.getTime())) return [startDate];
  if (Number.isNaN(end.getTime()) || end < start) return [startDate];

  const days: string[] = [];
  const cursor = new Date(start.getTime());
  for (let i = 0; i < 14 && cursor <= end; i++) {
    days.push(cursor.toISOString().slice(0, 10));
    cursor.setUTCDate(cursor.getUTCDate() + 1);
  }
  return days;
}

/**
 * Returns the canonical sorted list of discrete tournament days for an Event.
 * Falls back to enumerating startDate..endDate for legacy events without `tournamentDays`.
 */
export function getEventTournamentDays(
  event: Pick<TournamentEvent, 'startDate' | 'endDate'> & {
    tournamentDays?: string[];
  },
): string[] {
  if (event.tournamentDays && event.tournamentDays.length > 0) {
    const normalized = normalizeTournamentDays(event.tournamentDays);
    if (normalized.length > 0) return normalized;
  }
  return getEventDays(event.startDate, event.endDate);
}

/**
 * Formats an Event's tournament days concisely for headers and cards.
 * - Single day: "08.05.2027"
 * - Contiguous multi-day span: "08.05. – 09.05.2027"
 * - Non-contiguous discrete days: "16.01., 17.01., 30.01., 31.01.2027"
 */
export function formatEventDaysSummary(
  event: Pick<TournamentEvent, 'startDate' | 'endDate'> & {
    tournamentDays?: string[];
  },
  _locale: Locale = 'de',
): string {
  const days = getEventTournamentDays(event);
  if (days.length === 0) return '';

  const formatDM = (iso: string) => `${iso.slice(8, 10)}.${iso.slice(5, 7)}.`;
  const formatDMY = (iso: string) =>
    `${iso.slice(8, 10)}.${iso.slice(5, 7)}.${iso.slice(0, 4)}`;

  if (days.length === 1) {
    return formatDMY(days[0]);
  }

  const allSameYear = days.every((d) => d.slice(0, 4) === days[0].slice(0, 4));
  const isContiguous = days.every(
    (d, i) => i === 0 || addDaysIso(days[i - 1], 1) === d,
  );

  if (isContiguous) {
    const first = days[0];
    const last = days[days.length - 1];
    return allSameYear
      ? `${formatDM(first)} – ${formatDMY(last)}`
      : `${formatDMY(first)} – ${formatDMY(last)}`;
  }

  if (allSameYear) {
    const year = days[0].slice(0, 4);
    if (days.length <= 5) {
      return `${days.map(formatDM).join(', ')}${year}`;
    }
    return `${days.slice(0, 4).map(formatDM).join(', ')} … ${formatDMY(days[days.length - 1])}`;
  }

  if (days.length <= 4) {
    return days.map(formatDMY).join(', ');
  }
  return `${days.slice(0, 3).map(formatDMY).join(', ')} … ${formatDMY(days[days.length - 1])}`;
}

/**
 * Computes exact total duration in minutes for a tournament independent of startTime.
 */
export function calculateTournamentDurationMinutes(
  config: PlannerDurationConfig,
): number {
  const preview = generatePreviewSchedule({
    id: config.id ?? 'dur-calc',
    startTime: '00:00',
    maxTeams: config.maxTeams,
    groupCount: config.groupCount,
    fieldCount: config.fieldCount,
    playingMode: config.playingMode,
    includeLowerPlacementGames: config.includeLowerPlacementGames,
    playTimeMinutes: config.playTimeMinutes,
    pauseMinutes: config.pauseMinutes,
  });
  return Math.max(config.playTimeMinutes, preview.totalDurationMinutes);
}

export interface EvaluatedPlacedTournament {
  id: string;
  startMinutes: number;
  endMinutes: number;
  durationMinutes: number;
  hasOverlap: boolean;
  overflowsDayEnd: boolean;
  startsBeforeDayStart: boolean;
  hasFitIssue: boolean;
}

export interface EvaluatedDaySchedule {
  date: string;
  dayStartMinutes: number;
  dayEndMinutes: number;
  availableMinutes: number;
  usedMinutes: number;
  freeMinutes: number;
  placements: EvaluatedPlacedTournament[];
  hasOverlap: boolean;
  hasOverflow: boolean;
  hasIssues: boolean;
}

/**
 * Evaluates all tournaments placed on a given day against the day's operating window
 * and checks for overlaps and day-boundary overflows.
 */
export function evaluateDaySchedule(
  date: string,
  allItems: PlannerTournamentItem[],
  dayStartTime: string = DEFAULT_DAY_START_TIME,
  dayEndTime: string = DEFAULT_DAY_END_TIME,
): EvaluatedDaySchedule {
  const dayStartMinutes = parseTimeMinutes(dayStartTime);
  const rawEnd = parseTimeMinutes(dayEndTime);
  const dayEndMinutes = Math.max(dayStartMinutes + 60, rawEnd);
  const availableMinutes = dayEndMinutes - dayStartMinutes;

  const dayItems = allItems
    .filter((item) => isTournamentScheduled(item) && item.date === date)
    .map((item) => {
      const startMinutes = parseTimeMinutes(item.startTime);
      const durationMinutes = calculateTournamentDurationMinutes(item);
      const endMinutes = startMinutes + durationMinutes;
      return {
        id: item.id,
        startMinutes,
        endMinutes,
        durationMinutes,
      };
    })
    .sort((a, b) => a.startMinutes - b.startMinutes);

  const placements: EvaluatedPlacedTournament[] = dayItems.map((item) => {
    const hasOverlap = dayItems.some(
      (other) =>
        other.id !== item.id &&
        item.startMinutes < other.endMinutes &&
        other.startMinutes < item.endMinutes,
    );
    const overflowsDayEnd = item.endMinutes > dayEndMinutes;
    const startsBeforeDayStart = item.startMinutes < dayStartMinutes;
    return {
      ...item,
      hasOverlap,
      overflowsDayEnd,
      startsBeforeDayStart,
      hasFitIssue: hasOverlap || overflowsDayEnd || startsBeforeDayStart,
    };
  });

  const usedMinutes = placements.reduce(
    (sum, p) => sum + p.durationMinutes,
    0,
  );
  const freeMinutes = availableMinutes - usedMinutes;
  const hasOverlap = placements.some((p) => p.hasOverlap);
  const hasOverflow = placements.some(
    (p) => p.overflowsDayEnd || p.startsBeforeDayStart,
  );

  return {
    date,
    dayStartMinutes,
    dayEndMinutes,
    availableMinutes,
    usedMinutes,
    freeMinutes,
    placements,
    hasOverlap,
    hasOverflow,
    hasIssues: hasOverlap || hasOverflow,
  };
}

/**
 * Finds the earliest snapped start time on `date` that does not overlap any existing
 * placed tournament (excluding `excludeId`). Falls back to immediately after the last
 * tournament (even if overflowing) so the user can see it and edit to fit.
 */
export function findNextAvailableSlotOnDay(
  date: string,
  durationMinutes: number,
  allItems: PlannerTournamentItem[],
  dayStartTime: string = DEFAULT_DAY_START_TIME,
  dayEndTime: string = DEFAULT_DAY_END_TIME,
  excludeId?: string,
): string {
  const dayStart = parseTimeMinutes(dayStartTime);
  const dayEnd = Math.max(dayStart + 60, parseTimeMinutes(dayEndTime));

  const occupied = allItems
    .filter(
      (item) =>
        item.id !== excludeId &&
        isTournamentScheduled(item) &&
        item.date === date,
    )
    .map((item) => {
      const s = parseTimeMinutes(item.startTime);
      return { start: s, end: s + calculateTournamentDurationMinutes(item) };
    })
    .sort((a, b) => a.start - b.start);

  let candidate = dayStart;
  for (const block of occupied) {
    if (candidate + durationMinutes <= block.start) {
      return formatTimeMinutes(candidate);
    }
    if (block.end > candidate) {
      candidate =
        Math.ceil(block.end / PLANNER_SNAP_MINUTES) * PLANNER_SNAP_MINUTES;
    }
  }

  // Either fits after the last block or overflows at the end (clamped safely before 23:45)
  const clamped = Math.min(Math.max(dayStart, candidate), Math.max(dayStart, dayEnd - PLANNER_SNAP_MINUTES));
  return formatTimeMinutes(clamped);
}
