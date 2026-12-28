import { useEffect, useMemo, useState } from 'react';
import type { SetStateAction } from 'react';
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
import type {
  DirectoryFiltersProps,
  DirectoryResultsProps,
  RegistrationIndex,
} from './types';
import { getDirectoryDateWindow } from './directoryDateWindow';
import {
  computeAssociationCounts,
  computeDirectoryGroups,
} from './filterDirectory';
import { inferRegionalAssociation } from '@pitcheetah/shared/domain/swissClubs';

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
  const windowBoundaries = useMemo(
    () =>
      events.flatMap((ev) => [ev.registrationOpensAt, ev.registrationClosesAt]),
    [events],
  );
  const registrationNow = useRegistrationWindowClock(...windowBoundaries);
  const { pastFrom, upcomingThrough } = useMemo(
    () => getDirectoryDateWindow(new Date()),
    [],
  );

  const trainerCategories = useMemo<SfvCategory[]>(() => {
    if (!verifiedUser) return [];
    return Array.from(new Set(trainerTeams.map((tm) => tm.sfvCategory)));
  }, [verifiedUser, trainerTeams]);

  const accountKey = user?.email ?? '';
  const clubKey = user?.defaultClubName
    ? `${user.id}|${user.defaultClubName}|${user.defaultClubSfvClubNumber ?? ''}`
    : '';

  const [query, setQuery] = useState('');
  const [inferredClub, setInferredClub] = useState<{
    key: string;
    association?: SfvRegionalAssociation;
  } | null>(null);
  const [associationOverride, setAssociationOverride] = useState<{
    key: string;
    value: SfvRegionalAssociation[];
  } | null>(null);
  const [categoryOverride, setCategoryOverride] = useState<{
    key: string;
    value: SfvCategory[];
  } | null>(null);
  const [selectedStrengthLevels, setSelectedStrengthLevels] = useState<
    StrengthLevel[]
  >([]);
  const [onlyOpenRegistration, setOnlyOpenRegistration] = useState(false);
  const [includeWaitlist, setIncludeWaitlist] = useState(true);

  useEffect(() => {
    if (!clubKey || !user?.defaultClubName) return;
    let active = true;
    void inferRegionalAssociation(
      user.defaultClubName,
      user.defaultClubSfvClubNumber,
    ).then((association) => {
      if (active) setInferredClub({ key: clubKey, association });
    });
    return () => {
      active = false;
    };
  }, [clubKey, user?.defaultClubName, user?.defaultClubSfvClubNumber]);

  const standardClubAssociation =
    clubKey && inferredClub?.key === clubKey
      ? inferredClub.association
      : undefined;

  const defaultAssociations = useMemo<SfvRegionalAssociation[]>(
    () => (standardClubAssociation ? [standardClubAssociation] : []),
    [standardClubAssociation],
  );

  const selectedAssociations =
    associationOverride?.key === clubKey
      ? associationOverride.value
      : defaultAssociations;

  const selectedCategories =
    categoryOverride?.key === accountKey
      ? categoryOverride.value
      : trainerCategories;

  const setSelectedAssociations = (
    next: SetStateAction<SfvRegionalAssociation[]>,
  ) => {
    setAssociationOverride((prev) => {
      const current = prev?.key === clubKey ? prev.value : defaultAssociations;
      return {
        key: clubKey,
        value: typeof next === 'function' ? next(current) : next,
      };
    });
  };

  const setSelectedCategories = (next: SetStateAction<SfvCategory[]>) => {
    setCategoryOverride((prev) => {
      const current = prev?.key === accountKey ? prev.value : trainerCategories;
      return {
        key: accountKey,
        value: typeof next === 'function' ? next(current) : next,
      };
    });
  };

  const isStandardClubAssociationDefaultActive = Boolean(
    standardClubAssociation &&
      selectedAssociations.length === 1 &&
      selectedAssociations[0] === standardClubAssociation,
  );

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

  const associationCounts = useMemo(
    () =>
      computeAssociationCounts(
        events,
        selectedCategories,
        selectedStrengthLevels,
      ),
    [events, selectedCategories, selectedStrengthLevels],
  );

  const {
    liveEntries,
    allUpcomingEntries,
    filteredUpcomingEntries,
    pastEntries,
  } = useMemo(
    () =>
      computeDirectoryGroups({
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
        categories: t.categories,
        strengthLevels: t.strengthLevels,
        regionalAssociations: t.regionalAssociations,
      }),
    [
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
      t.strengthLevels,
      t.regionalAssociations,
    ],
  );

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

  const filters: DirectoryFiltersProps = {
    values: {
      query,
      selectedAssociations,
      selectedCategories,
      selectedStrengthLevels,
      onlyOpenRegistration,
      includeWaitlist,
    },
    defaults: {
      isStandardClubAssociationDefaultActive,
      standardClubAssociation,
      isTrainerDefaultFilterActive,
      trainerCategories,
    },
    associationCounts,
    actions: {
      setQuery,
      setSelectedAssociations,
      setSelectedCategories,
      setSelectedStrengthLevels,
      setOnlyOpenRegistration,
      setIncludeWaitlist,
    },
  };

  const results: DirectoryResultsProps = {
    entries: {
      live: liveEntries,
      allUpcoming: allUpcomingEntries,
      filteredUpcoming: filteredUpcomingEntries,
      past: pastEntries,
    },
    myRegsByTournament,
    onResetUpcomingFilters: () => {
      setOnlyOpenRegistration(false);
      setIncludeWaitlist(true);
    },
  };

  return {
    isLoading: directoryQuery.isLoading,
    failedQuery: directoryQuery.isError ? directoryQuery : undefined,
    hasAnyResults,
    resetFilters,
    filters,
    results,
  };
}
