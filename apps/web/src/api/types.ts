import type {
  ActivityLogEntry,
  AuthUserDto,
  EventRegulations,
  FinalRankingRow,
  Group,
  GroupStandingResult,
  Match,
  PlayingFormat,
  PlayingMode,
  PrivatePlayer,
  PublicEventRegulations,
  PublicTournamentRules,
  RegistrationCancellationSource,
  RegistrationStatus,
  RuleTemplateCatalog,
  ScorePair,
  SfvCategory,
  SfvRegionalAssociation,
  ShiftCoverageSummary,
  SpeakerPlayer,
  StrengthLevel,
  TeamRegistrationStatus,
  TiebreakerCriterion,
  Tournament,
  TournamentRules,
  TrainerTeam,
} from '@pitcheetah/shared';

export type { RuleTemplateCatalog };

export type CreateTournamentInput = Omit<
  Tournament,
  | 'id'
  | 'eventId'
  | 'confirmedTeamsCount'
  | 'schedulePublished'
  | 'registrationOpen'
  | 'registrationStatus'
  | 'registrations'
  | 'teams'
  | 'groups'
  | 'matches'
>;

export interface PublicTeamDto {
  id: string;
  name: string;
  clubName: string;
  groupId: string;
}

export interface PublicTournamentSummaryDto {
  id: string;
  eventId: string;
  customName: string;
  sfvCategory: SfvCategory;
  strengthLevels: StrengthLevel[];
  date: string;
  startTime: string;
  maxTeams: number;
  confirmedTeamsCount: number;
  groupCount?: number;
  fieldCount: number;
  playersOnPitch: PlayingFormat;
  maxSquadSize: number;
  withReferee: boolean;
  entryFeeChf?: number;
  playingMode?: PlayingMode;
  includeLowerPlacementGames?: boolean;
  playTimeMinutes: number;
  pauseMinutes: number;
  totalDurationMinutes?: number;
  estimatedEndTime?: string;
  minMatchesPerTeam?: number;
  minPlayTimeMinutes?: number;
  showScoresPublicly: boolean;
  schedulePublished: boolean;
  registrationOpen: boolean;
  registrationStatus: RegistrationStatus;
  cancelled?: boolean;
  cancelledAt?: string;
  cancellationReason?: string;
}

export interface PublicDirectoryEventDto {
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
  cancelled?: boolean;
  cancelledAt?: string;
  cancellationReason?: string;
  tournaments: PublicTournamentSummaryDto[];
}

export interface PublicDirectorySnapshotDto {
  generatedAt: string;
  items: PublicDirectoryEventDto[];
}

export interface PublicEventSnapshotDto {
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
  cancelled?: boolean;
  cancelledAt?: string;
  cancellationReason?: string;
  regulations: PublicEventRegulations;
  tournaments: Array<PublicTournamentSummaryDto & { rules: PublicTournamentRules }>;
}

export interface PublicTournamentSnapshotDto {
  generatedAt: string;
  event: {
    id: string;
    name: string;
    clubName: string;
    regionalAssociation: SfvRegionalAssociation;
    venue: string;
    registrationOpensAt?: string;
    registrationClosesAt?: string;
    cancelled?: boolean;
    cancelledAt?: string;
    cancellationReason?: string;
  };
  tournament: PublicTournamentSummaryDto;
  rules: PublicTournamentRules;
  teams: PublicTeamDto[];
  groups: Group[];
  matches: Match[];
  groupStandings?: GroupStandingResult[];
  finalStandings?: FinalRankingRow[];
}

export interface ApiRegistrationDto {
  id: string;
  eventId: string;
  tournamentId: string;
  teamName: string;
  clubName: string;
  trainerName: string;
  trainerEmail: string;
  trainerEmailVerified: boolean;
  trainerPhone: string;
  registeredByName?: string;
  registeredByEmail?: string;
  status: TeamRegistrationStatus;
  createdAt: string;
  cancelledAt?: string;
  cancelledBy?: RegistrationCancellationSource;
  cancellationReason?: string;
  cancellationChargePercent?: 0 | 50 | 100;
  cancellationFeeChf?: number;
  refundRequired?: boolean;
  refundProcessed?: boolean;
  refundProcessedAt?: string;
  players: PrivatePlayer[];
}

export interface BatchConfirmRegistrationsResultDto {
  updated: ApiRegistrationDto[];
  rejected: Array<{
    registrationId: string;
    code: 'TOURNAMENT_FULL' | 'INVALID_STATE_TRANSITION' | 'NOT_FOUND';
    message: string;
  }>;
}

export interface TrainerRegistrationEntryDto {
  role: 'COACH' | 'SUBMITTER';
  event: {
    id: string;
    name: string;
    clubName: string;
    venue: string;
    startDate: string;
    endDate: string;
    registrationClosesAt?: string;
    cancelled?: boolean;
    cancelledAt?: string;
    cancellationReason?: string;
  };
  tournament: {
    id: string;
    customName: string;
    sfvCategory: SfvCategory;
    date: string;
    startTime: string;
    maxSquadSize: number;
    entryFeeChf?: number;
    playerListRequired: boolean;
    registrationStatus: RegistrationStatus;
    schedulePublished: boolean;
    showScoresPublicly: boolean;
    cancelled?: boolean;
    cancelledAt?: string;
    cancellationReason?: string;
  };
  registration: ApiRegistrationDto;
}

export interface PaymentReceiptDto {
  receiptNumber: string;
  issuedAt: string;
  organizingClub: string;
  organizerEmail: string;
  eventName: string;
  venue: string;
  tournamentName: string;
  sfvCategory: SfvCategory;
  tournamentDate: string;
  teamName: string;
  clubName: string;
  trainerName: string;
  entryFeeChf: number;
}

export interface OrganizerMemberDto {
  userId: string;
  name: string;
  email: string;
}

export interface OrganizerInvitationDto {
  id: string;
  eventId: string;
  email: string;
  status: 'PENDING' | 'ACCEPTED' | 'REVOKED';
  createdAt: string;
  expiresAt: string;
}

export interface OrganizerTournamentDto {
  id: string;
  eventId: string;
  customName: string;
  sfvCategory: SfvCategory;
  strengthLevels: StrengthLevel[];
  date: string;
  startTime: string;
  maxTeams: number;
  confirmedTeamsCount: number;
  pendingRegistrationsCount?: number;
  waitlistedRegistrationsCount?: number;
  groupCount: number;
  fieldCount: number;
  playersOnPitch: PlayingFormat;
  maxSquadSize: number;
  withReferee: boolean;
  entryFeeChf?: number;
  playingMode: PlayingMode;
  includeLowerPlacementGames: boolean;
  playTimeMinutes: number;
  pauseMinutes: number;
  tiebreakers: TiebreakerCriterion[];
  showScoresPublicly: boolean;
  playerListRequired: boolean;
  schedulePublished: boolean;
  registrationOpen: boolean;
  registrationStatus: RegistrationStatus;
  cancelled?: boolean;
  cancelledAt?: string;
  cancellationReason?: string;
  activeRoundIndex?: number;
  rules: TournamentRules;
  teams: PublicTeamDto[];
  groups: Group[];
  matches: Match[];
}

export interface OrganizerEventSummaryDto {
  id: string;
  name: string;
  clubName: string;
  regionalAssociation: SfvRegionalAssociation;
  venue: string;
  startDate: string;
  endDate: string;
  tournamentDays: string[];
  published: boolean;
  cancelled?: boolean;
  cancelledAt?: string;
  cancellationReason?: string;
  registrationOpensAt?: string;
  registrationClosesAt?: string;
  tournamentsCount: number;
  shiftSummary?: ShiftCoverageSummary;
}

export interface OrganizerEventDetailDto {
  id: string;
  name: string;
  clubName: string;
  regionalAssociation: SfvRegionalAssociation;
  venue: string;
  description?: string;
  contactEmail: string;
  contactEmailVerified: boolean;
  startDate: string;
  endDate: string;
  tournamentDays: string[];
  dayStartTime: string;
  dayEndTime: string;
  defaultEntryFeeChf?: number;
  published: boolean;
  cancelled?: boolean;
  cancelledAt?: string;
  cancellationReason?: string;
  registrationOpensAt?: string;
  registrationClosesAt?: string;
  organizers: OrganizerMemberDto[];
  pendingOrganizerInvitations: OrganizerInvitationDto[];
  playerListsPurgedAt?: string;
  sharedDesk: { eventCode: string };
  regulations: EventRegulations;
  shiftSummary?: ShiftCoverageSummary;
  tournaments: OrganizerTournamentDto[];
}

export interface CancelTournamentResultDto {
  tournament: OrganizerTournamentDto;
  cancelledRegistrationsCount: number;
  refundsFlaggedCount: number;
  notifiedRecipientsCount: number;
}

export interface CancelEventResultDto {
  event: OrganizerEventDetailDto;
  cancelledTournamentsCount: number;
  cancelledRegistrationsCount: number;
  refundsFlaggedCount: number;
  notifiedRecipientsCount: number;
}

export interface DeskTournamentViewDto {
  eventId: string;
  eventName: string;
  tournament: OrganizerTournamentDto;
  groupStandings: GroupStandingResult[];
  finalStandings: FinalRankingRow[];
}

export interface DeskRostersDto {
  playerListRequired: boolean;
  items: Array<{
    teamId: string;
    teamName: string;
    players: SpeakerPlayer[];
  }>;
}

export interface InvitationPreviewDto {
  email: string;
  eventName: string;
  clubName: string;
  accountExists: boolean;
  expiresAt: string;
}

export type {
  ActivityLogEntry,
  AuthUserDto,
  PrivatePlayer,
  ScorePair,
  TrainerTeam,
};
