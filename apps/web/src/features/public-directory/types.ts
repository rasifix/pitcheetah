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
