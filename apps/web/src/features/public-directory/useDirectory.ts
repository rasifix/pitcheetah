import { useEffect, useMemo, useState } from 'react';
import { isRegistrationWindowOpen } from '@pitcheetah/shared/domain/sfv';
import { useRegistrationWindowClock } from '../team-registration';
import type {
  SfvCategory,
  SfvRegionalAssociation,
  StrengthLevel,
} from '@pitcheetah/shared/domain/types';
import {
  useCurrentUser,
  useDirectorySnapshot,
  useTrainerRegistrations,
  useTrainerTeams,
} from '../../api/queries';
import { useI18n } from '../../i18n/I18nContext';
import type { DirectoryTournamentEntry, RegistrationIndex } from './types';
import { getDirectoryDateWindow } from './directoryDateWindow';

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
  const registrationNow = useRegistrationWindowClock();

  const events = useMemo(
    () => directoryQuery.data?.items ?? [],
    [directoryQuery.data?.items],
  );
  const { pastFrom, upcomingThrough } = useMemo(
    () => getDirectoryDateWindow(new Date()),
    [],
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
  const [selectedStrengthLevels, setSelectedStrengthLevels] = useState<StrengthLevel[]>([]);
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
        const strengthOk =
          selectedStrengthLevels.length === 0 ||
          tour.strengthLevels.some((level) => selectedStrengthLevels.includes(level));
        if (!catOk || !strengthOk) continue;
        counts[ev.regionalAssociation] =
          (counts[ev.regionalAssociation] ?? 0) + 1;
      }
    }
    return counts;
  }, [events, selectedCategories, selectedStrengthLevels]);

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
        const strengthOk =
          selectedStrengthLevels.length === 0 ||
          tour.strengthLevels.some((level) => selectedStrengthLevels.includes(level));
        if (textOk && catOk && strengthOk) {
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
          item.tournament.registrationStatus !== 'FINISHED' &&
          (item.tournament.date || item.event.startDate) <= upcomingThrough,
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
          registrationClosesAt: event.registrationClosesAt,
        }, new Date(registrationNow));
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
      .filter(
        (item) =>
          item.tournament.registrationStatus === 'FINISHED' &&
          (item.tournament.date || item.event.startDate) >= pastFrom,
      )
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
    selectedStrengthLevels,
    onlyOpenRegistration,
    includeWaitlist,
    registrationNow,
    pastFrom,
    upcomingThrough,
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
    setSelectedStrengthLevels([]);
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
      selectedStrengthLevels,
      setSelectedStrengthLevels,
      associationCounts,
      isTrainerDefaultFilterActive,
      trainerCategories,
      onlyOpenRegistration,
      setOnlyOpenRegistration,
      includeWaitlist,
      setIncludeWaitlist,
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
