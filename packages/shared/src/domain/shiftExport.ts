import { escapeCsvCell } from './surveyExport.js';
import type {
  OrganizerEventShiftPlan,
  OrganizerShift,
  ShiftAssignmentMode,
  ShiftAssignmentSource,
  ShiftAssignmentStatus,
  ShiftTask,
  ShiftTaskCategory,
} from './shifts.js';
import { isShiftAssignmentActive, sortShiftsChronologically } from './shifts.js';

export interface ShiftExportLabels {
  documentTitle: string;
  eventLabel: string;
  clubLabel: string;
  venueLabel: string;
  datesLabel: string;
  coverageLabel: string;
  dateColumn: string;
  arrivalColumn: string;
  timeColumn: string;
  taskColumn: string;
  categoryColumn: string;
  modeColumn: string;
  locationColumn: string;
  tournamentColumn: string;
  volunteerColumn: string;
  emailColumn: string;
  phoneColumn: string;
  affiliationColumn: string;
  sourceColumn: string;
  statusColumn: string;
  noteColumn: string;
  contactColumn: string;
  openSlotLabel: string;
  emptyPlanLabel: string;
  footerNote: string;
  categories: Record<ShiftTaskCategory, string>;
  modes: Record<ShiftAssignmentMode, string>;
  sources: Record<ShiftAssignmentSource, string>;
  statuses: Record<ShiftAssignmentStatus, string>;
}

export interface ShiftExportInput {
  eventName: string;
  clubName: string;
  venue: string;
  dateRange: string;
  plan: OrganizerEventShiftPlan;
  tournamentLabels: Record<string, string>;
  labels: ShiftExportLabels;
  nowIso?: string;
}

function sanitizeFilenamePart(value: string): string {
  return (
    value
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-zA-Z0-9]+/g, '_')
      .replace(/^_+|_+$/g, '')
      .slice(0, 40) || 'Anlass'
  );
}

export function formatShiftPlanCsvFilename(eventName: string): string {
  return `Helferplan_${sanitizeFilenamePart(eventName)}.csv`;
}

export function formatShiftPlanPdfFilename(eventName: string): string {
  return `Helferplan_${sanitizeFilenamePart(eventName)}.pdf`;
}

function escapeHtml(raw: string): string {
  return raw
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function formatDateCH(isoDate: string): string {
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  return `${parts[2]}.${parts[1]}.${parts[0]}`;
}

function formatContact(task: ShiftTask): string {
  if (!task.contact) return '';
  return [task.contact.name, task.contact.phone, task.contact.email]
    .filter(Boolean)
    .join(' · ');
}

/**
 * Generates an Excel-friendly (UTF-8 BOM + semicolon-delimited) CSV for club
 * Helferpflicht tracking with formula-injection protection.
 */
export function buildShiftPlanCsv(input: ShiftExportInput): string {
  const { plan, labels, tournamentLabels } = input;
  const nowIso = input.nowIso ?? new Date().toISOString();
  const tasksById = new Map(plan.tasks.map((task) => [task.id, task]));
  const sortedShifts = sortShiftsChronologically(plan.shifts);

  const header = [
    labels.dateColumn,
    labels.arrivalColumn,
    labels.timeColumn,
    labels.taskColumn,
    labels.categoryColumn,
    labels.modeColumn,
    labels.locationColumn,
    labels.tournamentColumn,
    labels.volunteerColumn,
    labels.emailColumn,
    labels.phoneColumn,
    labels.affiliationColumn,
    labels.sourceColumn,
    labels.statusColumn,
    labels.noteColumn,
  ].map(escapeCsvCell);

  const rows: string[] = [header.join(';')];

  for (const shift of sortedShifts) {
    const task = tasksById.get(shift.taskId);
    if (!task) continue;
    const activeAssignments = shift.assignments.filter((a) =>
      isShiftAssignmentActive(a, nowIso),
    );
    const categoryLabel = task.category ? labels.categories[task.category] : '';
    const modeLabel = labels.modes[task.assignmentMode];
    const tournamentLabel = shift.tournamentId
      ? (tournamentLabels[shift.tournamentId] ?? '')
      : '';
    const timeRange = `${shift.startTime}–${shift.endTime}`;

    for (const assignment of activeAssignments) {
      rows.push(
        [
          formatDateCH(shift.date),
          shift.arrivalTime,
          timeRange,
          task.title,
          categoryLabel,
          modeLabel,
          task.location ?? '',
          tournamentLabel,
          assignment.volunteerName,
          assignment.volunteerEmail,
          assignment.volunteerPhone ?? '',
          assignment.clubTeamAffiliation ?? '',
          labels.sources[assignment.source],
          labels.statuses[assignment.status],
          shift.note ?? '',
        ]
          .map(escapeCsvCell)
          .join(';'),
      );
    }

    const openCount = Math.max(0, shift.headcountNeeded - activeAssignments.length);
    for (let i = 0; i < openCount; i++) {
      rows.push(
        [
          formatDateCH(shift.date),
          shift.arrivalTime,
          timeRange,
          task.title,
          categoryLabel,
          modeLabel,
          task.location ?? '',
          tournamentLabel,
          labels.openSlotLabel,
          '',
          '',
          '',
          '',
          '',
          shift.note ?? '',
        ]
          .map(escapeCsvCell)
          .join(';'),
      );
    }
  }

  return `\uFEFF${rows.join('\r\n')}\r\n`;
}

/**
 * Generates a print-ready Swiss wall/matchday binder HTML document grouped by date.
 */
export function buildShiftPlanPrintableHtml(input: ShiftExportInput): string {
  const { plan, labels, tournamentLabels } = input;
  const nowIso = input.nowIso ?? new Date().toISOString();
  const tasksById = new Map(plan.tasks.map((task) => [task.id, task]));
  const sortedShifts = sortShiftsChronologically(plan.shifts);

  const shiftsByDate = new Map<string, OrganizerShift[]>();
  for (const shift of sortedShifts) {
    const list = shiftsByDate.get(shift.date) ?? [];
    list.push(shift);
    shiftsByDate.set(shift.date, list);
  }

  const daySections = Array.from(shiftsByDate.entries())
    .map(([date, dayShifts]) => {
      const tableRows = dayShifts
        .map((shift) => {
          const task = tasksById.get(shift.taskId);
          if (!task) return '';
          const active = shift.assignments.filter((a) =>
            isShiftAssignmentActive(a, nowIso),
          );
          const openCount = Math.max(0, shift.headcountNeeded - active.length);
          const volunteerLines = active.map((a) => {
            const extras = [
              a.volunteerPhone,
              a.clubTeamAffiliation,
              labels.statuses[a.status],
            ].filter(Boolean);
            return `<div class="vol-row"><strong>${escapeHtml(a.volunteerName)}</strong>${
              extras.length > 0 ? ` <span class="muted">(${escapeHtml(extras.join(' · '))})</span>` : ''
            }</div>`;
          });
          for (let i = 0; i < openCount; i++) {
            volunteerLines.push(
              `<div class="vol-row open-slot">${escapeHtml(labels.openSlotLabel)}</div>`,
            );
          }

          const metaParts: string[] = [];
          if (task.category) metaParts.push(labels.categories[task.category]);
          if (task.location) metaParts.push(task.location);
          if (shift.tournamentId && tournamentLabels[shift.tournamentId]) {
            metaParts.push(tournamentLabels[shift.tournamentId]!);
          }
          const contact = formatContact(task);
          if (contact) metaParts.push(`${labels.contactColumn}: ${contact}`);

          return `<tr>
            <td class="mono arrival">${escapeHtml(shift.arrivalTime)}</td>
            <td class="mono">${escapeHtml(shift.startTime)}–${escapeHtml(shift.endTime)}</td>
            <td>
              <div class="task-title">${escapeHtml(task.title)}</div>
              ${metaParts.length > 0 ? `<div class="muted">${escapeHtml(metaParts.join(' · '))}</div>` : ''}
              ${shift.note ? `<div class="note">${escapeHtml(shift.note)}</div>` : ''}
            </td>
            <td class="mono">${active.length}/${shift.headcountNeeded}</td>
            <td>${volunteerLines.join('')}</td>
          </tr>`;
        })
        .join('');

      return `<section class="day-section">
        <h2>${escapeHtml(formatDateCH(date))}</h2>
        <table>
          <thead>
            <tr>
              <th>${escapeHtml(labels.arrivalColumn)}</th>
              <th>${escapeHtml(labels.timeColumn)}</th>
              <th>${escapeHtml(labels.taskColumn)}</th>
              <th>#</th>
              <th>${escapeHtml(labels.volunteerColumn)}</th>
            </tr>
          </thead>
          <tbody>${tableRows}</tbody>
        </table>
      </section>`;
    })
    .join('');

  const { summary } = plan;
  const coverageSummary = `${summary.filledSlots} / ${summary.totalSlots} (${summary.confirmedSlots} ${labels.statuses.CONFIRMED} · ${summary.assignedSlots} ${labels.statuses.ASSIGNED} · ${summary.openSlots} ${labels.openSlotLabel})`;

  return `<!DOCTYPE html>
<html lang="de">
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(labels.documentTitle)} — ${escapeHtml(input.eventName)}</title>
  <style>
    @page { size: A4 portrait; margin: 14mm; }
    * { box-sizing: border-box; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, "IBM Plex Sans", "Helvetica Neue", Arial, sans-serif;
      color: #000820;
      margin: 0;
      font-size: 11px;
      line-height: 1.4;
    }
    header {
      border-bottom: 2px solid #000820;
      padding-bottom: 10px;
      margin-bottom: 14px;
    }
    h1 {
      margin: 0 0 4px 0;
      font-size: 20px;
      letter-spacing: 0.01em;
    }
    .meta-grid {
      display: flex;
      flex-wrap: wrap;
      gap: 6px 18px;
      color: #424a59;
      font-size: 11px;
    }
    .day-section {
      margin-bottom: 16px;
      break-inside: avoid-page;
    }
    h2 {
      margin: 0 0 6px 0;
      font-size: 14px;
      border-left: 4px solid #80c900;
      padding-left: 8px;
    }
    table {
      width: 100%;
      border-collapse: collapse;
    }
    th, td {
      border: 1px solid #cbc4b4;
      padding: 6px 8px;
      text-align: left;
      vertical-align: top;
    }
    th {
      background: #e9e4d8;
      font-weight: 600;
      font-size: 10px;
      text-transform: uppercase;
      letter-spacing: 0.04em;
    }
    .mono {
      font-family: ui-monospace, "IBM Plex Mono", monospace;
      white-space: nowrap;
    }
    .arrival {
      font-weight: 700;
      color: #3d6600;
    }
    .task-title {
      font-weight: 600;
    }
    .muted {
      color: #424a59;
      font-size: 10px;
    }
    .note {
      margin-top: 2px;
      font-size: 10px;
      color: #9a5700;
    }
    .vol-row {
      margin-bottom: 2px;
    }
    .vol-row:last-child {
      margin-bottom: 0;
    }
    .open-slot {
      color: #9a5700;
      font-style: italic;
    }
    footer {
      margin-top: 16px;
      padding-top: 8px;
      border-top: 1px solid #cbc4b4;
      color: #667080;
      font-size: 10px;
    }
  </style>
</head>
<body>
  <header>
    <h1>${escapeHtml(labels.documentTitle)} — ${escapeHtml(input.eventName)}</h1>
    <div class="meta-grid">
      <span><strong>${escapeHtml(labels.clubLabel)}:</strong> ${escapeHtml(input.clubName)}</span>
      <span><strong>${escapeHtml(labels.venueLabel)}:</strong> ${escapeHtml(input.venue)}</span>
      <span><strong>${escapeHtml(labels.datesLabel)}:</strong> ${escapeHtml(input.dateRange)}</span>
      <span><strong>${escapeHtml(labels.coverageLabel)}:</strong> ${escapeHtml(coverageSummary)}</span>
    </div>
  </header>
  ${daySections || `<p>${escapeHtml(labels.emptyPlanLabel)}</p>`}
  <footer>${escapeHtml(labels.footerNote)}</footer>
</body>
</html>`;
}
