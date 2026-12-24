import { MongoClient } from 'mongodb';
import type { Collection, Db } from 'mongodb';
import type { EmailVerificationPurpose } from '@pitcheetah/shared';
import type {
  AccountDeletionRequestDoc,
  ActivityLogDoc,
  ApiDatabase,
  EmailVerificationDoc,
  EventDoc,
  OrganizerInvitationDoc,
  PilotInvitationDoc,
  PlatformAdminAuditDoc,
  RegistrationDoc,
  RegistrationRoleRef,
  TournamentDoc,
  UserDoc,
} from './types.js';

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
  }

  static async connect(uri: string, dbName: string): Promise<MongoDatabase> {
    const client = new MongoClient(uri, {
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 5000,
    });
    await client.connect();
    const db = client.db(dbName);
    const instance = new MongoDatabase(client, db);
    await instance.ensureIndexes();
    return instance;
  }

  private async ensureIndexes(): Promise<void> {
    const indexCreations = [
      () => this.usersCol.createIndex({ email: 1 }, { unique: true }),
      () => this.usersCol.createIndex({ resetTokenHash: 1 }, { sparse: true }),
      () => this.verificationsCol.createIndex({ tokenHash: 1 }, { unique: true }),
      () => this.verificationsCol.createIndex({ purpose: 1, targetId: 1 }),
      () => this.invitationsCol.createIndex({ tokenHash: 1 }, { unique: true }),
      () => this.invitationsCol.createIndex({ eventId: 1, status: 1 }),
      () => this.pilotInvitationsCol.createIndex({ tokenHash: 1 }, { unique: true }),
      () => this.pilotInvitationsCol.createIndex({ email: 1, status: 1 }),
      () => this.pilotInvitationsCol.createIndex({ status: 1, createdAt: -1 }),
      () => this.platformAdminAuditCol.createIndex({ createdAt: -1 }),
      () => this.platformAdminAuditCol.createIndex({ actorUserId: 1, createdAt: -1 }),
      () => this.accountDeletionRequestsCol.createIndex({ userId: 1 }, { unique: true }),
      () => this.eventsCol.createIndex({ published: 1, startDate: 1 }),
      () => this.eventsCol.createIndex({ organizerUserIds: 1 }),
      () => this.eventsCol.createIndex(
        { 'sharedDesk.eventCode': 1 },
        { unique: true },
      ),
      () => this.tournamentsCol.createIndex({ eventId: 1, date: 1, startTime: 1 }),
      () => this.registrationsCol.createIndex({ tournamentId: 1, status: 1 }),
      () => this.registrationsCol.createIndex({ eventId: 1 }),
      () => this.registrationsCol.createIndex({ submitterUserId: 1 }),
      () => this.registrationsCol.createIndex({ trainerEmail: 1 }),
      () => this.activityLogsCol.createIndex({ eventId: 1, createdAt: -1 }),
    ];

    for (const createIndex of indexCreations) {
      for (let attempt = 0; ; attempt += 1) {
        try {
          await createIndex();
          break;
        } catch (error) {
          const isContention =
            typeof error === 'object' &&
            error !== null &&
            'code' in error &&
            error.code === 112;
          if (!isContention || attempt >= 4) throw error;
          await new Promise((resolve) => setTimeout(resolve, 250 * 2 ** attempt));
        }
      }
    }
  }

  async ping(): Promise<boolean> {
    const res = await this.db.command({ ping: 1 });
    return res?.ok === 1;
  }

  async close(): Promise<void> {
    await this.client.close();
  }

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
    listPage: async (search: string | undefined, limit: number, offset: number) => {
      const q = search?.trim();
      const escaped = q?.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      return this.usersCol
        .find(escaped ? { $or: [{ email: { $regex: escaped, $options: 'i' } }, { name: { $regex: escaped, $options: 'i' } }] } : {})
        .sort({ createdAt: -1, _id: 1 })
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
      await this.verificationsCol.insertOne(doc);
    },
    findByTokenHash: async (tokenHash: string) =>
      this.verificationsCol.findOne({ tokenHash }),
    markVerified: async (id: string, verifiedAt: string) => {
      await this.verificationsCol.updateOne(
        { _id: id },
        { $set: { verifiedAt } },
      );
    },
    deleteUnverifiedForTarget: async (
      purpose: EmailVerificationPurpose,
      targetId: string,
    ) => {
      await this.verificationsCol.deleteMany({
        purpose,
        targetId,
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
    markAccepted: async (id: string, acceptedAt: string) => {
      await this.invitationsCol.updateOne(
        { _id: id },
        { $set: { status: 'ACCEPTED', acceptedAt } },
      );
    },
    markRevoked: async (id: string) => {
      await this.invitationsCol.updateOne(
        { _id: id },
        { $set: { status: 'REVOKED' } },
      );
    },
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
    acceptHandover: async (requestId: string, handoverId: string, successorUserId: string, acceptedAt: string) => {
      const updated = await this.accountDeletionRequestsCol.findOneAndUpdate(
        { _id: requestId, status: 'PENDING_HANDOVERS', handovers: { $elemMatch: { _id: handoverId, successorUserId, status: 'PENDING' } } },
        { $set: { 'handovers.$.status': 'ACCEPTED', 'handovers.$.acceptedAt': acceptedAt, updatedAt: acceptedAt } },
        { returnDocument: 'after' },
      );
      if (updated) return updated;
      const existing = await this.accountDeletionRequestsCol.findOne({ _id: requestId, status: 'PENDING_HANDOVERS' });
      return existing?.handovers.some((handover) =>
        handover._id === handoverId && handover.successorUserId === successorUserId && handover.status === 'ACCEPTED',
      ) ? existing : null;
    },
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
    update: async (eventId: string, patch: Partial<Omit<EventDoc, '_id'>>) => {
      const updateOp = buildMongoUpdate(patch);
      if (Object.keys(updateOp).length === 0) {
        return this.eventsCol.findOne({ _id: eventId });
      }
      return this.eventsCol.findOneAndUpdate({ _id: eventId }, updateOp, {
        returnDocument: 'after',
      });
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
    markContactEmailVerified: async (eventId: string) => {
      await this.eventsCol.updateOne(
        { _id: eventId },
        { $set: { contactEmailVerified: true } },
      );
    },
  };

  tournaments = {
    insert: async (tournament: TournamentDoc) => {
      await this.tournamentsCol.insertOne(tournament);
    },
    findById: async (tournamentId: string) =>
      this.tournamentsCol.findOne({ _id: tournamentId }),
    listByEventId: async (eventId: string) =>
      this.tournamentsCol
        .find({ eventId })
        .sort({ date: 1, startTime: 1 })
        .toArray(),
    update: async (
      tournamentId: string,
      patch: Partial<Omit<TournamentDoc, '_id'>>,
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
        { _id: tournamentId },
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
    listForUser: async (userId: string, email: string) => {
      const norm = email.trim().toLowerCase();
      return this.registrationsCol
        .find({
          $or: [{ submitterUserId: userId }, { trainerEmail: norm, trainerEmailVerified: true }],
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
        .project<RegistrationRoleRef>({ _id: 1, eventId: 1, submitterUserId: 1, trainerEmail: 1, trainerEmailVerified: 1 })
        .toArray();
    },
    countByEventId: async (eventId: string) =>
      this.registrationsCol.countDocuments({ eventId }),
    countByTournamentId: async (tournamentId: string) =>
      this.registrationsCol.countDocuments({ tournamentId }),
    update: async (
      registrationId: string,
      patch: Partial<Omit<RegistrationDoc, '_id'>>,
      expected?: Pick<RegistrationDoc, 'status' | 'trainerEmail'>,
    ) => {
      const updateOp = buildMongoUpdate(patch);
      if (Object.keys(updateOp).length === 0) {
        return this.registrationsCol.findOne({ _id: registrationId });
      }
      return this.registrationsCol.findOneAndUpdate(
        { _id: registrationId, ...expected },
        updateOp,
        { returnDocument: 'after' },
      );
    },
    markTrainerEmailVerified: async (registrationId: string) => {
      await this.registrationsCol.updateOne(
        { _id: registrationId },
        { $set: { trainerEmailVerified: true } },
      );
    },
    clearPlayersForEvent: async (eventId: string) => {
      const res = await this.registrationsCol.updateMany(
        { eventId, 'players.0': { $exists: true } },
        { $set: { players: [] } },
      );
      return res.modifiedCount;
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
}
