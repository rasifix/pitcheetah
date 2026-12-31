import {
  buildShiftIcs,
  findOverlappingShiftIds,
  formatShiftIcsFilename,
} from '@pitcheetah/shared';
import type {
  ShiftTaskCategory,
  VolunteerBoardShift,
  VolunteerBoardTask,
  VolunteerEventMeta,
  VolunteerPersonalShiftItem,
  VolunteerShiftBoard,
} from '@pitcheetah/shared';

export function readBookmarkToken(location: { hash: string; search: string }): string {
  const fragment = new URLSearchParams(location.hash.slice(1));
  const query = new URLSearchParams(location.search);
  return (fragment.get('token') ?? query.get('token') ?? '').trim();
}

export function formatDateCH(isoDate: string): string {
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  return `${parts[2]}.${parts[1]}.${parts[0]}`;
}

export function formatEventDateRange(event: VolunteerEventMeta): string {
  if (event.startDate === event.endDate) return formatDateCH(event.startDate);
  return `${formatDateCH(event.startDate)} – ${formatDateCH(event.endDate)}`;
}

export function buildPersonalShiftUrl(token: string): string {
  const origin =
    typeof window !== 'undefined' ? window.location.origin : 'https://pitcheetah.ch';
  return `${origin}/my-shifts#token=${encodeURIComponent(token)}`;
}

export interface BoardTaskGroup {
  task: VolunteerBoardTask;
  shifts: VolunteerBoardShift[];
}

export function filterBoardTasks(
  board: VolunteerShiftBoard,
  dateFilter: string,
  categoryFilter: ShiftTaskCategory | 'ALL',
): BoardTaskGroup[] {
  const byTask = new Map<string, VolunteerBoardShift[]>();
  for (const shift of board.shifts) {
    if (dateFilter !== 'ALL' && shift.date !== dateFilter) continue;
    const list = byTask.get(shift.taskId) ?? [];
    list.push(shift);
    byTask.set(shift.taskId, list);
  }

  return board.tasks
    .filter((task) => {
      if (categoryFilter !== 'ALL' && task.category !== categoryFilter) {
        return false;
      }
      return (byTask.get(task.id)?.length ?? 0) > 0;
    })
    .map((task) => ({
      task,
      shifts: byTask.get(task.id) ?? [],
    }));
}

export function collectBoardDates(board: VolunteerShiftBoard): string[] {
  const set = new Set<string>();
  for (const shift of board.shifts) set.add(shift.date);
  return Array.from(set).sort();
}

export function detectSelectedBoardOverlaps(
  shifts: VolunteerBoardShift[],
  selectedIds: string[],
): string[] {
  const selectedSet = new Set(selectedIds);
  const chosen = shifts
    .filter((s) => selectedSet.has(s.id))
    .map((s) => ({
      id: s.id,
      date: s.date,
      startTime: s.startTime,
      endTime: s.endTime,
    }));
  return findOverlappingShiftIds(chosen, []);
}

export function downloadVolunteerIcs(
  event: VolunteerEventMeta,
  shifts: VolunteerPersonalShiftItem[],
  personalToken?: string,
): void {
  const ics = buildShiftIcs({
    eventName: event.name,
    venue: event.venue,
    organizerContactEmail: event.contactEmail,
    ...(personalToken ? { personalShiftUrl: buildPersonalShiftUrl(personalToken) } : {}),
    shifts: shifts.map((s) => ({
      uid: s.assignmentId,
      taskTitle: s.taskTitle,
      date: s.date,
      arrivalTime: s.arrivalTime,
      startTime: s.startTime,
      endTime: s.endTime,
      location: s.location,
      instructions: s.instructions,
      note: s.note,
      contact: s.contact,
      linkedTournamentLabel: s.linkedTournament?.customName,
    })),
  });

  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = formatShiftIcsFilename(event.name);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
