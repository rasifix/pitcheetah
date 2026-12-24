import { useEffect, useMemo, useState } from 'react';
import { isRegistrationWindowOpen } from '@pitcheetah/shared/domain/sfv';
import type {
  SfvCategory,
  SfvRegionalAssociation,
} from '@pitcheetah/shared/domain/types';
import {
  useCurrentUser,
  useDirectorySnapshot,
  useTrainerRegistrations,
  useTrainerTeams,
} from '../../api/queries';
import { useI18n } from '../../i18n/I18nContext';
import type { DirectoryTournamentEntry, RegistrationIndex } from './types';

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
export function useDirectory() {
  const { t } = useI18n();
  const directoryQuery = useDirectorySnapshot();
  const { data: user } = useCurrentUser();
  const verifiedUser = Boolean(user?.emailVerified);
  const teamsQuery = useTrainerTeams(verifiedUser);
  const regsQuery = useTrainerRegistrations(verifiedUser);
  const { data: trainerRegs = [] } = regsQuery;
  const { data: trainerTeams = [] } = teamsQuery;

  const events = useMemo(
    () => directoryQuery.data?.items ?? [],
    [directoryQuery.data?.items],
  );

  const trainerCategories = useMemo<SfvCategory[]>(() => {
    if (!verifiedUser) return [];
    return Array.from(new Set(trainerTeams.map((tm) => tm.sfvCategory)));
  }, [verifiedUser, trainerTeams]);

  const trainerCategoryKey = trainerCategories.join(',');

  const [query, setQuery] = useState('');
  const [selectedAssociations, setSelectedAssociations] = useState<
    SfvRegionalAssociation[]
  >([]);
  const [selectedCategories, setSelectedCategories] = useState<SfvCategory[]>(
    () => trainerCategories,
  );
  const [onlyOpenRegistration, setOnlyOpenRegistration] = useState(false);
  const [includeWaitlist, setIncludeWaitlist] = useState(true);

  useEffect(() => {
    setSelectedCategories(
      trainerCategoryKey
        ? (trainerCategoryKey.split(',') as SfvCategory[])
        : [],
    );
  }, [user?.email, trainerCategoryKey]);

  const isTrainerDefaultFilterActive =
    trainerCategories.length > 0 &&
    selectedCategories.length === trainerCategories.length &&
    trainerCategories.every((cat) => selectedCategories.includes(cat));

  const myRegsByTournament = useMemo(() => {
    const index: RegistrationIndex = new Map();
    if (verifiedUser)
      for (const { registration, tournament } of trainerRegs) {
        if (registration.status === 'CANCELLED') continue;
        const list = index.get(tournament.id) ?? [];
        list.push({ id: registration.id, teamName: registration.teamName });
        index.set(tournament.id, list);
      }
    return index;
  }, [verifiedUser, trainerRegs]);
  const associationCounts = useMemo(() => {
    const counts: Partial<Record<SfvRegionalAssociation, number>> = {};
    for (const ev of events) {
      for (const tour of ev.tournaments) {
        if (tour.registrationStatus === 'CANCELLED') continue;
        const catOk =
          selectedCategories.length === 0 ||
          selectedCategories.includes(tour.sfvCategory);
        if (!catOk) continue;
        counts[ev.regionalAssociation] =
          (counts[ev.regionalAssociation] ?? 0) + 1;
      }
    }
    return counts;
  }, [events, selectedCategories]);

  const {
    liveEntries,
    allUpcomingEntries,
    filteredUpcomingEntries,
    pastEntries,
  } = useMemo(() => {
    const q = query.trim().toLowerCase();
    const matched: DirectoryTournamentEntry[] = [];

    for (const ev of events) {
      const assocOk =
        selectedAssociations.length === 0 ||
        selectedAssociations.includes(ev.regionalAssociation);
      if (!assocOk) continue;

      const assocLabel =
        t.regionalAssociations[ev.regionalAssociation]?.toLowerCase() ?? '';
      const eventMatchesText =
        !q ||
        ev.name.toLowerCase().includes(q) ||
        ev.clubName.toLowerCase().includes(q) ||
        ev.venue.toLowerCase().includes(q) ||
        ev.regionalAssociation.toLowerCase().includes(q) ||
        assocLabel.includes(q);

      for (const tour of ev.tournaments) {
        if (tour.registrationStatus === 'CANCELLED') continue;
        const textOk =
          eventMatchesText ||
          tour.customName.toLowerCase().includes(q) ||
          t.categories[tour.sfvCategory].toLowerCase().includes(q);
        const catOk =
          selectedCategories.length === 0 ||
          selectedCategories.includes(tour.sfvCategory);
        if (textOk && catOk) {
          matched.push({ event: ev, tournament: tour });
        }
      }
    }

    const live = matched
      .filter((item) => item.tournament.registrationStatus === 'LIVE')
      .sort(sortChronologically);
    const upcoming = matched
      .filter(
        (item) =>
          item.tournament.registrationStatus !== 'LIVE' &&
          item.tournament.registrationStatus !== 'FINISHED',
      )
      .sort(sortChronologically);
    const filteredUpcoming = upcoming.filter(({ event, tournament }) => {
      if (!includeWaitlist && tournament.registrationStatus === 'WAITLIST') {
        return false;
      }
      if (onlyOpenRegistration) {
        const regWindowOpen = isRegistrationWindowOpen({
          published: true,
          registrationOpensAt: event.registrationOpensAt,
        });
        const actionable =
          tournament.registrationOpen &&
          !tournament.schedulePublished &&
          regWindowOpen &&
          (tournament.registrationStatus === 'OPEN' ||
            tournament.registrationStatus === 'WAITLIST');
        if (!actionable) return false;
      }
      return true;
    });
    const past = matched
      .filter((item) => item.tournament.registrationStatus === 'FINISHED')
      .sort((a, b) => sortChronologically(b, a));

    return {
      liveEntries: live,
      allUpcomingEntries: upcoming,
      filteredUpcomingEntries: filteredUpcoming,
      pastEntries: past,
    };
  }, [
    events,
    query,
    selectedAssociations,
    selectedCategories,
    onlyOpenRegistration,
    includeWaitlist,
    t.categories,
    t.regionalAssociations,
  ]);

  const hasAnyResults =
    liveEntries.length > 0 ||
    allUpcomingEntries.length > 0 ||
    pastEntries.length > 0;

  const resetFilters = () => {
    setQuery('');
    setSelectedAssociations([]);
    setSelectedCategories([]);
    setOnlyOpenRegistration(false);
    setIncludeWaitlist(true);
  };
  return {
    isLoading: directoryQuery.isLoading,
    failedQuery: [directoryQuery, teamsQuery, regsQuery].find(query => query.isError),
    hasAnyResults,
    resetFilters,
    filters: {
      query,
      setQuery,
      selectedAssociations,
      setSelectedAssociations,
      selectedCategories,
      setSelectedCategories,
      associationCounts,
      isTrainerDefaultFilterActive,
      trainerCategories,
    },
    results: {
      liveEntries,
      allUpcomingEntries,
      filteredUpcomingEntries,
      pastEntries,
      myRegsByTournament,
      onlyOpenRegistration,
      setOnlyOpenRegistration,
      includeWaitlist,
      setIncludeWaitlist,
    },
  };
}
export type DirectoryModel = ReturnType<typeof useDirectory>;
