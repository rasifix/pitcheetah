import type {
  OrganizerEventShiftPlan,
  OrganizerShift,
  ShiftAssignment,
  ShiftTask,
  ShiftTaskCategory,
} from '@pitcheetah/shared';
import {
  buildShiftPlanCsv,
  buildShiftPlanPrintableHtml,
  computeRemainingShiftSpots,
  formatShiftPlanCsvFilename,
  parseShiftTimeToMinutes,
  shiftTimeSlotsOverlap,
  sortShiftsChronologically,
} from '@pitcheetah/shared';
import type { OrganizerEventDetailDto } from '../../../api/types';
import type { Dictionary } from '../../../i18n';
import { formatTournamentLabel } from '../../../components/domain/formatHelpers';

export interface ShiftPlanFilters {
  date: string;
  category: ShiftTaskCategory | 'ALL';
  unfilledOnly: boolean;
}

export interface TaskShiftGroup {
  task: ShiftTask;
  shifts: OrganizerShift[];
}

export interface DayShiftEntry {
  shift: OrganizerShift;
  task: ShiftTask;
}

export interface DayShiftGroup {
  date: string;
  entries: DayShiftEntry[];
}

export interface VolunteerShiftItem {
  assignment: ShiftAssignment;
  shift: OrganizerShift;
  task: ShiftTask;
  durationMinutes: number;
}

export interface VolunteerDirectoryEntry {
  email: string;
  name: string;
  phone?: string;
  clubTeamAffiliation?: string;
  shifts: VolunteerShiftItem[];
  totalMinutes: number;
  confirmedCount: number;
  assignedCount: number;
  pendingCount: number;
}

export interface VolunteerSuggestion {
  entry: VolunteerDirectoryEntry;
  hasOverlap: boolean;
}

export function buildUnlistedShiftSignupUrl(token: string): string {
  const origin =
    typeof window !== 'undefined' ? window.location.origin : 'https://pitcheetah.ch';
  return `${origin}/shifts#token=${encodeURIComponent(token)}`;
}

export function collectShiftDates(
  eventDays: string[],
  shifts: OrganizerShift[],
): string[] {
  const dates = new Set<string>(eventDays);
  for (const s of shifts) dates.add(s.date);
  return Array.from(dates).sort();
}

export function filterPlanShifts(
  plan: OrganizerEventShiftPlan,
  filters: ShiftPlanFilters,
): OrganizerShift[] {
  const tasksById = new Map(plan.tasks.map((t) => [t.id, t]));
  const nowIso = new Date().toISOString();
  return sortShiftsChronologically(
    plan.shifts.filter((shift) => {
      const task = tasksById.get(shift.taskId);
      if (!task) return false;
      if (filters.date !== 'ALL' && shift.date !== filters.date) return false;
      if (filters.category !== 'ALL' && task.category !== filters.category) {
        return false;
      }
      if (
        filters.unfilledOnly &&
        computeRemainingShiftSpots(shift.headcountNeeded, shift.assignments, nowIso) <= 0
      ) {
        return false;
      }
      return true;
    }),
  );
}

export function groupShiftsByTask(
  plan: OrganizerEventShiftPlan,
  filters: ShiftPlanFilters,
): TaskShiftGroup[] {
  const filteredShifts = filterPlanShifts(plan, filters);
  const byTask = new Map<string, OrganizerShift[]>();
  for (const s of filteredShifts) {
    const list = byTask.get(s.taskId) ?? [];
    list.push(s);
    byTask.set(s.taskId, list);
  }

  return plan.tasks
    .filter((task) => {
      if (filters.category !== 'ALL' && task.category !== filters.category) {
        return false;
      }
      if (filters.date !== 'ALL' || filters.unfilledOnly) {
        return (byTask.get(task.id)?.length ?? 0) > 0;
      }
      return true;
    })
    .map((task) => ({
      task,
      shifts: byTask.get(task.id) ?? [],
    }));
}

export function groupShiftsByDay(
  plan: OrganizerEventShiftPlan,
  filters: ShiftPlanFilters,
): DayShiftGroup[] {
  const tasksById = new Map(plan.tasks.map((t) => [t.id, t]));
  const filteredShifts = filterPlanShifts(plan, filters);
  const byDay = new Map<string, DayShiftEntry[]>();

  for (const shift of filteredShifts) {
    const task = tasksById.get(shift.taskId);
    if (!task) continue;
    const list = byDay.get(shift.date) ?? [];
    list.push({ shift, task });
    byDay.set(shift.date, list);
  }

  return Array.from(byDay.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, entries]) => ({ date, entries }));
}

function computeShiftDurationMinutes(startTime: string, endTime: string): number {
  const start = parseShiftTimeToMinutes(startTime);
  const end = parseShiftTimeToMinutes(endTime);
  if (!Number.isFinite(start) || !Number.isFinite(end) || end <= start) return 0;
  return end - start;
}

export function buildVolunteerDirectory(
  plan: OrganizerEventShiftPlan,
  filters?: Pick<ShiftPlanFilters, 'date' | 'category'>,
): VolunteerDirectoryEntry[] {
  const tasksById = new Map(plan.tasks.map((t) => [t.id, t]));
  const shifts = sortShiftsChronologically(plan.shifts);
  const byEmail = new Map<string, VolunteerDirectoryEntry>();

  for (const shift of shifts) {
    const task = tasksById.get(shift.taskId);
    if (!task) continue;
    if (filters) {
      if (filters.date !== 'ALL' && shift.date !== filters.date) continue;
      if (filters.category !== 'ALL' && task.category !== filters.category) {
        continue;
      }
    }
    const durationMinutes = computeShiftDurationMinutes(
      shift.startTime,
      shift.endTime,
    );

    for (const assignment of shift.assignments) {
      const key = assignment.volunteerEmail.trim().toLowerCase();
      let entry = byEmail.get(key);
      if (!entry) {
        entry = {
          email: key,
          name: assignment.volunteerName,
          ...(assignment.volunteerPhone ? { phone: assignment.volunteerPhone } : {}),
          ...(assignment.clubTeamAffiliation
            ? { clubTeamAffiliation: assignment.clubTeamAffiliation }
            : {}),
          shifts: [],
          totalMinutes: 0,
          confirmedCount: 0,
          assignedCount: 0,
          pendingCount: 0,
        };
        byEmail.set(key, entry);
      } else {
        if (assignment.volunteerName) entry.name = assignment.volunteerName;
        if (assignment.volunteerPhone) entry.phone = assignment.volunteerPhone;
        if (assignment.clubTeamAffiliation) {
          entry.clubTeamAffiliation = assignment.clubTeamAffiliation;
        }
      }

      entry.shifts.push({ assignment, shift, task, durationMinutes });
      entry.totalMinutes += durationMinutes;
      if (assignment.status === 'CONFIRMED') entry.confirmedCount += 1;
      else if (assignment.status === 'ASSIGNED') entry.assignedCount += 1;
      else entry.pendingCount += 1;
    }
  }

  return Array.from(byEmail.values()).sort((a, b) =>
    a.name.localeCompare(b.name, 'de-CH', { sensitivity: 'base' }),
  );
}

export function filterVolunteerDirectory(
  entries: VolunteerDirectoryEntry[],
  rawQuery: string,
): VolunteerDirectoryEntry[] {
  const q = rawQuery.trim().toLowerCase();
  if (!q) return entries;
  return entries.filter((entry) => {
    const haystack = [
      entry.name,
      entry.email,
      entry.phone ?? '',
      entry.clubTeamAffiliation ?? '',
      ...entry.shifts.map((s) => s.task.title),
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(q);
  });
}

export function findVolunteerSuggestions(
  entries: VolunteerDirectoryEntry[],
  rawQuery: string,
  targetShift: OrganizerShift,
): VolunteerSuggestion[] {
  const q = rawQuery.trim().toLowerCase();
  const matched = q
    ? entries.filter((entry) =>
        [
          entry.name,
          entry.email,
          entry.phone ?? '',
          entry.clubTeamAffiliation ?? '',
        ]
          .join(' ')
          .toLowerCase()
          .includes(q),
      )
    : entries;

  return matched.slice(0, 8).map((entry) => ({
    entry,
    hasOverlap: entry.shifts.some(({ shift }) =>
      shiftTimeSlotsOverlap(shift, targetShift),
    ),
  }));
}

export function formatMinutesHoursLabel(totalMinutes: number): string {
  const safe = Math.max(0, Math.round(totalMinutes));
  const hours = Math.floor(safe / 60);
  const mins = safe % 60;
  if (hours === 0) return `${mins} Min.`;
  if (mins === 0) return `${hours} h`;
  return `${hours} h ${String(mins).padStart(2, '0')} Min.`;
}

export function formatDateCH(isoDate: string): string {
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  return `${parts[2]}.${parts[1]}.${parts[0]}`;
}

function buildExportPayload(
  event: OrganizerEventDetailDto,
  plan: OrganizerEventShiftPlan,
  t: Dictionary,
) {
  const tournamentLabels: Record<string, string> = {};
  for (const tour of event.tournaments) {
    tournamentLabels[tour.id] = formatTournamentLabel(tour, t);
  }
  const dateRange =
    event.startDate === event.endDate
      ? formatDateCH(event.startDate)
      : `${formatDateCH(event.startDate)} – ${formatDateCH(event.endDate)}`;
  return {
    eventName: event.name,
    clubName: event.clubName,
    venue: event.venue,
    dateRange,
    plan,
    tournamentLabels,
    labels: {
      ...t.shifts.export,
      categories: t.shifts.categories,
      modes: t.shifts.modes,
      sources: t.shifts.sources,
      statuses: t.shifts.statuses,
    },
  };
}

export function downloadShiftPlanCsv(
  event: OrganizerEventDetailDto,
  plan: OrganizerEventShiftPlan,
  t: Dictionary,
): void {
  const csv = buildShiftPlanCsv(buildExportPayload(event, plan, t));
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = formatShiftPlanCsvFilename(event.name);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function printShiftPlanPdf(
  event: OrganizerEventDetailDto,
  plan: OrganizerEventShiftPlan,
  t: Dictionary,
): boolean {
  const html = buildShiftPlanPrintableHtml(buildExportPayload(event, plan, t));
  const popup = window.open('', '_blank');
  if (popup) {
    popup.document.open();
    popup.document.write(html);
    popup.document.close();
    popup.opener = null;
    popup.focus();
    setTimeout(() => popup.print(), 150);
    return true;
  }

  // Fallback when a popup blocker prevents opening a new tab: print via hidden iframe.
  const iframe = document.createElement('iframe');
  iframe.style.position = 'fixed';
  iframe.style.width = '0';
  iframe.style.height = '0';
  iframe.style.border = '0';
  document.body.appendChild(iframe);
  const doc = iframe.contentDocument;
  const win = iframe.contentWindow;
  if (!doc || !win) {
    document.body.removeChild(iframe);
    return false;
  }
  doc.open();
  doc.write(html);
  doc.close();
  win.focus();
  setTimeout(() => {
    win.print();
    setTimeout(() => {
      if (iframe.parentNode) iframe.parentNode.removeChild(iframe);
    }, 1000);
  }, 150);
  return true;
}
