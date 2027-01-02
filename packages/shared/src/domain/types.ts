export type Locale = 'de';

export type SfvRegionalAssociation =
  | 'ACGF'
  | 'ACVF'
  | 'AFF'
  | 'AFV'
  | 'ANF'
  | 'AVF'
  | 'FTC'
  | 'FVBJ'
  | 'FVNWS'
  | 'FVRZ'
  | 'IFV'
  | 'OFV'
  | 'SOFV';

export type SfvCategory =
  | 'JUNIOREN_G'
  | 'JUNIOREN_F'
  | 'JUNIOREN_E'
  | 'JUNIOREN_D7'
  | 'JUNIOREN_D9'
  | 'JUNIOREN_C'
  | 'JUNIOREN_B'
  | 'JUNIOREN_A'
  | 'JUNIORINNEN_FF7'
  | 'JUNIORINNEN_FF9'
  | 'JUNIORINNEN_FF11'
  | 'JUNIORINNEN_FF14'
  | 'JUNIORINNEN_FF17'
  | 'JUNIORINNEN_FF21';

export type StrengthLevel =
  | 'PROMOTION'
  | 'LEVEL_1'
  | 'LEVEL_2'
  | 'LEVEL_3'
  | 'OPEN';

export type PlayingMode =
  | 'GROUP_ONLY'
  | 'GROUP_AND_PLACEMENT'
  | 'GROUP_AND_KNOCKOUT'
  | 'GROUP_AND_KNOCKOUT_PLACEMENT';

export type TiebreakerCriterion =
  | 'POINTS'
  | 'GOAL_DIFFERENCE'
  | 'GOALS_SCORED'
  | 'HEAD_TO_HEAD'
  | 'GOALS_CONCEDED';

export type RuleTemplateId = string;

export interface RuleExternalReference {
  notice?: string;
  label: string;
  url: string;
}

export interface ForfeitScore {
  winner: number;
  loser: number;
}

export interface LocalizedText {
  de: string;
  [locale: string]: string | undefined;
}

export interface EventRuleTemplateEntry {
  key: string;
  title: string;
  explanation: string;
  defaultEnabled: boolean;
}

export interface EventRuleTemplate {
  id: RuleTemplateId;
  version: string;
  name: string;
  entries: EventRuleTemplateEntry[];
}

export interface TemplateRuleOption {
  id: string;
  summary: string;
  explanation: string;
}

export interface TemplateRuleDefinition {
  key: string;
  title: string;
  summary: string;
  explanation: string;
  defaultOptionId?: string;
  options?: TemplateRuleOption[];
}

export interface TemplateCategoryDefault {
  categories: SfvCategory[];
  ruleKey: string;
  excluded?: boolean;
  optionId?: string;
  summary?: string;
  explanation?: string;
}

export interface TournamentRuleTemplate {
  id: RuleTemplateId;
  version: string;
  name: string;
  description?: string;
  externalReference?: RuleExternalReference;
  defaultForfeitScore: ForfeitScore;
  categoryDefaults?: TemplateCategoryDefault[];
  rules: TemplateRuleDefinition[];
}

export interface RuleTemplateCatalog {
  defaultEventTemplate: EventRuleTemplate;
  tournamentTemplates: TournamentRuleTemplate[];
}

export type RuleProvenance = 'TEMPLATE' | 'OVERRIDDEN' | 'EXCLUDED' | 'CUSTOM';

export interface ResolvedTournamentRule {
  id: string;
  ruleKey?: string;
  provenance: RuleProvenance;
  title: string;
  summary?: string;
  explanation: string;
  selectedOptionId?: string;
  templateBaseline?: {
    title: string;
    summary: string;
    explanation: string;
    optionId?: string;
    excluded?: boolean;
  };
  options?: TemplateRuleOption[];
}

export interface PublicRuleEntry {
  id: string;
  title: string;
  summary?: string;
  explanation: string;
}

export interface PublicEventRegulations {
  cancellationAddendum?: string;
  entries: PublicRuleEntry[];
}

export interface PublicTournamentRules {
  externalReference?: RuleExternalReference;
  forfeitScore: ForfeitScore;
  entries: PublicRuleEntry[];
}

export type PlayingFormat =
  | '4v4'
  | '5v5'
  | '6v6'
  | '7v7'
  | '9v9'
  | '11v11'
  | 'SFV';

export type MatchStage =
  | 'GROUP'
  | 'QUARTERFINAL'
  | 'CONSOLATION_SEMI'
  | 'SEMIFINAL'
  | 'PLACEMENT'
  | 'THIRD_PLACE'
  | 'FINAL';

export type MatchStatus = 'SCHEDULED' | 'LIVE' | 'FINISHED' | 'FORFEITED';

export type RegistrationStatus =
  | 'OPEN'
  | 'WAITLIST'
  | 'CLOSED'
  | 'LIVE'
  | 'FINISHED'
  | 'CANCELLED';

export type TeamRegistrationStatus =
  | 'PENDING'
  | 'WAITLISTED'
  | 'CONFIRMED'
  | 'PAID'
  | 'CANCELLED'
  | 'NO_SHOW';

export type RegistrationCancellationSource =
  | 'TRAINER'
  | 'ORGANIZER'
  | 'TOURNAMENT_CANCELLED'
  | 'EVENT_CANCELLED';

export interface TeamRegistration {
  id: string;
  tournamentId: string;
  eventId: string;
  teamName: string;
  clubName: string;
  /** Teamverantwortliche/r (Coach) assigned to this specific team (required: name, email, phone) */
  trainerName: string;
  trainerEmail: string;
  trainerPhone: string;
  /** Optional submitter info when registered by someone else (e.g. KiFu-Verantwortlicher registering 3 teams) */
  registeredByName?: string;
  registeredByEmail?: string;
  registeredByPhone?: string;
  managementToken: string;
  status: TeamRegistrationStatus;
  /** Set to true whenever a PAID team is cancelled (team, organizer, or tournament/event cancellation) */
  refundRequired?: boolean;
  /** Marked true by the Organizer once the offline refund has been processed */
  refundProcessed?: boolean;
  refundProcessedAt?: string;
  cancelledBy?: RegistrationCancellationSource;
  cancellationReason?: string;
  createdAt: string;
  players: PrivatePlayer[];
}

export interface OrganizerAccount {
  email: string;
  name: string;
  password: string;
}

export interface TrainerSquadPlayer {
  id: string;
  firstName: string;
  lastName: string;
  dateOfBirth: string; // YYYY-MM-DD
  jerseyNumber: number;
}

export interface TrainerTeam {
  id: string;
  clubName: string;
  teamSuffix?: string;
  sfvCategory: SfvCategory;
  players: TrainerSquadPlayer[];
}

export interface TrainerAccount {
  email: string;
  name: string;
  phone: string;
  clubName: string;
  password: string;
  teams: TrainerTeam[];
}

export interface EmailNotification {
  id: string;
  to: string;
  subject: string;
  body: string;
  actionLink?: string;
  createdAt: string;
}

export type ActivityEventType =
  | 'REGISTRATION_RECEIVED'
  | 'REGISTRATION_WAITLISTED'
  | 'CONFIRMATION_SENT'
  | 'PAYMENT_RECORDED'
  | 'CANCELLATION_RECEIVED'
  | 'REFUND_PROCESSED'
  | 'PLAYER_LIST_UPDATED'
  | 'COACH_UPDATED'
  | 'SCHEDULE_PUBLISHED'
  | 'EVENT_PUBLISHED'
  | 'EVENT_REGISTRATION_WINDOW_UPDATED'
  | 'EVENT_UNPUBLISHED'
  | 'EVENT_CANCELLED'
  | 'TOURNAMENT_CANCELLED'
  | 'CO_ORGANIZER_INVITED'
  | 'NO_SHOW_RECORDED'
  | 'PLAYER_LISTS_PURGED'
  | 'SURVEY_SENT'
  | 'SURVEY_CLOSED'
  | 'SURVEY_PURGED'
  | 'SHIFT_SIGNUP_TOGGLED'
  | 'SHIFT_ASSIGNED'
  | 'SHIFT_SELF_SIGNUP'
  | 'SHIFT_REMOVED'
  | 'SHIFT_DATA_PURGED';

export interface ActivityLogEntry {
  id: string;
  eventId: string;
  tournamentId?: string;
  type: ActivityEventType;
  detail: string;
  emailSentTo?: string;
  actionLink?: string;
  createdAt: string;
}

export interface ScorePair {
  home: number;
  away: number;
}

export interface PrivatePlayer {
  id: string;
  firstName: string;
  lastName: string;
  dateOfBirth: string; // YYYY-MM-DD — strictly private to Event Organizer
  jerseyNumber: number;
}

export interface SpeakerPlayer {
  id: string;
  firstName: string;
  lastName: string;
  jerseyNumber: number;
}

export interface Team {
  id: string;
  name: string;
  clubName: string;
  groupId: string;
  players: PrivatePlayer[];
}

export interface Group {
  id: string;
  name: string; // e.g. "A", "B"
  teamIds: string[];
  manualRankOrder?: string[]; // Organizer resolution for unbreakable ties (UC-19)
}

export type SlotSource =
  | { type: 'TEAM'; teamId: string }
  | { type: 'GROUP_RANK'; groupId: string; rank: number } // 1-based rank
  | { type: 'BEST_GROUP_RANK'; rank: number; order: number } // e.g. rank=2, order=1 -> Best 2nd place across groups
  | { type: 'MATCH_WINNER'; matchId: string }
  | { type: 'MATCH_LOSER'; matchId: string };

export interface Match {
  id: string;
  tournamentId: string;
  stage: MatchStage;
  stageLabelKey?: string;
  placementRank?: number; // e.g. 5 means 5th/6th place match
  groupId?: string;
  fieldNumber: number;
  kickoffTime: string; // "HH:MM"
  homeSlot: SlotSource;
  awaySlot: SlotSource;
  status: MatchStatus;
  regularScore?: ScorePair;
  penaltyScore?: ScorePair;
  forfeitedSide?: 'HOME' | 'AWAY';
}

export interface TournamentRuleOverride {
  ruleKey: string;
  excluded?: boolean;
  optionId?: string;
  title?: string;
  summary?: string;
  explanation?: string;
}

export interface CustomRuleEntry {
  id: string;
  title: string;
  summary?: string;
  explanation: string;
}

export interface TournamentRules {
  templateId: RuleTemplateId;
  templateVersion?: string;
  forfeitScore: ForfeitScore;
  overrides: TournamentRuleOverride[];
  customRules: CustomRuleEntry[];
}

export interface EventRuleEntry {
  id: string;
  title: string;
  explanation: string;
  enabled: boolean;
  templateKey?: string;
}

export interface EventRegulations {
  cancellationAddendum?: string;
  entries: EventRuleEntry[];
}

export interface Tournament {
  id: string;
  eventId: string;
  customName: string; // e.g. "D7 2. Stärkeklasse"
  sfvCategory: SfvCategory;
  strengthLevels: StrengthLevel[];
  date: string; // YYYY-MM-DD (or '' when unscheduled / open)
  startTime: string; // HH:MM (or '' when unscheduled / open)
  maxTeams: number;
  confirmedTeamsCount: number;
  groupCount: number;
  fieldCount: number;
  playersOnPitch: PlayingFormat;
  maxSquadSize: number;
  withReferee: boolean;
  entryFeeChf?: number; // e.g. 120 -> "CHF 120.–"
  playingMode: PlayingMode;
  includeLowerPlacementGames: boolean;
  playTimeMinutes: number;
  pauseMinutes: number;
  tiebreakers: TiebreakerCriterion[];
  showScoresPublicly: boolean; // Admin decision
  playerListRequired: boolean; // true = mandatory player list (Speaker can always view names + jersey #, never DOB); false = no player list requested
  schedulePublished: boolean;
  registrationOpen: boolean;
  registrationStatus: RegistrationStatus;
  cancelled?: boolean;
  cancelledAt?: string;
  cancellationReason?: string;
  rules: TournamentRules;
  registrations: TeamRegistration[];
  teams: Team[];
  groups: Group[];
  matches: Match[];
  activeRoundIndex?: number; // Explicit round cursor managed by Scorekeeper round progression
}

export interface SharedDeskCredentials {
  eventCode: string;
  password: string;
}

export interface TournamentEvent {
  id: string;
  name: string;
  clubName: string;
  regionalAssociation: SfvRegionalAssociation;
  venue: string;
  contactEmail: string;
  description?: string; // Optional multi-line public event description (venue, catering, highlights)
  startDate: string; // YYYY-MM-DD (derived min of tournamentDays)
  endDate: string; // YYYY-MM-DD (derived max of tournamentDays)
  tournamentDays: string[]; // Sorted, deduplicated YYYY-MM-DD dates (1..N discrete tournament days)
  dayStartTime?: string; // HH:MM daily start of available slots (default '08:00')
  dayEndTime?: string; // HH:MM daily end of available slots (default '19:00')
  defaultEntryFeeChf?: number; // Optional default entry fee in CHF for tournaments in this Event
  published: boolean; // Newly created events start private (false); only published events are visible to non-organizers
  cancelled?: boolean;
  cancelledAt?: string;
  cancellationReason?: string;
  registrationOpensAt?: string; // ISO datetime set on publish (may be "now" or future date/time)
  registrationClosesAt?: string; // ISO datetime deadline; registration is closed at or after this instant
  organizerEmails: string[]; // Multiple Event Organizers with equal rights (UC-05)
  playerListsPurgedAt?: string; // Set when manually purged (auto-purged 7 days after endDate)
  sharedDesk: SharedDeskCredentials;
  regulations: EventRegulations;
  tournaments: Tournament[];
}

export interface StandingRow {
  teamId: string;
  teamName: string;
  clubName: string;
  rank: number;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  goalsFor: number;
  goalsAgainst: number;
  goalDifference: number;
  points: number;
  isTiedUnresolved: boolean;
}

export interface GroupStandingResult {
  groupId: string;
  groupName: string;
  rows: StandingRow[];
  allMatchesFinished: boolean;
  hasUnresolvedTie: boolean;
}

export interface FinalRankingRow {
  rank: number;
  teamId: string;
  teamName: string;
  clubName: string;
}

export interface ResolvedMatch extends Match {
  homeTeamId?: string;
  awayTeamId?: string;
  homeDisplayName: string;
  awayDisplayName: string;
  winnerTeamId?: string;
  loserTeamId?: string;
}
