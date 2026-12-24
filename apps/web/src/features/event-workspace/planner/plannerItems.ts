import type { CreateTournamentInput } from '../../../api/types';
import type { PlannerDraftItem } from './types';

export function formatDayShortLabel(isoDate: string, locale: string): string {
  const dt = new Date(`${isoDate}T12:00:00Z`);
  if (Number.isNaN(dt.getTime())) return isoDate;
  const intlLocale =
    locale === 'fr' ? 'fr-CH' : locale === 'en' ? 'en-GB' : 'de-CH';
  return new Intl.DateTimeFormat(intlLocale, {
    weekday: 'short',
    day: '2-digit',
    month: '2-digit',
    timeZone: 'UTC',
  }).format(dt);
}

export function tournamentFields({
  id: _id,
  locked: _locked,
  ...fields
}: PlannerDraftItem): CreateTournamentInput {
  return fields;
}
