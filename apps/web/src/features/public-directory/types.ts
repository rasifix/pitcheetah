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

export interface DirectoryFiltersProps {
  query: string;
  setQuery: (next: string) => void;
  selectedAssociations: SfvRegionalAssociation[];
  setSelectedAssociations: (next: SetStateAction<SfvRegionalAssociation[]>) => void;
  isStandardClubAssociationDefaultActive: boolean;
  standardClubAssociation?: SfvRegionalAssociation;
  selectedCategories: SfvCategory[];
  setSelectedCategories: (next: SetStateAction<SfvCategory[]>) => void;
  selectedStrengthLevels: StrengthLevel[];
  setSelectedStrengthLevels: (next: SetStateAction<StrengthLevel[]>) => void;
  associationCounts: Partial<Record<SfvRegionalAssociation, number>>;
  isTrainerDefaultFilterActive: boolean;
  trainerCategories: SfvCategory[];
  onlyOpenRegistration: boolean;
  setOnlyOpenRegistration: (next: boolean) => void;
  includeWaitlist: boolean;
  setIncludeWaitlist: (next: boolean) => void;
}

export interface DirectoryResultsProps {
  liveEntries: DirectoryTournamentEntry[];
  allUpcomingEntries: DirectoryTournamentEntry[];
  filteredUpcomingEntries: DirectoryTournamentEntry[];
  pastEntries: DirectoryTournamentEntry[];
  myRegsByTournament: RegistrationIndex;
  setOnlyOpenRegistration: (next: boolean) => void;
  setIncludeWaitlist: (next: boolean) => void;
}
