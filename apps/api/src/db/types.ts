import type {
  ActivityEventType,
  ActivityLogEntry,
  AuthUserDto,
  EmailVerificationPurpose,
  EventRegulations,
  Group,
  Match,
  PlayingFormat,
  PlayingMode,
  PrivatePlayer,
  RegistrationStatus,
  SfvCategory,
  SfvRegionalAssociation,
  StrengthLevel,
  TeamRegistrationStatus,
  TiebreakerCriterion,
  TournamentRules,
  TrainerTeam,
} from '@pitcheetah/shared';

export interface UserDoc {
  _id: string;
  email: string; // normalized lowercase
  passwordHash: string;
  firstName?: string;
  lastName?: string;
  name: string;
  phone?: string;
  defaultClubName?: string;
  defaultClubSfvClubNumber?: string;
  emailVerified: boolean;
  platformAdmin?: boolean;
  canCreateEvents?: boolean;
  resetTokenHash?: string;
  resetExpiresAt?: string;
  savedTeams: TrainerTeam[];
  createdAt: string;
  updatedAt: string;
}

export interface EmailVerificationDoc {
  _id: string;
  purpose: EmailVerificationPurpose;
  targetId: string; // userId | eventId | registrationId
  email: string; // normalized lowercase
  tokenHash: string;
  expiresAt: string;
  verifiedAt?: string;
  createdAt: string;
}

export interface OrganizerInvitationDoc {
  _id: string;
  eventId: string;
  eventName?: string;
  email: string; // normalized lowercase
  tokenHash: string;
  invitedByUserId: string;
  status: 'PENDING' | 'ACCEPTED' | 'REVOKED';
  expiresAt: string;
  createdAt: string;
  acceptedAt?: string;
}

export interface PilotInvitationDoc {
  _id: string;
  email: string;
  tokenHash: string;
  invitedByUserId: string;
  status: 'PENDING' | 'ACCEPTED' | 'REVOKED';
  expiresAt: string;
  createdAt: string;
  acceptedAt?: string;
}

export interface PlatformAdminAuditDoc {
  _id: string;
  actorUserId?: string;
  actorType: 'PLATFORM_ADMIN' | 'BOOTSTRAP_JOB' | 'USER';
  action: 'PILOT_INVITATION_CREATED' | 'PILOT_INVITATION_REVOKED' | 'PILOT_INVITATION_ACCEPTED' | 'PLATFORM_ADMIN_APPOINTED' | 'FIRST_PLATFORM_ADMIN_BOOTSTRAPPED';
  targetUserId?: string;
  invitationId?: string;
  createdAt: string;
}

export interface AccountDeletionHandoverDoc {
  _id: string;
  eventId: string;
  eventName?: string;
  role: 'ORGANIZER' | 'TRAINER';
  successorUserId: string;
  successorEmail: string;
  status: 'PENDING' | 'ACCEPTED';
  acceptedAt?: string;
}

export interface AccountDeletionRequestDoc {
  _id: string;
  userId: string;
  status: 'PENDING_HANDOVERS';
  handovers: AccountDeletionHandoverDoc[];
  createdAt: string;
  updatedAt: string;
}

export interface SharedDeskDoc {
  eventCode: string;
  passwordHash: string;
  tokenVersion: number;
}

export interface EventDoc {
  _id: string;
  name: string;
  clubName: string;
  regionalAssociation: SfvRegionalAssociation;
  venue: string;
  description?: string;
  contactEmail: string;
  contactEmailVerified: boolean;
  tournamentDays: string[];
  startDate: string;
  endDate: string;
  dayStartTime: string;
  dayEndTime: string;
  defaultEntryFeeChf?: number;
  published: boolean;
  registrationOpensAt?: string;
  registrationClosesAt?: string;
  organizerUserIds: string[];
  organizerEmails: string[];
  sharedDesk: SharedDeskDoc;
  regulations: EventRegulations;
  playerListsPurgedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface PublicTeamRef {
  id: string;
  name: string;
  clubName: string;
  groupId: string;
  /** Internal link for keeping a confirmed registration in its stable schedule slot. */
  registrationId?: string;
}

export interface TournamentDoc {
  _id: string;
  eventId: string;
  customName: string;
  sfvCategory: SfvCategory;
  strengthLevels: StrengthLevel[];
  date: string;
  startTime: string;
  maxTeams: number;
  confirmedTeamsCount: number;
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
  cancelledAt?: string;
  activeRoundIndex?: number;
  rules: TournamentRules;
  teams: PublicTeamRef[];
  groups: Group[];
  matches: Match[];
  createdAt: string;
  updatedAt: string;
}

export interface RegistrationDoc {
  _id: string;
  eventId: string;
  tournamentId: string;
  submitterUserId: string;
  teamName: string;
  clubName: string;
  trainerName: string;
  trainerEmail: string;
  trainerEmailVerified: boolean;
  trainerPhone: string;
  registeredByName?: string;
  registeredByEmail?: string;
  status: TeamRegistrationStatus;
  cancellation?: {
    chargePercent: 0 | 50 | 100;
    amountChf: number;
    previousStatus: TeamRegistrationStatus;
    cancelledAt: string;
    notified?: boolean;
  };
  players: PrivatePlayer[];
  createdAt: string;
  updatedAt: string;
}

export type RegistrationRoleRef = Pick<
  RegistrationDoc,
  '_id' | 'eventId' | 'submitterUserId' | 'trainerEmail' | 'trainerEmailVerified'
>;

export interface ActivityLogDoc {
  _id: string;
  eventId: string;
  tournamentId?: string;
  type: ActivityEventType;
  detail: string;
  emailSentTo?: string;
  actionLink?: string;
  createdAt: string;
}

export function toAuthUserDto(user: UserDoc): AuthUserDto {
  const parts = user.name.trim().split(/\s+/);
  const firstName = user.firstName ?? parts[0] ?? '';
  const lastName = user.lastName ?? parts.slice(1).join(' ');
  return {
    id: user._id,
    email: user.email,
    firstName,
    lastName,
    name: user.name,
    ...(user.phone ? { phone: user.phone } : {}),
    ...(user.defaultClubName ? { defaultClubName: user.defaultClubName } : {}),
    ...(user.defaultClubSfvClubNumber
      ? { defaultClubSfvClubNumber: user.defaultClubSfvClubNumber }
      : {}),
    emailVerified: user.emailVerified,
    platformAdmin: user.platformAdmin === true,
    canCreateEvents: user.canCreateEvents === true,
  };
}

export function toActivityLogDto(doc: ActivityLogDoc): ActivityLogEntry {
  return {
    id: doc._id,
    eventId: doc.eventId,
    ...(doc.tournamentId ? { tournamentId: doc.tournamentId } : {}),
    type: doc.type,
    detail: doc.detail,
    ...(doc.emailSentTo ? { emailSentTo: doc.emailSentTo } : {}),
    ...(doc.actionLink ? { actionLink: doc.actionLink } : {}),
    createdAt: doc.createdAt,
  };
}

export interface ApiDatabase {
  ping(): Promise<boolean>;
  close(): Promise<void>;

  users: {
    findById(id: string): Promise<UserDoc | null>;
    findByIds(ids: string[]): Promise<UserDoc[]>;
    findByEmail(email: string): Promise<UserDoc | null>;
    findByResetTokenHash(tokenHash: string): Promise<UserDoc | null>;
    listPage(search: string | undefined, limit: number, offset: number): Promise<UserDoc[]>;
    findPlatformAdmins(): Promise<UserDoc[]>;
    assignPlatformAdmin(id: string): Promise<UserDoc | null>;
    insert(user: UserDoc): Promise<void>;
    delete(id: string): Promise<boolean>;
    update(
      id: string,
      patch: Partial<Omit<UserDoc, '_id'>>,
    ): Promise<UserDoc | null>;
  };

  emailVerifications: {
    insert(doc: EmailVerificationDoc): Promise<void>;
    findByTokenHash(tokenHash: string): Promise<EmailVerificationDoc | null>;
    markVerified(id: string, verifiedAt: string): Promise<void>;
    deleteUnverifiedForTarget(
      purpose: EmailVerificationPurpose,
      targetId: string,
    ): Promise<void>;
    deleteForTarget(purpose: EmailVerificationPurpose, targetId: string): Promise<void>;
  };

  organizerInvitations: {
    insert(doc: OrganizerInvitationDoc): Promise<void>;
    findById(id: string): Promise<OrganizerInvitationDoc | null>;
    findByTokenHash(tokenHash: string): Promise<OrganizerInvitationDoc | null>;
    listPendingByEventId(eventId: string): Promise<OrganizerInvitationDoc[]>;
    findPendingByEventAndEmail(
      eventId: string,
      email: string,
    ): Promise<OrganizerInvitationDoc | null>;
    markAccepted(id: string, acceptedAt: string): Promise<void>;
    markRevoked(id: string): Promise<void>;
    deleteByEventId(eventId: string): Promise<number>;
  };

  pilotInvitations: {
    insert(doc: PilotInvitationDoc): Promise<void>;
    findById(id: string): Promise<PilotInvitationDoc | null>;
    findByTokenHash(tokenHash: string): Promise<PilotInvitationDoc | null>;
    findPendingByEmail(email: string): Promise<PilotInvitationDoc | null>;
    listPage(status: PilotInvitationDoc['status'] | undefined, limit: number, offset: number): Promise<PilotInvitationDoc[]>;
    accept(id: string, email: string, acceptedAt: string): Promise<boolean>;
    revoke(id: string): Promise<boolean>;
  };

  platformAdminAudit: {
    insert(entry: PlatformAdminAuditDoc): Promise<void>;
  };

  accountDeletionRequests: {
    insert(doc: AccountDeletionRequestDoc): Promise<void>;
    findById(id: string): Promise<AccountDeletionRequestDoc | null>;
    findByUserId(userId: string): Promise<AccountDeletionRequestDoc | null>;
    updateHandover(
      requestId: string,
      handoverId: string,
      patch: Partial<Omit<AccountDeletionHandoverDoc, '_id'>>,
      updatedAt: string,
    ): Promise<AccountDeletionRequestDoc | null>;
    acceptHandover(
      requestId: string,
      handoverId: string,
      successorUserId: string,
      acceptedAt: string,
    ): Promise<AccountDeletionRequestDoc | null>;
    deleteById(id: string): Promise<void>;
  };

  events: {
    insert(event: EventDoc): Promise<void>;
    findById(eventId: string): Promise<EventDoc | null>;
    findByDeskCode(eventCode: string): Promise<EventDoc | null>;
    listByOrganizerUserId(userId: string): Promise<EventDoc[]>;
    listByOrganizerUserIds(userIds: string[]): Promise<EventDoc[]>;
    listAll(): Promise<EventDoc[]>;
    delete(eventId: string): Promise<boolean>;
    listPublished(): Promise<EventDoc[]>;
    listUnpurged(): Promise<EventDoc[]>;
    update(
      eventId: string,
      patch: Partial<Omit<EventDoc, '_id'>>,
    ): Promise<EventDoc | null>;
    addOrganizer(
      eventId: string,
      userId: string,
      email: string,
    ): Promise<void>;
    removeOrganizer(
      eventId: string,
      userId: string,
      email: string,
    ): Promise<void>;
    markContactEmailVerified(eventId: string): Promise<void>;
  };

  tournaments: {
    insert(tournament: TournamentDoc): Promise<void>;
    findById(tournamentId: string): Promise<TournamentDoc | null>;
    listByEventId(eventId: string): Promise<TournamentDoc[]>;
    update(
      tournamentId: string,
      patch: Partial<Omit<TournamentDoc, '_id'>>,
    ): Promise<TournamentDoc | null>;
    delete(tournamentId: string): Promise<void>;
  };

  registrations: {
    insert(reg: RegistrationDoc): Promise<void>;
    findById(registrationId: string): Promise<RegistrationDoc | null>;
    listByTournamentId(tournamentId: string): Promise<RegistrationDoc[]>;
    listByEventId(eventId: string): Promise<RegistrationDoc[]>;
    listForUser(userId: string, email: string): Promise<RegistrationDoc[]>;
    listRoleRefsForUsers(userIds: string[], emails: string[]): Promise<RegistrationRoleRef[]>;
    countByEventId(eventId: string): Promise<number>;
    countByTournamentId(tournamentId: string): Promise<number>;
    update(
      registrationId: string,
      patch: Partial<Omit<RegistrationDoc, '_id'>>,
      expected?: Pick<RegistrationDoc, 'status' | 'trainerEmail'>,
    ): Promise<RegistrationDoc | null>;
    markTrainerEmailVerified(registrationId: string): Promise<void>;
    clearPlayersForEvent(eventId: string): Promise<number>;
    deleteByEventId(eventId: string): Promise<number>;
    deleteByTournamentId(tournamentId: string): Promise<number>;
  };

  activityLogs: {
    insert(entry: ActivityLogDoc): Promise<void>;
    listByEventId(eventId: string): Promise<ActivityLogDoc[]>;
    deleteByEventId(eventId: string): Promise<number>;
    deleteByTournamentId(tournamentId: string): Promise<number>;
  };
}
