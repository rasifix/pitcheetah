import type {
  ActivityEventType,
  ActivityLogEntry,
  AuthUserDto,
  EmailVerificationPurpose,
  EventRegulations,
  Group,
  Match,
  OAuthScope,
  PlayingFormat,
  PlayingMode,
  PrivatePlayer,
  RegistrationCancellationSource,
  RegistrationStatus,
  SfvCategory,
  SfvRegionalAssociation,
  ShiftAssignmentMode,
  ShiftAssignmentSource,
  ShiftAssignmentStatus,
  ShiftContact,
  ShiftTaskCategory,
  StrengthLevel,
  SurveyConfig,
  SurveyCustomAnswer,
  SurveyFollowUpContact,
  SurveyReturnIntent,
  SurveyStatus,
  TeamRegistrationStatus,
  TiebreakerCriterion,
  TournamentRules,
  TrainerTeam,
} from '@pitcheetah/shared';

export const MAX_USER_SESSIONS = 32;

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
  sessionIds?: string[];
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
  lastVerifiedContactEmail?: string;
  tournamentDays: string[];
  startDate: string;
  endDate: string;
  dayStartTime: string;
  dayEndTime: string;
  defaultEntryFeeChf?: number;
  published: boolean;
  cancelled?: boolean;
  cancelledAt?: string;
  cancellationReason?: string;
  snapshotSyncPending?: boolean;
  retentionPurgePending?: boolean;
  registrationOpensAt?: string;
  registrationClosesAt?: string;
  organizerUserIds: string[];
  organizerEmails: string[];
  sharedDesk: SharedDeskDoc;
  regulations: EventRegulations;
  playerListsPurgedAt?: string;
  playerListsPurgePending?: boolean;
  createdAt: string;
  updatedAt: string;
}

export type EventEditGuard = Pick<EventDoc, 'endDate' | 'contactEmail' | 'contactEmailVerified'>;

export function verifiedContact(event: EventDoc) {
  return event.contactEmailVerified ? event.contactEmail : event.lastVerifiedContactEmail;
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
  rosterClosingId?: string;
  schedulePublished: boolean;
  registrationOpen: boolean;
  registrationStatus: RegistrationStatus;
  cancelled?: boolean;
  cancelledAt?: string;
  cancellationReason?: string;
  activeRoundIndex?: number;
  rules: TournamentRules;
  teams: PublicTeamRef[];
  groups: Group[];
  matches: Match[];
  createdAt: string;
  updatedAt: string;
}

export type RegistrationGuard = Pick<RegistrationDoc, 'status' | 'trainerEmail'> &
  Partial<Pick<RegistrationDoc, 'trainerEmailVerified' | 'submitterUserId' | 'rosterRevision'>>;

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
    cancelledBy?: RegistrationCancellationSource;
    reason?: string;
    refundRequired?: boolean;
    refundProcessed?: boolean;
    refundProcessedAt?: string;
    notified?: boolean;
  };
  players: PrivatePlayer[];
  rosterRevision?: string;
  createdAt: string;
  updatedAt: string;
}

export function isVerifiedCoach(user: UserDoc, reg: RegistrationRoleRef): boolean {
  return user.emailVerified && reg.trainerEmailVerified &&
    reg.trainerEmail.trim().toLowerCase() === user.email.toLowerCase();
}

export type RegistrationRoleRef = Pick<
  RegistrationDoc,
  '_id' | 'eventId' | 'submitterUserId' | 'trainerEmail' | 'trainerEmailVerified' | 'status'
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

export interface EventSurveyDoc {
  _id: string; // equals eventId (0..1 per Event)
  eventId: string;
  status: SurveyStatus;
  config: SurveyConfig;
  dispatching?: boolean;
  sentAt?: string;
  closesAt?: string;
  closedAt?: string;
  purgedAt?: string;
  invitedCount: number;
  createdAt: string;
  updatedAt: string;
}

/**
 * Intentionally omits submittedAt so invitation redemption cannot be
 * time-correlated with decoupled SurveyResponse records.
 */
export interface SurveyInvitationDoc {
  _id: string;
  eventId: string;
  tokenHash: string;
  recipientEmail: string;
  eligibleTournamentIds: string[];
  submitted: boolean;
}

/**
 * Decoupled by architecture: stores zero invitationId, registrationId,
 * userId, recipientEmail, or submission timestamp.
 */
export interface SurveyResponseDoc {
  _id: string;
  eventId: string;
  tournamentIds: string[];
  overallSatisfaction: number;
  communicationAndRegistration?: number;
  scheduleAndWaitingTimes?: number;
  playingFormatAndFields?: number;
  refereeingAndFairPlay?: number;
  cateringAndHospitality?: number;
  returnNextYear?: SurveyReturnIntent;
  whatWentWell?: string;
  whatCanImprove?: string;
  customAnswers: SurveyCustomAnswer[];
  followUpContact?: SurveyFollowUpContact;
}

export interface EventShiftConfigDoc {
  _id: string; // equals eventId
  eventId: string;
  shiftSignupOpen: boolean;
  shiftSignupToken: string;
  shiftSignupTokenHash: string;
  volunteersPurgedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ShiftTaskDoc {
  _id: string;
  eventId: string;
  title: string;
  category?: ShiftTaskCategory;
  location?: string;
  instructions?: string;
  contact?: ShiftContact;
  assignmentMode: ShiftAssignmentMode;
  defaultArrivalOffsetMinutes: number;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface ShiftDoc {
  _id: string;
  eventId: string;
  taskId: string;
  date: string;
  startTime: string;
  endTime: string;
  arrivalTime: string;
  headcountNeeded: number;
  tournamentId?: string;
  note?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ShiftAssignmentDoc {
  _id: string;
  eventId: string;
  taskId: string;
  shiftId: string;
  volunteerName: string;
  volunteerEmail: string; // normalized lowercase
  volunteerPhone?: string;
  clubTeamAffiliation?: string;
  source: ShiftAssignmentSource;
  status: ShiftAssignmentStatus;
  expiresAt?: string;
  verificationTokenHash?: string;
  confirmedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface VolunteerAccessTokenDoc {
  _id: string;
  eventId: string;
  email: string; // normalized lowercase
  token: string;
  tokenHash: string;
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

  rateLimits: {
    increment(key: string, expiresAt: string, count: number): Promise<number>;
    purgeExpired(now: string): Promise<void>;
  };

  users: {
    findById(id: string): Promise<UserDoc | null>;
    findByIds(ids: string[]): Promise<UserDoc[]>;
    findByEmail(email: string): Promise<UserDoc | null>;
    findByResetTokenHash(tokenHash: string): Promise<UserDoc | null>;
    verifyEmail(id: string, email: string, now: string): Promise<boolean>;
    addSession(id: string, passwordHash: string, sessionId: string): Promise<boolean>;
    revokeSession(id: string, sessionId: string): Promise<void>;
    resetPassword(id: string, tokenHash: string, passwordHash: string, now: string): Promise<boolean>;
    listPage(search: string | undefined, limit: number, offset: number, club?: string): Promise<UserDoc[]>;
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
    claim(doc: EmailVerificationDoc, verifiedAt: string): Promise<boolean>;
    deleteLegacyUnverifiedForTarget(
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
    claim(doc: OrganizerInvitationDoc, acceptedAt: string): Promise<boolean>;
    markRevoked(doc: OrganizerInvitationDoc): Promise<boolean>;
    issue(doc: OrganizerInvitationDoc, previous?: OrganizerInvitationDoc): Promise<boolean>;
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
    listAll(): Promise<AccountDeletionRequestDoc[]>;
    prune(request: AccountDeletionRequestDoc, remaining: AccountDeletionHandoverDoc[], now: string): Promise<boolean>;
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
      expected?: EventEditGuard,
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
    markContactEmailVerified(eventId: string, email: string): Promise<EventDoc | null>;
  };

  tournaments: {
    insert(tournament: TournamentDoc): Promise<void>;
    findById(tournamentId: string): Promise<TournamentDoc | null>;
    listByEventId(eventId: string): Promise<TournamentDoc[]>;
    countByEventIds(eventIds: string[]): Promise<Record<string, number>>;
    update(
      tournamentId: string,
      patch: Partial<Omit<TournamentDoc, '_id'>>,
      expectedClosingId?: string,
    ): Promise<TournamentDoc | null>;
    delete(tournamentId: string): Promise<void>;
  };

  registrations: {
    insert(reg: RegistrationDoc): Promise<void>;
    findById(registrationId: string): Promise<RegistrationDoc | null>;
    listByTournamentId(tournamentId: string): Promise<RegistrationDoc[]>;
    listByEventId(eventId: string): Promise<RegistrationDoc[]>;
    listForUser(userId: string, verifiedEmail?: string): Promise<RegistrationDoc[]>;
    listRoleRefsForUsers(userIds: string[], emails: string[]): Promise<RegistrationRoleRef[]>;
    countByEventId(eventId: string): Promise<number>;
    countByTournamentId(tournamentId: string): Promise<number>;
    update(
      registrationId: string,
      patch: Partial<Omit<RegistrationDoc, '_id'>>,
      expected?: RegistrationGuard,
    ): Promise<RegistrationDoc | null>;
    markTrainerEmailVerified(registrationId: string, email: string): Promise<boolean>;
    invalidateRosterWrites(tournamentId: string, revision: string): Promise<void>;
    clearPlayersForEvent(eventId: string, revision: string): Promise<void>;
    deleteByEventId(eventId: string): Promise<number>;
    deleteByTournamentId(tournamentId: string): Promise<number>;
  };

  activityLogs: {
    insert(entry: ActivityLogDoc): Promise<void>;
    listByEventId(eventId: string): Promise<ActivityLogDoc[]>;
    deleteByEventId(eventId: string): Promise<number>;
    deleteByTournamentId(tournamentId: string): Promise<number>;
  };

  eventSurveys: {
    findByEventId(eventId: string): Promise<EventSurveyDoc | null>;
    upsert(doc: EventSurveyDoc): Promise<void>;
    claimDraftForDispatch(eventId: string, now: string): Promise<EventSurveyDoc | null>;
    update(
      eventId: string,
      patch: Partial<Omit<EventSurveyDoc, '_id'>>,
      expectedStatus?: SurveyStatus,
    ): Promise<EventSurveyDoc | null>;
    deleteByEventId(eventId: string): Promise<number>;
  };

  surveyInvitations: {
    insertMany(docs: SurveyInvitationDoc[]): Promise<void>;
    findByTokenHash(tokenHash: string): Promise<SurveyInvitationDoc | null>;
    claimByTokenHash(tokenHash: string): Promise<SurveyInvitationDoc | null>;
    countSubmittedByEventId(eventId: string): Promise<number>;
    deleteByIds(ids: string[]): Promise<number>;
    deleteByEventId(eventId: string): Promise<number>;
  };

  surveyResponses: {
    insert(doc: SurveyResponseDoc): Promise<void>;
    listByEventId(eventId: string): Promise<SurveyResponseDoc[]>;
    deleteByEventId(eventId: string): Promise<number>;
  };

  eventShiftConfigs: {
    findByEventId(eventId: string): Promise<EventShiftConfigDoc | null>;
    findBySignupTokenHash(tokenHash: string): Promise<EventShiftConfigDoc | null>;
    upsert(doc: EventShiftConfigDoc): Promise<void>;
    update(
      eventId: string,
      patch: Partial<Omit<EventShiftConfigDoc, '_id'>>,
    ): Promise<EventShiftConfigDoc | null>;
    deleteByEventId(eventId: string): Promise<number>;
  };

  shiftTasks: {
    insert(doc: ShiftTaskDoc): Promise<void>;
    findById(taskId: string): Promise<ShiftTaskDoc | null>;
    listByEventId(eventId: string): Promise<ShiftTaskDoc[]>;
    update(
      taskId: string,
      patch: Partial<Omit<ShiftTaskDoc, '_id'>>,
    ): Promise<ShiftTaskDoc | null>;
    delete(taskId: string): Promise<boolean>;
    deleteByEventId(eventId: string): Promise<number>;
  };

  shifts: {
    insertMany(docs: ShiftDoc[]): Promise<void>;
    findById(shiftId: string): Promise<ShiftDoc | null>;
    listByEventId(eventId: string): Promise<ShiftDoc[]>;
    listByTaskId(taskId: string): Promise<ShiftDoc[]>;
    update(
      shiftId: string,
      patch: Partial<Omit<ShiftDoc, '_id'>>,
    ): Promise<ShiftDoc | null>;
    delete(shiftId: string): Promise<boolean>;
    deleteByTaskId(taskId: string): Promise<number>;
    deleteByEventId(eventId: string): Promise<number>;
  };

  shiftAssignments: {
    insert(doc: ShiftAssignmentDoc): Promise<void>;
    insertMany(docs: ShiftAssignmentDoc[]): Promise<void>;
    findById(assignmentId: string): Promise<ShiftAssignmentDoc | null>;
    listByEventId(eventId: string): Promise<ShiftAssignmentDoc[]>;
    listByShiftId(shiftId: string): Promise<ShiftAssignmentDoc[]>;
    listByTaskId(taskId: string): Promise<ShiftAssignmentDoc[]>;
    listByEmail(email: string): Promise<ShiftAssignmentDoc[]>;
    listByEventAndEmail(eventId: string, email: string): Promise<ShiftAssignmentDoc[]>;
    listByVerificationTokenHash(tokenHash: string): Promise<ShiftAssignmentDoc[]>;
    update(
      assignmentId: string,
      patch: Partial<Omit<ShiftAssignmentDoc, '_id'>>,
      expectedStatus?: ShiftAssignmentStatus,
    ): Promise<ShiftAssignmentDoc | null>;
    delete(assignmentId: string): Promise<boolean>;
    deleteByIds(ids: string[]): Promise<number>;
    deleteByShiftId(shiftId: string): Promise<number>;
    deleteByTaskId(taskId: string): Promise<number>;
    deleteByEventId(eventId: string): Promise<number>;
    deleteExpiredPending(nowIso: string): Promise<number>;
  };

  volunteerAccessTokens: {
    findByTokenHash(tokenHash: string): Promise<VolunteerAccessTokenDoc | null>;
    findByEventAndEmail(
      eventId: string,
      email: string,
    ): Promise<VolunteerAccessTokenDoc | null>;
    insert(doc: VolunteerAccessTokenDoc): Promise<void>;
    deleteByEventId(eventId: string): Promise<number>;
  };

  oauthClients: {
    insert(doc: OAuthClientDoc): Promise<void>;
    findById(clientId: string): Promise<OAuthClientDoc | null>;
  };

  oauthAuthorizationCodes: {
    insert(doc: OAuthAuthorizationCodeDoc): Promise<void>;
    consumeByCodeHash(
      codeHash: string,
      nowIso: string,
    ): Promise<OAuthAuthorizationCodeDoc | null>;
  };

  oauthGrants: {
    insert(doc: OAuthGrantDoc): Promise<void>;
    findById(grantId: string): Promise<OAuthGrantDoc | null>;
    findByRefreshTokenHash(tokenHash: string): Promise<OAuthGrantDoc | null>;
    findByPreviousRefreshTokenHash(
      tokenHash: string,
    ): Promise<OAuthGrantDoc | null>;
    listActiveByUserId(userId: string, nowIso: string): Promise<OAuthGrantDoc[]>;
    rotateRefreshToken(
      grantId: string,
      expectedRefreshTokenHash: string,
      nextRefreshTokenHash: string,
      nextScopes: OAuthScope[],
      nextExpiresAt: string,
      nowIso: string,
    ): Promise<OAuthGrantDoc | null>;
    touchLastUsed(grantId: string, nowIso: string): Promise<void>;
    revokeById(grantId: string, nowIso: string): Promise<boolean>;
    revokeByIdForUser(
      grantId: string,
      userId: string,
      nowIso: string,
    ): Promise<boolean>;
    revokeAllForUser(userId: string, nowIso: string): Promise<number>;
  };
}

export interface OAuthClientDoc {
  _id: string;
  clientName: string;
  redirectUris: string[];
  grantTypes: Array<'authorization_code' | 'refresh_token'>;
  responseTypes: ['code'];
  tokenEndpointAuthMethod: 'none';
  createdAt: string;
}

export interface OAuthAuthorizationCodeDoc {
  _id: string;
  codeHash: string;
  clientId: string;
  userId: string;
  redirectUri: string;
  codeChallenge: string;
  scopes: OAuthScope[];
  resource?: string;
  expiresAt: string;
  usedAt?: string;
  createdAt: string;
}

export interface OAuthGrantDoc {
  _id: string;
  userId: string;
  clientId: string;
  clientName: string;
  scopes: OAuthScope[];
  resource?: string;
  refreshTokenHash: string;
  previousRefreshTokenHashes: string[];
  revokedAt?: string;
  lastUsedAt?: string;
  expiresAt: string;
  createdAt: string;
}
