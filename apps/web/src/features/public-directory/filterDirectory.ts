import { deriveEffectivePublicRegistrationStatus } from '@pitcheetah/shared/domain/sfv';
import type {
  SfvCategory,
  SfvRegionalAssociation,
  StrengthLevel,
} from '@pitcheetah/shared/domain/types';
import type {
  PublicDirectoryEventDto,
  TrainerRegistrationEntryDto,
} from '../../api/types';
import { formatTournamentLabel } from '../../components/domain/formatHelpers';
import type { DirectoryTournamentEntry, RegistrationIndex } from './types';

export function indexTrainerRegistrations(
  trainerRegs: TrainerRegistrationEntryDto[],
): RegistrationIndex {
  const index: RegistrationIndex = new Map();
  for (const { registration, tournament } of trainerRegs) {
    if (registration.status === 'CANCELLED') continue;
    const list = index.get(tournament.id) ?? [];
    list.push({ id: registration.id, teamName: registration.teamName });
    index.set(tournament.id, list);
  }
  return index;
}

function sortChronologically(
  a: DirectoryTournamentEntry,
  b: DirectoryTournamentEntry,
  labels: {
    categories: Record<SfvCategory, string>;
    strengthLevels: Record<StrengthLevel, string>;
  },
): number {
  const dateA = a.tournament.date || a.event.startDate || '9999-12-31';
  const dateB = b.tournament.date || b.event.startDate || '9999-12-31';
  if (dateA !== dateB) return dateA.localeCompare(dateB);

  const timeA = a.tournament.startTime || '99:99';
  const timeB = b.tournament.startTime || '99:99';
  if (timeA !== timeB) return timeA.localeCompare(timeB);

  return formatTournamentLabel(a.tournament, labels).localeCompare(
    formatTournamentLabel(b.tournament, labels),
  );
}

export function computeAssociationCounts(
  events: PublicDirectoryEventDto[],
  selectedCategories: SfvCategory[],
  selectedStrengthLevels: StrengthLevel[],
): Partial<Record<SfvRegionalAssociation, number>> {
  const counts: Partial<Record<SfvRegionalAssociation, number>> = {};
  for (const ev of events) {
    for (const tour of ev.tournaments) {
      if (tour.registrationStatus === 'CANCELLED') continue;
      const catOk =
        selectedCategories.length === 0 ||
        selectedCategories.includes(tour.sfvCategory);
      const strengthOk =
        selectedStrengthLevels.length === 0 ||
        tour.strengthLevels.some((level) =>
          selectedStrengthLevels.includes(level),
        );
      if (!catOk || !strengthOk) continue;
      counts[ev.regionalAssociation] =
        (counts[ev.regionalAssociation] ?? 0) + 1;
    }
  }
  return counts;
}

export function computeDirectoryGroups(params: {
  events: PublicDirectoryEventDto[];
  query: string;
  selectedAssociations: SfvRegionalAssociation[];
  selectedCategories: SfvCategory[];
  selectedStrengthLevels: StrengthLevel[];
  onlyOpenRegistration: boolean;
  includeWaitlist: boolean;
  showCancelled: boolean;
  registrationNow: number;
  pastFrom: string;
  upcomingThrough: string;
  categories: Record<SfvCategory, string>;
  strengthLevels: Record<StrengthLevel, string>;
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
      if (effectiveStatus === 'CANCELLED' && !params.showCancelled) continue;
      const tourLabel = formatTournamentLabel(tour, params).toLowerCase();
      const textOk =
        eventMatchesText ||
        tourLabel.includes(q) ||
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

  const compare = (
    a: DirectoryTournamentEntry,
    b: DirectoryTournamentEntry,
  ) => sortChronologically(a, b, params);

  const liveEntries = matched
    .filter((item) => item.tournament.registrationStatus === 'LIVE')
    .sort(compare);
  const allUpcomingEntries = matched
    .filter(
      (item) =>
        item.tournament.registrationStatus !== 'LIVE' &&
        item.tournament.registrationStatus !== 'FINISHED' &&
        item.tournament.registrationStatus !== 'CANCELLED' &&
        (item.tournament.date || item.event.startDate) <=
          params.upcomingThrough,
    )
    .sort(compare);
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
    .sort((a, b) => compare(b, a));
  const cancelledEntries = matched
    .filter((item) => item.tournament.registrationStatus === 'CANCELLED')
    .sort(compare);

  return {
    liveEntries,
    allUpcomingEntries,
    filteredUpcomingEntries,
    pastEntries,
    cancelledEntries,
  };
}
