import { deriveEffectivePublicRegistrationStatus } from '@pitcheetah/shared/domain/sfv';
import type {
  SfvCategory,
  SfvRegionalAssociation,
  StrengthLevel,
} from '@pitcheetah/shared/domain/types';
import type { PublicDirectoryEventDto } from '../../api/types';
import type { DirectoryTournamentEntry } from './types';

function sortChronologically(
  a: DirectoryTournamentEntry,
  b: DirectoryTournamentEntry,
): number {
  const dateA = a.tournament.date || a.event.startDate || '9999-12-31';
  const dateB = b.tournament.date || b.event.startDate || '9999-12-31';
  if (dateA !== dateB) return dateA.localeCompare(dateB);

  const timeA = a.tournament.startTime || '99:99';
  const timeB = b.tournament.startTime || '99:99';
  if (timeA !== timeB) return timeA.localeCompare(timeB);

  return a.tournament.customName.localeCompare(b.tournament.customName);
}

export function computeDirectoryGroups(params: {
  events: PublicDirectoryEventDto[];
  query: string;
  selectedAssociations: SfvRegionalAssociation[];
  selectedCategories: SfvCategory[];
  selectedStrengthLevels: StrengthLevel[];
  onlyOpenRegistration: boolean;
  includeWaitlist: boolean;
  registrationNow: number;
  pastFrom: string;
  upcomingThrough: string;
  categories: Record<SfvCategory, string>;
  regionalAssociations: Record<SfvRegionalAssociation, string>;
}) {
  const q = params.query.trim().toLowerCase();
  const nowDate = new Date(params.registrationNow);
  const matched: DirectoryTournamentEntry[] = [];

  for (const ev of params.events) {
    if (
      params.selectedAssociations.length > 0 &&
      !params.selectedAssociations.includes(ev.regionalAssociation)
    ) {
      continue;
    }
    const assocLabel =
      params.regionalAssociations[ev.regionalAssociation]?.toLowerCase() ?? '';
    const eventMatchesText =
      !q ||
      ev.name.toLowerCase().includes(q) ||
      ev.clubName.toLowerCase().includes(q) ||
      ev.venue.toLowerCase().includes(q) ||
      ev.regionalAssociation.toLowerCase().includes(q) ||
      assocLabel.includes(q);

    for (const tour of ev.tournaments) {
      const effectiveStatus = deriveEffectivePublicRegistrationStatus(
        ev,
        tour,
        nowDate,
      );
      if (effectiveStatus === 'CANCELLED') continue;
      const textOk =
        eventMatchesText ||
        tour.customName.toLowerCase().includes(q) ||
        params.categories[tour.sfvCategory].toLowerCase().includes(q);
      const catOk =
        params.selectedCategories.length === 0 ||
        params.selectedCategories.includes(tour.sfvCategory);
      const strengthOk =
        params.selectedStrengthLevels.length === 0 ||
        tour.strengthLevels.some((level) =>
          params.selectedStrengthLevels.includes(level),
        );
      if (textOk && catOk && strengthOk) {
        matched.push({
          event: ev,
          tournament:
            effectiveStatus === tour.registrationStatus
              ? tour
              : { ...tour, registrationStatus: effectiveStatus },
        });
      }
    }
  }

  const liveEntries = matched
    .filter((item) => item.tournament.registrationStatus === 'LIVE')
    .sort(sortChronologically);
  const allUpcomingEntries = matched
    .filter(
      (item) =>
        item.tournament.registrationStatus !== 'LIVE' &&
        item.tournament.registrationStatus !== 'FINISHED' &&
        (item.tournament.date || item.event.startDate) <=
          params.upcomingThrough,
    )
    .sort(sortChronologically);
  const filteredUpcomingEntries = allUpcomingEntries.filter(
    ({ tournament }) => {
      if (!params.includeWaitlist && tournament.registrationStatus === 'WAITLIST') {
        return false;
      }
      if (
        params.onlyOpenRegistration &&
        tournament.registrationStatus !== 'OPEN' &&
        tournament.registrationStatus !== 'WAITLIST'
      ) {
        return false;
      }
      return true;
    },
  );
  const pastEntries = matched
    .filter(
      (item) =>
        item.tournament.registrationStatus === 'FINISHED' &&
        (item.tournament.date || item.event.startDate) >= params.pastFrom,
    )
    .sort((a, b) => sortChronologically(b, a));

  return {
    liveEntries,
    allUpcomingEntries,
    filteredUpcomingEntries,
    pastEntries,
  };
}
