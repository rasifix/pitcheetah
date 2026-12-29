import {
  isValidIsoDate,
  isValidTime24,
} from '@pitcheetah/shared/domain/validation';
import type { OrganizerEventDetailDto } from '../../api/types';

export interface RegistrationWindowDraft {
  openDate: string;
  openTime: string;
  closeDate: string;
  closeTime: string;
}

export function formatLocalDateTime(iso: string): string {
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return iso.replace('T', ' ').slice(0, 16);
  return dt.toLocaleString('de-CH', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function localDateTimeParts(value?: string, fallbackDate = '') {
  const date = value ? new Date(value) : null;
  if (!date || Number.isNaN(date.getTime())) {
    return { date: fallbackDate, time: '18:00' };
  }
  const pad = (part: number) => String(part).padStart(2, '0');
  return {
    date: `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`,
    time: `${pad(date.getHours())}:${pad(date.getMinutes())}`,
  };
}

export function suggestedDeadlineDate(eventStartDate: string): string {
  const eventDay = new Date(`${eventStartDate}T00:00:00`);
  if (Number.isNaN(eventDay.getTime())) {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return localDateTimeParts(tomorrow.toISOString()).date;
  }
  eventDay.setDate(eventDay.getDate() - 1);
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  tomorrow.setHours(0, 0, 0, 0);
  const suggested = eventDay > tomorrow ? eventDay : tomorrow;
  const pad = (part: number) => String(part).padStart(2, '0');
  return `${suggested.getFullYear()}-${pad(suggested.getMonth() + 1)}-${pad(suggested.getDate())}`;
}

export function isEventConcluded(event: OrganizerEventDetailDto): boolean {
  return Boolean(
    event.endDate && Date.parse(`${event.endDate}T23:59:59`) < Date.now(),
  );
}

export function createRegistrationWindowDraft(
  event: OrganizerEventDetailDto,
): RegistrationWindowDraft {
  const opening = localDateTimeParts(
    event.registrationOpensAt,
    new Date().toISOString().slice(0, 10),
  );
  const closing = localDateTimeParts(
    event.registrationClosesAt,
    suggestedDeadlineDate(event.startDate),
  );
  return {
    openDate: opening.date,
    openTime: opening.time,
    closeDate: closing.date,
    closeTime: closing.time,
  };
}

export function evaluateRegistrationWindowDraft(
  event: OrganizerEventDetailDto,
  draft: RegistrationWindowDraft,
) {
  const editable = event.published && !isEventConcluded(event);
  const registrationHasStarted = Boolean(
    event.registrationOpensAt &&
      Date.parse(event.registrationOpensAt) <= Date.now(),
  );
  const initial = createRegistrationWindowDraft(event);
  const openChanged =
    !registrationHasStarted &&
    (draft.openDate !== initial.openDate || draft.openTime !== initial.openTime);
  const closeChanged =
    draft.closeDate !== initial.closeDate ||
    draft.closeTime !== initial.closeTime;
  const changed = editable && (openChanged || closeChanged);

  const openAt = registrationHasStarted && event.registrationOpensAt
    ? new Date(event.registrationOpensAt)
    : isValidIsoDate(draft.openDate) && isValidTime24(draft.openTime)
      ? new Date(`${draft.openDate}T${draft.openTime}:00`)
      : null;
  const closeAt =
    isValidIsoDate(draft.closeDate) && isValidTime24(draft.closeTime)
      ? new Date(`${draft.closeDate}T${draft.closeTime}:00`)
      : null;
  const valid =
    !editable ||
    !changed ||
    Boolean(
      openAt &&
        closeAt &&
        Number.isFinite(openAt.getTime()) &&
        Number.isFinite(closeAt.getTime()) &&
        closeAt.getTime() > openAt.getTime(),
    );

  return {
    editable,
    registrationHasStarted,
    changed,
    valid,
    payload:
      changed && openAt && closeAt
        ? {
            registrationOpensAt:
              registrationHasStarted && event.registrationOpensAt
                ? event.registrationOpensAt
                : openAt.toISOString(),
            registrationClosesAt: closeAt.toISOString(),
          }
        : null,
  };
}
