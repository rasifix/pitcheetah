import type {
  FinalRankingRow,
  Group,
  GroupStandingResult,
  Match,
  PlayingFormat,
  PublicEventRegulations,
  PublicTournamentRules,
  RegistrationStatus,
  SfvCategory,
  SfvRegionalAssociation,
  StrengthLevel,
} from '@pitcheetah/shared';

export interface PublicTeamSnapshot {
  id: string;
  name: string;
  clubName: string;
  groupId: string;
}

export interface PublicTournamentSummarySnapshot {
  id: string;
  eventId: string;
  customName: string;
  sfvCategory: SfvCategory;
  strengthLevels: StrengthLevel[];
  date: string;
  startTime: string;
  maxTeams: number;
  confirmedTeamsCount: number;
  fieldCount: number;
  playersOnPitch: PlayingFormat;
  maxSquadSize: number;
  withReferee: boolean;
  entryFeeChf?: number;
  playTimeMinutes: number;
  pauseMinutes: number;
  showScoresPublicly: boolean;
  schedulePublished: boolean;
  registrationOpen: boolean;
  registrationStatus: RegistrationStatus;
}

export interface PublicDirectoryEventSnapshot {
  id: string;
  name: string;
  clubName: string;
  regionalAssociation: SfvRegionalAssociation;
  venue: string;
  startDate: string;
  endDate: string;
  tournamentDays: string[];
  registrationOpensAt?: string;
  registrationClosesAt?: string;
  tournaments: PublicTournamentSummarySnapshot[];
}

export interface PublicDirectorySnapshot {
  generatedAt: string;
  items: PublicDirectoryEventSnapshot[];
}

export interface PublicEventSnapshot {
  generatedAt: string;
  id: string;
  name: string;
  clubName: string;
  regionalAssociation: SfvRegionalAssociation;
  venue: string;
  description?: string;
  contactEmail?: string;
  startDate: string;
  endDate: string;
  tournamentDays: string[];
  registrationOpensAt?: string;
  registrationClosesAt?: string;
  regulations: PublicEventRegulations;
  tournaments: Array<
    PublicTournamentSummarySnapshot & { rules: PublicTournamentRules }
  >;
}

export interface PublicTournamentSnapshot {
  generatedAt: string;
  event: {
    id: string;
    name: string;
    clubName: string;
    regionalAssociation: SfvRegionalAssociation;
    venue: string;
    registrationOpensAt?: string;
    registrationClosesAt?: string;
  };
  tournament: PublicTournamentSummarySnapshot;
  rules: PublicTournamentRules;
  teams: PublicTeamSnapshot[];
  groups: Group[];
  matches: Match[];
  groupStandings?: GroupStandingResult[];
  finalStandings?: FinalRankingRow[];
}
