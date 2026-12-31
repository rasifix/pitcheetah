import type {
  OrganizerEventShiftPlan,
  OrganizerShift,
  ShiftTask,
  ShiftTaskCategory,
} from '@pitcheetah/shared';
import {
  buildShiftPlanCsv,
  buildShiftPlanPrintableHtml,
  computeRemainingShiftSpots,
  formatShiftPlanCsvFilename,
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
  const popup = window.open('', '_blank', 'noopener,noreferrer');
  if (!popup) return false;
  popup.document.open();
  popup.document.write(html);
  popup.document.close();
  popup.focus();
  setTimeout(() => popup.print(), 200);
  return true;
}
