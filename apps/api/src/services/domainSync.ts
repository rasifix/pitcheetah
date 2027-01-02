import type {
  ActivityEventType,
  EmailVerificationPurpose,
  RegistrationStatus,
  ShiftCoverageSummary,
  Tournament,
  TournamentEvent,
} from '@pitcheetah/shared';
import {
  computeShiftCoverageSummary,
  deriveTournamentRegistrationStatus,
  isActiveConfirmedRegistration,
  normalizeEventRegulations,
  normalizeTournamentRules,
} from '@pitcheetah/shared';
import type {
  ApiDatabase,
  EventDoc,
  OrganizerInvitationDoc,
  PublicTeamRef,
  RegistrationDoc,
  TournamentDoc,
} from '../db/types.js';
import { rosterEnabled } from './rosters.js';
import type { AppConfig } from '../config.js';
import { generateId, generateOpaqueToken, hashToken } from '../lib/security.js';
import { buildVerificationEmail } from './email.js';
import type { EmailService } from './email.js';
import type { PasswordBreachChecker } from './hibp.js';
import { getDefaultRuleTemplateService } from './ruleTemplates.js';
import type { RuleTemplateService } from './ruleTemplates.js';

const VERIFICATION_TTL_MS = 24 * 60 * 60 * 1000;

export interface SnapshotPublisher {
  publishDirectory(): Promise<void>;
  publishEvent(eventId: string): Promise<void>;
  publishTournament(tournamentId: string): Promise<void>;
  removeEvent(eventId: string): Promise<void>;
  removeTournament(tournamentId: string): Promise<void>;
}

export class NoopSnapshotPublisher implements SnapshotPublisher {
  async publishDirectory(): Promise<void> {}
  async publishEvent(): Promise<void> {}
  async publishTournament(): Promise<void> {}
  async removeEvent(): Promise<void> {}
  async removeTournament(): Promise<void> {}
}

export interface RouteDeps {
  config: AppConfig;
  db: ApiDatabase;
  emailService: EmailService;
  snapshots: SnapshotPublisher;
  ruleTemplates: RuleTemplateService;
  passwordBreachChecker: PasswordBreachChecker;
  verifyInternalOidcToken?: (token: string) => Promise<boolean>;
}

export function isRegistrationWindowOpenNow(
  event: EventDoc,
  now: Date = new Date(),
): boolean {
  if (!event.published || event.cancelled) return false;
  if (!event.registrationOpensAt || !event.registrationClosesAt) return false;
  const opensMs = Date.parse(event.registrationOpensAt);
  const closesMs = Date.parse(event.registrationClosesAt);
  if (
    Number.isNaN(opensMs) ||
    Number.isNaN(closesMs) ||
    closesMs <= opensMs
  ) return false;
  return now.getTime() >= opensMs && now.getTime() < closesMs;
}

export function hasTournamentStarted(tour: TournamentDoc): boolean {
  return tour.matches.some((m) => m.status !== 'SCHEDULED');
}

export function deriveStatusForDoc(
  event: EventDoc,
  tour: TournamentDoc,
  now: Date = new Date(),
): RegistrationStatus {
  const pseudoEvent = {
    published: event.published,
    cancelled: Boolean(event.cancelled),
    registrationOpensAt: event.registrationOpensAt,
    registrationClosesAt: event.registrationClosesAt,
  } as TournamentEvent;
  const pseudoTour = {
    cancelled:
      Boolean(tour.cancelled) ||
      Boolean(tour.cancelledAt) ||
      tour.registrationStatus === 'CANCELLED',
    confirmedTeamsCount: tour.confirmedTeamsCount,
    maxTeams: tour.maxTeams,
    registrationOpen: tour.registrationOpen,
    schedulePublished: tour.schedulePublished,
    matches: tour.matches,
    registrations: Array.from({ length: tour.confirmedTeamsCount }, () => ({
      status: 'CONFIRMED' as const,
    })),
  } as unknown as Tournament;
  return deriveTournamentRegistrationStatus(pseudoEvent, pseudoTour, now);
}

/**
 * Recomputes confirmedTeamsCount, team assignments, group cleanup (before kickoff),
 * and registrationStatus from the registrations collection, persisting back to tournaments.
 */
export async function syncTournamentFromRegistrations(
  db: ApiDatabase,
  event: EventDoc,
  tour: TournamentDoc,
): Promise<TournamentDoc> {
  const allRegs = await db.registrations.listByTournamentId(tour._id);
  const confirmedRegs = allRegs
    .filter((r) => isActiveConfirmedRegistration(r.status))
    .sort(
      (left, right) =>
        left.createdAt.localeCompare(right.createdAt) ||
        left._id.localeCompare(right._id),
    );
  // NO_SHOW teams remain in their scheduled slots with real names/clubs so
  // forfeited matches & standings stay intact and snapshots never re-anonymize.
  const scheduledRegs = allRegs
    .filter(
      (r) => isActiveConfirmedRegistration(r.status) || r.status === 'NO_SHOW',
    )
    .sort(
      (left, right) =>
        left.createdAt.localeCompare(right.createdAt) ||
        left._id.localeCompare(right._id),
    );
  const existingById = new Map(tour.teams.map((t) => [t.id, t]));

  const started = hasTournamentStarted(tour);
  const slotPrefix = `${tour._id}-slot-`;
  const isSlotSchedule = tour.teams.some((team) => team.id.startsWith(slotPrefix));
  let nextTeams: PublicTeamRef[];
  let nextGroups = tour.groups;

  if (isSlotSchedule) {
    const existingSlots = tour.teams
      .filter((team) => team.id.startsWith(slotPrefix))
      .sort((left, right) => left.id.localeCompare(right.id));
    const groupBySlotId = new Map(
      tour.groups.flatMap((group) =>
        group.teamIds.map((teamId) => [teamId, group.id] as const),
      ),
    );
    const activeById = new Map(scheduledRegs.map((reg) => [reg._id, reg]));
    const slotCount = Math.max(tour.maxTeams, existingSlots.length, scheduledRegs.length);
    const slots = Array.from({ length: slotCount }, (_, index) => {
      const slotId = `${slotPrefix}${String(index + 1).padStart(3, '0')}`;
      const existing = existingSlots[index] ?? existingById.get(slotId);
      const previousRegistrationId = existing?.registrationId ??
        (existing && activeById.has(existing.id) ? existing.id : undefined);
      const registration = previousRegistrationId
        ? activeById.get(previousRegistrationId)
        : undefined;
      return {
        id: existing?.id ?? slotId,
        name: registration?.teamName ?? `Team ${index + 1}`,
        clubName: registration?.clubName ?? '',
        groupId: existing?.groupId ?? groupBySlotId.get(slotId) ?? '',
        ...(registration ? { registrationId: registration._id } : {}),
      };
    });
    const assignedRegistrationIds = new Set(
      slots.flatMap((slot) => slot.registrationId ? [slot.registrationId] : []),
    );
    const remainingRegistrations = scheduledRegs.filter(
      (registration) => !assignedRegistrationIds.has(registration._id),
    );
    nextTeams = slots.map((slot) => {
      if (slot.registrationId) return slot;
      const registration = remainingRegistrations.shift();
      return registration
        ? {
            ...slot,
            name: registration.teamName,
            clubName: registration.clubName,
            registrationId: registration._id,
          }
        : slot;
    });
  } else {
    nextTeams = scheduledRegs.map((reg) => {
      const existing = existingById.get(reg._id);
      return {
        id: reg._id,
        name: reg.teamName,
        clubName: reg.clubName,
        groupId: existing?.groupId ?? '',
        registrationId: reg._id,
      };
    });

    const activeTeamIds = new Set(nextTeams.map((team) => team.id));
    nextGroups = started
      ? tour.groups
      : tour.groups.map((group) => ({
          ...group,
          teamIds: group.teamIds.filter((id) => activeTeamIds.has(id)),
        }));
  }

  const draft: TournamentDoc = {
    ...tour,
    confirmedTeamsCount: confirmedRegs.length,
    teams: nextTeams,
    groups: nextGroups,
  };
  const registrationStatus = deriveStatusForDoc(event, draft);
  const updated = await db.tournaments.update(tour._id, {
    confirmedTeamsCount: confirmedRegs.length,
    teams: nextTeams,
    groups: nextGroups,
    registrationStatus,
    updatedAt: new Date().toISOString(),
  });
  return updated ?? { ...draft, registrationStatus };
}

export function toRegistrationDto(reg: RegistrationDoc, event: EventDoc, tour: TournamentDoc) {
  return {
    id: reg._id,
    eventId: reg.eventId,
    tournamentId: reg.tournamentId,
    teamName: reg.teamName,
    clubName: reg.clubName,
    trainerName: reg.trainerName,
    trainerEmail: reg.trainerEmail,
    trainerEmailVerified: reg.trainerEmailVerified,
    trainerPhone: reg.trainerPhone,
    ...(reg.registeredByName ? { registeredByName: reg.registeredByName } : {}),
    ...(reg.registeredByEmail
      ? { registeredByEmail: reg.registeredByEmail }
      : {}),
    status: reg.status,
    createdAt: reg.createdAt,
    ...(reg.cancellation
      ? {
          cancelledAt: reg.cancellation.cancelledAt,
          ...(reg.cancellation.cancelledBy
            ? { cancelledBy: reg.cancellation.cancelledBy }
            : {}),
          ...(reg.cancellation.reason
            ? { cancellationReason: reg.cancellation.reason }
            : {}),
          cancellationChargePercent: reg.cancellation.chargePercent,
          cancellationFeeChf: reg.cancellation.amountChf,
          ...(reg.cancellation.refundRequired !== undefined
            ? { refundRequired: reg.cancellation.refundRequired }
            : {}),
          ...(reg.cancellation.refundProcessed !== undefined
            ? { refundProcessed: reg.cancellation.refundProcessed }
            : {}),
          ...(reg.cancellation.refundProcessedAt
            ? { refundProcessedAt: reg.cancellation.refundProcessedAt }
            : {}),
        }
      : {}),
    players: reg.eventId === event._id && reg.tournamentId === tour._id && rosterEnabled(event, tour) ? reg.players : [],
  };
}

export function toOrganizerTournamentDto(
  tour: TournamentDoc,
  counts?: { pending: number; waitlisted: number },
  event?: EventDoc,
  ruleTemplates: RuleTemplateService = getDefaultRuleTemplateService(),
) {
  return {
    id: tour._id,
    eventId: tour.eventId,
    customName: tour.customName,
    sfvCategory: tour.sfvCategory,
    strengthLevels: tour.strengthLevels,
    date: tour.date,
    startTime: tour.startTime,
    maxTeams: tour.maxTeams,
    confirmedTeamsCount: tour.confirmedTeamsCount,
    ...(counts
      ? {
          pendingRegistrationsCount: counts.pending,
          waitlistedRegistrationsCount: counts.waitlisted,
        }
      : {}),
    groupCount: tour.groupCount,
    fieldCount: tour.fieldCount,
    playersOnPitch: tour.playersOnPitch,
    maxSquadSize: tour.maxSquadSize,
    withReferee: tour.withReferee,
    ...(tour.entryFeeChf !== undefined ? { entryFeeChf: tour.entryFeeChf } : {}),
    playingMode: tour.playingMode,
    includeLowerPlacementGames: tour.includeLowerPlacementGames,
    playTimeMinutes: tour.playTimeMinutes,
    pauseMinutes: tour.pauseMinutes,
    tiebreakers: tour.tiebreakers,
    showScoresPublicly: tour.showScoresPublicly,
    playerListRequired: tour.playerListRequired,
    schedulePublished: tour.schedulePublished,
    registrationOpen: tour.registrationOpen,
    registrationStatus: event ? deriveStatusForDoc(event, tour) : tour.registrationStatus,
    ...(tour.cancelled || tour.registrationStatus === 'CANCELLED'
      ? { cancelled: true }
      : {}),
    ...(tour.cancelledAt ? { cancelledAt: tour.cancelledAt } : {}),
    ...(tour.cancellationReason
      ? { cancellationReason: tour.cancellationReason }
      : {}),
    ...(tour.activeRoundIndex !== undefined
      ? { activeRoundIndex: tour.activeRoundIndex }
      : {}),
    rules: normalizeTournamentRules(
      tour.rules,
      ruleTemplates.listTournamentTemplates('de'),
      tour.sfvCategory,
    ),
    teams: tour.teams.map(({ id, name, clubName, groupId }) => ({
      id,
      name,
      clubName,
      groupId,
    })),
    groups: tour.groups,
    matches: tour.matches,
  };
}

export function toInvitationDto(inv: OrganizerInvitationDoc) {
  return {
    id: inv._id,
    eventId: inv.eventId,
    email: inv.email,
    status: inv.status,
    createdAt: inv.createdAt,
    expiresAt: inv.expiresAt,
  };
}

export async function buildOrganizerEventDetailDto(
  db: ApiDatabase,
  event: EventDoc,
  ruleTemplates: RuleTemplateService = getDefaultRuleTemplateService(),
) {
  const [organizerUsers, pendingInvitations, tournaments, allRegs] =
    await Promise.all([
      db.users.findByIds(event.organizerUserIds),
      db.organizerInvitations.listPendingByEventId(event._id),
      db.tournaments.listByEventId(event._id),
      db.registrations.listByEventId(event._id),
    ]);

  const countsByTour = new Map<string, { pending: number; waitlisted: number }>();
  for (const reg of allRegs) {
    const cur = countsByTour.get(reg.tournamentId) ?? {
      pending: 0,
      waitlisted: 0,
    };
    if (reg.status === 'PENDING') cur.pending++;
    if (reg.status === 'WAITLISTED') cur.waitlisted++;
    countsByTour.set(reg.tournamentId, cur);
  }

  return {
    id: event._id,
    name: event.name,
    clubName: event.clubName,
    regionalAssociation: event.regionalAssociation,
    venue: event.venue,
    ...(event.description ? { description: event.description } : {}),
    contactEmail: event.contactEmail,
    contactEmailVerified: event.contactEmailVerified,
    startDate: event.startDate,
    endDate: event.endDate,
    tournamentDays: event.tournamentDays,
    dayStartTime: event.dayStartTime,
    dayEndTime: event.dayEndTime,
    ...(event.defaultEntryFeeChf !== undefined
      ? { defaultEntryFeeChf: event.defaultEntryFeeChf }
      : {}),
    published: event.published,
    ...(event.cancelled ? { cancelled: true } : {}),
    ...(event.cancelledAt ? { cancelledAt: event.cancelledAt } : {}),
    ...(event.cancellationReason
      ? { cancellationReason: event.cancellationReason }
      : {}),
    ...(event.registrationOpensAt
      ? { registrationOpensAt: event.registrationOpensAt }
      : {}),
    ...(event.registrationClosesAt
      ? { registrationClosesAt: event.registrationClosesAt }
      : {}),
    organizers: organizerUsers.map((u) => ({
      userId: u._id,
      name: u.name,
      email: u.email,
    })),
    pendingOrganizerInvitations: pendingInvitations.map(toInvitationDto),
    ...(event.playerListsPurgedAt
      ? { playerListsPurgedAt: event.playerListsPurgedAt }
      : {}),
    sharedDesk: {
      eventCode: event.sharedDesk.eventCode,
    },
    regulations: normalizeEventRegulations(
      event.regulations,
      ruleTemplates.getDefaultEventTemplate('de'),
    ),
    ...(await (async () => {
      const shiftSummary = await computeEventShiftSummary(db, event._id);
      return shiftSummary ? { shiftSummary } : {};
    })()),
    tournaments: tournaments.map((t) =>
      toOrganizerTournamentDto(
        t,
        countsByTour.get(t._id) ?? { pending: 0, waitlisted: 0 },
        event,
        ruleTemplates,
      ),
    ),
  };
}

export async function logEventActivity(
  db: ApiDatabase,
  entry: {
    eventId: string;
    tournamentId?: string;
    type: ActivityEventType;
    detail: string;
    emailSentTo?: string;
    actionLink?: string;
  },
): Promise<void> {
  await db.activityLogs.insert({
    _id: generateId('act'),
    eventId: entry.eventId,
    ...(entry.tournamentId ? { tournamentId: entry.tournamentId } : {}),
    type: entry.type,
    detail: entry.detail,
    ...(entry.emailSentTo ? { emailSentTo: entry.emailSentTo } : {}),
    ...(entry.actionLink ? { actionLink: entry.actionLink } : {}),
    createdAt: new Date().toISOString(),
  });
}

export async function issueVerificationToken(
  deps: { config: AppConfig; db: ApiDatabase; emailService: EmailService },
  opts: {
    purpose: EmailVerificationPurpose;
    targetId: string;
    email: string;
    recipientName?: string;
    contextName?: string;
  },
): Promise<string> {
  const rawToken = generateOpaqueToken();
  const now = new Date();
  await deps.db.emailVerifications.deleteLegacyUnverifiedForTarget(
    opts.purpose,
    opts.targetId,
  );
  await deps.db.emailVerifications.insert({
    // A single slot per target makes concurrent resends replace one another.
    _id: `evf_${opts.purpose}_${opts.targetId}`,
    purpose: opts.purpose,
    targetId: opts.targetId,
    email: opts.email.trim().toLowerCase(),
    tokenHash: hashToken(rawToken),
    expiresAt: new Date(now.getTime() + VERIFICATION_TTL_MS).toISOString(),
    createdAt: now.toISOString(),
  });

  await deps.emailService.send(
    buildVerificationEmail({
      appBaseUrl: deps.config.APP_BASE_URL,
      to: opts.email.trim().toLowerCase(),
      token: rawToken,
      purpose: opts.purpose,
      recipientName: opts.recipientName,
      contextName: opts.contextName,
    }),
  );

  return rawToken;
}

export async function computeEventShiftSummary(
  db: ApiDatabase,
  eventId: string,
  nowIso: string = new Date().toISOString(),
): Promise<ShiftCoverageSummary | undefined> {
  const [tasks, shifts, assignments] = await Promise.all([
    db.shiftTasks.listByEventId(eventId),
    db.shifts.listByEventId(eventId),
    db.shiftAssignments.listByEventId(eventId),
  ]);
  if (tasks.length === 0 && shifts.length === 0) return undefined;
  const byShift = new Map<string, typeof assignments>();
  for (const a of assignments) {
    const list = byShift.get(a.shiftId) ?? [];
    list.push(a);
    byShift.set(a.shiftId, list);
  }
  return computeShiftCoverageSummary(
    tasks.map((t) => ({ id: t._id })),
    shifts.map((s) => ({
      headcountNeeded: s.headcountNeeded,
      assignments: byShift.get(s._id) ?? [],
    })),
    nowIso,
  );
}

export async function deleteEventShiftData(
  db: ApiDatabase,
  eventId: string,
): Promise<void> {
  await Promise.all([
    db.shiftAssignments.deleteByEventId(eventId),
    db.shifts.deleteByEventId(eventId),
    db.shiftTasks.deleteByEventId(eventId),
    db.volunteerAccessTokens.deleteByEventId(eventId),
    db.eventShiftConfigs.deleteByEventId(eventId),
  ]);
}
