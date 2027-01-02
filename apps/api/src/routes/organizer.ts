import { reserveSecurityEmail } from '../lib/rateLimits.js';
import { randomInt } from 'node:crypto';
import type { FastifyInstance } from 'fastify';
import {
  activityCategoryQuerySchema,
  applyForfeitScore,
  batchConfirmRegistrationsBodySchema,
  canFinishMatch,
  canOrganizerForfeitMatch,
  canOrganizerModifyMatchResults,
  canTransitionRegistrationStatus,
  cancelReasonBodySchema,
  createEventBodySchema,
  createEventRegulationsFromTemplate,
  createOrganizerInvitationBodySchema,
  createTournamentBodySchema,
  formatFullTeamName,
  generateScheduleForGroups,
  getValidGroupCounts,
  getValidPlayingModes,
  isActiveConfirmedRegistration,
  manualRegistrationBodySchema,
  normalizeTournamentDays,
  organizerMatchUpdateBodySchema,
  organizerUpdateRegistrationBodySchema,
  publishEventBodySchema,
  replaceGroupsBodySchema,
  replacePlayersBodySchema,
  updateEventBodySchema,
  updateGroupOrderBodySchema,
  updateTournamentBodySchema,
} from '@pitcheetah/shared';
import type { ActivityEventType } from '@pitcheetah/shared';
import { verifiedContact } from '../db/types.js';
import type { EventDoc, RegistrationDoc, TournamentDoc } from '../db/types.js';
import { toActivityLogDto } from '../db/types.js';
import { ApiError, parseWithSchema } from '../lib/errors.js';
import {
  generateId,
  generateOpaqueToken,
  hashPassword,
  hashToken,
} from '../lib/security.js';
import {
  buildOrganizerEventDetailDto,
  computeEventShiftSummary,
  deleteEventShiftData,
  deriveStatusForDoc,
  hasTournamentStarted,
  issueVerificationToken,
  isRegistrationWindowOpenNow,
  logEventActivity,
  syncTournamentFromRegistrations,
  toInvitationDto,
  toOrganizerTournamentDto,
  toRegistrationDto,
} from '../services/domainSync.js';
import type { RouteDeps } from '../services/domainSync.js';
import {
  buildCoOrganizerInvitationEmail,
  buildRegistrationStatusEmail,
} from '../services/email.js';
import { cancelEvent, cancelTournament } from '../services/cancellation.js';
import { purgeEventPlayers, savePlayers, updateTournamentPolicy } from '../services/rosters.js';
import { generateTournamentScheduleDraft } from '../services/scheduleGeneration.js';
import {
  requireAuthContext,
  requireVerifiedAuth,
  requireVerifiedUser,
} from './identity.js';

function assertDraftAllowedForOAuth(
  authType: 'cookie' | 'oauth',
  event: EventDoc,
): void {
  if (authType === 'oauth' && event.published) {
    throw new ApiError(
      403,
      'DRAFT_ONLY_SCOPE',
      'OAuth-Clients mit organizer:draft dürfen nur unveröffentlichte Entwurfs-Anlässe bearbeiten.',
    );
  }
}

const INVITATION_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

function isConcluded(event: EventDoc, tours: TournamentDoc[]) {
  return event.retentionPurgePending || (event.endDate && new Date().toISOString().slice(0, 10) > event.endDate) ||
    (tours.length > 0 && tours.every((tour) =>
      tour.registrationStatus === 'FINISHED' || tour.registrationStatus === 'CANCELLED'));
}

function matchesActivityCategory(
  type: ActivityEventType,
  category: 'ALL' | 'REGISTRATIONS' | 'CANCELLATIONS' | 'OPERATIONS',
): boolean {
  if (category === 'ALL') return true;
  if (category === 'REGISTRATIONS') {
    return (
      type === 'REGISTRATION_RECEIVED' ||
      type === 'REGISTRATION_WAITLISTED' ||
      type === 'CONFIRMATION_SENT' ||
      type === 'PAYMENT_RECORDED' ||
      type === 'PLAYER_LIST_UPDATED' ||
      type === 'COACH_UPDATED'
    );
  }
  if (category === 'CANCELLATIONS') {
    return (
      type === 'CANCELLATION_RECEIVED' ||
      type === 'REFUND_PROCESSED' ||
      type === 'EVENT_CANCELLED' ||
      type === 'TOURNAMENT_CANCELLED' ||
      type === 'NO_SHOW_RECORDED'
    );
  }
  return (
    type === 'SCHEDULE_PUBLISHED' ||
    type === 'EVENT_PUBLISHED' ||
    type === 'EVENT_REGISTRATION_WINDOW_UPDATED' ||
    type === 'EVENT_UNPUBLISHED' ||
    type === 'CO_ORGANIZER_INVITED' ||
    type === 'PLAYER_LISTS_PURGED' ||
    type === 'SURVEY_SENT' ||
    type === 'SURVEY_CLOSED' ||
    type === 'SURVEY_PURGED' ||
    type === 'SHIFT_SIGNUP_TOGGLED' ||
    type === 'SHIFT_ASSIGNED' ||
    type === 'SHIFT_SELF_SIGNUP' ||
    type === 'SHIFT_REMOVED' ||
    type === 'SHIFT_DATA_PURGED'
  );
}

const DESK_PASSWORD_ALPHABET =
  'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789';

async function generateUniqueDeskCode(
  db: RouteDeps['db'],
  eventName: string,
): Promise<string> {
  const slug = eventName
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .slice(0, 6);
  const base = slug || 'EVENT';
  for (let attempt = 0; attempt < 20; attempt++) {
    const suffix = String(randomInt(10, 100));
    const candidate = `${base}${suffix}`;
    if (!(await db.events.findByDeskCode(candidate))) {
      return candidate;
    }
  }
  return `${base}${randomInt(1000, 10000)}`;
}

function generateDeskPassword(): string {
  let out = '';
  for (let i = 0; i < 10; i++) {
    out += DESK_PASSWORD_ALPHABET[randomInt(0, DESK_PASSWORD_ALPHABET.length)];
  }
  return out;
}

async function requireEventOrganizer(
  deps: RouteDeps,
  eventId: string,
  userId: string,
): Promise<EventDoc> {
  const event = await deps.db.events.findById(eventId);
  if (!event) {
    throw new ApiError(404, 'NOT_FOUND', 'Anlass nicht gefunden.');
  }
  if (!event.organizerUserIds.includes(userId)) {
    throw new ApiError(403, 'FORBIDDEN', 'Kein Organisator-Zugriff auf diesen Anlass.');
  }
  return event;
}

export async function registerOrganizerRoutes(
  app: FastifyInstance,
  deps: RouteDeps,
): Promise<void> {
  // =========================================================================
  // ORGANIZER EVENTS (UC-02, UC-04, UC-05, UC-06, UC-12)
  // =========================================================================

  // GET /api/organizer/rule-templates
  app.get<{ Querystring: { locale?: string } }>(
    '/api/organizer/rule-templates',
    async (request) => {
      await requireAuthContext(request, deps, {
        oauthScope: 'organizer:read',
        requireVerified: false,
      });
      const locale =
        request.query?.locale === 'de' || !request.query?.locale ? 'de' : null;
      if (!locale) {
        throw new ApiError(400, 'VALIDATION_ERROR', 'Nicht unterstützte Sprache.');
      }
      return deps.ruleTemplates.getCatalog(locale);
    },
  );

  // GET /api/organizer/events
  app.get('/api/organizer/events', async (request) => {
    const { user } = await requireVerifiedAuth(request, deps, 'organizer:read');
    const events = await deps.db.events.listByOrganizerUserId(user._id);
    const items = await Promise.all(
      events.map(async (ev) => {
        const [tours, shiftSummary] = await Promise.all([
          deps.db.tournaments.listByEventId(ev._id),
          computeEventShiftSummary(deps.db, ev._id),
        ]);
        return {
          id: ev._id,
          name: ev.name,
          clubName: ev.clubName,
          regionalAssociation: ev.regionalAssociation,
          venue: ev.venue,
          startDate: ev.startDate,
          endDate: ev.endDate,
          tournamentDays: ev.tournamentDays,
          published: ev.published,
          ...(ev.cancelled ? { cancelled: true } : {}),
          ...(ev.cancelledAt ? { cancelledAt: ev.cancelledAt } : {}),
          ...(ev.cancellationReason
            ? { cancellationReason: ev.cancellationReason }
            : {}),
          ...(ev.registrationOpensAt
            ? { registrationOpensAt: ev.registrationOpensAt }
            : {}),
          ...(ev.registrationClosesAt
            ? { registrationClosesAt: ev.registrationClosesAt }
            : {}),
          tournamentsCount: tours.length,
          ...(shiftSummary ? { shiftSummary } : {}),
        };
      }),
    );
    return { items };
  });

  // POST /api/organizer/events
  app.post('/api/organizer/events', async (request, reply) => {
    const { user } = await requireVerifiedAuth(request, deps, 'organizer:draft');
    if (user.canCreateEvents !== true) {
      throw new ApiError(403, 'PILOT_ACCESS_REQUIRED', 'Zum Erstellen eines Anlasses ist eine Pilot-Einladung erforderlich.');
    }
    const body = parseWithSchema(createEventBodySchema, request.body);

    const normalizedDays = normalizeTournamentDays(body.tournamentDays);
    if (normalizedDays.length === 0) {
      throw new ApiError(
        400,
        'VALIDATION_ERROR',
        'Mindestens ein gültiger Turniertag ist erforderlich.',
      );
    }

    const nowIso = new Date().toISOString();
    const deskPassword = generateDeskPassword();
    const contactEmailVerified = body.contactEmail === user.email;

    const eventDoc: EventDoc = {
      _id: generateId('ev'),
      name: body.name,
      clubName: body.clubName,
      regionalAssociation: body.regionalAssociation,
      venue: body.venue,
      ...(body.description ? { description: body.description } : {}),
      contactEmail: body.contactEmail,
      contactEmailVerified,
      tournamentDays: normalizedDays,
      startDate: normalizedDays[0],
      endDate: normalizedDays[normalizedDays.length - 1],
      dayStartTime: body.dayStartTime,
      dayEndTime: body.dayEndTime,
      ...(body.defaultEntryFeeChf !== undefined
        ? { defaultEntryFeeChf: body.defaultEntryFeeChf }
        : {}),
      published: false,
      organizerUserIds: [user._id],
      organizerEmails: [user.email],
      sharedDesk: {
        eventCode: await generateUniqueDeskCode(deps.db, body.name),
        passwordHash: await hashPassword(deskPassword),
        tokenVersion: 1,
      },
      regulations: createEventRegulationsFromTemplate(
        deps.ruleTemplates.getDefaultEventTemplate('de'),
      ),
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    if (!contactEmailVerified) await reserveSecurityEmail(deps, eventDoc.contactEmail);
    await deps.db.events.insert(eventDoc);

    if (!contactEmailVerified) {
      await issueVerificationToken(deps, {
        purpose: 'EVENT_CONTACT',
        targetId: eventDoc._id,
        email: eventDoc.contactEmail,
        contextName: eventDoc.name,
      });
    }

    reply.header('Location', `/api/organizer/events/${eventDoc._id}`);
    return reply
      .code(201)
      .send(
        await buildOrganizerEventDetailDto(
          deps.db,
          eventDoc,
          deps.ruleTemplates,
        ),
      );
  });

  // GET /api/organizer/events/:eventId
  app.get<{ Params: { eventId: string } }>(
    '/api/organizer/events/:eventId',
    async (request) => {
      const { user } = await requireVerifiedAuth(
        request,
        deps,
        'organizer:read',
      );
      const event = await requireEventOrganizer(
        deps,
        request.params.eventId,
        user._id,
      );
      return buildOrganizerEventDetailDto(deps.db, event, deps.ruleTemplates);
    },
  );

  // PATCH /api/organizer/events/:eventId
  app.patch<{ Params: { eventId: string } }>(
    '/api/organizer/events/:eventId',
    async (request) => {
      const auth = await requireVerifiedAuth(request, deps, 'organizer:draft');
      const user = auth.user;
      const event = await requireEventOrganizer(
        deps,
        request.params.eventId,
        user._id,
      );
      assertDraftAllowedForOAuth(auth.authType, event);
      if (event.cancelled) {
        throw new ApiError(
          409,
          'INVALID_STATE_TRANSITION',
          'Ein abgesagter Anlass kann nicht mehr bearbeitet werden.',
        );
      }
      const body = parseWithSchema(updateEventBodySchema, request.body);

      const patch: Partial<Omit<EventDoc, '_id'>> = {
        updatedAt: new Date().toISOString(),
      };
      if (body.name !== undefined) patch.name = body.name;
      if (body.clubName !== undefined) patch.clubName = body.clubName;
      if (body.regionalAssociation !== undefined) {
        patch.regionalAssociation = body.regionalAssociation;
      }
      if (body.venue !== undefined) patch.venue = body.venue;
      if (body.description !== undefined) {
        patch.description = body.description.trim() || undefined;
      }
      if (body.dayStartTime !== undefined) patch.dayStartTime = body.dayStartTime;
      if (body.dayEndTime !== undefined) patch.dayEndTime = body.dayEndTime;
      if (body.defaultEntryFeeChf !== undefined) {
        patch.defaultEntryFeeChf = body.defaultEntryFeeChf ?? undefined;
      }
      if (body.regulations !== undefined) patch.regulations = body.regulations;

      if (body.tournamentDays !== undefined) {
        const tours = await deps.db.tournaments.listByEventId(event._id);
        const scheduledDates = tours
          .map((t) => t.date)
          .filter((d) => Boolean(d && d.trim()));
        const merged = normalizeTournamentDays([
          ...body.tournamentDays,
          ...scheduledDates,
        ]);
        if (merged.join() !== event.tournamentDays.join() && isConcluded(event, tours)) {
          throw new ApiError(409, 'INVALID_STATE_TRANSITION', 'Die Turniertage eines abgeschlossenen Anlasses sind gesperrt.');
        }
        if (merged.length > 0) {
          patch.tournamentDays = merged;
          patch.startDate = merged[0];
          patch.endDate = merged[merged.length - 1];
        }
      }

      let triggerContactVerification = false;
      if (
        body.contactEmail !== undefined &&
        body.contactEmail !== event.contactEmail
      ) {
        patch.contactEmail = body.contactEmail;
        const organizers = await deps.db.users.findByIds(event.organizerUserIds);
        const matchesVerifiedOrg = organizers.some(
          (organizer) => organizer.emailVerified && organizer.email === body.contactEmail,
        );
        patch.lastVerifiedContactEmail = matchesVerifiedOrg ? undefined : verifiedContact(event);
        patch.contactEmailVerified = matchesVerifiedOrg;
        if (!matchesVerifiedOrg) await reserveSecurityEmail(deps, body.contactEmail);
        triggerContactVerification = !matchesVerifiedOrg;
      }

      const { endDate, contactEmail, contactEmailVerified } = event;
      const updated = await deps.db.events.update(event._id, patch, {
        endDate, contactEmail, contactEmailVerified,
      });
      if (!updated) {
        throw new ApiError(409, 'INVALID_STATE_TRANSITION', 'Der Anlass wurde zwischenzeitlich geändert. Bitte lade ihn erneut.');
      }
      if (triggerContactVerification) {
        await issueVerificationToken(deps, {
          purpose: 'EVENT_CONTACT',
          targetId: updated._id,
          email: updated.contactEmail,
          contextName: updated.name,
        });
      }

      if (updated.published) {
        await deps.snapshots.publishEvent(updated._id);
        await deps.snapshots.publishDirectory();
      }

      return buildOrganizerEventDetailDto(deps.db, updated);
    },
  );

  // DELETE /api/organizer/events/:eventId (UC-02 — Delete PRIVATE draft Event)
  app.delete<{ Params: { eventId: string } }>(
    '/api/organizer/events/:eventId',
    async (request, reply) => {
      const user = await requireVerifiedUser(request, deps);
      const event = await requireEventOrganizer(
        deps,
        request.params.eventId,
        user._id,
      );
      if (event.published) {
        throw new ApiError(
          409,
          'INVALID_STATE_TRANSITION',
          'Ein veröffentlichter Anlass kann nicht direkt gelöscht werden. Bitte zuerst auf Privat zurücksetzen.',
        );
      }

      const eventTours = await deps.db.tournaments.listByEventId(event._id);
      const eventRegs = await deps.db.registrations.listByEventId(event._id);
      await deps.snapshots.removeEvent(event._id);
      for (const reg of eventRegs) {
        await deps.db.emailVerifications.deleteForTarget('TEAM_COACH', reg._id);
      }
      await deps.db.registrations.deleteByEventId(event._id);
      await deps.db.activityLogs.deleteByEventId(event._id);
      await deps.db.organizerInvitations.deleteByEventId(event._id);
      await deps.db.emailVerifications.deleteForTarget('EVENT_CONTACT', event._id);
      await deps.db.surveyResponses.deleteByEventId(event._id);
      await deps.db.surveyInvitations.deleteByEventId(event._id);
      await deps.db.eventSurveys.deleteByEventId(event._id);
      await deleteEventShiftData(deps.db, event._id);
      for (const tour of eventTours) {
        await deps.db.tournaments.delete(tour._id);
      }
      await deps.db.events.delete(event._id);

      return reply.code(204).send();
    },
  );

  // PUT /api/organizer/events/:eventId/publication
  app.put<{ Params: { eventId: string } }>(
    '/api/organizer/events/:eventId/publication',
    async (request) => {
      const user = await requireVerifiedUser(request, deps);
      const event = await requireEventOrganizer(
        deps,
        request.params.eventId,
        user._id,
      );
      if (event.retentionPurgePending) {
        throw new ApiError(409, 'INVALID_STATE_TRANSITION', 'Dieser Anlass wird gelöscht.');
      }
      if (event.cancelled) {
        throw new ApiError(
          409,
          'INVALID_STATE_TRANSITION',
          'Ein abgesagter Anlass kann nicht mehr veröffentlicht werden.',
        );
      }
      if (!event.contactEmailVerified) {
        throw new ApiError(
          403,
          'EMAIL_NOT_VERIFIED',
          'Bitte bestätige zuerst die Kontakt-E-Mail-Adresse des Anlasses, bevor du ihn veröffentlichst.',
        );
      }

      const body = parseWithSchema(publishEventBodySchema, request.body);
      const opensAtMs = Date.parse(body.registrationOpensAt);
      const closesAtMs = Date.parse(body.registrationClosesAt);
      if (
        !Number.isFinite(opensAtMs) ||
        !Number.isFinite(closesAtMs) ||
        closesAtMs <= opensAtMs
      ) {
        throw new ApiError(
          409,
          'INVALID_STATE_TRANSITION',
          'Die Anmeldefrist muss nach dem Anmeldestart liegen.',
        );
      }
      const now = Date.now();
      const tours = await deps.db.tournaments.listByEventId(event._id);
      if (event.published && isConcluded(event, tours)) {
        throw new ApiError(
          409,
          'INVALID_STATE_TRANSITION',
          'Ein abgeschlossener Anlass kann nicht mehr für Anmeldungen geöffnet werden.',
        );
      }
      if (
        event.published && event.registrationOpensAt &&
        now >= Date.parse(event.registrationOpensAt) &&
        opensAtMs !== Date.parse(event.registrationOpensAt)
      ) {
        throw new ApiError(
          409,
          'INVALID_STATE_TRANSITION',
          'Der Anmeldestart kann nach seiner Öffnung nicht mehr geändert werden.',
        );
      }
      if (tours.length === 0) {
        throw new ApiError(
          409,
          'INVALID_STATE_TRANSITION',
          'Füge mindestens ein Turnier hinzu, bevor du den Anlass veröffentlichst.',
        );
      }
      const updated = (await deps.db.events.update(event._id, {
        published: true,
        registrationOpensAt: body.registrationOpensAt,
        registrationClosesAt: body.registrationClosesAt,
        updatedAt: new Date().toISOString(),
      }))!;

      for (const tour of tours) {
        const nextStatus = deriveStatusForDoc(updated, tour);
        if (nextStatus !== tour.registrationStatus) {
          await deps.db.tournaments.update(tour._id, {
            registrationStatus: nextStatus,
            updatedAt: new Date().toISOString(),
          });
        }
      }

      await logEventActivity(deps.db, {
        eventId: event._id,
        type: event.published
          ? 'EVENT_REGISTRATION_WINDOW_UPDATED'
          : 'EVENT_PUBLISHED',
        detail: `${updated.name} (${body.registrationOpensAt.replace('T', ' ').slice(0, 16)} – ${body.registrationClosesAt.replace('T', ' ').slice(0, 16)})`,
      });

      await deps.snapshots.publishEvent(updated._id);
      await deps.snapshots.publishDirectory();

      return buildOrganizerEventDetailDto(deps.db, updated);
    },
  );

  // DELETE /api/organizer/events/:eventId/publication (Unpublish)
  app.delete<{ Params: { eventId: string } }>(
    '/api/organizer/events/:eventId/publication',
    async (request, reply) => {
      const user = await requireVerifiedUser(request, deps);
      const event = await requireEventOrganizer(
        deps,
        request.params.eventId,
        user._id,
      );
      if (event.cancelled) {
        throw new ApiError(
          409,
          'INVALID_STATE_TRANSITION',
          'Ein abgesagter Anlass kann nicht auf Privat zurückgesetzt werden.',
        );
      }
      const totalRegs = await deps.db.registrations.countByEventId(event._id);
      if (totalRegs > 0) {
        throw new ApiError(
          409,
          'INVALID_STATE_TRANSITION',
          'Zurücksetzen auf Privat ist gesperrt, sobald mindestens ein Team angemeldet ist.',
        );
      }

      await deps.db.events.update(event._id, {
        published: false,
        snapshotSyncPending: true,
        updatedAt: new Date().toISOString(),
      });

      await logEventActivity(deps.db, {
        eventId: event._id,
        type: 'EVENT_UNPUBLISHED',
        detail: event.name,
      });

      await deps.snapshots.removeEvent(event._id);
      await deps.snapshots.publishDirectory();
      await deps.db.events.update(event._id, { snapshotSyncPending: undefined });

      return reply.code(204).send();
    },
  );

  // POST /api/organizer/events/:eventId/cancellation (UC-02 4c)
  app.post<{ Params: { eventId: string } }>(
    '/api/organizer/events/:eventId/cancellation',
    async (request) => {
      const user = await requireVerifiedUser(request, deps);
      const event = await requireEventOrganizer(
        deps,
        request.params.eventId,
        user._id,
      );
      const body = parseWithSchema(cancelReasonBodySchema, request.body ?? {});
      return cancelEvent(deps, event, body.reason);
    },
  );

  // POST /api/organizer/events/:eventId/organizer-invitations (UC-05)
  app.post<{ Params: { eventId: string } }>(
    '/api/organizer/events/:eventId/organizer-invitations',
    async (request, reply) => {
      const user = await requireVerifiedUser(request, deps);
      const event = await requireEventOrganizer(
        deps,
        request.params.eventId,
        user._id,
      );
      const body = parseWithSchema(
        createOrganizerInvitationBodySchema,
        request.body,
      );

      if (event.organizerEmails.includes(body.email)) {
        throw new ApiError(
          409,
          'EMAIL_ALREADY_EXISTS',
          'Diese E-Mail-Adresse ist bereits Organisator dieses Anlasses.',
        );
      }

      await reserveSecurityEmail(deps, body.email);
      // One slot per recipient. A replacement must match the exact previous
      // invitation so a concurrent acceptance or revocation wins cleanly.
      const slot = `inv_${hashToken(event._id + ':' + body.email)}`;
      const previous = await deps.db.organizerInvitations.findById(slot);
      if (!previous) {
        const legacy = await deps.db.organizerInvitations.findPendingByEventAndEmail(event._id, body.email);
        if (legacy && (legacy._id === slot || !await deps.db.organizerInvitations.markRevoked(legacy))) {
          throw new ApiError(409, 'INVITATION_EXPIRED_OR_USED', 'Diese Einladung wurde bereits bearbeitet.');
        }
      }

      const rawToken = generateOpaqueToken();
      const now = new Date();
      const invDoc = {
        _id: slot,
        eventId: event._id,
        email: body.email,
        tokenHash: hashToken(rawToken),
        invitedByUserId: user._id,
        status: 'PENDING' as const,
        expiresAt: new Date(now.getTime() + INVITATION_TTL_MS).toISOString(),
        createdAt: now.toISOString(),
      };
      if (!await deps.db.organizerInvitations.issue(invDoc, previous ?? undefined)) {
        throw new ApiError(409, 'INVITATION_ALREADY_PENDING', 'Diese Einladung wurde zwischenzeitlich geändert.');
      }

      await deps.emailService.send(
        buildCoOrganizerInvitationEmail({
          appBaseUrl: deps.config.APP_BASE_URL,
          to: body.email,
          token: rawToken,
          eventName: event.name,
          clubName: event.clubName,
          inviterName: user.name,
        }),
      );

      await logEventActivity(deps.db, {
        eventId: event._id,
        type: 'CO_ORGANIZER_INVITED',
        detail: body.email,
        emailSentTo: body.email,
      });

      reply.header(
        'Location',
        `/api/organizer/events/${event._id}/organizer-invitations/${invDoc._id}`,
      );
      return reply.code(201).send(toInvitationDto(invDoc));
    },
  );

  // DELETE /api/organizer/events/:eventId/organizer-invitations/:invitationId
  app.delete<{ Params: { eventId: string; invitationId: string } }>(
    '/api/organizer/events/:eventId/organizer-invitations/:invitationId',
    async (request, reply) => {
      const user = await requireVerifiedUser(request, deps);
      const event = await requireEventOrganizer(
        deps,
        request.params.eventId,
        user._id,
      );
      const inv = await deps.db.organizerInvitations.findById(
        request.params.invitationId,
      );
      if (!inv || inv.eventId !== event._id) {
        throw new ApiError(404, 'NOT_FOUND', 'Einladung nicht gefunden.');
      }
      if (!await deps.db.organizerInvitations.markRevoked(inv)) {
        throw new ApiError(409, 'INVITATION_EXPIRED_OR_USED', 'Diese Einladung ist nicht mehr gültig.');
      }
      return reply.code(204).send();
    },
  );

  // DELETE /api/organizer/events/:eventId/organizers/:userId
  app.delete<{ Params: { eventId: string; userId: string } }>(
    '/api/organizer/events/:eventId/organizers/:userId',
    async (request, reply) => {
      const user = await requireVerifiedUser(request, deps);
      const event = await requireEventOrganizer(
        deps,
        request.params.eventId,
        user._id,
      );
      if (event.organizerUserIds.length <= 1) {
        throw new ApiError(
          409,
          'INVALID_STATE_TRANSITION',
          'Mindestens ein Organisator muss dem Anlass zugewiesen bleiben.',
        );
      }
      if (!event.organizerUserIds.includes(request.params.userId)) {
        throw new ApiError(404, 'NOT_FOUND', 'Organisator nicht gefunden.');
      }
      const targetUser = await deps.db.users.findById(request.params.userId);
      await deps.db.events.removeOrganizer(
        event._id,
        request.params.userId,
        targetUser?.email ?? '',
      );
      return reply.code(204).send();
    },
  );

  // PUT /api/organizer/events/:eventId/desk-credentials (UC-06)
  app.put<{ Params: { eventId: string } }>(
    '/api/organizer/events/:eventId/desk-credentials',
    async (request) => {
      const user = await requireVerifiedUser(request, deps);
      const event = await requireEventOrganizer(
        deps,
        request.params.eventId,
        user._id,
      );
      const newPassword = generateDeskPassword();
      const nextSharedDesk = {
        eventCode: event.sharedDesk.eventCode,
        passwordHash: await hashPassword(newPassword),
        tokenVersion: event.sharedDesk.tokenVersion + 1,
      };
      await deps.db.events.update(event._id, {
        sharedDesk: nextSharedDesk,
        updatedAt: new Date().toISOString(),
      });
      return {
        eventCode: nextSharedDesk.eventCode,
        password: newPassword,
      };
    },
  );

  // GET /api/organizer/events/:eventId/activities
  app.get<{ Params: { eventId: string } }>(
    '/api/organizer/events/:eventId/activities',
    async (request) => {
      const user = await requireVerifiedUser(request, deps);
      const event = await requireEventOrganizer(
        deps,
        request.params.eventId,
        user._id,
      );
      const query = parseWithSchema(activityCategoryQuerySchema, request.query);
      const all = await deps.db.activityLogs.listByEventId(event._id);
      const filtered = all.filter((entry) =>
        matchesActivityCategory(entry.type, query.category),
      );
      return { items: filtered.map(toActivityLogDto) };
    },
  );

  // PATCH /api/organizer/events/:eventId/registrations (UC-10 event-wide batch confirmation)
  app.patch<{ Params: { eventId: string } }>(
    '/api/organizer/events/:eventId/registrations',
    async (request) => {
      const user = await requireVerifiedUser(request, deps);
      const event = await requireEventOrganizer(
        deps,
        request.params.eventId,
        user._id,
      );
      const { registrationIds } = parseWithSchema(
        batchConfirmRegistrationsBodySchema,
        request.body,
      );
      const updated: ReturnType<typeof toRegistrationDto>[] = [];
      const rejected: Array<{
        registrationId: string;
        code: 'TOURNAMENT_FULL' | 'INVALID_STATE_TRANSITION' | 'NOT_FOUND';
        message: string;
      }> = [];
      const affectedTournamentIds = new Set<string>();

      for (const registrationId of registrationIds) {
        const reg = await deps.db.registrations.findById(registrationId);
        if (!reg || reg.eventId !== event._id) {
          rejected.push({
            registrationId,
            code: 'NOT_FOUND',
            message: 'Anmeldung gehört nicht zu diesem Anlass oder wurde gelöscht.',
          });
          continue;
        }
        if (reg.status !== 'PENDING') {
          rejected.push({
            registrationId,
            code: 'INVALID_STATE_TRANSITION',
            message: 'Nur ausstehende Anmeldungen können im Batch bestätigt werden.',
          });
          continue;
        }
        const tour = await deps.db.tournaments.findById(reg.tournamentId);
        if (!tour || tour.eventId !== event._id) {
          rejected.push({
            registrationId,
            code: 'NOT_FOUND',
            message: 'Das zugehörige Turnier wurde nicht gefunden.',
          });
          continue;
        }

        const tournamentRegistrations =
          await deps.db.registrations.listByTournamentId(tour._id);
        const tourCancelled =
          Boolean(event.cancelled) ||
          Boolean(tour.cancelled) ||
          tour.registrationStatus === 'CANCELLED';
        const allowed = canTransitionRegistrationStatus(
          {
            maxTeams: tour.maxTeams,
            cancelled: tourCancelled,
            hasStarted: hasTournamentStarted(tour),
            registrations: tournamentRegistrations,
          },
          reg.status,
          'CONFIRMED',
        );
        if (!allowed) {
          const occupiedSlotsCount = tournamentRegistrations.filter(
            (item) =>
              item.status === 'CONFIRMED' ||
              item.status === 'PAID' ||
              item.status === 'NO_SHOW',
          ).length;
          const isCapacityFailure =
            !tourCancelled &&
            (reg.status === 'PENDING' || reg.status === 'WAITLISTED') &&
            occupiedSlotsCount >= tour.maxTeams;
          rejected.push({
            registrationId,
            code: isCapacityFailure
              ? 'TOURNAMENT_FULL'
              : 'INVALID_STATE_TRANSITION',
            message: isCapacityFailure
              ? `Turnier ist voll (${occupiedSlotsCount}/${tour.maxTeams} bestätigt).`
              : `Statuswechsel von ${reg.status} nach CONFIRMED ist nicht zulässig.`,
          });
          continue;
        }

        const updatedReg = (await deps.db.registrations.update(reg._id, {
          status: 'CONFIRMED',
          updatedAt: new Date().toISOString(),
        }))!;
        updated.push(toRegistrationDto(updatedReg, event, tour));
        affectedTournamentIds.add(tour._id);
        await logEventActivity(deps.db, {
          eventId: event._id,
          tournamentId: tour._id,
          type: 'CONFIRMATION_SENT',
          detail: `${updatedReg.teamName} — ${tour.customName}`,
          emailSentTo: updatedReg.trainerEmail,
          actionLink: `/organizer/events/${event._id}/tournaments/${tour._id}`,
        });
        await deps.emailService.send(
          buildRegistrationStatusEmail({
            appBaseUrl: deps.config.APP_BASE_URL,
            to: updatedReg.trainerEmail,
            teamName: updatedReg.teamName,
            eventName: event.name,
            tournamentName: tour.customName,
            status: 'CONFIRMED',
          }),
        );
      }

      for (const tournamentId of affectedTournamentIds) {
        const tour = await deps.db.tournaments.findById(tournamentId);
        if (tour) await syncTournamentFromRegistrations(deps.db, event, tour);
      }
      if (event.published && updated.length > 0) {
        await Promise.all([
          deps.snapshots.publishEvent(event._id),
          deps.snapshots.publishDirectory(),
          ...[...affectedTournamentIds].map((id) =>
            deps.snapshots.publishTournament(id),
          ),
        ]);
      }
      return { updated, rejected };
    },
  );

  // DELETE /api/organizer/events/:eventId/player-lists (UC-12 manual purge)
  app.delete<{ Params: { eventId: string } }>(
    '/api/organizer/events/:eventId/player-lists',
    async (request, reply) => {
      const user = await requireVerifiedUser(request, deps);
      const event = await requireEventOrganizer(
        deps,
        request.params.eventId,
        user._id,
      );
      await purgeEventPlayers(deps.db, event._id);
      await logEventActivity(deps.db, {
        eventId: event._id,
        type: 'PLAYER_LISTS_PURGED',
        detail: `${event.name} (Team-Kader endgültig gelöscht)`,
      });
      return reply.code(204).send();
    },
  );

  // =========================================================================
  // ORGANIZER TOURNAMENTS & REGISTRATIONS (UC-03, UC-09, UC-10, UC-12)
  // =========================================================================

  // POST /api/organizer/events/:eventId/tournaments
  app.post<{ Params: { eventId: string } }>(
    '/api/organizer/events/:eventId/tournaments',
    async (request, reply) => {
      const auth = await requireVerifiedAuth(request, deps, 'organizer:draft');
      const user = auth.user;
      const event = await requireEventOrganizer(
        deps,
        request.params.eventId,
        user._id,
      );
      assertDraftAllowedForOAuth(auth.authType, event);
      if (event.cancelled) {
        throw new ApiError(
          409,
          'INVALID_STATE_TRANSITION',
          'In einem abgesagten Anlass können keine neuen Turniere hinzugefügt werden.',
        );
      }
      if (event.published) {
        throw new ApiError(
          409,
          'INVALID_STATE_TRANSITION',
          'Neue Turniere können nach Veröffentlichung des Anlasses nicht hinzugefügt werden.',
        );
      }
      const body = parseWithSchema(createTournamentBodySchema, request.body);

      if (body.date && !event.tournamentDays.includes(body.date)) {
        throw new ApiError(
          400,
          'VALIDATION_ERROR',
          'Das Turnierdatum muss einem definierten Turniertag des Anlasses entsprechen.',
        );
      }
      if (!getValidGroupCounts(body.maxTeams).includes(body.groupCount)) {
        throw new ApiError(
          400,
          'VALIDATION_ERROR',
          `Ungültige Gruppenanzahl (${body.groupCount}) für ${body.maxTeams} Teams.`,
        );
      }
      if (!getValidPlayingModes(body.groupCount).includes(body.playingMode)) {
        throw new ApiError(
          400,
          'VALIDATION_ERROR',
          `Ungültiger Spielmodus (${body.playingMode}) für ${body.groupCount} Gruppen.`,
        );
      }

      const selectedTemplate = deps.ruleTemplates.getTournamentTemplate(
        body.rules.templateId,
        'de',
      );
      if (!selectedTemplate) {
        throw new ApiError(
          400,
          'VALIDATION_ERROR',
          `Unbekannte Regel-Vorlage (${body.rules.templateId}).`,
        );
      }

      const nowIso = new Date().toISOString();
      const draft: TournamentDoc = {
        _id: generateId('tour'),
        eventId: event._id,
        customName: body.customName,
        sfvCategory: body.sfvCategory,
        strengthLevels: body.strengthLevels,
        date: body.date,
        startTime: body.startTime,
        maxTeams: body.maxTeams,
        confirmedTeamsCount: 0,
        groupCount: body.groupCount,
        fieldCount: body.fieldCount,
        playersOnPitch: body.playersOnPitch,
        maxSquadSize: body.maxSquadSize,
        withReferee: body.withReferee,
        ...(body.entryFeeChf !== undefined
          ? { entryFeeChf: body.entryFeeChf }
          : {}),
        playingMode: body.playingMode,
        includeLowerPlacementGames: body.includeLowerPlacementGames,
        playTimeMinutes: body.playTimeMinutes,
        pauseMinutes: body.pauseMinutes,
        tiebreakers: body.tiebreakers,
        showScoresPublicly: body.showScoresPublicly,
        playerListRequired: body.playerListRequired,
        schedulePublished: false,
        registrationOpen: true,
        registrationStatus: 'CLOSED',
        rules: {
          ...body.rules,
          templateVersion: body.rules.templateVersion ?? selectedTemplate.version,
        },
        teams: [],
        groups: [],
        matches: [],
        createdAt: nowIso,
        updatedAt: nowIso,
      };
      draft.registrationStatus = deriveStatusForDoc(event, draft);

      await deps.db.tournaments.insert(draft);

      if (event.published) {
        await deps.snapshots.publishEvent(event._id);
        await deps.snapshots.publishDirectory();
      }

      reply.header('Location', `/api/organizer/tournaments/${draft._id}`);
      return reply
        .code(201)
        .send(toOrganizerTournamentDto(draft, { pending: 0, waitlisted: 0 }));
    },
  );

  // PATCH /api/organizer/tournaments/:tournamentId
  app.patch<{ Params: { tournamentId: string } }>(
    '/api/organizer/tournaments/:tournamentId',
    async (request) => {
      const auth = await requireVerifiedAuth(request, deps, 'organizer:draft');
      const user = auth.user;
      const tour = await deps.db.tournaments.findById(
        request.params.tournamentId,
      );
      if (!tour) {
        throw new ApiError(404, 'NOT_FOUND', 'Turnier nicht gefunden.');
      }
      const event = await requireEventOrganizer(deps, tour.eventId, user._id);
      assertDraftAllowedForOAuth(auth.authType, event);
      if (
        event.cancelled ||
        tour.cancelled ||
        tour.registrationStatus === 'CANCELLED'
      ) {
        throw new ApiError(
          409,
          'INVALID_STATE_TRANSITION',
          'Ein abgesagtes Turnier kann nicht mehr bearbeitet werden.',
        );
      }
      if (
        request.body !== null &&
        typeof request.body === 'object' &&
        'sfvCategory' in request.body &&
        (request.body as Record<string, unknown>).sfvCategory !== undefined
      ) {
        throw new ApiError(
          400,
          'VALIDATION_ERROR',
          'Die SFV-Kategorie kann nach der Erstellung nicht mehr geändert werden.',
        );
      }
      const body = parseWithSchema(updateTournamentBodySchema, request.body);

      const structuralChange =
        body.maxTeams !== undefined ||
        body.groupCount !== undefined ||
        body.fieldCount !== undefined ||
        body.playingMode !== undefined ||
        body.includeLowerPlacementGames !== undefined ||
        body.playTimeMinutes !== undefined ||
        body.pauseMinutes !== undefined ||
        body.date !== undefined ||
        body.startTime !== undefined;

      if (
        (tour.schedulePublished || hasTournamentStarted(tour)) &&
        structuralChange
      ) {
        throw new ApiError(
          409,
          'INVALID_STATE_TRANSITION',
          'Format und Startzeit können nach Veröffentlichung des Spielplans nicht mehr geändert werden.',
        );
      }

      if (body.date && !event.tournamentDays.includes(body.date)) {
        throw new ApiError(
          400,
          'VALIDATION_ERROR',
          'Das Turnierdatum muss einem definierten Turniertag des Anlasses entsprechen.',
        );
      }

      if (body.rules !== undefined) {
        const selectedTemplate = deps.ruleTemplates.getTournamentTemplate(
          body.rules.templateId,
          'de',
        );
        if (!selectedTemplate) {
          throw new ApiError(
            400,
            'VALIDATION_ERROR',
            `Unbekannte Regel-Vorlage (${body.rules.templateId}).`,
          );
        }
        body.rules = {
          ...body.rules,
          templateVersion: body.rules.templateVersion ?? selectedTemplate.version,
        };
      }

      const { entryFeeChf, ...restBody } = body;
      const patch: Partial<Omit<TournamentDoc, '_id'>> = {
        ...restBody,
        ...(entryFeeChf !== undefined
          ? { entryFeeChf: entryFeeChf ?? undefined }
          : {}),
        updatedAt: new Date().toISOString(),
      };
      if (!tour.schedulePublished && structuralChange) {
        patch.teams = [];
        patch.groups = [];
        patch.matches = [];
      }

      const merged: TournamentDoc = { ...tour, ...patch };
      if (!getValidGroupCounts(merged.maxTeams).includes(merged.groupCount)) {
        throw new ApiError(
          400,
          'VALIDATION_ERROR',
          `Ungültige Gruppenanzahl (${merged.groupCount}) für ${merged.maxTeams} Teams.`,
        );
      }
      if (!getValidPlayingModes(merged.groupCount).includes(merged.playingMode)) {
        throw new ApiError(
          400,
          'VALIDATION_ERROR',
          `Ungültiger Spielmodus (${merged.playingMode}) für ${merged.groupCount} Gruppen.`,
        );
      }
      if (body.maxTeams !== undefined) {
        const allRegs = await deps.db.registrations.listByTournamentId(tour._id);
        const occupied = allRegs.filter(
          (r) => isActiveConfirmedRegistration(r.status) || r.status === 'NO_SHOW',
        ).length;
        if (body.maxTeams < occupied) {
          throw new ApiError(
            409,
            'INVALID_STATE_TRANSITION',
            `Maximale Teamanzahl (${body.maxTeams}) darf nicht kleiner als bereits bestätigte Teams (${occupied}) sein.`,
          );
        }
      }
      patch.registrationStatus = deriveStatusForDoc(event, merged);

      const hadSchedule = tour.matches.length > 0;
      let updated = await updateTournamentPolicy(deps.db, tour, patch);

      if (event.published) {
        if (structuralChange && !updated.schedulePublished && hadSchedule) {
          updated = await generateTournamentScheduleDraft(deps.db, event, updated);
        }
        await deps.snapshots.publishEvent(event._id);
        await deps.snapshots.publishDirectory();
      }

      return toOrganizerTournamentDto(updated);
    },
  );

  // DELETE /api/organizer/tournaments/:tournamentId
  app.delete<{ Params: { tournamentId: string } }>(
    '/api/organizer/tournaments/:tournamentId',
    async (request, reply) => {
      const user = await requireVerifiedUser(request, deps);
      const tour = await deps.db.tournaments.findById(
        request.params.tournamentId,
      );
      if (!tour) {
        throw new ApiError(404, 'NOT_FOUND', 'Turnier nicht gefunden.');
      }
      const event = await requireEventOrganizer(deps, tour.eventId, user._id);
      if (event.published || tour.schedulePublished) {
        throw new ApiError(
          409,
          'INVALID_STATE_TRANSITION',
          'Ein Turnier mit veröffentlichtem Spielplan kann nicht gelöscht werden.',
        );
      }
      const regsCount = await deps.db.registrations.countByTournamentId(
        tour._id,
      );
      if (regsCount > 0) {
        throw new ApiError(
          409,
          'INVALID_STATE_TRANSITION',
          'Ein Turnier mit bestehenden Anmeldungen kann nicht gelöscht werden.',
        );
      }
      await deps.snapshots.removeTournament(tour._id);
      await deps.db.tournaments.delete(tour._id);
      return reply.code(204).send();
    },
  );

  // POST /api/organizer/tournaments/:tournamentId/cancellation (UC-02 4c)
  app.post<{ Params: { tournamentId: string } }>(
    '/api/organizer/tournaments/:tournamentId/cancellation',
    async (request) => {
      const user = await requireVerifiedUser(request, deps);
      const tour = await deps.db.tournaments.findById(
        request.params.tournamentId,
      );
      if (!tour) {
        throw new ApiError(404, 'NOT_FOUND', 'Turnier nicht gefunden.');
      }
      const event = await requireEventOrganizer(deps, tour.eventId, user._id);
      const body = parseWithSchema(cancelReasonBodySchema, request.body ?? {});
      return cancelTournament(deps, event, tour, body.reason);
    },
  );

  // GET /api/organizer/tournaments/:tournamentId/registrations
  app.get<{ Params: { tournamentId: string } }>(
    '/api/organizer/tournaments/:tournamentId/registrations',
    async (request) => {
      const user = await requireVerifiedUser(request, deps);
      const tour = await deps.db.tournaments.findById(
        request.params.tournamentId,
      );
      if (!tour) {
        throw new ApiError(404, 'NOT_FOUND', 'Turnier nicht gefunden.');
      }
      const event = await requireEventOrganizer(deps, tour.eventId, user._id);
      const regs = await deps.db.registrations.listByTournamentId(tour._id);
      return { items: regs.map((reg) => toRegistrationDto(reg, event, tour)) };
    },
  );

  // POST /api/organizer/tournaments/:tournamentId/registrations (UC-09 manual add)
  app.post<{ Params: { tournamentId: string } }>(
    '/api/organizer/tournaments/:tournamentId/registrations',
    async (request, reply) => {
      const user = await requireVerifiedUser(request, deps);
      const tour = await deps.db.tournaments.findById(
        request.params.tournamentId,
      );
      if (!tour) {
        throw new ApiError(404, 'NOT_FOUND', 'Turnier nicht gefunden.');
      }
      const event = await requireEventOrganizer(deps, tour.eventId, user._id);
      if (
        event.cancelled ||
        tour.cancelled ||
        tour.registrationStatus === 'CANCELLED'
      ) {
        throw new ApiError(
          409,
          'INVALID_STATE_TRANSITION',
          'Für ein abgesagtes Turnier können keine Teams mehr angemeldet werden.',
        );
      }
      if (event.published && !isRegistrationWindowOpenNow(event)) {
        throw new ApiError(
          409,
          'INVALID_STATE_TRANSITION',
          'Die Anmeldefrist für dieses Turnier ist geschlossen.',
        );
      }
      const body = parseWithSchema(manualRegistrationBodySchema, request.body);

      const full = tour.confirmedTeamsCount >= tour.maxTeams;
      const effectiveStatus =
        full && isActiveConfirmedRegistration(body.status)
          ? 'WAITLISTED'
          : body.status;

      const coachEmail = (body.trainerEmail ?? verifiedContact(event) ?? user.email)
        .trim()
        .toLowerCase();
      const trainerEmailVerified =
        coachEmail === user.email ||
        coachEmail === verifiedContact(event);

      const nowIso = new Date().toISOString();
      const reg: RegistrationDoc = {
        _id: generateId('reg'),
        eventId: event._id,
        tournamentId: tour._id,
        submitterUserId: user._id,
        teamName: formatFullTeamName(body.clubName, body.teamSuffix),
        clubName: body.clubName,
        trainerName: body.trainerName?.trim() || 'Organisator-Eintrag',
        trainerEmail: coachEmail,
        trainerEmailVerified,
        trainerPhone: body.trainerPhone?.trim() || '',
        status: effectiveStatus,
        players: [],
        createdAt: nowIso,
        updatedAt: nowIso,
      };

      if (!trainerEmailVerified) await reserveSecurityEmail(deps, coachEmail);
      await deps.db.registrations.insert(reg);
      const updatedTour = await syncTournamentFromRegistrations(deps.db, event, tour);

      if (!trainerEmailVerified) {
        await issueVerificationToken(deps, {
          purpose: 'TEAM_COACH',
          targetId: reg._id,
          email: reg.trainerEmail,
          contextName: `${reg.teamName} (${event.name})`,
        });
      }

      await logEventActivity(deps.db, {
        eventId: event._id,
        tournamentId: tour._id,
        type:
          effectiveStatus === 'WAITLISTED'
            ? 'REGISTRATION_WAITLISTED'
            : 'REGISTRATION_RECEIVED',
        detail: `${reg.teamName} (manuell durch OK) — ${tour.customName}`,
        actionLink: `/organizer/events/${event._id}/tournaments/${tour._id}`,
      });

      if (event.published) {
        await Promise.all([
          deps.snapshots.publishEvent(event._id),
          deps.snapshots.publishDirectory(),
          ...(updatedTour.matches.length > 0
            ? [deps.snapshots.publishTournament(updatedTour._id)]
            : []),
        ]);
      }

      reply.header('Location', `/api/organizer/registrations/${reg._id}`);
      return reply.code(201).send(toRegistrationDto(reg, event, tour));
    },
  );

  // PATCH /api/organizer/registrations/:registrationId (UC-10 status + UC-20 NO_SHOW + coach update)
  app.patch<{ Params: { registrationId: string } }>(
    '/api/organizer/registrations/:registrationId',
    async (request) => {
      const user = await requireVerifiedUser(request, deps);
      const reg = await deps.db.registrations.findById(
        request.params.registrationId,
      );
      if (!reg) {
        throw new ApiError(404, 'NOT_FOUND', 'Anmeldung nicht gefunden.');
      }
      const event = await requireEventOrganizer(deps, reg.eventId, user._id);
      const tour = await deps.db.tournaments.findById(reg.tournamentId);
      if (!tour) {
        throw new ApiError(404, 'NOT_FOUND', 'Turnier nicht gefunden.');
      }

      const body = parseWithSchema(
        organizerUpdateRegistrationBodySchema,
        request.body,
      );
      const nowIso = new Date().toISOString();
      const isCancelledContext =
        Boolean(event.cancelled) ||
        Boolean(tour.cancelled) ||
        tour.registrationStatus === 'CANCELLED';

      const patch: Partial<Omit<RegistrationDoc, '_id'>> = {
        updatedAt: nowIso,
      };

      const mutatesCoachOrStatus =
        body.trainerName !== undefined ||
        body.trainerEmail !== undefined ||
        body.trainerPhone !== undefined ||
        body.status !== undefined;

      if (isCancelledContext && mutatesCoachOrStatus) {
        throw new ApiError(
          409,
          'INVALID_STATE_TRANSITION',
          'Bei einem abgesagten Turnier kann nur der Rückzahlungsstatus bearbeitet werden.',
        );
      }

      if (body.trainerName !== undefined) patch.trainerName = body.trainerName;
      if (body.trainerPhone !== undefined) {
        patch.trainerPhone = body.trainerPhone;
      }

      let triggerCoachVerification = false;
      if (
        body.trainerEmail !== undefined &&
        body.trainerEmail !== reg.trainerEmail
      ) {
        patch.trainerEmail = body.trainerEmail;
        const verified =
          body.trainerEmail === user.email ||
          (body.trainerEmail === event.contactEmail &&
            event.contactEmailVerified);
        patch.trainerEmailVerified = verified;
        triggerCoachVerification = !verified;
      }

      let statusChanged = false;
      let organizerCancelledPaid = false;
      if (body.status !== undefined && body.status !== reg.status) {
        if (body.status === 'NO_SHOW' && !canOrganizerForfeitMatch(tour)) {
          throw new ApiError(
            409,
            'INVALID_STATE_TRANSITION',
            'Nichterscheinen (Forfait) ist erst nach Veröffentlichung des Spielplans möglich.',
          );
        }
        const allRegs = await deps.db.registrations.listByTournamentId(tour._id);
        const started = hasTournamentStarted(tour);
        const allowed = canTransitionRegistrationStatus(
          {
            maxTeams: tour.maxTeams,
            cancelled: isCancelledContext,
            hasStarted: started,
            registrations: allRegs,
          },
          reg.status,
          body.status,
        );
        if (!allowed) {
          const occupiedSlotsCount = allRegs.filter(
            (item) =>
              item.status === 'CONFIRMED' ||
              item.status === 'PAID' ||
              item.status === 'NO_SHOW',
          ).length;
          const isCapacityFailure =
            !isCancelledContext &&
            (reg.status === 'PENDING' || reg.status === 'WAITLISTED') &&
            body.status === 'CONFIRMED' &&
            occupiedSlotsCount >= tour.maxTeams;
          throw new ApiError(
            409,
            isCapacityFailure ? 'TOURNAMENT_FULL' : 'INVALID_STATE_TRANSITION',
            isCapacityFailure
              ? `Turnier ist voll (${occupiedSlotsCount}/${tour.maxTeams} bestätigt).`
              : `Statuswechsel von ${reg.status} nach ${body.status} ist nicht zulässig.`,
            isCapacityFailure
              ? {
                  confirmedTeamsCount: tour.confirmedTeamsCount,
                  maxTeams: tour.maxTeams,
                }
              : undefined,
          );
        }
        patch.status = body.status;
        statusChanged = true;
        if (body.status === 'CANCELLED') {
          const wasPaid = reg.status === 'PAID';
          organizerCancelledPaid = wasPaid;
          patch.cancellation = {
            previousStatus: reg.status,
            cancelledAt: nowIso,
            cancelledBy: 'ORGANIZER',
            chargePercent: 0,
            amountChf: 0,
            ...(wasPaid
              ? { refundRequired: true, refundProcessed: false }
              : {}),
            notified: true,
          };
        }
      }

      let refundMarkedProcessed = false;
      if (body.refundProcessed !== undefined) {
        const effectiveStatus = patch.status ?? reg.status;
        const effectiveCancellation = patch.cancellation ?? reg.cancellation;
        if (
          effectiveStatus !== 'CANCELLED' ||
          !effectiveCancellation?.refundRequired
        ) {
          throw new ApiError(
            409,
            'INVALID_STATE_TRANSITION',
            'Rückzahlungsstatus kann nur für annullierte bezahlte Anmeldungen mit offener Rückzahlung geändert werden.',
          );
        }
        const wasProcessed = Boolean(effectiveCancellation.refundProcessed);
        patch.cancellation = {
          ...effectiveCancellation,
          refundProcessed: body.refundProcessed,
          refundProcessedAt: body.refundProcessed ? nowIso : undefined,
        };
        if (body.refundProcessed && !wasProcessed) {
          refundMarkedProcessed = true;
        }
      }

      if (triggerCoachVerification) await reserveSecurityEmail(deps, patch.trainerEmail!);
      const updatedReg = (await deps.db.registrations.update(reg._id, patch))!;

      // Handle NO_SHOW forfeits (UC-20)
      if (statusChanged && body.status === 'NO_SHOW') {
        const scheduledTeamId = tour.teams.find(
          (team) => team.registrationId === reg._id || team.id === reg._id,
        )?.id;
        const forfeitMatches = tour.matches.map((m) => {
          const isHome =
            Boolean(scheduledTeamId) && m.homeSlot.type === 'TEAM' &&
            m.homeSlot.teamId === scheduledTeamId;
          const isAway =
            Boolean(scheduledTeamId) && m.awaySlot.type === 'TEAM' &&
            m.awaySlot.teamId === scheduledTeamId;
          if ((!isHome && !isAway) || m.status === 'FINISHED') return m;
          const absentSide: 'HOME' | 'AWAY' = isHome ? 'HOME' : 'AWAY';
          return applyForfeitScore(m, absentSide, tour.rules.forfeitScore);
        });
        await deps.db.tournaments.update(tour._id, {
          matches: forfeitMatches,
          updatedAt: new Date().toISOString(),
        });
      }

      const freshTour = (await deps.db.tournaments.findById(tour._id))!;
      if (statusChanged) {
        await syncTournamentFromRegistrations(deps.db, event, freshTour);
      }

      if (triggerCoachVerification) {
        await issueVerificationToken(deps, {
          purpose: 'TEAM_COACH',
          targetId: updatedReg._id,
          email: updatedReg.trainerEmail,
          contextName: `${updatedReg.teamName} (${event.name})`,
        });
      }

      if (refundMarkedProcessed) {
        await logEventActivity(deps.db, {
          eventId: event._id,
          tournamentId: tour._id,
          type: 'REFUND_PROCESSED',
          detail: `${updatedReg.teamName} — ${tour.customName}`,
          actionLink: `/organizer/events/${event._id}/tournaments/${tour._id}`,
        });
      }

      if (statusChanged && body.status) {
        const activityTypeMap: Partial<Record<typeof body.status, ActivityEventType>> =
          {
            CONFIRMED: 'CONFIRMATION_SENT',
            PAID: 'PAYMENT_RECORDED',
            WAITLISTED: 'REGISTRATION_WAITLISTED',
            CANCELLED: 'CANCELLATION_RECEIVED',
            NO_SHOW: 'NO_SHOW_RECORDED',
          };
        const actType = activityTypeMap[body.status];
        if (actType) {
          await logEventActivity(deps.db, {
            eventId: event._id,
            tournamentId: tour._id,
            type: actType,
            detail: `${updatedReg.teamName} — ${tour.customName}`,
            emailSentTo: updatedReg.trainerEmail,
            actionLink: `/organizer/events/${event._id}/tournaments/${tour._id}`,
          });
        }

        await deps.emailService.send(
          buildRegistrationStatusEmail({
            appBaseUrl: deps.config.APP_BASE_URL,
            to: updatedReg.trainerEmail,
            teamName: updatedReg.teamName,
            eventName: event.name,
            tournamentName: tour.customName,
            status: body.status,
            refundRequired: organizerCancelledPaid,
          }),
        );
      }

      if (statusChanged && event.published) {
        await deps.snapshots.publishEvent(event._id);
        await deps.snapshots.publishDirectory();
        if (freshTour.matches.length > 0) {
          await deps.snapshots.publishTournament(freshTour._id);
        }
      }

      return toRegistrationDto(updatedReg, event, tour);
    },
  );

  // PUT /api/organizer/registrations/:registrationId/players (UC-12)
  app.put<{ Params: { registrationId: string } }>(
    '/api/organizer/registrations/:registrationId/players',
    async (request) => {
      const user = await requireVerifiedUser(request, deps);
      const reg = await deps.db.registrations.findById(
        request.params.registrationId,
      );
      if (!reg) {
        throw new ApiError(404, 'NOT_FOUND', 'Anmeldung nicht gefunden.');
      }
      const event = await requireEventOrganizer(deps, reg.eventId, user._id);
      const tour = await deps.db.tournaments.findById(reg.tournamentId);
      if (!tour) {
        throw new ApiError(404, 'NOT_FOUND', 'Turnier nicht gefunden.');
      }
      const body = parseWithSchema(replacePlayersBodySchema, request.body);
      const normalizedPlayers = body.items.map((item) => ({
        ...item,
        id: item.id ?? generateId('pl'),
      }));
      const updated = await savePlayers(deps.db, reg, event, tour, normalizedPlayers);

      await logEventActivity(deps.db, {
        eventId: reg.eventId,
        tournamentId: reg.tournamentId,
        type: 'PLAYER_LIST_UPDATED',
        detail: `${reg.teamName} (durch OK aktualisiert: ${body.items.length} Spieler:innen)`,
        actionLink: `/organizer/events/${reg.eventId}/tournaments/${reg.tournamentId}`,
      });

      return toRegistrationDto(updated, event, tour);
    },
  );

  // =========================================================================
  // GROUPS, SCHEDULE, TIEBREAKERS & MATCH OVERRIDES (UC-13..15, 19, 20)
  // =========================================================================

  // PUT /api/organizer/tournaments/:tournamentId/schedule (UC-13)
  app.put<{ Params: { tournamentId: string } }>(
    '/api/organizer/tournaments/:tournamentId/schedule',
    async (request) => {
      const auth = await requireVerifiedAuth(request, deps, 'organizer:draft');
      const user = auth.user;
      const tour = await deps.db.tournaments.findById(
        request.params.tournamentId,
      );
      if (!tour) {
        throw new ApiError(404, 'NOT_FOUND', 'Turnier nicht gefunden.');
      }
      const event = await requireEventOrganizer(deps, tour.eventId, user._id);
      assertDraftAllowedForOAuth(auth.authType, event);
      if (
        event.cancelled ||
        tour.cancelled ||
        tour.registrationStatus === 'CANCELLED'
      ) {
        throw new ApiError(
          409,
          'INVALID_STATE_TRANSITION',
          'Für ein abgesagtes Turnier kann kein Spielplan generiert werden.',
        );
      }
      if (tour.schedulePublished || hasTournamentStarted(tour)) {
        throw new ApiError(
          409,
          'INVALID_STATE_TRANSITION',
          'Der Spielplan kann nach Veröffentlichung oder Turnierbeginn nicht neu generiert werden.',
        );
      }

      const updated = await generateTournamentScheduleDraft(deps.db, event, tour);

      if (event.published && updated.matches.length > 0) {
        await deps.snapshots.publishTournament(updated._id);
      }

      return toOrganizerTournamentDto(updated);
    },
  );

  // PUT /api/organizer/tournaments/:tournamentId/groups (UC-14 Drag & Drop)
  app.put<{ Params: { tournamentId: string } }>(
    '/api/organizer/tournaments/:tournamentId/groups',
    async (request) => {
      const user = await requireVerifiedUser(request, deps);
      const tour = await deps.db.tournaments.findById(
        request.params.tournamentId,
      );
      if (!tour) {
        throw new ApiError(404, 'NOT_FOUND', 'Turnier nicht gefunden.');
      }
      const event = await requireEventOrganizer(deps, tour.eventId, user._id);
      if (
        event.cancelled ||
        tour.cancelled ||
        tour.registrationStatus === 'CANCELLED'
      ) {
        throw new ApiError(
          409,
          'INVALID_STATE_TRANSITION',
          'Für ein abgesagtes Turnier können keine Gruppen geändert werden.',
        );
      }
      if (hasTournamentStarted(tour)) {
        throw new ApiError(
          409,
          'INVALID_STATE_TRANSITION',
          'Die Gruppeneinteilung kann nach Turnierbeginn nicht mehr geändert werden.',
        );
      }

      const body = parseWithSchema(replaceGroupsBodySchema, request.body);
      const activeIds = new Set(tour.teams.map((t) => t.id));
      const seen = new Set<string>();
      for (const g of body.items) {
        for (const tid of g.teamIds) {
          if (!activeIds.has(tid) || seen.has(tid)) {
            throw new ApiError(
              400,
              'VALIDATION_ERROR',
              `Ungültige oder doppelte Team-Zuweisung: ${tid}`,
            );
          }
          seen.add(tid);
        }
      }

      const groupByTeamId = new Map<string, string>();
      for (const g of body.items) {
        for (const tid of g.teamIds) groupByTeamId.set(tid, g.id);
      }
      const nextTeams = tour.teams.map((t) => ({
        ...t,
        groupId: groupByTeamId.get(t.id) ?? '',
      }));

      const anyPopulated = body.items.some((g) => g.teamIds.length >= 2);
      const nextMatches = anyPopulated
        ? generateScheduleForGroups(
            {
              tournamentId: tour._id,
              startTime: tour.startTime || '09:00',
              playTimeMinutes: tour.playTimeMinutes,
              pauseMinutes: tour.pauseMinutes,
              fieldCount: tour.fieldCount,
              playingMode: tour.playingMode,
              includeLowerPlacementGames: tour.includeLowerPlacementGames,
            },
            body.items,
          ).matches
        : [];
      if (event.published && nextMatches.length === 0) {
        throw new ApiError(
          409,
          'INVALID_STATE_TRANSITION',
          'Bei einem veröffentlichten Anlass darf der Spielplan nicht geleert werden.',
        );
      }

      const updated = (await deps.db.tournaments.update(tour._id, {
        teams: nextTeams,
        groups: body.items,
        matches: nextMatches,
        activeRoundIndex: 0,
        updatedAt: new Date().toISOString(),
      }))!;

      if (event.published && updated.matches.length > 0) {
        await deps.snapshots.publishTournament(updated._id);
      }

      return toOrganizerTournamentDto(updated);
    },
  );

  // PATCH /api/organizer/tournaments/:tournamentId/groups/:groupId (UC-19 manual tiebreaker)
  app.patch<{ Params: { tournamentId: string; groupId: string } }>(
    '/api/organizer/tournaments/:tournamentId/groups/:groupId',
    async (request) => {
      const user = await requireVerifiedUser(request, deps);
      const tour = await deps.db.tournaments.findById(
        request.params.tournamentId,
      );
      if (!tour) {
        throw new ApiError(404, 'NOT_FOUND', 'Turnier nicht gefunden.');
      }
      const event = await requireEventOrganizer(deps, tour.eventId, user._id);
      if (
        event.cancelled ||
        tour.cancelled ||
        tour.registrationStatus === 'CANCELLED'
      ) {
        throw new ApiError(
          409,
          'INVALID_STATE_TRANSITION',
          'Für ein abgesagtes Turnier können keine Gruppen geändert werden.',
        );
      }
      const body = parseWithSchema(updateGroupOrderBodySchema, request.body);

      const groupIdx = tour.groups.findIndex(
        (g) => g.id === request.params.groupId,
      );
      if (groupIdx === -1) {
        throw new ApiError(404, 'NOT_FOUND', 'Gruppe nicht gefunden.');
      }

      const nextGroups = tour.groups.map((g, idx) =>
        idx === groupIdx ? { ...g, manualRankOrder: body.manualRankOrder } : g,
      );
      const updated = (await deps.db.tournaments.update(tour._id, {
        groups: nextGroups,
        updatedAt: new Date().toISOString(),
      }))!;

      if (event.published && updated.matches.length > 0) {
        await deps.snapshots.publishTournament(updated._id);
      }

      return toOrganizerTournamentDto(updated);
    },
  );

  // PUT /api/organizer/tournaments/:tournamentId/schedule/publication (UC-15)
  app.put<{ Params: { tournamentId: string } }>(
    '/api/organizer/tournaments/:tournamentId/schedule/publication',
    async (request) => {
      const user = await requireVerifiedUser(request, deps);
      const tour = await deps.db.tournaments.findById(
        request.params.tournamentId,
      );
      if (!tour) {
        throw new ApiError(404, 'NOT_FOUND', 'Turnier nicht gefunden.');
      }
      const event = await requireEventOrganizer(deps, tour.eventId, user._id);
      if (
        event.cancelled ||
        tour.cancelled ||
        tour.registrationStatus === 'CANCELLED'
      ) {
        throw new ApiError(
          409,
          'INVALID_STATE_TRANSITION',
          'Ein abgesagtes Turnier kann nicht veröffentlicht werden.',
        );
      }
      if (tour.matches.length === 0) {
        throw new ApiError(
          409,
          'INVALID_STATE_TRANSITION',
          'Bitte erstelle zuerst Gruppen & Spielplan vor der Veröffentlichung.',
        );
      }

      const draft: TournamentDoc = {
        ...tour,
        schedulePublished: true,
        registrationOpen: false,
      };
      const nextStatus = deriveStatusForDoc(event, draft);

      const updated = (await deps.db.tournaments.update(tour._id, {
        schedulePublished: true,
        registrationOpen: false,
        registrationStatus: nextStatus,
        updatedAt: new Date().toISOString(),
      }))!;

      await logEventActivity(deps.db, {
        eventId: event._id,
        tournamentId: tour._id,
        type: 'SCHEDULE_PUBLISHED',
        detail: `${tour.customName} — Spielplan & Live-Link veröffentlicht`,
        actionLink: `/organizer/events/${event._id}/tournaments/${tour._id}`,
      });

      if (event.published) {
        await Promise.all([
          deps.snapshots.publishTournament(updated._id),
          deps.snapshots.publishEvent(event._id),
          deps.snapshots.publishDirectory(),
        ]);
      }

      return toOrganizerTournamentDto(updated);
    },
  );

  // PATCH /api/organizer/tournaments/:tournamentId/matches/:matchId (UI-20 organizer override + single-match forfeit)
  app.patch<{ Params: { tournamentId: string; matchId: string } }>(
    '/api/organizer/tournaments/:tournamentId/matches/:matchId',
    async (request) => {
      const user = await requireVerifiedUser(request, deps);
      const tour = await deps.db.tournaments.findById(
        request.params.tournamentId,
      );
      if (!tour) {
        throw new ApiError(404, 'NOT_FOUND', 'Turnier nicht gefunden.');
      }
      const event = await requireEventOrganizer(deps, tour.eventId, user._id);
      const body = parseWithSchema(organizerMatchUpdateBodySchema, request.body);

      if (
        event.cancelled ||
        tour.cancelled ||
        tour.registrationStatus === 'CANCELLED'
      ) {
        throw new ApiError(
          409,
          'INVALID_STATE_TRANSITION',
          'Resultate eines abgesagten Turniers können nicht bearbeitet werden.',
        );
      }
      if (!canOrganizerForfeitMatch(tour)) {
        throw new ApiError(
          409,
          'INVALID_STATE_TRANSITION',
          'Spielresultate und Forfaits können erst nach Veröffentlichung des Spielplans bearbeitet werden.',
        );
      }
      if (!body.forfeitedSide && !canOrganizerModifyMatchResults(tour)) {
        throw new ApiError(
          409,
          'INVALID_STATE_TRANSITION',
          'Resultate können erst bearbeitet werden, nachdem das Turnier gestartet wurde.',
        );
      }

      const match = tour.matches.find((m) => m.id === request.params.matchId);
      if (!match) {
        throw new ApiError(404, 'NOT_FOUND', 'Spiel nicht gefunden.');
      }

      let nextMatch = match;
      if (body.forfeitedSide) {
        nextMatch = applyForfeitScore(
          match,
          body.forfeitedSide,
          tour.rules.forfeitScore,
        );
      } else {
        const nextRegular =
          body.regularScore !== undefined
            ? body.regularScore
            : match.regularScore;
        const nextPenalty =
          body.penaltyScore === null
            ? undefined
            : body.penaltyScore !== undefined
              ? body.penaltyScore
              : nextRegular && nextRegular.home !== nextRegular.away
                ? undefined
                : match.penaltyScore;
        const nextStatus = body.status ?? match.status;
        nextMatch = {
          ...match,
          status: nextStatus,
          regularScore: nextRegular,
          penaltyScore: nextPenalty,
          forfeitedSide:
            nextStatus === 'FORFEITED' ? match.forfeitedSide : undefined,
        };
        if (nextStatus === 'FINISHED' && !canFinishMatch(nextMatch)) {
          throw new ApiError(
            409,
            'PENALTY_SCORE_REQUIRED',
            'Unentschieden in Final-/Platzierungsspiel: Bitte eindeutiges Penalty-Resultat erfassen.',
          );
        }
      }

      const nextMatches = tour.matches.map((m) =>
        m.id === match.id ? nextMatch : m,
      );
      const draft: TournamentDoc = { ...tour, matches: nextMatches };
      const nextRegStatus = deriveStatusForDoc(event, draft);

      const updated = (await deps.db.tournaments.update(tour._id, {
        matches: nextMatches,
        registrationStatus: nextRegStatus,
        updatedAt: new Date().toISOString(),
      }))!;

      if (event.published && updated.matches.length > 0) {
        await deps.snapshots.publishTournament(updated._id);
        if (nextRegStatus !== tour.registrationStatus) {
          await deps.snapshots.publishEvent(event._id);
          await deps.snapshots.publishDirectory();
        }
      }

      return toOrganizerTournamentDto(updated);
    },
  );
}
