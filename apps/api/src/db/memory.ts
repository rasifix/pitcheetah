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

  async ping(): Promise<boolean> {
    return true;
  }

  async close(): Promise<void> {
    // nothing to close
  }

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
    listPage: async (search: string | undefined, limit: number, offset: number) => {
      const q = search?.trim().toLowerCase();
      return Array.from(this.userStore.values())
        .filter((user) => !q || user.email.includes(q) || user.name.toLowerCase().includes(q))
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt) || a._id.localeCompare(b._id))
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
    markVerified: async (id: string, verifiedAt: string) => {
      const doc = this.verificationStore.get(id);
      if (doc) doc.verifiedAt = verifiedAt;
    },
    deleteUnverifiedForTarget: async (
      purpose: EmailVerificationPurpose,
      targetId: string,
    ) => {
      for (const [id, doc] of this.verificationStore.entries()) {
        if (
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
    markAccepted: async (id: string, acceptedAt: string) => {
      const doc = this.invitationStore.get(id);
      if (doc) {
        doc.status = 'ACCEPTED';
        doc.acceptedAt = acceptedAt;
      }
    },
    markRevoked: async (id: string) => {
      const doc = this.invitationStore.get(id);
      if (doc) doc.status = 'REVOKED';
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
    update: async (eventId: string, patch: Partial<Omit<EventDoc, '_id'>>) => {
      const existing = this.eventStore.get(eventId);
      if (!existing) return null;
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
    markContactEmailVerified: async (eventId: string) => {
      const ev = this.eventStore.get(eventId);
      if (ev) ev.contactEmailVerified = true;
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
    update: async (
      tournamentId: string,
      patch: Partial<Omit<TournamentDoc, '_id'>>,
    ) => {
      const existing = this.tournamentStore.get(tournamentId);
      if (!existing) return null;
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
    listForUser: async (userId: string, email: string) => {
      const norm = email.trim().toLowerCase();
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
        .map(({ _id, eventId, submitterUserId, trainerEmail, trainerEmailVerified }) => ({ _id, eventId, submitterUserId, trainerEmail, trainerEmailVerified }));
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
      expected?: Pick<RegistrationDoc, 'status' | 'trainerEmail'>,
    ) => {
      const existing = this.registrationStore.get(registrationId);
      if (!existing) return null;
      if (expected && (existing.status !== expected.status ||
          existing.trainerEmail !== expected.trainerEmail)) return null;
      const next = applyPatch(existing, patch);
      this.registrationStore.set(registrationId, structuredClone(next));
      return structuredClone(next);
    },
    markTrainerEmailVerified: async (registrationId: string) => {
      const reg = this.registrationStore.get(registrationId);
      if (reg) reg.trainerEmailVerified = true;
    },
    clearPlayersForEvent: async (eventId: string) => {
      let cleared = 0;
      for (const reg of this.registrationStore.values()) {
        if (reg.eventId === eventId && reg.players.length > 0) {
          reg.players = [];
          cleared++;
        }
      }
      return cleared;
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
}
