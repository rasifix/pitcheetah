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

function applyPatch<T extends object>(
  existing: T,
  patch: NoInfer<Partial<T>>,
): T {
  const next: T = { ...existing, ...patch };
  for (const [k, v] of Object.entries(patch)) {
    if (v === undefined) {
      delete (next as unknown as Record<string, unknown>)[k];
    }
  }
  return next;
}

export class InMemoryDatabase implements ApiDatabase {
  readonly userStore = new Map<string, UserDoc>();
  readonly verificationStore = new Map<string, EmailVerificationDoc>();
  readonly invitationStore = new Map<string, OrganizerInvitationDoc>();
  readonly pilotInvitationStore = new Map<string, PilotInvitationDoc>();
  readonly platformAdminAuditStore: PlatformAdminAuditDoc[] = [];
  readonly accountDeletionRequestStore = new Map<string, AccountDeletionRequestDoc>();
  readonly eventStore = new Map<string, EventDoc>();
  readonly tournamentStore = new Map<string, TournamentDoc>();
  readonly registrationStore = new Map<string, RegistrationDoc>();
  readonly activityStore: ActivityLogDoc[] = [];
  readonly eventSurveyStore = new Map<string, EventSurveyDoc>();
  readonly surveyInvitationStore = new Map<string, SurveyInvitationDoc>();
  readonly surveyResponseStore = new Map<string, SurveyResponseDoc>();
  readonly eventShiftConfigStore = new Map<string, EventShiftConfigDoc>();
  readonly shiftTaskStore = new Map<string, ShiftTaskDoc>();
  readonly shiftStore = new Map<string, ShiftDoc>();
  readonly shiftAssignmentStore = new Map<string, ShiftAssignmentDoc>();
  readonly volunteerAccessTokenStore = new Map<string, VolunteerAccessTokenDoc>();
  readonly oauthClientStore = new Map<string, OAuthClientDoc>();
  readonly oauthCodeStore = new Map<string, OAuthAuthorizationCodeDoc>();
  readonly oauthGrantStore = new Map<string, OAuthGrantDoc>();

  async ping(): Promise<boolean> {
    return true;
  }

  async close(): Promise<void> {
    // nothing to close
  }

  private readonly counters = new Map<string, { count: number; expiresAt: string }>();
  rateLimits = {
    increment: async (key: string, expiresAt: string, count: number) => {
      const total = (this.counters.get(key)?.count ?? 0) + count;
      this.counters.set(key, { count: total, expiresAt });
      return total;
    },
    purgeExpired: async (now: string) => {
      for (const [key, bucket] of this.counters) {
        if (bucket.expiresAt <= now) this.counters.delete(key);
      }
    },
  };

  users = {
    findById: async (id: string) => {
      const found = this.userStore.get(id);
      return found ? structuredClone(found) : null;
    },
    findByIds: async (ids: string[]) => {
      const out: UserDoc[] = [];
      for (const id of ids) {
        const u = this.userStore.get(id);
        if (u) out.push(structuredClone(u));
      }
      return out;
    },
    findByEmail: async (email: string) => {
      const norm = email.trim().toLowerCase();
      for (const user of this.userStore.values()) {
        if (user.email === norm) return structuredClone(user);
      }
      return null;
    },
    findByResetTokenHash: async (tokenHash: string) => {
      for (const user of this.userStore.values()) {
        if (user.resetTokenHash === tokenHash) return structuredClone(user);
      }
      return null;
    },
    verifyEmail: async (id: string, email: string, now: string) => {
      const user = this.userStore.get(id);
      if (!user || user.email !== email) return false;
      Object.assign(user, { emailVerified: true, updatedAt: now });
      return true;
    },
    addSession: async (id: string, passwordHash: string, sessionId: string) => {
      const user = this.userStore.get(id);
      if (!user || user.passwordHash !== passwordHash) return false;
      user.sessionIds = [...(user.sessionIds ?? []), sessionId].slice(-MAX_USER_SESSIONS);
      return true;
    },
    revokeSession: async (id: string, sessionId: string) => {
      const user = this.userStore.get(id);
      if (user?.sessionIds) user.sessionIds = user.sessionIds.filter((sid) => sid !== sessionId);
    },
    resetPassword: async (id: string, tokenHash: string, passwordHash: string, now: string) => {
      const user = this.userStore.get(id);
      if (!user || user.resetTokenHash !== tokenHash || !user.resetExpiresAt || user.resetExpiresAt <= now) return false;
      Object.assign(user, { passwordHash, emailVerified: true, sessionIds: [], updatedAt: now });
      delete user.resetTokenHash;
      delete user.resetExpiresAt;
      return true;
    },
    listPage: async (search: string | undefined, limit: number, offset: number, club?: string) => {
      const q = search?.trim().toLowerCase();
      const clubQuery = club?.trim().toLowerCase();
      return Array.from(this.userStore.values())
        .filter((user) => (!q || user.email.includes(q) || user.name.toLowerCase().includes(q)) &&
          (!clubQuery || `${user.defaultClubName ?? ''} ${user.defaultClubSfvClubNumber ?? ''}`.toLowerCase().includes(clubQuery)))
        .sort((a, b) => a.name.localeCompare(b.name, 'de-CH', { sensitivity: 'base' }) || a._id.localeCompare(b._id))
        .slice(offset, offset + limit)
        .map((user) => structuredClone(user));
    },
    findPlatformAdmins: async () =>
      Array.from(this.userStore.values())
        .filter((user) => user.platformAdmin === true)
        .sort((a, b) => a.name.localeCompare(b.name))
        .map((user) => structuredClone(user)),
    assignPlatformAdmin: async (id: string) => {
      const existing = this.userStore.get(id);
      if (!existing || !existing.emailVerified) return null;
      const next = { ...existing, platformAdmin: true, updatedAt: new Date().toISOString() };
      this.userStore.set(id, structuredClone(next));
      return structuredClone(next);
    },
    insert: async (user: UserDoc) => {
      for (const existing of this.userStore.values()) {
        if (existing.email === user.email) {
          throw new Error(`Duplicate email: ${user.email}`);
        }
      }
      this.userStore.set(user._id, structuredClone(user));
    },
    update: async (id: string, patch: Partial<Omit<UserDoc, '_id'>>) => {
      const existing = this.userStore.get(id);
      if (!existing) return null;
      const next = applyPatch(existing, patch);
      this.userStore.set(id, structuredClone(next));
      return structuredClone(next);
    },
    delete: async (id: string) => this.userStore.delete(id),
  };

  emailVerifications = {
    insert: async (doc: EmailVerificationDoc) => {
      this.verificationStore.set(doc._id, structuredClone(doc));
    },
    findByTokenHash: async (tokenHash: string) => {
      for (const doc of this.verificationStore.values()) {
        if (doc.tokenHash === tokenHash) return structuredClone(doc);
      }
      return null;
    },
    claim: async (expected: EmailVerificationDoc, verifiedAt: string) => {
      const doc = this.verificationStore.get(expected._id);
      if (!doc || doc.verifiedAt || doc.tokenHash !== expected.tokenHash ||
          doc.email !== expected.email || doc.purpose !== expected.purpose ||
          doc.targetId !== expected.targetId || doc.expiresAt <= verifiedAt) return false;
      doc.verifiedAt = verifiedAt;
      return true;
    },
    deleteLegacyUnverifiedForTarget: async (
      purpose: EmailVerificationPurpose,
      targetId: string,
    ) => {
      for (const [id, doc] of this.verificationStore.entries()) {
        if (
          id !== `evf_${purpose}_${targetId}` &&
          doc.purpose === purpose &&
          doc.targetId === targetId &&
          !doc.verifiedAt
        ) {
          this.verificationStore.delete(id);
        }
      }
    },
    deleteForTarget: async (purpose: EmailVerificationPurpose, targetId: string) => {
      for (const [id, doc] of this.verificationStore) {
        if (doc.purpose === purpose && doc.targetId === targetId) this.verificationStore.delete(id);
      }
    },
  };

  organizerInvitations = {
    insert: async (doc: OrganizerInvitationDoc) => {
      this.invitationStore.set(doc._id, structuredClone(doc));
    },
    findById: async (id: string) => {
      const found = this.invitationStore.get(id);
      return found ? structuredClone(found) : null;
    },
    findByTokenHash: async (tokenHash: string) => {
      for (const doc of this.invitationStore.values()) {
        if (doc.tokenHash === tokenHash) return structuredClone(doc);
      }
      return null;
    },
    listPendingByEventId: async (eventId: string) =>
      Array.from(this.invitationStore.values())
        .filter((inv) => inv.eventId === eventId && inv.status === 'PENDING')
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
        .map((inv) => structuredClone(inv)),
    findPendingByEventAndEmail: async (eventId: string, email: string) => {
      const norm = email.trim().toLowerCase();
      for (const inv of this.invitationStore.values()) {
        if (
          inv.eventId === eventId &&
          inv.email === norm &&
          inv.status === 'PENDING'
        ) {
          return structuredClone(inv);
        }
      }
      return null;
    },
    issue: async (doc: OrganizerInvitationDoc, previous?: OrganizerInvitationDoc) => {
      const current = this.invitationStore.get(doc._id);
      if (current?.tokenHash !== previous?.tokenHash || current?.status !== previous?.status) return false;
      this.invitationStore.set(doc._id, structuredClone(doc));
      return true;
    },
    claim: async (expected: OrganizerInvitationDoc, acceptedAt: string) => {
      const doc = this.invitationStore.get(expected._id);
      if (!doc || doc.status !== 'PENDING' || doc.email !== expected.email ||
          doc.eventId !== expected.eventId || doc.tokenHash !== expected.tokenHash ||
          doc.expiresAt <= acceptedAt) return false;
      doc.status = 'ACCEPTED';
      doc.acceptedAt = acceptedAt;
      return true;
    },
    markRevoked: async (expected: OrganizerInvitationDoc) => {
      const doc = this.invitationStore.get(expected._id);
      if (!doc || doc.status !== 'PENDING' || doc.tokenHash !== expected.tokenHash) return false;
      doc.status = 'REVOKED';
      return true;
    },
    deleteByEventId: async (eventId: string) => {
      let deleted = 0;
      for (const [id, invitation] of this.invitationStore.entries()) {
        if (invitation.eventId === eventId) {
          this.invitationStore.delete(id);
          deleted++;
        }
      }
      return deleted;
    },
  };

  pilotInvitations = {
    insert: async (doc: PilotInvitationDoc) => {
      this.pilotInvitationStore.set(doc._id, structuredClone(doc));
    },
    findById: async (id: string) => {
      const found = this.pilotInvitationStore.get(id);
      return found ? structuredClone(found) : null;
    },
    findByTokenHash: async (tokenHash: string) => {
      for (const doc of this.pilotInvitationStore.values()) {
        if (doc.tokenHash === tokenHash) return structuredClone(doc);
      }
      return null;
    },
    findPendingByEmail: async (email: string) => {
      const normalized = email.trim().toLowerCase();
      for (const doc of this.pilotInvitationStore.values()) {
        if (doc.email === normalized && doc.status === 'PENDING') return structuredClone(doc);
      }
      return null;
    },
    listPage: async (status: PilotInvitationDoc['status'] | undefined, limit: number, offset: number) =>
      Array.from(this.pilotInvitationStore.values())
        .filter((doc) => !status || doc.status === status)
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt) || a._id.localeCompare(b._id))
        .slice(offset, offset + limit)
        .map((doc) => structuredClone(doc)),
    accept: async (id: string, email: string, acceptedAt: string) => {
      const doc = this.pilotInvitationStore.get(id);
      if (!doc || doc.status !== 'PENDING' || doc.email !== email.trim().toLowerCase() || doc.expiresAt < acceptedAt) return false;
      doc.status = 'ACCEPTED';
      doc.acceptedAt = acceptedAt;
      return true;
    },
    revoke: async (id: string) => {
      const doc = this.pilotInvitationStore.get(id);
      if (!doc || doc.status !== 'PENDING') return false;
      doc.status = 'REVOKED';
      return true;
    },
  };

  platformAdminAudit = {
    insert: async (entry: PlatformAdminAuditDoc) => {
      this.platformAdminAuditStore.push(structuredClone(entry));
    },
  };

  accountDeletionRequests = {
    listAll: async () => structuredClone([...this.accountDeletionRequestStore.values()]),
    prune: async (request: AccountDeletionRequestDoc, remaining: AccountDeletionRequestDoc['handovers'], now: string) => {
      const current = this.accountDeletionRequestStore.get(request._id);
      if (!current || JSON.stringify(current.handovers) !== JSON.stringify(request.handovers)) return false;
      if (remaining.some((h) => h.status === 'PENDING')) {
        current.handovers = structuredClone(remaining);
        current.updatedAt = now;
      } else {
        this.accountDeletionRequestStore.delete(request._id);
      }
      return true;
    },
    insert: async (doc: AccountDeletionRequestDoc) => {
      for (const existing of this.accountDeletionRequestStore.values()) {
        if (existing.userId === doc.userId) {
          throw new Error(`Duplicate account deletion request for user: ${doc.userId}`);
        }
      }
      this.accountDeletionRequestStore.set(doc._id, structuredClone(doc));
    },
    findById: async (id: string) => {
      const found = this.accountDeletionRequestStore.get(id);
      return found ? structuredClone(found) : null;
    },
    findByUserId: async (userId: string) => {
      const found = Array.from(this.accountDeletionRequestStore.values()).find((entry) => entry.userId === userId);
      return found ? structuredClone(found) : null;
    },
    updateHandover: async (requestId: string, handoverId: string, patch: Partial<Omit<AccountDeletionRequestDoc['handovers'][number], '_id'>>, updatedAt: string) => {
      const request = this.accountDeletionRequestStore.get(requestId);
      if (!request || request.status !== 'PENDING_HANDOVERS') return null;
      const handover = request.handovers.find((entry) => entry._id === handoverId);
      if (!handover || handover.status !== 'PENDING') return null;
      request.handovers = request.handovers.map((entry) => entry._id === handoverId ? applyPatch(entry, patch) : entry);
      request.updatedAt = updatedAt;
      return structuredClone(request);
    },
    acceptHandover: async (requestId: string, handoverId: string, successorUserId: string, acceptedAt: string) => {
      const request = this.accountDeletionRequestStore.get(requestId);
      if (!request || request.status !== 'PENDING_HANDOVERS') return null;
      const handover = request.handovers.find((entry) => entry._id === handoverId);
      if (!handover || handover.successorUserId !== successorUserId || handover.status !== 'PENDING') return null;
      request.handovers = request.handovers.map((entry) => entry._id === handoverId
        ? { ...entry, status: 'ACCEPTED', acceptedAt }
        : entry);
      request.updatedAt = acceptedAt;
      return structuredClone(request);
    },
    deleteById: async (id: string) => {
      this.accountDeletionRequestStore.delete(id);
    },
  };

  events = {
    insert: async (event: EventDoc) => {
      const code = event.sharedDesk.eventCode.trim().toUpperCase();
      for (const existing of this.eventStore.values()) {
        if (existing.sharedDesk.eventCode.trim().toUpperCase() === code) {
          throw new Error(`Duplicate event desk code: ${code}`);
        }
      }
      this.eventStore.set(event._id, structuredClone(event));
    },
    findById: async (eventId: string) => {
      const found = this.eventStore.get(eventId);
      return found ? structuredClone(found) : null;
    },
    findByDeskCode: async (eventCode: string) => {
      const norm = eventCode.trim().toUpperCase();
      for (const ev of this.eventStore.values()) {
        if (ev.sharedDesk.eventCode.toUpperCase() === norm) {
          return structuredClone(ev);
        }
      }
      return null;
    },
    listByOrganizerUserId: async (userId: string) =>
      Array.from(this.eventStore.values())
        .filter((ev) => ev.organizerUserIds.includes(userId))
        .sort((a, b) => a.startDate.localeCompare(b.startDate))
        .map((ev) => structuredClone(ev)),
    listByOrganizerUserIds: async (userIds: string[]) =>
      Array.from(this.eventStore.values())
        .filter((ev) => ev.organizerUserIds.some((id) => userIds.includes(id)))
        .map((ev) => structuredClone(ev)),
    listAll: async () => Array.from(this.eventStore.values()).map((ev) => structuredClone(ev)),
    delete: async (eventId: string) => this.eventStore.delete(eventId),
    listPublished: async () =>
      Array.from(this.eventStore.values())
        .filter((ev) => ev.published)
        .sort((a, b) => a.startDate.localeCompare(b.startDate))
        .map((ev) => structuredClone(ev)),
    listUnpurged: async () =>
      Array.from(this.eventStore.values())
        .filter((ev) => !ev.playerListsPurgedAt)
        .map((ev) => structuredClone(ev)),
    update: async (
      eventId: string,
      patch: Partial<Omit<EventDoc, '_id'>>,
      expected?: EventEditGuard,
    ) => {
      const existing = this.eventStore.get(eventId);
      if (!existing) return null;
      if (expected && (existing.retentionPurgePending || existing.endDate !== expected.endDate ||
        existing.contactEmail !== expected.contactEmail ||
        existing.contactEmailVerified !== expected.contactEmailVerified)) return null;
      const next = applyPatch(existing, patch);
      this.eventStore.set(eventId, structuredClone(next));
      return structuredClone(next);
    },
    addOrganizer: async (eventId: string, userId: string, email: string) => {
      const ev = this.eventStore.get(eventId);
      if (!ev) return;
      const norm = email.trim().toLowerCase();
      if (!ev.organizerUserIds.includes(userId)) {
        ev.organizerUserIds.push(userId);
      }
      if (!ev.organizerEmails.includes(norm)) {
        ev.organizerEmails.push(norm);
      }
    },
    removeOrganizer: async (eventId: string, userId: string, email: string) => {
      const ev = this.eventStore.get(eventId);
      if (!ev) return;
      const norm = email.trim().toLowerCase();
      ev.organizerUserIds = ev.organizerUserIds.filter((id) => id !== userId);
      ev.organizerEmails = ev.organizerEmails.filter((e) => e !== norm);
    },
    markContactEmailVerified: async (eventId: string, email: string) => {
      const ev = this.eventStore.get(eventId);
      if (!ev || ev.contactEmail !== email) return null;
      ev.contactEmailVerified = true;
      delete ev.lastVerifiedContactEmail;
      ev.snapshotSyncPending = true;
      return structuredClone(ev);
    },
  };

  tournaments = {
    insert: async (tournament: TournamentDoc) => {
      this.tournamentStore.set(tournament._id, structuredClone(tournament));
    },
    findById: async (tournamentId: string) => {
      const found = this.tournamentStore.get(tournamentId);
      return found ? structuredClone(found) : null;
    },
    listByEventId: async (eventId: string) =>
      Array.from(this.tournamentStore.values())
        .filter((t) => t.eventId === eventId)
        .sort((a, b) =>
          `${a.date || '9999'}-${a.startTime || '99:99'}`.localeCompare(
            `${b.date || '9999'}-${b.startTime || '99:99'}`,
          ),
        )
        .map((t) => structuredClone(t)),
    countByEventIds: async (eventIds: string[]) => {
      const eventIdSet = new Set(eventIds);
      const counts: Record<string, number> = {};
      for (const tournament of this.tournamentStore.values()) {
        if (eventIdSet.has(tournament.eventId)) {
          counts[tournament.eventId] = (counts[tournament.eventId] ?? 0) + 1;
        }
      }
      return counts;
    },
    update: async (
      tournamentId: string,
      patch: Partial<Omit<TournamentDoc, '_id'>>,
      expectedClosingId?: string,
    ) => {
      const existing = this.tournamentStore.get(tournamentId);
      if (!existing || (expectedClosingId && existing.rosterClosingId !== expectedClosingId)) return null;
      const next = applyPatch(existing, patch.registrationStatus === 'CANCELLED' && existing.registrationStatus !== 'CANCELLED' && !patch.cancelledAt
        ? { ...patch, cancelledAt: new Date().toISOString() }
        : patch);
      this.tournamentStore.set(tournamentId, structuredClone(next));
      return structuredClone(next);
    },
    delete: async (tournamentId: string) => {
      this.tournamentStore.delete(tournamentId);
    },
  };

  registrations = {
    insert: async (reg: RegistrationDoc) => {
      this.registrationStore.set(reg._id, structuredClone(reg));
    },
    findById: async (registrationId: string) => {
      const found = this.registrationStore.get(registrationId);
      return found ? structuredClone(found) : null;
    },
    listByTournamentId: async (tournamentId: string) =>
      Array.from(this.registrationStore.values())
        .filter((r) => r.tournamentId === tournamentId)
        .sort((a, b) => a.createdAt.localeCompare(b.createdAt))
        .map((r) => structuredClone(r)),
    listByEventId: async (eventId: string) =>
      Array.from(this.registrationStore.values())
        .filter((r) => r.eventId === eventId)
        .sort((a, b) => a.createdAt.localeCompare(b.createdAt))
        .map((r) => structuredClone(r)),
    listForUser: async (userId: string, verifiedEmail?: string) => {
      const norm = verifiedEmail?.trim().toLowerCase();
      return Array.from(this.registrationStore.values())
        .filter((r) => r.submitterUserId === userId || (r.trainerEmailVerified && r.trainerEmail === norm))
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
        .map((r) => structuredClone(r));
    },
    listRoleRefsForUsers: async (userIds: string[], emails: string[]): Promise<RegistrationRoleRef[]> => {
      const normalized = new Set(emails.map((email) => email.trim().toLowerCase()));
      const idSet = new Set(userIds);
      return Array.from(this.registrationStore.values())
        .filter((registration) => idSet.has(registration.submitterUserId) || (registration.trainerEmailVerified && normalized.has(registration.trainerEmail.toLowerCase())))
        .map(({ _id, eventId, submitterUserId, trainerEmail, trainerEmailVerified, status }) => ({ _id, eventId, submitterUserId, trainerEmail, trainerEmailVerified, status }));
    },
    countByEventId: async (eventId: string) => {
      let count = 0;
      for (const r of this.registrationStore.values()) {
        if (r.eventId === eventId) count++;
      }
      return count;
    },
    countByTournamentId: async (tournamentId: string) => {
      let count = 0;
      for (const r of this.registrationStore.values()) {
        if (r.tournamentId === tournamentId) count++;
      }
      return count;
    },
    update: async (
      registrationId: string,
      patch: Partial<Omit<RegistrationDoc, '_id'>>,
      expected?: RegistrationGuard,
    ) => {
      const existing = this.registrationStore.get(registrationId);
      if (!existing) return null;
      if (expected && Object.entries(expected).some(
        ([key, value]) => existing[key as keyof RegistrationGuard] !== value,
      )) return null;
      const next = applyPatch(existing, patch);
      this.registrationStore.set(registrationId, structuredClone(next));
      return structuredClone(next);
    },
    markTrainerEmailVerified: async (registrationId: string, email: string) => {
      const reg = this.registrationStore.get(registrationId);
      if (!reg || reg.trainerEmail !== email) return false;
      reg.trainerEmailVerified = true;
      return true;
    },
    invalidateRosterWrites: async (tournamentId: string, revision: string) => {
      for (const reg of this.registrationStore.values()) {
        if (reg.tournamentId === tournamentId) reg.rosterRevision = revision;
      }
    },
    clearPlayersForEvent: async (eventId: string, revision: string) => {
      for (const reg of this.registrationStore.values()) {
        if (reg.eventId === eventId) {
          reg.players = [];
          reg.rosterRevision = revision;
        }
      }
    },
    deleteByEventId: async (eventId: string) => {
      let deleted = 0;
      for (const [id, registration] of this.registrationStore) {
        if (registration.eventId === eventId) {
          this.registrationStore.delete(id);
          deleted += 1;
        }
      }
      return deleted;
    },
    deleteByTournamentId: async (tournamentId: string) => {
      let deleted = 0;
      for (const [id, registration] of this.registrationStore) {
        if (registration.tournamentId === tournamentId) {
          this.registrationStore.delete(id);
          deleted += 1;
        }
      }
      return deleted;
    },
  };

  activityLogs = {
    insert: async (entry: ActivityLogDoc) => {
      this.activityStore.push(structuredClone(entry));
    },
    listByEventId: async (eventId: string) =>
      this.activityStore
        .filter((a) => a.eventId === eventId)
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
        .slice(0, 200)
        .map((a) => structuredClone(a)),
    deleteByEventId: async (eventId: string) => {
      const before = this.activityStore.length;
      for (let index = this.activityStore.length - 1; index >= 0; index -= 1) {
        if (this.activityStore[index]?.eventId === eventId) this.activityStore.splice(index, 1);
      }
      return before - this.activityStore.length;
    },
    deleteByTournamentId: async (tournamentId: string) => {
      const before = this.activityStore.length;
      for (let index = this.activityStore.length - 1; index >= 0; index -= 1) {
        if (this.activityStore[index]?.tournamentId === tournamentId) this.activityStore.splice(index, 1);
      }
      return before - this.activityStore.length;
    },
  };

  eventSurveys = {
    findByEventId: async (eventId: string) => {
      const doc = this.eventSurveyStore.get(eventId);
      return doc ? structuredClone(doc) : null;
    },
    upsert: async (doc: EventSurveyDoc) => {
      this.eventSurveyStore.set(doc.eventId, structuredClone(doc));
    },
    claimDraftForDispatch: async (eventId: string, now: string) => {
      const existing = this.eventSurveyStore.get(eventId);
      if (!existing || existing.status !== 'DRAFT' || existing.dispatching) {
        return null;
      }
      const next = { ...existing, dispatching: true, updatedAt: now };
      this.eventSurveyStore.set(eventId, next);
      return structuredClone(next);
    },
    update: async (
      eventId: string,
      patch: Partial<Omit<EventSurveyDoc, '_id'>>,
      expectedStatus?: SurveyStatus,
    ) => {
      const existing = this.eventSurveyStore.get(eventId);
      if (!existing) return null;
      if (expectedStatus && existing.status !== expectedStatus) return null;
      const next = applyPatch(existing, patch);
      this.eventSurveyStore.set(eventId, next);
      return structuredClone(next);
    },
    deleteByEventId: async (eventId: string) =>
      this.eventSurveyStore.delete(eventId) ? 1 : 0,
  };

  surveyInvitations = {
    insertMany: async (docs: SurveyInvitationDoc[]) => {
      for (const doc of docs) {
        this.surveyInvitationStore.set(doc._id, structuredClone(doc));
      }
    },
    findByTokenHash: async (tokenHash: string) => {
      for (const doc of this.surveyInvitationStore.values()) {
        if (doc.tokenHash === tokenHash) return structuredClone(doc);
      }
      return null;
    },
    claimByTokenHash: async (tokenHash: string) => {
      for (const [id, doc] of this.surveyInvitationStore) {
        if (doc.tokenHash === tokenHash) {
          if (doc.submitted) return null;
          const next = { ...doc, submitted: true };
          this.surveyInvitationStore.set(id, next);
          return structuredClone(next);
        }
      }
      return null;
    },
    countSubmittedByEventId: async (eventId: string) => {
      let count = 0;
      for (const doc of this.surveyInvitationStore.values()) {
        if (doc.eventId === eventId && doc.submitted) count += 1;
      }
      return count;
    },
    deleteByIds: async (ids: string[]) => {
      let deleted = 0;
      for (const id of ids) {
        if (this.surveyInvitationStore.delete(id)) deleted += 1;
      }
      return deleted;
    },
    deleteByEventId: async (eventId: string) => {
      let deleted = 0;
      for (const [id, doc] of this.surveyInvitationStore) {
        if (doc.eventId === eventId) {
          this.surveyInvitationStore.delete(id);
          deleted += 1;
        }
      }
      return deleted;
    },
  };

  surveyResponses = {
    insert: async (doc: SurveyResponseDoc) => {
      this.surveyResponseStore.set(doc._id, structuredClone(doc));
    },
    listByEventId: async (eventId: string) => {
      const out: SurveyResponseDoc[] = [];
      for (const doc of this.surveyResponseStore.values()) {
        if (doc.eventId === eventId) out.push(structuredClone(doc));
      }
      return out;
    },
    deleteByEventId: async (eventId: string) => {
      let deleted = 0;
      for (const [id, doc] of this.surveyResponseStore) {
        if (doc.eventId === eventId) {
          this.surveyResponseStore.delete(id);
          deleted += 1;
        }
      }
      return deleted;
    },
  };

  eventShiftConfigs = {
    findByEventId: async (eventId: string) => {
      const doc = this.eventShiftConfigStore.get(eventId);
      return doc ? structuredClone(doc) : null;
    },
    findBySignupTokenHash: async (tokenHash: string) => {
      for (const doc of this.eventShiftConfigStore.values()) {
        if (doc.shiftSignupTokenHash === tokenHash) return structuredClone(doc);
      }
      return null;
    },
    upsert: async (doc: EventShiftConfigDoc) => {
      this.eventShiftConfigStore.set(doc.eventId, structuredClone(doc));
    },
    update: async (
      eventId: string,
      patch: Partial<Omit<EventShiftConfigDoc, '_id'>>,
    ) => {
      const existing = this.eventShiftConfigStore.get(eventId);
      if (!existing) return null;
      const next = applyPatch(existing, patch);
      this.eventShiftConfigStore.set(eventId, next);
      return structuredClone(next);
    },
    deleteByEventId: async (eventId: string) =>
      this.eventShiftConfigStore.delete(eventId) ? 1 : 0,
  };

  shiftTasks = {
    insert: async (doc: ShiftTaskDoc) => {
      this.shiftTaskStore.set(doc._id, structuredClone(doc));
    },
    findById: async (taskId: string) => {
      const doc = this.shiftTaskStore.get(taskId);
      return doc ? structuredClone(doc) : null;
    },
    listByEventId: async (eventId: string) => {
      const out: ShiftTaskDoc[] = [];
      for (const doc of this.shiftTaskStore.values()) {
        if (doc.eventId === eventId) out.push(structuredClone(doc));
      }
      return out.sort((a, b) => a.sortOrder - b.sortOrder || a.createdAt.localeCompare(b.createdAt));
    },
    update: async (taskId: string, patch: Partial<Omit<ShiftTaskDoc, '_id'>>) => {
      const existing = this.shiftTaskStore.get(taskId);
      if (!existing) return null;
      const next = applyPatch(existing, patch);
      this.shiftTaskStore.set(taskId, next);
      return structuredClone(next);
    },
    delete: async (taskId: string) => this.shiftTaskStore.delete(taskId),
    deleteByEventId: async (eventId: string) => {
      let deleted = 0;
      for (const [id, doc] of this.shiftTaskStore) {
        if (doc.eventId === eventId) {
          this.shiftTaskStore.delete(id);
          deleted += 1;
        }
      }
      return deleted;
    },
  };

  shifts = {
    insertMany: async (docs: ShiftDoc[]) => {
      for (const doc of docs) {
        this.shiftStore.set(doc._id, structuredClone(doc));
      }
    },
    findById: async (shiftId: string) => {
      const doc = this.shiftStore.get(shiftId);
      return doc ? structuredClone(doc) : null;
    },
    listByEventId: async (eventId: string) => {
      const out: ShiftDoc[] = [];
      for (const doc of this.shiftStore.values()) {
        if (doc.eventId === eventId) out.push(structuredClone(doc));
      }
      return out.sort(
        (a, b) =>
          a.date.localeCompare(b.date) ||
          a.startTime.localeCompare(b.startTime) ||
          a.endTime.localeCompare(b.endTime),
      );
    },
    listByTaskId: async (taskId: string) => {
      const out: ShiftDoc[] = [];
      for (const doc of this.shiftStore.values()) {
        if (doc.taskId === taskId) out.push(structuredClone(doc));
      }
      return out.sort(
        (a, b) =>
          a.date.localeCompare(b.date) ||
          a.startTime.localeCompare(b.startTime) ||
          a.endTime.localeCompare(b.endTime),
      );
    },
    update: async (shiftId: string, patch: Partial<Omit<ShiftDoc, '_id'>>) => {
      const existing = this.shiftStore.get(shiftId);
      if (!existing) return null;
      const next = applyPatch(existing, patch);
      this.shiftStore.set(shiftId, next);
      return structuredClone(next);
    },
    delete: async (shiftId: string) => this.shiftStore.delete(shiftId),
    deleteByTaskId: async (taskId: string) => {
      let deleted = 0;
      for (const [id, doc] of this.shiftStore) {
        if (doc.taskId === taskId) {
          this.shiftStore.delete(id);
          deleted += 1;
        }
      }
      return deleted;
    },
    deleteByEventId: async (eventId: string) => {
      let deleted = 0;
      for (const [id, doc] of this.shiftStore) {
        if (doc.eventId === eventId) {
          this.shiftStore.delete(id);
          deleted += 1;
        }
      }
      return deleted;
    },
  };

  shiftAssignments = {
    insert: async (doc: ShiftAssignmentDoc) => {
      this.shiftAssignmentStore.set(doc._id, structuredClone(doc));
    },
    insertMany: async (docs: ShiftAssignmentDoc[]) => {
      for (const doc of docs) {
        this.shiftAssignmentStore.set(doc._id, structuredClone(doc));
      }
    },
    findById: async (assignmentId: string) => {
      const doc = this.shiftAssignmentStore.get(assignmentId);
      return doc ? structuredClone(doc) : null;
    },
    listByEventId: async (eventId: string) => {
      const out: ShiftAssignmentDoc[] = [];
      for (const doc of this.shiftAssignmentStore.values()) {
        if (doc.eventId === eventId) out.push(structuredClone(doc));
      }
      return out.sort((a, b) => a.createdAt.localeCompare(b.createdAt));
    },
    listByShiftId: async (shiftId: string) => {
      const out: ShiftAssignmentDoc[] = [];
      for (const doc of this.shiftAssignmentStore.values()) {
        if (doc.shiftId === shiftId) out.push(structuredClone(doc));
      }
      return out.sort((a, b) => a.createdAt.localeCompare(b.createdAt));
    },
    listByTaskId: async (taskId: string) => {
      const out: ShiftAssignmentDoc[] = [];
      for (const doc of this.shiftAssignmentStore.values()) {
        if (doc.taskId === taskId) out.push(structuredClone(doc));
      }
      return out.sort((a, b) => a.createdAt.localeCompare(b.createdAt));
    },
    listByEmail: async (email: string) => {
      const norm = email.trim().toLowerCase();
      const out: ShiftAssignmentDoc[] = [];
      for (const doc of this.shiftAssignmentStore.values()) {
        if (doc.volunteerEmail === norm) out.push(structuredClone(doc));
      }
      return out.sort((a, b) => a.createdAt.localeCompare(b.createdAt));
    },
    listByEventAndEmail: async (eventId: string, email: string) => {
      const norm = email.trim().toLowerCase();
      const out: ShiftAssignmentDoc[] = [];
      for (const doc of this.shiftAssignmentStore.values()) {
        if (doc.eventId === eventId && doc.volunteerEmail === norm) {
          out.push(structuredClone(doc));
        }
      }
      return out.sort((a, b) => a.createdAt.localeCompare(b.createdAt));
    },
    listByVerificationTokenHash: async (tokenHash: string) => {
      const out: ShiftAssignmentDoc[] = [];
      for (const doc of this.shiftAssignmentStore.values()) {
        if (doc.verificationTokenHash === tokenHash) {
          out.push(structuredClone(doc));
        }
      }
      return out.sort((a, b) => a.createdAt.localeCompare(b.createdAt));
    },
    update: async (
      assignmentId: string,
      patch: Partial<Omit<ShiftAssignmentDoc, '_id'>>,
      expectedStatus?: ShiftAssignmentStatus,
    ) => {
      const existing = this.shiftAssignmentStore.get(assignmentId);
      if (!existing) return null;
      if (expectedStatus && existing.status !== expectedStatus) return null;
      const next = applyPatch(existing, patch);
      this.shiftAssignmentStore.set(assignmentId, next);
      return structuredClone(next);
    },
    delete: async (assignmentId: string) =>
      this.shiftAssignmentStore.delete(assignmentId),
    deleteByIds: async (ids: string[]) => {
      let deleted = 0;
      for (const id of ids) {
        if (this.shiftAssignmentStore.delete(id)) deleted += 1;
      }
      return deleted;
    },
    deleteByShiftId: async (shiftId: string) => {
      let deleted = 0;
      for (const [id, doc] of this.shiftAssignmentStore) {
        if (doc.shiftId === shiftId) {
          this.shiftAssignmentStore.delete(id);
          deleted += 1;
        }
      }
      return deleted;
    },
    deleteByTaskId: async (taskId: string) => {
      let deleted = 0;
      for (const [id, doc] of this.shiftAssignmentStore) {
        if (doc.taskId === taskId) {
          this.shiftAssignmentStore.delete(id);
          deleted += 1;
        }
      }
      return deleted;
    },
    deleteByEventId: async (eventId: string) => {
      let deleted = 0;
      for (const [id, doc] of this.shiftAssignmentStore) {
        if (doc.eventId === eventId) {
          this.shiftAssignmentStore.delete(id);
          deleted += 1;
        }
      }
      return deleted;
    },
    deleteExpiredPending: async (nowIso: string) => {
      let deleted = 0;
      for (const [id, doc] of this.shiftAssignmentStore) {
        if (
          doc.status === 'PENDING_VERIFICATION' &&
          (!doc.expiresAt || doc.expiresAt <= nowIso)
        ) {
          this.shiftAssignmentStore.delete(id);
          deleted += 1;
        }
      }
      return deleted;
    },
  };

  volunteerAccessTokens = {
    findByTokenHash: async (tokenHash: string) => {
      for (const doc of this.volunteerAccessTokenStore.values()) {
        if (doc.tokenHash === tokenHash) return structuredClone(doc);
      }
      return null;
    },
    findByEventAndEmail: async (eventId: string, email: string) => {
      const norm = email.trim().toLowerCase();
      for (const doc of this.volunteerAccessTokenStore.values()) {
        if (doc.eventId === eventId && doc.email === norm) {
          return structuredClone(doc);
        }
      }
      return null;
    },
    insert: async (doc: VolunteerAccessTokenDoc) => {
      this.volunteerAccessTokenStore.set(doc._id, structuredClone(doc));
    },
    deleteByEventId: async (eventId: string) => {
      let deleted = 0;
      for (const [id, doc] of this.volunteerAccessTokenStore) {
        if (doc.eventId === eventId) {
          this.volunteerAccessTokenStore.delete(id);
          deleted += 1;
        }
      }
      return deleted;
    },
  };

  oauthClients = {
    insert: async (doc: OAuthClientDoc) => {
      this.oauthClientStore.set(doc._id, structuredClone(doc));
    },
    findById: async (clientId: string) => {
      const found = this.oauthClientStore.get(clientId);
      return found ? structuredClone(found) : null;
    },
  };

  oauthAuthorizationCodes = {
    insert: async (doc: OAuthAuthorizationCodeDoc) => {
      this.oauthCodeStore.set(doc._id, structuredClone(doc));
    },
    consumeByCodeHash: async (codeHash: string, nowIso: string) => {
      for (const [id, doc] of this.oauthCodeStore) {
        if (doc.codeHash === codeHash && !doc.usedAt && doc.expiresAt > nowIso) {
          const updated: OAuthAuthorizationCodeDoc = { ...doc, usedAt: nowIso };
          this.oauthCodeStore.set(id, updated);
          return structuredClone(updated);
        }
      }
      return null;
    },
  };

  oauthGrants = {
    insert: async (doc: OAuthGrantDoc) => {
      this.oauthGrantStore.set(doc._id, structuredClone(doc));
    },
    findById: async (grantId: string) => {
      const found = this.oauthGrantStore.get(grantId);
      return found ? structuredClone(found) : null;
    },
    findByRefreshTokenHash: async (tokenHash: string) => {
      for (const doc of this.oauthGrantStore.values()) {
        if (doc.refreshTokenHash === tokenHash) return structuredClone(doc);
      }
      return null;
    },
    findByPreviousRefreshTokenHash: async (tokenHash: string) => {
      for (const doc of this.oauthGrantStore.values()) {
        if (doc.previousRefreshTokenHashes.includes(tokenHash)) {
          return structuredClone(doc);
        }
      }
      return null;
    },
    listActiveByUserId: async (userId: string, nowIso: string) => {
      return [...this.oauthGrantStore.values()]
        .filter(
          (doc) =>
            doc.userId === userId && !doc.revokedAt && doc.expiresAt > nowIso,
        )
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
        .map((doc) => structuredClone(doc));
    },
    rotateRefreshToken: async (
      grantId: string,
      expectedRefreshTokenHash: string,
      nextRefreshTokenHash: string,
      nextScopes: OAuthScope[],
      nextExpiresAt: string,
      nowIso: string,
    ) => {
      const existing = this.oauthGrantStore.get(grantId);
      if (
        !existing ||
        existing.revokedAt ||
        existing.expiresAt <= nowIso ||
        existing.refreshTokenHash !== expectedRefreshTokenHash
      ) {
        return null;
      }
      const nextHistory = [
        ...existing.previousRefreshTokenHashes,
        expectedRefreshTokenHash,
      ].slice(-16);
      const updated: OAuthGrantDoc = {
        ...existing,
        refreshTokenHash: nextRefreshTokenHash,
        previousRefreshTokenHashes: nextHistory,
        scopes: nextScopes,
        lastUsedAt: nowIso,
        expiresAt: nextExpiresAt,
      };
      this.oauthGrantStore.set(grantId, updated);
      return structuredClone(updated);
    },
    touchLastUsed: async (grantId: string, nowIso: string) => {
      const existing = this.oauthGrantStore.get(grantId);
      if (!existing || existing.revokedAt) return;
      this.oauthGrantStore.set(grantId, { ...existing, lastUsedAt: nowIso });
    },
    revokeById: async (grantId: string, nowIso: string) => {
      const existing = this.oauthGrantStore.get(grantId);
      if (!existing || existing.revokedAt) return false;
      this.oauthGrantStore.set(grantId, { ...existing, revokedAt: nowIso });
      return true;
    },
    revokeByIdForUser: async (
      grantId: string,
      userId: string,
      nowIso: string,
    ) => {
      const existing = this.oauthGrantStore.get(grantId);
      if (!existing || existing.userId !== userId || existing.revokedAt) {
        return false;
      }
      this.oauthGrantStore.set(grantId, { ...existing, revokedAt: nowIso });
      return true;
    },
    revokeAllForUser: async (userId: string, nowIso: string) => {
      let count = 0;
      for (const [id, doc] of this.oauthGrantStore) {
        if (doc.userId === userId && !doc.revokedAt) {
          this.oauthGrantStore.set(id, { ...doc, revokedAt: nowIso });
          count += 1;
        }
      }
      return count;
    },
  };
}
