import { MongoClient, MongoServerError } from 'mongodb';
import type { Collection, Db } from 'mongodb';
import type {
  EmailVerificationPurpose,
  OAuthScope,
  ShiftAssignmentStatus,
  SurveyStatus,
} from '@pitcheetah/shared';
import type {
  AccountDeletionRequestDoc,
  ActivityLogDoc,
  ApiDatabase,
  EmailVerificationDoc,
  EventDoc,
  EventEditGuard,
  EventShiftConfigDoc,
  EventSurveyDoc,
  OAuthAuthorizationCodeDoc,
  OAuthClientDoc,
  OAuthGrantDoc,
  OrganizerInvitationDoc,
  PilotInvitationDoc,
  PlatformAdminAuditDoc,
  RegistrationDoc,
  RegistrationGuard,
  RegistrationRoleRef,
  ShiftAssignmentDoc,
  ShiftDoc,
  ShiftTaskDoc,
  SurveyInvitationDoc,
  SurveyResponseDoc,
  TournamentDoc,
  UserDoc,
  VolunteerAccessTokenDoc,
} from './types.js';
import { MAX_USER_SESSIONS } from './types.js';

function buildMongoUpdate<T extends object>(patch: Partial<T>) {
  const setFields: Record<string, unknown> = {};
  const unsetFields: Record<string, ''> = {};
  for (const [key, value] of Object.entries(patch)) {
    if (value === undefined) {
      unsetFields[key] = '';
    } else {
      setFields[key] = value;
    }
  }
  const updateOp: Record<string, unknown> = {};
  if (Object.keys(setFields).length > 0) updateOp.$set = setFields;
  if (Object.keys(unsetFields).length > 0) updateOp.$unset = unsetFields;
  return updateOp;
}

export class MongoDatabase implements ApiDatabase {
  private readonly client: MongoClient;
  private readonly db: Db;

  private readonly usersCol: Collection<UserDoc>;
  private readonly verificationsCol: Collection<EmailVerificationDoc>;
  private readonly invitationsCol: Collection<OrganizerInvitationDoc>;
  private readonly pilotInvitationsCol: Collection<PilotInvitationDoc>;
  private readonly platformAdminAuditCol: Collection<PlatformAdminAuditDoc>;
  private readonly accountDeletionRequestsCol: Collection<AccountDeletionRequestDoc>;
  private readonly eventsCol: Collection<EventDoc>;
  private readonly tournamentsCol: Collection<TournamentDoc>;
  private readonly registrationsCol: Collection<RegistrationDoc>;
  private readonly activityLogsCol: Collection<ActivityLogDoc>;
  private readonly eventSurveysCol: Collection<EventSurveyDoc>;
  private readonly surveyInvitationsCol: Collection<SurveyInvitationDoc>;
  private readonly surveyResponsesCol: Collection<SurveyResponseDoc>;
  private readonly eventShiftConfigsCol: Collection<EventShiftConfigDoc>;
  private readonly shiftTasksCol: Collection<ShiftTaskDoc>;
  private readonly shiftsCol: Collection<ShiftDoc>;
  private readonly shiftAssignmentsCol: Collection<ShiftAssignmentDoc>;
  private readonly volunteerAccessTokensCol: Collection<VolunteerAccessTokenDoc>;
  private readonly oauthClientsCol: Collection<OAuthClientDoc>;
  private readonly oauthCodesCol: Collection<OAuthAuthorizationCodeDoc>;
  private readonly oauthGrantsCol: Collection<OAuthGrantDoc>;

  private constructor(client: MongoClient, db: Db) {
    this.client = client;
    this.db = db;
    this.usersCol = db.collection<UserDoc>('users');
    this.verificationsCol = db.collection<EmailVerificationDoc>(
      'email_verifications',
    );
    this.invitationsCol = db.collection<OrganizerInvitationDoc>(
      'organizer_invitations',
    );
    this.pilotInvitationsCol = db.collection<PilotInvitationDoc>('pilot_invitations');
    this.platformAdminAuditCol = db.collection<PlatformAdminAuditDoc>('platform_admin_audit');
    this.accountDeletionRequestsCol = db.collection<AccountDeletionRequestDoc>('account_deletion_requests');
    this.eventsCol = db.collection<EventDoc>('events');
    this.tournamentsCol = db.collection<TournamentDoc>('tournaments');
    this.registrationsCol = db.collection<RegistrationDoc>('registrations');
    this.activityLogsCol = db.collection<ActivityLogDoc>('activity_logs');
    this.eventSurveysCol = db.collection<EventSurveyDoc>('event_surveys');
    this.surveyInvitationsCol = db.collection<SurveyInvitationDoc>('survey_invitations');
    this.surveyResponsesCol = db.collection<SurveyResponseDoc>('survey_responses');
    this.eventShiftConfigsCol = db.collection<EventShiftConfigDoc>('event_shift_configs');
    this.shiftTasksCol = db.collection<ShiftTaskDoc>('shift_tasks');
    this.shiftsCol = db.collection<ShiftDoc>('shifts');
    this.shiftAssignmentsCol = db.collection<ShiftAssignmentDoc>('shift_assignments');
    this.volunteerAccessTokensCol = db.collection<VolunteerAccessTokenDoc>('volunteer_access_tokens');
    this.oauthClientsCol = db.collection<OAuthClientDoc>('oauth_clients');
    this.oauthCodesCol = db.collection<OAuthAuthorizationCodeDoc>('oauth_authorization_codes');
    this.oauthGrantsCol = db.collection<OAuthGrantDoc>('oauth_grants');
  }

  static async connect(uri: string, dbName: string): Promise<MongoDatabase> {
    const client = new MongoClient(uri, {
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 5000,
    });
    await client.connect();
    const db = client.db(dbName);
    return new MongoDatabase(client, db);
  }

  async ping(): Promise<boolean> {
    const res = await this.db.command({ ping: 1 });
    return res?.ok === 1;
  }

  async close(): Promise<void> {
    await this.client.close();
  }

  rateLimits = {
    increment: async (_id: string, expiresAt: string, count: number) => {
      const buckets = this.db.collection<{ _id: string; expiresAt: string; count: number }>('rate_limits');
      const bucket = await buckets.findOneAndUpdate(
        { _id }, { $inc: { count }, $setOnInsert: { expiresAt } },
        { upsert: true, returnDocument: 'after' },
      );
      if (!bucket) throw new Error('Cannot allocate rate limit bucket');
      return bucket.count;
    },
    purgeExpired: async (now: string) => {
      await this.db.collection('rate_limits').deleteMany({ expiresAt: { $lte: now } });
    },
  };

  users = {
    findById: async (id: string) => this.usersCol.findOne({ _id: id }),
    findByIds: async (ids: string[]) =>
      ids.length === 0
        ? []
        : this.usersCol.find({ _id: { $in: ids } }).toArray(),
    findByEmail: async (email: string) =>
      this.usersCol.findOne({ email: email.trim().toLowerCase() }),
    findByResetTokenHash: async (tokenHash: string) =>
      this.usersCol.findOne({ resetTokenHash: tokenHash }),
    verifyEmail: async (id: string, email: string, now: string) =>
      (await this.usersCol.updateOne({ _id: id, email }, { $set: { emailVerified: true, updatedAt: now } })).matchedCount === 1,
    addSession: async (id: string, passwordHash: string, sessionId: string) => {
      const result = await this.usersCol.updateOne(
        { _id: id, passwordHash },
        { $push: { sessionIds: { $each: [sessionId], $slice: -MAX_USER_SESSIONS } } },
      );
      return result.matchedCount === 1;
    },
    revokeSession: async (id: string, sessionId: string) => {
      await this.usersCol.updateOne({ _id: id }, { $pull: { sessionIds: sessionId } });
    },
    resetPassword: async (id: string, tokenHash: string, passwordHash: string, now: string) => {
      const result = await this.usersCol.updateOne(
        { _id: id, resetTokenHash: tokenHash, resetExpiresAt: { $gt: now } },
        {
          $set: { passwordHash, emailVerified: true, sessionIds: [], updatedAt: now },
          $unset: { resetTokenHash: '', resetExpiresAt: '' },
        },
      );
      return result.matchedCount === 1;
    },
    listPage: async (search: string | undefined, limit: number, offset: number, club?: string) => {
      const q = search?.trim();
      const escaped = q?.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const clubQuery = club?.trim();
      const escapedClub = clubQuery?.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const filters: Record<string, unknown>[] = [];
      if (escaped) filters.push({ $or: [{ email: { $regex: escaped, $options: 'i' } }, { name: { $regex: escaped, $options: 'i' } }] });
      if (escapedClub) filters.push({ $or: [{ defaultClubName: { $regex: escapedClub, $options: 'i' } }, { defaultClubSfvClubNumber: { $regex: escapedClub, $options: 'i' } }] });
      return this.usersCol
        .find(filters.length ? { $and: filters } : {})
        .sort({ name: 1, _id: 1 })
        .skip(offset)
        .limit(limit)
        .toArray();
    },
    findPlatformAdmins: async () =>
      this.usersCol.find({ platformAdmin: true }).sort({ name: 1 }).toArray(),
    assignPlatformAdmin: async (id: string) =>
      this.usersCol.findOneAndUpdate(
        { _id: id, emailVerified: true },
        { $set: { platformAdmin: true, updatedAt: new Date().toISOString() } },
        { returnDocument: 'after' },
      ),
    insert: async (user: UserDoc) => {
      await this.usersCol.insertOne(user);
    },
    update: async (id: string, patch: Partial<Omit<UserDoc, '_id'>>) => {
      const updateOp = buildMongoUpdate(patch);
      if (Object.keys(updateOp).length === 0) {
        return this.usersCol.findOne({ _id: id });
      }
      return this.usersCol.findOneAndUpdate({ _id: id }, updateOp, {
        returnDocument: 'after',
      });
    },
    delete: async (id: string) => (await this.usersCol.deleteOne({ _id: id })).deletedCount === 1,
  };

  emailVerifications = {
    insert: async (doc: EmailVerificationDoc) => {
      await this.verificationsCol.replaceOne({ _id: doc._id }, doc, { upsert: true });
    },
    findByTokenHash: async (tokenHash: string) =>
      this.verificationsCol.findOne({ tokenHash }),
    claim: async ({ _id, tokenHash, targetId, purpose, email }: EmailVerificationDoc, verifiedAt: string) =>
      (await this.verificationsCol.updateOne(
        { _id, tokenHash, targetId, purpose, email, verifiedAt: { $exists: false }, expiresAt: { $gt: verifiedAt } },
        { $set: { verifiedAt } },
      )).modifiedCount === 1,
    deleteLegacyUnverifiedForTarget: async (
      purpose: EmailVerificationPurpose,
      targetId: string,
    ) => {
      await this.verificationsCol.deleteMany({
        purpose,
        targetId,
        _id: { $ne: `evf_${purpose}_${targetId}` },
        verifiedAt: { $exists: false },
      });
    },
    deleteForTarget: async (purpose: EmailVerificationPurpose, targetId: string) => {
      await this.verificationsCol.deleteMany({ purpose, targetId });
    },
  };

  organizerInvitations = {
    insert: async (doc: OrganizerInvitationDoc) => {
      await this.invitationsCol.insertOne(doc);
    },
    findById: async (id: string) => this.invitationsCol.findOne({ _id: id }),
    findByTokenHash: async (tokenHash: string) =>
      this.invitationsCol.findOne({ tokenHash }),
    listPendingByEventId: async (eventId: string) =>
      this.invitationsCol
        .find({ eventId, status: 'PENDING' })
        .sort({ createdAt: -1 })
        .toArray(),
    findPendingByEventAndEmail: async (eventId: string, email: string) =>
      this.invitationsCol.findOne({
        eventId,
        email: email.trim().toLowerCase(),
        status: 'PENDING',
      }),
    issue: async (doc: OrganizerInvitationDoc, previous?: OrganizerInvitationDoc) => {
      if (previous) {
        const result = await this.invitationsCol.replaceOne(
          { _id: doc._id, tokenHash: previous.tokenHash, status: previous.status }, doc,
        );
        return result.matchedCount === 1;
      }
      try {
        await this.invitationsCol.insertOne(doc);
        return true;
      } catch (err) {
        if (err instanceof MongoServerError && err.code === 11000) return false;
        throw err;
      }
    },
    claim: async ({ _id, tokenHash, eventId, email }: OrganizerInvitationDoc, acceptedAt: string) =>
      (await this.invitationsCol.updateOne(
        { _id, tokenHash, eventId, email, status: 'PENDING', expiresAt: { $gt: acceptedAt } },
        { $set: { status: 'ACCEPTED', acceptedAt } },
      )).modifiedCount === 1,
    markRevoked: async ({ _id, tokenHash }: OrganizerInvitationDoc) =>
      (await this.invitationsCol.updateOne(
        { _id, tokenHash, status: 'PENDING' }, { $set: { status: 'REVOKED' } },
      )).modifiedCount === 1,
    deleteByEventId: async (eventId: string) =>
      (await this.invitationsCol.deleteMany({ eventId })).deletedCount,
  };

  pilotInvitations = {
    insert: async (doc: PilotInvitationDoc) => {
      await this.pilotInvitationsCol.insertOne(doc);
    },
    findById: async (id: string) => this.pilotInvitationsCol.findOne({ _id: id }),
    findByTokenHash: async (tokenHash: string) =>
      this.pilotInvitationsCol.findOne({ tokenHash }),
    findPendingByEmail: async (email: string) =>
      this.pilotInvitationsCol.findOne({ email: email.trim().toLowerCase(), status: 'PENDING' }),
    listPage: async (status: PilotInvitationDoc['status'] | undefined, limit: number, offset: number) =>
      this.pilotInvitationsCol
        .find(status ? { status } : {})
        .sort({ createdAt: -1, _id: 1 })
        .skip(offset)
        .limit(limit)
        .toArray(),
    accept: async (id: string, email: string, acceptedAt: string) => {
      const result = await this.pilotInvitationsCol.updateOne(
        { _id: id, email: email.trim().toLowerCase(), status: 'PENDING', expiresAt: { $gte: acceptedAt } },
        { $set: { status: 'ACCEPTED', acceptedAt } },
      );
      return result.modifiedCount === 1;
    },
    revoke: async (id: string) => {
      const result = await this.pilotInvitationsCol.updateOne(
        { _id: id, status: 'PENDING' },
        { $set: { status: 'REVOKED' } },
      );
      return result.modifiedCount === 1;
    },
  };

  platformAdminAudit = {
    insert: async (entry: PlatformAdminAuditDoc) => {
      await this.platformAdminAuditCol.insertOne(entry);
    },
  };

  accountDeletionRequests = {
    listAll: async () => this.accountDeletionRequestsCol.find({}).toArray(),
    prune: async (request: AccountDeletionRequestDoc, remaining: AccountDeletionRequestDoc['handovers'], now: string) => {
      const filter = { _id: request._id, handovers: request.handovers };
      if (!remaining.some((h) => h.status === 'PENDING')) {
        return (await this.accountDeletionRequestsCol.deleteOne(filter)).deletedCount === 1;
      }
      return (await this.accountDeletionRequestsCol.updateOne(
        filter, { $set: { handovers: remaining, updatedAt: now } },
      )).matchedCount === 1;
    },
    insert: async (doc: AccountDeletionRequestDoc) => {
      await this.accountDeletionRequestsCol.insertOne(doc);
    },
    findById: async (id: string) => this.accountDeletionRequestsCol.findOne({ _id: id }),
    findByUserId: async (userId: string) => this.accountDeletionRequestsCol.findOne({ userId }),
    updateHandover: async (requestId: string, handoverId: string, patch: Partial<Omit<AccountDeletionRequestDoc['handovers'][number], '_id'>>, updatedAt: string) => {
      const set: Record<string, unknown> = { updatedAt };
      const unset: Record<string, ''> = {};
      for (const [key, value] of Object.entries(patch)) {
        if (value === undefined) unset[`handovers.$.${key}`] = '';
        else set[`handovers.$.${key}`] = value;
      }
      const update: Record<string, unknown> = { $set: set };
      if (Object.keys(unset).length) update.$unset = unset;
      return this.accountDeletionRequestsCol.findOneAndUpdate(
        { _id: requestId, status: 'PENDING_HANDOVERS', handovers: { $elemMatch: { _id: handoverId, status: 'PENDING' } } },
        update,
        { returnDocument: 'after' },
      );
    },
    acceptHandover: async (requestId: string, handoverId: string, successorUserId: string, acceptedAt: string) =>
      this.accountDeletionRequestsCol.findOneAndUpdate(
        { _id: requestId, status: 'PENDING_HANDOVERS', handovers: { $elemMatch: { _id: handoverId, successorUserId, status: 'PENDING' } } },
        { $set: { 'handovers.$.status': 'ACCEPTED', 'handovers.$.acceptedAt': acceptedAt, updatedAt: acceptedAt } },
        { returnDocument: 'after' },
      ),
    deleteById: async (id: string) => {
      await this.accountDeletionRequestsCol.deleteOne({ _id: id });
    },
  };

  events = {
    insert: async (event: EventDoc) => {
      await this.eventsCol.insertOne(event);
    },
    findById: async (eventId: string) =>
      this.eventsCol.findOne({ _id: eventId }),
    findByDeskCode: async (eventCode: string) =>
      this.eventsCol.findOne({
        'sharedDesk.eventCode': eventCode.trim().toUpperCase(),
      }),
    listByOrganizerUserId: async (userId: string) =>
      this.eventsCol
        .find({ organizerUserIds: userId })
        .sort({ startDate: 1 })
        .toArray(),
    listByOrganizerUserIds: async (userIds: string[]) =>
      userIds.length === 0
        ? []
        : this.eventsCol.find({ organizerUserIds: { $in: userIds } }).toArray(),
    listAll: async () => this.eventsCol.find({}).toArray(),
    delete: async (eventId: string) => (await this.eventsCol.deleteOne({ _id: eventId })).deletedCount === 1,
    listPublished: async () =>
      this.eventsCol.find({ published: true }).sort({ startDate: 1 }).toArray(),
    listUnpurged: async () =>
      this.eventsCol
        .find({ playerListsPurgedAt: { $exists: false } })
        .toArray(),
    update: async (
      eventId: string,
      patch: Partial<Omit<EventDoc, '_id'>>,
      expected?: EventEditGuard,
    ) => {
      const updateOp = buildMongoUpdate(patch);
      if (Object.keys(updateOp).length === 0) {
        return this.eventsCol.findOne({ _id: eventId });
      }
      const filter = expected
        ? { _id: eventId, ...expected, retentionPurgePending: { $ne: true } }
        : { _id: eventId };
      return this.eventsCol.findOneAndUpdate(filter, updateOp, { returnDocument: 'after' });
    },
    addOrganizer: async (eventId: string, userId: string, email: string) => {
      await this.eventsCol.updateOne(
        { _id: eventId },
        {
          $addToSet: {
            organizerUserIds: userId,
            organizerEmails: email.trim().toLowerCase(),
          },
        },
      );
    },
    removeOrganizer: async (eventId: string, userId: string, email: string) => {
      await this.eventsCol.updateOne(
        { _id: eventId },
        {
          $pull: {
            organizerUserIds: userId,
            organizerEmails: email.trim().toLowerCase(),
          },
        },
      );
    },
    markContactEmailVerified: async (eventId: string, email: string) =>
      this.eventsCol.findOneAndUpdate(
        { _id: eventId, contactEmail: email },
        { $set: { contactEmailVerified: true, snapshotSyncPending: true }, $unset: { lastVerifiedContactEmail: '' } },
        { returnDocument: 'after' },
      ),
  };

  tournaments = {
    insert: async (tournament: TournamentDoc) => {
      await this.tournamentsCol.insertOne(tournament);
    },
    findById: async (tournamentId: string) =>
      this.tournamentsCol.findOne({ _id: tournamentId }),
    listByEventId: async (eventId: string) => {
      const docs = await this.tournamentsCol
        .find({ eventId })
        .sort({ date: 1, startTime: 1 })
        .toArray();
      return docs.sort((a, b) =>
        `${a.date || '9999'}-${a.startTime || '99:99'}`.localeCompare(
          `${b.date || '9999'}-${b.startTime || '99:99'}`,
        ),
      );
    },
    countByEventIds: async (eventIds: string[]) => {
      if (eventIds.length === 0) return {};
      const counts = await this.tournamentsCol.aggregate<{ _id: string; count: number }>([
        { $match: { eventId: { $in: eventIds } } },
        { $group: { _id: '$eventId', count: { $sum: 1 } } },
      ]).toArray();
      return Object.fromEntries(counts.map(({ _id, count }) => [_id, count]));
    },
    update: async (
      tournamentId: string,
      patch: Partial<Omit<TournamentDoc, '_id'>>,
      expectedClosingId?: string,
    ) => {
      const existing = patch.registrationStatus === 'CANCELLED' && !patch.cancelledAt
        ? await this.tournamentsCol.findOne({ _id: tournamentId })
        : null;
      const effectivePatch = existing && existing.registrationStatus !== 'CANCELLED'
        ? { ...patch, cancelledAt: new Date().toISOString() }
        : patch;
      const updateOp = buildMongoUpdate(effectivePatch);
      if (Object.keys(updateOp).length === 0) {
        return this.tournamentsCol.findOne({ _id: tournamentId });
      }
      return this.tournamentsCol.findOneAndUpdate(
        { _id: tournamentId, ...(expectedClosingId ? { rosterClosingId: expectedClosingId } : {}) },
        updateOp,
        { returnDocument: 'after' },
      );
    },
    delete: async (tournamentId: string) => {
      await this.tournamentsCol.deleteOne({ _id: tournamentId });
    },
  };

  registrations = {
    insert: async (reg: RegistrationDoc) => {
      await this.registrationsCol.insertOne(reg);
    },
    findById: async (registrationId: string) =>
      this.registrationsCol.findOne({ _id: registrationId }),
    listByTournamentId: async (tournamentId: string) =>
      this.registrationsCol
        .find({ tournamentId })
        .sort({ createdAt: 1 })
        .toArray(),
    listByEventId: async (eventId: string) =>
      this.registrationsCol.find({ eventId }).sort({ createdAt: 1 }).toArray(),
    listForUser: async (userId: string, verifiedEmail?: string) => {
      const norm = verifiedEmail?.trim().toLowerCase();
      return this.registrationsCol
        .find({
          $or: [{ submitterUserId: userId }, ...(norm ? [{ trainerEmail: norm, trainerEmailVerified: true }] : [])],
        })
        .sort({ createdAt: -1 })
        .toArray();
    },
    listRoleRefsForUsers: async (userIds: string[], emails: string[]): Promise<RegistrationRoleRef[]> => {
      const normalized = emails.map((email) => email.trim().toLowerCase());
      const clauses: Record<string, unknown>[] = [];
      if (userIds.length > 0) clauses.push({ submitterUserId: { $in: userIds } });
      if (normalized.length > 0) clauses.push({ trainerEmail: { $in: normalized }, trainerEmailVerified: true });
      if (clauses.length === 0) return [];
      return this.registrationsCol
        .find({ $or: clauses })
        .project<RegistrationRoleRef>({ _id: 1, eventId: 1, submitterUserId: 1, trainerEmail: 1, trainerEmailVerified: 1, status: 1 })
        .toArray();
    },
    countByEventId: async (eventId: string) =>
      this.registrationsCol.countDocuments({ eventId }),
    countByTournamentId: async (tournamentId: string) =>
      this.registrationsCol.countDocuments({ tournamentId }),
    update: async (
      registrationId: string,
      patch: Partial<Omit<RegistrationDoc, '_id'>>,
      expected?: RegistrationGuard,
    ) => {
      const updateOp = buildMongoUpdate(patch);
      if (Object.keys(updateOp).length === 0) {
        return this.registrationsCol.findOne({ _id: registrationId });
      }
      return this.registrationsCol.findOneAndUpdate(
        {
          _id: registrationId, ...expected,
          ...(expected && 'rosterRevision' in expected && expected.rosterRevision === undefined
            ? { rosterRevision: { $exists: false } } : {}),
        },
        updateOp,
        { returnDocument: 'after' },
      );
    },
    markTrainerEmailVerified: async (registrationId: string, email: string) =>
      (await this.registrationsCol.updateOne(
        { _id: registrationId, trainerEmail: email }, { $set: { trainerEmailVerified: true } },
      )).matchedCount === 1,
    invalidateRosterWrites: async (tournamentId: string, revision: string) => {
      await this.registrationsCol.updateMany({ tournamentId }, { $set: { rosterRevision: revision } });
    },
    clearPlayersForEvent: async (eventId: string, revision: string) => {
      await this.registrationsCol.updateMany(
        { eventId },
        { $set: { players: [], rosterRevision: revision } },
      );
    },
    deleteByEventId: async (eventId: string) => (await this.registrationsCol.deleteMany({ eventId })).deletedCount,
    deleteByTournamentId: async (tournamentId: string) => (await this.registrationsCol.deleteMany({ tournamentId })).deletedCount,
  };

  activityLogs = {
    insert: async (entry: ActivityLogDoc) => {
      await this.activityLogsCol.insertOne(entry);
    },
    listByEventId: async (eventId: string) =>
      this.activityLogsCol
        .find({ eventId })
        .sort({ createdAt: -1 })
        .limit(200)
        .toArray(),
    deleteByEventId: async (eventId: string) => (await this.activityLogsCol.deleteMany({ eventId })).deletedCount,
    deleteByTournamentId: async (tournamentId: string) => (await this.activityLogsCol.deleteMany({ tournamentId })).deletedCount,
  };

  eventSurveys = {
    findByEventId: async (eventId: string) =>
      this.eventSurveysCol.findOne({ _id: eventId }),
    upsert: async (doc: EventSurveyDoc) => {
      await this.eventSurveysCol.replaceOne({ _id: doc.eventId }, doc, {
        upsert: true,
      });
    },
    claimDraftForDispatch: async (eventId: string, now: string) =>
      this.eventSurveysCol.findOneAndUpdate(
        { _id: eventId, status: 'DRAFT', dispatching: { $ne: true } },
        { $set: { dispatching: true, updatedAt: now } },
        { returnDocument: 'after' },
      ),
    update: async (
      eventId: string,
      patch: Partial<Omit<EventSurveyDoc, '_id'>>,
      expectedStatus?: SurveyStatus,
    ) => {
      const updateOp = buildMongoUpdate(patch);
      if (Object.keys(updateOp).length === 0) {
        return this.eventSurveysCol.findOne({ _id: eventId });
      }
      return this.eventSurveysCol.findOneAndUpdate(
        { _id: eventId, ...(expectedStatus ? { status: expectedStatus } : {}) },
        updateOp,
        { returnDocument: 'after' },
      );
    },
    deleteByEventId: async (eventId: string) =>
      (await this.eventSurveysCol.deleteOne({ _id: eventId })).deletedCount,
  };

  surveyInvitations = {
    insertMany: async (docs: SurveyInvitationDoc[]) => {
      if (docs.length === 0) return;
      await this.surveyInvitationsCol.insertMany(docs);
    },
    findByTokenHash: async (tokenHash: string) =>
      this.surveyInvitationsCol.findOne({ tokenHash }),
    claimByTokenHash: async (tokenHash: string) =>
      this.surveyInvitationsCol.findOneAndUpdate(
        { tokenHash, submitted: false },
        { $set: { submitted: true } },
        { returnDocument: 'after' },
      ),
    countSubmittedByEventId: async (eventId: string) =>
      this.surveyInvitationsCol.countDocuments({ eventId, submitted: true }),
    deleteByIds: async (ids: string[]) => {
      if (ids.length === 0) return 0;
      return (await this.surveyInvitationsCol.deleteMany({ _id: { $in: ids } }))
        .deletedCount;
    },
    deleteByEventId: async (eventId: string) =>
      (await this.surveyInvitationsCol.deleteMany({ eventId })).deletedCount,
  };

  surveyResponses = {
    insert: async (doc: SurveyResponseDoc) => {
      await this.surveyResponsesCol.insertOne(doc);
    },
    listByEventId: async (eventId: string) =>
      this.surveyResponsesCol.find({ eventId }).toArray(),
    deleteByEventId: async (eventId: string) =>
      (await this.surveyResponsesCol.deleteMany({ eventId })).deletedCount,
  };

  eventShiftConfigs = {
    findByEventId: async (eventId: string) =>
      this.eventShiftConfigsCol.findOne({ _id: eventId }),
    findBySignupTokenHash: async (tokenHash: string) =>
      this.eventShiftConfigsCol.findOne({ shiftSignupTokenHash: tokenHash }),
    upsert: async (doc: EventShiftConfigDoc) => {
      await this.eventShiftConfigsCol.replaceOne({ _id: doc.eventId }, doc, {
        upsert: true,
      });
    },
    update: async (
      eventId: string,
      patch: Partial<Omit<EventShiftConfigDoc, '_id'>>,
    ) => {
      const updateOp = buildMongoUpdate(patch);
      if (Object.keys(updateOp).length === 0) {
        return this.eventShiftConfigsCol.findOne({ _id: eventId });
      }
      return this.eventShiftConfigsCol.findOneAndUpdate(
        { _id: eventId },
        updateOp,
        { returnDocument: 'after' },
      );
    },
    deleteByEventId: async (eventId: string) =>
      (await this.eventShiftConfigsCol.deleteOne({ _id: eventId })).deletedCount,
  };

  shiftTasks = {
    insert: async (doc: ShiftTaskDoc) => {
      await this.shiftTasksCol.insertOne(doc);
    },
    findById: async (taskId: string) =>
      this.shiftTasksCol.findOne({ _id: taskId }),
    listByEventId: async (eventId: string) =>
      this.shiftTasksCol.find({ eventId }).sort({ sortOrder: 1 }).toArray(),
    update: async (taskId: string, patch: Partial<Omit<ShiftTaskDoc, '_id'>>) => {
      const updateOp = buildMongoUpdate(patch);
      if (Object.keys(updateOp).length === 0) {
        return this.shiftTasksCol.findOne({ _id: taskId });
      }
      return this.shiftTasksCol.findOneAndUpdate(
        { _id: taskId },
        updateOp,
        { returnDocument: 'after' },
      );
    },
    delete: async (taskId: string) =>
      (await this.shiftTasksCol.deleteOne({ _id: taskId })).deletedCount > 0,
    deleteByEventId: async (eventId: string) =>
      (await this.shiftTasksCol.deleteMany({ eventId })).deletedCount,
  };

  shifts = {
    insertMany: async (docs: ShiftDoc[]) => {
      if (docs.length === 0) return;
      await this.shiftsCol.insertMany(docs);
    },
    findById: async (shiftId: string) =>
      this.shiftsCol.findOne({ _id: shiftId }),
    listByEventId: async (eventId: string) =>
      this.shiftsCol.find({ eventId }).sort({ date: 1, startTime: 1 }).toArray(),
    listByTaskId: async (taskId: string) =>
      this.shiftsCol.find({ taskId }).sort({ date: 1, startTime: 1 }).toArray(),
    update: async (shiftId: string, patch: Partial<Omit<ShiftDoc, '_id'>>) => {
      const updateOp = buildMongoUpdate(patch);
      if (Object.keys(updateOp).length === 0) {
        return this.shiftsCol.findOne({ _id: shiftId });
      }
      return this.shiftsCol.findOneAndUpdate(
        { _id: shiftId },
        updateOp,
        { returnDocument: 'after' },
      );
    },
    delete: async (shiftId: string) =>
      (await this.shiftsCol.deleteOne({ _id: shiftId })).deletedCount > 0,
    deleteByTaskId: async (taskId: string) =>
      (await this.shiftsCol.deleteMany({ taskId })).deletedCount,
    deleteByEventId: async (eventId: string) =>
      (await this.shiftsCol.deleteMany({ eventId })).deletedCount,
  };

  shiftAssignments = {
    insert: async (doc: ShiftAssignmentDoc) => {
      await this.shiftAssignmentsCol.insertOne(doc);
    },
    insertMany: async (docs: ShiftAssignmentDoc[]) => {
      if (docs.length === 0) return;
      await this.shiftAssignmentsCol.insertMany(docs);
    },
    findById: async (assignmentId: string) =>
      this.shiftAssignmentsCol.findOne({ _id: assignmentId }),
    listByEventId: async (eventId: string) =>
      this.shiftAssignmentsCol.find({ eventId }).toArray(),
    listByShiftId: async (shiftId: string) =>
      this.shiftAssignmentsCol.find({ shiftId }).toArray(),
    listByTaskId: async (taskId: string) =>
      this.shiftAssignmentsCol.find({ taskId }).toArray(),
    listByEmail: async (email: string) =>
      this.shiftAssignmentsCol
        .find({ volunteerEmail: email.trim().toLowerCase() })
        .toArray(),
    listByEventAndEmail: async (eventId: string, email: string) =>
      this.shiftAssignmentsCol
        .find({ eventId, volunteerEmail: email.trim().toLowerCase() })
        .toArray(),
    listByVerificationTokenHash: async (tokenHash: string) =>
      this.shiftAssignmentsCol.find({ verificationTokenHash: tokenHash }).toArray(),
    update: async (
      assignmentId: string,
      patch: Partial<Omit<ShiftAssignmentDoc, '_id'>>,
      expectedStatus?: ShiftAssignmentStatus,
    ) => {
      const updateOp = buildMongoUpdate(patch);
      if (Object.keys(updateOp).length === 0) {
        return this.shiftAssignmentsCol.findOne({ _id: assignmentId });
      }
      return this.shiftAssignmentsCol.findOneAndUpdate(
        {
          _id: assignmentId,
          ...(expectedStatus ? { status: expectedStatus } : {}),
        },
        updateOp,
        { returnDocument: 'after' },
      );
    },
    delete: async (assignmentId: string) =>
      (await this.shiftAssignmentsCol.deleteOne({ _id: assignmentId })).deletedCount > 0,
    deleteByIds: async (ids: string[]) => {
      if (ids.length === 0) return 0;
      return (await this.shiftAssignmentsCol.deleteMany({ _id: { $in: ids } }))
        .deletedCount;
    },
    deleteByShiftId: async (shiftId: string) =>
      (await this.shiftAssignmentsCol.deleteMany({ shiftId })).deletedCount,
    deleteByTaskId: async (taskId: string) =>
      (await this.shiftAssignmentsCol.deleteMany({ taskId })).deletedCount,
    deleteByEventId: async (eventId: string) =>
      (await this.shiftAssignmentsCol.deleteMany({ eventId })).deletedCount,
    deleteExpiredPending: async (nowIso: string) =>
      (
        await this.shiftAssignmentsCol.deleteMany({
          status: 'PENDING_VERIFICATION',
          expiresAt: { $lte: nowIso },
        })
      ).deletedCount,
  };

  volunteerAccessTokens = {
    findByTokenHash: async (tokenHash: string) =>
      this.volunteerAccessTokensCol.findOne({ tokenHash }),
    findByEventAndEmail: async (eventId: string, email: string) =>
      this.volunteerAccessTokensCol.findOne({
        eventId,
        email: email.trim().toLowerCase(),
      }),
    insert: async (doc: VolunteerAccessTokenDoc) => {
      await this.volunteerAccessTokensCol.insertOne(doc);
    },
    deleteByEventId: async (eventId: string) =>
      (await this.volunteerAccessTokensCol.deleteMany({ eventId })).deletedCount,
  };

  oauthClients = {
    insert: async (doc: OAuthClientDoc) => {
      await this.oauthClientsCol.insertOne(doc);
    },
    findById: async (clientId: string) =>
      this.oauthClientsCol.findOne({ _id: clientId }),
  };

  oauthAuthorizationCodes = {
    insert: async (doc: OAuthAuthorizationCodeDoc) => {
      await this.oauthCodesCol.insertOne(doc);
    },
    consumeByCodeHash: async (codeHash: string, nowIso: string) =>
      this.oauthCodesCol.findOneAndUpdate(
        {
          codeHash,
          usedAt: { $exists: false },
          expiresAt: { $gt: nowIso },
        },
        { $set: { usedAt: nowIso } },
        { returnDocument: 'after' },
      ),
  };

  oauthGrants = {
    insert: async (doc: OAuthGrantDoc) => {
      await this.oauthGrantsCol.insertOne(doc);
    },
    findById: async (grantId: string) =>
      this.oauthGrantsCol.findOne({ _id: grantId }),
    findByRefreshTokenHash: async (tokenHash: string) =>
      this.oauthGrantsCol.findOne({ refreshTokenHash: tokenHash }),
    findByPreviousRefreshTokenHash: async (tokenHash: string) =>
      this.oauthGrantsCol.findOne({ previousRefreshTokenHashes: tokenHash }),
    listActiveByUserId: async (userId: string, nowIso: string) => {
      const docs = await this.oauthGrantsCol
        .find({ userId, revokedAt: { $exists: false } })
        .toArray();
      return docs
        .filter((d) => d.expiresAt > nowIso)
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    },
    rotateRefreshToken: async (
      grantId: string,
      expectedRefreshTokenHash: string,
      nextRefreshTokenHash: string,
      nextScopes: OAuthScope[],
      nextExpiresAt: string,
      nowIso: string,
    ) =>
      this.oauthGrantsCol.findOneAndUpdate(
        {
          _id: grantId,
          refreshTokenHash: expectedRefreshTokenHash,
          revokedAt: { $exists: false },
          expiresAt: { $gt: nowIso },
        },
        {
          $set: {
            refreshTokenHash: nextRefreshTokenHash,
            scopes: nextScopes,
            lastUsedAt: nowIso,
            expiresAt: nextExpiresAt,
          },
          $push: {
            previousRefreshTokenHashes: {
              $each: [expectedRefreshTokenHash],
              $slice: -16,
            },
          },
        },
        { returnDocument: 'after' },
      ),
    touchLastUsed: async (grantId: string, nowIso: string) => {
      await this.oauthGrantsCol.updateOne(
        { _id: grantId, revokedAt: { $exists: false } },
        { $set: { lastUsedAt: nowIso } },
      );
    },
    revokeById: async (grantId: string, nowIso: string) =>
      (
        await this.oauthGrantsCol.updateOne(
          { _id: grantId, revokedAt: { $exists: false } },
          { $set: { revokedAt: nowIso } },
        )
      ).modifiedCount > 0,
    revokeByIdForUser: async (
      grantId: string,
      userId: string,
      nowIso: string,
    ) =>
      (
        await this.oauthGrantsCol.updateOne(
          { _id: grantId, userId, revokedAt: { $exists: false } },
          { $set: { revokedAt: nowIso } },
        )
      ).modifiedCount > 0,
    revokeAllForUser: async (userId: string, nowIso: string) =>
      (
        await this.oauthGrantsCol.updateMany(
          { userId, revokedAt: { $exists: false } },
          { $set: { revokedAt: nowIso } },
        )
      ).modifiedCount,
  };
}
