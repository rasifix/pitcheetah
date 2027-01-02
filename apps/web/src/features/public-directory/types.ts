import type { SetStateAction } from 'react';
import type {
  SfvCategory,
  SfvRegionalAssociation,
  StrengthLevel,
} from '@pitcheetah/shared/domain/types';
import type {
  PublicDirectoryEventDto,
  PublicTournamentSummaryDto,
} from '../../api/types';

export interface DirectoryTournamentEntry {
  event: PublicDirectoryEventDto;
  tournament: PublicTournamentSummaryDto;
}

export type RegistrationSummary = { id: string; teamName: string };
export type RegistrationIndex = Map<string, RegistrationSummary[]>;

export interface DirectoryFilterValues {
  query: string;
  selectedAssociations: SfvRegionalAssociation[];
  selectedCategories: SfvCategory[];
  selectedStrengthLevels: StrengthLevel[];
  onlyOpenRegistration: boolean;
  includeWaitlist: boolean;
  showCancelled: boolean;
}

export interface DirectoryFilterDefaults {
  isStandardClubAssociationDefaultActive: boolean;
  standardClubAssociation?: SfvRegionalAssociation;
  isTrainerDefaultFilterActive: boolean;
  trainerCategories: SfvCategory[];
}

export interface DirectoryFilterActions {
  setQuery: (next: string) => void;
  setSelectedAssociations: (next: SetStateAction<SfvRegionalAssociation[]>) => void;
  setSelectedCategories: (next: SetStateAction<SfvCategory[]>) => void;
  setSelectedStrengthLevels: (next: SetStateAction<StrengthLevel[]>) => void;
  setOnlyOpenRegistration: (next: boolean) => void;
  setIncludeWaitlist: (next: boolean) => void;
  setShowCancelled: (next: boolean) => void;
}

export interface DirectoryFiltersProps {
  values: DirectoryFilterValues;
  defaults: DirectoryFilterDefaults;
  associationCounts: Partial<Record<SfvRegionalAssociation, number>>;
  actions: DirectoryFilterActions;
}

export interface DirectoryResultEntries {
  live: DirectoryTournamentEntry[];
  allUpcoming: DirectoryTournamentEntry[];
  filteredUpcoming: DirectoryTournamentEntry[];
  past: DirectoryTournamentEntry[];
  cancelled: DirectoryTournamentEntry[];
}

export interface DirectoryResultsProps {
  entries: DirectoryResultEntries;
  myRegsByTournament: RegistrationIndex;
  onResetUpcomingFilters: () => void;
}
