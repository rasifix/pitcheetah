import type { SfvCategory, StrengthLevel } from './types.js';
import {
  calculateTournamentDurationMinutes,
  isTournamentScheduled,
  type PlannerTournamentItem,
} from './planner.js';

export type ShiftTaskCategory =
  | 'SPIELBETRIEB'
  | 'FESTWIRTSCHAFT'
  | 'LOGISTIK'
  | 'SONSTIGES';

export type ShiftAssignmentMode =
  | 'OPEN_SELF_SIGNUP'
  | 'ORGANIZER_ASSIGNED_ONLY';

export type ShiftAssignmentSource = 'SELF_SIGNUP' | 'ORGANIZER_ASSIGNED';

export type ShiftAssignmentStatus =
  | 'PENDING_VERIFICATION'
  | 'ASSIGNED'
  | 'CONFIRMED';

export interface ShiftContact {
  name: string;
  phone?: string;
  email?: string;
}

export interface ShiftCoverageSummary {
  totalSlots: number;
  filledSlots: number;
  confirmedSlots: number;
  assignedSlots: number;
  pendingVerificationSlots: number;
  openSlots: number;
  taskCount: number;
  shiftCount: number;
}

export interface ShiftTask {
  id: string;
  eventId: string;
  title: string;
  category?: ShiftTaskCategory;
  location?: string;
  instructions?: string;
  contact?: ShiftContact;
  assignmentMode: ShiftAssignmentMode;
  defaultArrivalOffsetMinutes: number;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface ShiftAssignment {
  id: string;
  eventId: string;
  taskId: string;
  shiftId: string;
  volunteerName: string;
  volunteerEmail: string;
  volunteerPhone?: string;
  clubTeamAffiliation?: string;
  source: ShiftAssignmentSource;
  status: ShiftAssignmentStatus;
  expiresAt?: string;
  confirmedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface OrganizerShift {
  id: string;
  eventId: string;
  taskId: string;
  date: string;
  startTime: string;
  endTime: string;
  arrivalTime: string;
  headcountNeeded: number;
  tournamentId?: string;
  note?: string;
  assignments: ShiftAssignment[];
  createdAt: string;
  updatedAt: string;
}

export interface EventShiftConfigView {
  eventId: string;
  shiftSignupOpen: boolean;
  shiftSignupToken: string;
  volunteersPurgedAt?: string;
}

export interface OrganizerEventShiftPlan {
  config: EventShiftConfigView;
  tasks: ShiftTask[];
  shifts: OrganizerShift[];
  summary: ShiftCoverageSummary;
}

export interface VolunteerEventMeta {
  id: string;
  name: string;
  clubName: string;
  venue: string;
  contactEmail?: string;
  startDate: string;
  endDate: string;
  tournamentDays: string[];
}

export interface VolunteerLinkedTournamentInfo {
  id: string;
  customName: string;
  sfvCategory: SfvCategory;
  strengthLevels: StrengthLevel[];
  fieldCount: number;
  schedulePublished: boolean;
}

export interface VolunteerBoardTask {
  id: string;
  title: string;
  category?: ShiftTaskCategory;
  location?: string;
  instructions?: string;
  contact?: ShiftContact;
  sortOrder: number;
}

export interface VolunteerBoardShift {
  id: string;
  taskId: string;
  date: string;
  startTime: string;
  endTime: string;
  arrivalTime: string;
  headcountNeeded: number;
  remainingSpots: number;
  note?: string;
  linkedTournament?: VolunteerLinkedTournamentInfo;
}

export interface VolunteerShiftBoard {
  state: 'OPEN' | 'CLOSED';
  event: VolunteerEventMeta;
  tasks: VolunteerBoardTask[];
  shifts: VolunteerBoardShift[];
  signedInUser?: {
    name: string;
    email: string;
    phone?: string;
  };
}

export interface VolunteerPersonalShiftItem {
  assignmentId: string;
  shiftId: string;
  taskId: string;
  taskTitle: string;
  category?: ShiftTaskCategory;
  date: string;
  arrivalTime: string;
  startTime: string;
  endTime: string;
  location?: string;
  instructions?: string;
  note?: string;
  contact?: ShiftContact;
  linkedTournament?: VolunteerLinkedTournamentInfo;
  status: 'ASSIGNED' | 'CONFIRMED';
  confirmedAt?: string;
}

export interface VolunteerPersonalShiftsView {
  event: VolunteerEventMeta;
  volunteerName: string;
  shifts: VolunteerPersonalShiftItem[];
}

export interface VolunteerSignupResult {
  mode: 'CONFIRMED' | 'PENDING_VERIFICATION';
  shiftCount: number;
  expiresAt?: string;
  personalAccessToken?: string;
  personalShifts?: VolunteerPersonalShiftsView;
}

export interface VolunteerVerificationResult {
  confirmedCount: number;
  personalAccessToken: string;
  personalShifts: VolunteerPersonalShiftsView;
}

export interface ShiftTaskPreset {
  id: string;
  title: string;
  category: ShiftTaskCategory;
  assignmentMode: ShiftAssignmentMode;
  defaultArrivalOffsetMinutes: number;
}

export const GUEST_SHIFT_HOLD_MINUTES = 30;

export const SHIFT_TASK_CATEGORIES: readonly ShiftTaskCategory[] = [
  'SPIELBETRIEB',
  'FESTWIRTSCHAFT',
  'LOGISTIK',
  'SONSTIGES',
] as const;

export const SHIFT_TASK_PRESETS: readonly ShiftTaskPreset[] = [
  {
    id: 'referee',
    title: 'Schiedsrichter',
    category: 'SPIELBETRIEB',
    assignmentMode: 'ORGANIZER_ASSIGNED_ONLY',
    defaultArrivalOffsetMinutes: 20,
  },
  {
    id: 'kiosk',
    title: 'Festwirtschaft / Kiosk',
    category: 'FESTWIRTSCHAFT',
    assignmentMode: 'OPEN_SELF_SIGNUP',
    defaultArrivalOffsetMinutes: 15,
  },
  {
    id: 'grill',
    title: 'Grill',
    category: 'FESTWIRTSCHAFT',
    assignmentMode: 'OPEN_SELF_SIGNUP',
    defaultArrivalOffsetMinutes: 15,
  },
  {
    id: 'setup',
    title: 'Aufbau',
    category: 'LOGISTIK',
    assignmentMode: 'OPEN_SELF_SIGNUP',
    defaultArrivalOffsetMinutes: 10,
  },
  {
    id: 'teardown',
    title: 'Abbau',
    category: 'LOGISTIK',
    assignmentMode: 'OPEN_SELF_SIGNUP',
    defaultArrivalOffsetMinutes: 10,
  },
  {
    id: 'desk',
    title: 'Turnierleitung / Speaker',
    category: 'SPIELBETRIEB',
    assignmentMode: 'ORGANIZER_ASSIGNED_ONLY',
    defaultArrivalOffsetMinutes: 20,
  },
  {
    id: 'parking',
    title: 'Parkplatz',
    category: 'LOGISTIK',
    assignmentMode: 'OPEN_SELF_SIGNUP',
    defaultArrivalOffsetMinutes: 15,
  },
  {
    id: 'first-aid',
    title: 'Sanität',
    category: 'SONSTIGES',
    assignmentMode: 'ORGANIZER_ASSIGNED_ONLY',
    defaultArrivalOffsetMinutes: 15,
  },
] as const;

export function parseShiftTimeToMinutes(hhmm: string): number {
  const match = /^(\d{2}):(\d{2})$/.exec(hhmm);
  if (!match) return Number.NaN;
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (hours < 0 || hours > 23 || minutes < 0 || minutes > 59) {
    return Number.NaN;
  }
  return hours * 60 + minutes;
}

export function formatShiftMinutesToTime(totalMinutes: number): string {
  const clamped = Math.max(0, Math.min(23 * 60 + 59, Math.floor(totalMinutes)));
  const hours = Math.floor(clamped / 60);
  const minutes = clamped % 60;
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
}

export function computeShiftArrivalTime(
  startTime: string,
  offsetMinutes: number,
): string {
  const start = parseShiftTimeToMinutes(startTime);
  if (!Number.isFinite(start)) return startTime;
  const safeOffset = Math.max(0, Math.min(120, Math.floor(offsetMinutes)));
  return formatShiftMinutesToTime(Math.max(0, start - safeOffset));
}

export function isValidShiftTimeWindow(
  arrivalTime: string,
  startTime: string,
  endTime: string,
): boolean {
  const arrival = parseShiftTimeToMinutes(arrivalTime);
  const start = parseShiftTimeToMinutes(startTime);
  const end = parseShiftTimeToMinutes(endTime);
  if (!Number.isFinite(arrival) || !Number.isFinite(start) || !Number.isFinite(end)) {
    return false;
  }
  return arrival <= start && start < end;
}

export interface TimeBlockSeriesInput {
  date: string;
  fromTime: string;
  toTime: string;
  blockDurationMinutes: number;
  arrivalOffsetMinutes: number;
  headcountNeeded: number;
  tournamentId?: string;
  note?: string;
}

export interface GeneratedShiftBlock {
  date: string;
  startTime: string;
  endTime: string;
  arrivalTime: string;
  headcountNeeded: number;
  tournamentId?: string;
  note?: string;
}

export interface TournamentShiftCandidate extends PlannerTournamentItem {
  withReferee: boolean;
}

export interface GenerateTournamentShiftsInput {
  tournaments: ReadonlyArray<TournamentShiftCandidate>;
  headcountPerTournament: number;
  scaleByFieldCount?: boolean;
  arrivalOffsetMinutes: number;
  endBufferMinutes?: number;
  note?: string;
}

/**
 * Generates one tournament-linked Shift per scheduled Tournament using its exact
 * date, startTime, calculated schedule endTime (+ optional end buffer), and arrival offset.
 * Unscheduled tournaments (missing date or startTime) are skipped.
 */
export function generateShiftsForTournaments(
  input: GenerateTournamentShiftsInput,
): GeneratedShiftBlock[] {
  const safeBaseHeadcount = Math.max(
    1,
    Math.min(50, Math.floor(input.headcountPerTournament) || 1),
  );
  const safeBuffer = Math.max(
    0,
    Math.min(120, Math.floor(input.endBufferMinutes ?? 0) || 0),
  );
  const trimmedNote = input.note?.trim();

  const generated: GeneratedShiftBlock[] = [];
  for (const tour of input.tournaments) {
    if (!isTournamentScheduled(tour)) continue;
    const startMinutes = parseShiftTimeToMinutes(tour.startTime);
    if (!Number.isFinite(startMinutes)) continue;
    const duration = calculateTournamentDurationMinutes(tour);
    const endMinutes = Math.min(23 * 60 + 59, startMinutes + duration + safeBuffer);
    if (endMinutes <= startMinutes) continue;

    const headcountNeeded = input.scaleByFieldCount
      ? Math.max(1, Math.min(50, safeBaseHeadcount * Math.max(1, tour.fieldCount)))
      : safeBaseHeadcount;

    generated.push({
      date: tour.date,
      startTime: formatShiftMinutesToTime(startMinutes),
      endTime: formatShiftMinutesToTime(endMinutes),
      arrivalTime: computeShiftArrivalTime(
        formatShiftMinutesToTime(startMinutes),
        input.arrivalOffsetMinutes,
      ),
      headcountNeeded,
      tournamentId: tour.id,
      ...(trimmedNote ? { note: trimmedNote } : {}),
    });
  }

  return sortShiftsChronologically(generated);
}

/**
 * Splits a continuous time range (e.g. 08:00-17:00) into consecutive blocks
 * of `blockDurationMinutes` (e.g. 180 min -> 08:00-11:00, 11:00-14:00, 14:00-17:00).
 * If the remaining tail is >= 30 minutes, includes a shorter final block ending at `toTime`.
 */
export function generateShiftTimeBlockSeries(
  input: TimeBlockSeriesInput,
): GeneratedShiftBlock[] {
  const from = parseShiftTimeToMinutes(input.fromTime);
  const to = parseShiftTimeToMinutes(input.toTime);
  const duration = Math.floor(input.blockDurationMinutes);
  if (!Number.isFinite(from) || !Number.isFinite(to) || from >= to || duration < 15) {
    return [];
  }

  const blocks: GeneratedShiftBlock[] = [];
  let cursor = from;
  while (cursor < to && blocks.length < 24) {
    const next = Math.min(to, cursor + duration);
    if (next - cursor < 15) break;
    const startTime = formatShiftMinutesToTime(cursor);
    const endTime = formatShiftMinutesToTime(next);
    blocks.push({
      date: input.date,
      startTime,
      endTime,
      arrivalTime: computeShiftArrivalTime(startTime, input.arrivalOffsetMinutes),
      headcountNeeded: input.headcountNeeded,
      ...(input.tournamentId ? { tournamentId: input.tournamentId } : {}),
      ...(input.note?.trim() ? { note: input.note.trim() } : {}),
    });
    cursor = next;
  }
  return blocks;
}

export function isShiftAssignmentActive(
  assignment: Pick<ShiftAssignment, 'status' | 'expiresAt'>,
  nowIso: string,
): boolean {
  if (assignment.status !== 'PENDING_VERIFICATION') return true;
  if (!assignment.expiresAt) return false;
  return assignment.expiresAt > nowIso;
}

export function computeShiftHoldExpiresAt(nowIso: string): string {
  const ms = Date.parse(nowIso);
  const base = Number.isFinite(ms) ? ms : Date.now();
  return new Date(base + GUEST_SHIFT_HOLD_MINUTES * 60_000).toISOString();
}

export function computeShiftCoverageSummary(
  tasks: ReadonlyArray<Pick<ShiftTask, 'id'>>,
  shifts: ReadonlyArray<{
    headcountNeeded: number;
    assignments: ReadonlyArray<Pick<ShiftAssignment, 'status' | 'expiresAt'>>;
  }>,
  nowIso: string = new Date().toISOString(),
): ShiftCoverageSummary {
  let totalSlots = 0;
  let confirmedSlots = 0;
  let assignedSlots = 0;
  let pendingVerificationSlots = 0;

  for (const shift of shifts) {
    totalSlots += shift.headcountNeeded;
    for (const assignment of shift.assignments) {
      if (!isShiftAssignmentActive(assignment, nowIso)) continue;
      if (assignment.status === 'CONFIRMED') confirmedSlots++;
      else if (assignment.status === 'ASSIGNED') assignedSlots++;
      else if (assignment.status === 'PENDING_VERIFICATION') {
        pendingVerificationSlots++;
      }
    }
  }

  const filledSlots = confirmedSlots + assignedSlots + pendingVerificationSlots;
  const openSlots = Math.max(0, totalSlots - filledSlots);

  return {
    totalSlots,
    filledSlots,
    confirmedSlots,
    assignedSlots,
    pendingVerificationSlots,
    openSlots,
    taskCount: tasks.length,
    shiftCount: shifts.length,
  };
}

export function computeRemainingShiftSpots(
  headcountNeeded: number,
  assignments: ReadonlyArray<Pick<ShiftAssignment, 'status' | 'expiresAt'>>,
  nowIso: string = new Date().toISOString(),
): number {
  const activeCount = assignments.filter((a) =>
    isShiftAssignmentActive(a, nowIso),
  ).length;
  return Math.max(0, headcountNeeded - activeCount);
}

export interface ShiftTimeSlotLike {
  id: string;
  date: string;
  startTime: string;
  endTime: string;
}

export function shiftTimeSlotsOverlap(
  a: ShiftTimeSlotLike,
  b: ShiftTimeSlotLike,
): boolean {
  if (a.date !== b.date) return false;
  const startA = parseShiftTimeToMinutes(a.startTime);
  const endA = parseShiftTimeToMinutes(a.endTime);
  const startB = parseShiftTimeToMinutes(b.startTime);
  const endB = parseShiftTimeToMinutes(b.endTime);
  if (
    !Number.isFinite(startA) ||
    !Number.isFinite(endA) ||
    !Number.isFinite(startB) ||
    !Number.isFinite(endB)
  ) {
    return false;
  }
  return startA < endB && startB < endA;
}

/**
 * Returns IDs of candidate shifts that overlap either with another candidate shift
 * or with any shift in `existingShifts`.
 */
export function findOverlappingShiftIds(
  candidates: ReadonlyArray<ShiftTimeSlotLike>,
  existingShifts: ReadonlyArray<ShiftTimeSlotLike> = [],
): string[] {
  const overlapping = new Set<string>();

  for (let i = 0; i < candidates.length; i++) {
    const a = candidates[i]!;
    for (let j = i + 1; j < candidates.length; j++) {
      const b = candidates[j]!;
      if (shiftTimeSlotsOverlap(a, b)) {
        overlapping.add(a.id);
        overlapping.add(b.id);
      }
    }
    for (const existing of existingShifts) {
      if (shiftTimeSlotsOverlap(a, existing)) {
        overlapping.add(a.id);
      }
    }
  }

  return Array.from(overlapping);
}

export function sortShiftsChronologically<
  T extends { date: string; startTime: string; endTime: string; arrivalTime?: string },
>(items: ReadonlyArray<T>): T[] {
  return [...items].sort((a, b) => {
    if (a.date !== b.date) return a.date.localeCompare(b.date);
    if (a.startTime !== b.startTime) return a.startTime.localeCompare(b.startTime);
    if (a.endTime !== b.endTime) return a.endTime.localeCompare(b.endTime);
    return (a.arrivalTime ?? '').localeCompare(b.arrivalTime ?? '');
  });
}

function escapeIcsText(value: string): string {
  return value
    .replaceAll('\\', '\\\\')
    .replaceAll(';', '\\;')
    .replaceAll(',', '\\,')
    .replace(/\r?\n/g, '\\n');
}

function foldIcsLine(line: string): string {
  if (line.length <= 73) return line;
  const parts: string[] = [];
  let cursor = 0;
  while (cursor < line.length) {
    const chunkLen = cursor === 0 ? 73 : 72;
    const chunk = line.slice(cursor, cursor + chunkLen);
    parts.push(cursor === 0 ? chunk : ` ${chunk}`);
    cursor += chunkLen;
  }
  return parts.join('\r\n');
}

function formatIcsLocalDateTime(date: string, hhmm: string): string {
  const cleanDate = date.replaceAll('-', '');
  const cleanTime = hhmm.replaceAll(':', '');
  return `${cleanDate}T${cleanTime}00`;
}

function formatIcsUtcStamp(iso: string): string {
  const date = new Date(iso);
  const safe = Number.isNaN(date.getTime()) ? new Date() : date;
  return safe.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
}

export interface ShiftIcsEventInput {
  uid: string;
  taskTitle: string;
  date: string;
  arrivalTime: string;
  startTime: string;
  endTime: string;
  location?: string;
  instructions?: string;
  note?: string;
  contact?: ShiftContact;
  linkedTournamentLabel?: string;
}

export interface BuildShiftIcsInput {
  eventName: string;
  venue: string;
  organizerContactEmail?: string;
  personalShiftUrl?: string;
  shifts: ReadonlyArray<ShiftIcsEventInput>;
  nowIso?: string;
}

/**
 * Generates an RFC 5545 compliant `.ics` calendar string in `Europe/Zurich` local time
 * containing one VEVENT per shift (with arrival time, instructions, and contact info).
 */
export function buildShiftIcs(input: BuildShiftIcsInput): string {
  const dtStamp = formatIcsUtcStamp(input.nowIso ?? new Date().toISOString());
  const lines: string[] = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Pitcheetah//Volunteer Shift Plan//DE',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'X-WR-TIMEZONE:Europe/Zurich',
    'BEGIN:VTIMEZONE',
    'TZID:Europe/Zurich',
    'X-LIC-LOCATION:Europe/Zurich',
    'BEGIN:DAYLIGHT',
    'TZOFFSETFROM:+0100',
    'TZOFFSETTO:+0200',
    'TZNAME:CEST',
    'DTSTART:19700329T020000',
    'RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=-1SU',
    'END:DAYLIGHT',
    'BEGIN:STANDARD',
    'TZOFFSETFROM:+0200',
    'TZOFFSETTO:+0100',
    'TZNAME:CET',
    'DTSTART:19701025T030000',
    'RRULE:FREQ=YEARLY;BYMONTH=10;BYDAY=-1SU',
    'END:STANDARD',
    'END:VTIMEZONE',
  ];

  for (const shift of input.shifts) {
    const startDt = formatIcsLocalDateTime(shift.date, shift.startTime);
    const endDt = formatIcsLocalDateTime(shift.date, shift.endTime);
    const summary = `${shift.taskTitle} — ${input.eventName}`;
    const location = shift.location
      ? `${shift.location}, ${input.venue}`
      : input.venue;

    const descriptionParts: string[] = [
      `Anlass: ${input.eventName}`,
      `Aufgabe: ${shift.taskTitle}`,
      `Eintreffen: ${shift.arrivalTime} Uhr`,
      `Schicht: ${shift.startTime} – ${shift.endTime} Uhr`,
    ];
    if (shift.linkedTournamentLabel) {
      descriptionParts.push(`Turnier: ${shift.linkedTournamentLabel}`);
    }
    if (shift.instructions) {
      descriptionParts.push(`Hinweise: ${shift.instructions}`);
    }
    if (shift.note) {
      descriptionParts.push(`Schicht-Notiz: ${shift.note}`);
    }
    if (shift.contact) {
      const contactBits = [
        shift.contact.name,
        shift.contact.phone,
        shift.contact.email,
      ].filter(Boolean);
      descriptionParts.push(`Kontakt / Ressortleitung: ${contactBits.join(' · ')}`);
    } else if (input.organizerContactEmail) {
      descriptionParts.push(`OK-Kontakt: ${input.organizerContactEmail}`);
    }
    if (input.personalShiftUrl) {
      descriptionParts.push(`Mein Einsatzplan: ${input.personalShiftUrl}`);
    }

    const arrivalMins = parseShiftTimeToMinutes(shift.arrivalTime);
    const startMins = parseShiftTimeToMinutes(shift.startTime);
    const leadMins =
      Number.isFinite(arrivalMins) && Number.isFinite(startMins) && startMins > arrivalMins
        ? startMins - arrivalMins
        : 15;

    lines.push(
      'BEGIN:VEVENT',
      `UID:${escapeIcsText(shift.uid)}@pitcheetah.ch`,
      `DTSTAMP:${dtStamp}`,
      `DTSTART;TZID=Europe/Zurich:${startDt}`,
      `DTEND;TZID=Europe/Zurich:${endDt}`,
      `SUMMARY:${escapeIcsText(summary)}`,
      `LOCATION:${escapeIcsText(location)}`,
      `DESCRIPTION:${escapeIcsText(descriptionParts.join('\n'))}`,
      'BEGIN:VALARM',
      'ACTION:DISPLAY',
      `DESCRIPTION:${escapeIcsText(`Eintreffen für ${shift.taskTitle} um ${shift.arrivalTime} Uhr`)}`,
      `TRIGGER:-PT${Math.max(5, leadMins)}M`,
      'END:VALARM',
      'END:VEVENT',
    );
  }

  lines.push('END:VCALENDAR');
  return `${lines.map(foldIcsLine).join('\r\n')}\r\n`;
}

export function formatShiftIcsFilename(eventName: string): string {
  const clean = eventName
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 40) || 'Anlass';
  return `Helfereinsatz_${clean}.ics`;
}
