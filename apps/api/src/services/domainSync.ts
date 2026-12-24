import type {
  ActivityEventType,
  EmailVerificationPurpose,
  RegistrationStatus,
  Tournament,
  TournamentEvent,
} from '@pitcheetah/shared';
import {
  deriveTournamentRegistrationStatus,
  isActiveConfirmedRegistration,
} from '@pitcheetah/shared';
import type {
  ApiDatabase,
  EventDoc,
  OrganizerInvitationDoc,
  PublicTeamRef,
  RegistrationDoc,
  TournamentDoc,
} from '../db/types.js';
import type { AppConfig } from '../config.js';
import { generateId, generateOpaqueToken, hashToken } from '../lib/security.js';
import { buildVerificationEmail } from './email.js';
import type { EmailService } from './email.js';
import type { PasswordBreachChecker } from './hibp.js';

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
  passwordBreachChecker: PasswordBreachChecker;
}

export function isRegistrationWindowOpenNow(
  event: EventDoc,
  now: Date = new Date(),
): boolean {
  if (!event.published) return false;
  if (!event.registrationOpensAt) return true;
  const opensMs = Date.parse(event.registrationOpensAt);
  if (Number.isNaN(opensMs)) return true;
  return now.getTime() >= opensMs;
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
    registrationOpensAt: event.registrationOpensAt,
  } as TournamentEvent;
  const pseudoTour = {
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
 * Recomputes confirmedTeamsCount, active PublicTeamRef[], group cleanup (before kickoff),
 * and registrationStatus from the registrations collection, persisting back to tournaments.
 */
export async function syncTournamentFromRegistrations(
  db: ApiDatabase,
  event: EventDoc,
  tour: TournamentDoc,
): Promise<TournamentDoc> {
  const allRegs = await db.registrations.listByTournamentId(tour._id);
  const confirmedRegs = allRegs.filter((r) =>
    isActiveConfirmedRegistration(r.status),
  );
  const existingById = new Map(tour.teams.map((t) => [t.id, t]));

  const nextTeams: PublicTeamRef[] = confirmedRegs.map((reg) => {
    const existing = existingById.get(reg._id);
    return {
      id: reg._id,
      name: reg.teamName,
      clubName: reg.clubName,
      groupId: existing?.groupId ?? '',
    };
  });

  const activeTeamIds = new Set(nextTeams.map((t) => t.id));
  const started = hasTournamentStarted(tour);
  const nextGroups = started
    ? tour.groups
    : tour.groups.map((g) => ({
        ...g,
        teamIds: g.teamIds.filter((id) => activeTeamIds.has(id)),
      }));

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

export function toRegistrationDto(reg: RegistrationDoc) {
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
    players: reg.players,
  };
}

export function toOrganizerTournamentDto(
  tour: TournamentDoc,
  counts?: { pending: number; waitlisted: number },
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
    registrationStatus: tour.registrationStatus,
    ...(tour.activeRoundIndex !== undefined
      ? { activeRoundIndex: tour.activeRoundIndex }
      : {}),
    rules: tour.rules,
    teams: tour.teams,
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
    ...(event.registrationOpensAt
      ? { registrationOpensAt: event.registrationOpensAt }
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
    regulations: event.regulations,
    tournaments: tournaments.map((t) =>
      toOrganizerTournamentDto(
        t,
        countsByTour.get(t._id) ?? { pending: 0, waitlisted: 0 },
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
  await deps.db.emailVerifications.deleteUnverifiedForTarget(
    opts.purpose,
    opts.targetId,
  );
  await deps.db.emailVerifications.insert({
    _id: generateId('evf'),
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
