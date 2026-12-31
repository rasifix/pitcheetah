import type { FastifyInstance } from 'fastify';
import {
  computeRemainingShiftSpots,
  computeShiftCoverageSummary,
  computeShiftHoldExpiresAt,
  confirmMyShiftInputSchema,
  createShiftsInputSchema,
  directAssignVolunteerInputSchema,
  findOverlappingShiftIds,
  isShiftAssignmentActive,
  isValidShiftTimeWindow,
  shiftTaskInputSchema,
  sortShiftsChronologically,
  updateShiftInputSchema,
  updateShiftPlanInputSchema,
  updateShiftTaskInputSchema,
  volunteerPersonalShiftConfirmInputSchema,
  volunteerSignupInputSchema,
  volunteerTokenInputSchema,
} from '@pitcheetah/shared';
import type {
  OrganizerEventShiftPlan,
  OrganizerShift,
  ShiftAssignment,
  ShiftTask,
  VolunteerBoardShift,
  VolunteerBoardTask,
  VolunteerEventMeta,
  VolunteerLinkedTournamentInfo,
  VolunteerPersonalShiftItem,
  VolunteerPersonalShiftsView,
  VolunteerShiftBoard,
  VolunteerSignupResult,
  VolunteerVerificationResult,
} from '@pitcheetah/shared';
import type {
  ApiDatabase,
  EventDoc,
  EventShiftConfigDoc,
  ShiftAssignmentDoc,
  ShiftDoc,
  ShiftTaskDoc,
  TournamentDoc,
  VolunteerAccessTokenDoc,
} from '../db/types.js';
import { ApiError, parseWithSchema } from '../lib/errors.js';
import { limitVolunteerAccess, reserveSecurityEmail } from '../lib/rateLimits.js';
import { generateId, generateOpaqueToken, hashToken } from '../lib/security.js';
import { logEventActivity } from '../services/domainSync.js';
import type { RouteDeps } from '../services/domainSync.js';
import {
  buildVolunteerAssignedEmail,
  buildVolunteerConfirmedEmail,
  buildVolunteerShiftRemovedEmail,
  buildVolunteerShiftUpdatedEmail,
  buildVolunteerVerificationEmail,
} from '../services/email.js';
import type { VolunteerEmailShiftDetail } from '../services/email.js';
import { getOptionalVerifiedUser, requireVerifiedUser } from './identity.js';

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
    throw new ApiError(
      403,
      'FORBIDDEN',
      'Du hast keine Organisator-Berechtigung für diesen Anlass.',
    );
  }
  return event;
}

function getEffectiveEventContactEmail(event: EventDoc): string | undefined {
  if (event.contactEmailVerified) return event.contactEmail;
  return event.lastVerifiedContactEmail;
}

function toVolunteerEventMeta(event: EventDoc): VolunteerEventMeta {
  const contactEmail = getEffectiveEventContactEmail(event);
  return {
    id: event._id,
    name: event.name,
    clubName: event.clubName,
    venue: event.venue,
    ...(contactEmail ? { contactEmail } : {}),
    startDate: event.startDate,
    endDate: event.endDate,
    tournamentDays: event.tournamentDays,
  };
}

function toLinkedTournamentInfo(
  tour: TournamentDoc | undefined,
): VolunteerLinkedTournamentInfo | undefined {
  if (!tour) return undefined;
  return {
    id: tour._id,
    customName: tour.customName,
    sfvCategory: tour.sfvCategory,
    strengthLevels: tour.strengthLevels,
    fieldCount: tour.fieldCount,
    schedulePublished: tour.schedulePublished,
  };
}

function toShiftTaskDto(doc: ShiftTaskDoc): ShiftTask {
  return {
    id: doc._id,
    eventId: doc.eventId,
    title: doc.title,
    ...(doc.category ? { category: doc.category } : {}),
    ...(doc.location ? { location: doc.location } : {}),
    ...(doc.instructions ? { instructions: doc.instructions } : {}),
    ...(doc.contact ? { contact: doc.contact } : {}),
    assignmentMode: doc.assignmentMode,
    defaultArrivalOffsetMinutes: doc.defaultArrivalOffsetMinutes,
    sortOrder: doc.sortOrder,
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
  };
}

function toShiftAssignmentDto(doc: ShiftAssignmentDoc): ShiftAssignment {
  return {
    id: doc._id,
    eventId: doc.eventId,
    taskId: doc.taskId,
    shiftId: doc.shiftId,
    volunteerName: doc.volunteerName,
    volunteerEmail: doc.volunteerEmail,
    ...(doc.volunteerPhone ? { volunteerPhone: doc.volunteerPhone } : {}),
    ...(doc.clubTeamAffiliation
      ? { clubTeamAffiliation: doc.clubTeamAffiliation }
      : {}),
    source: doc.source,
    status: doc.status,
    ...(doc.expiresAt ? { expiresAt: doc.expiresAt } : {}),
    ...(doc.confirmedAt ? { confirmedAt: doc.confirmedAt } : {}),
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
  };
}

function toOrganizerShiftDto(
  doc: ShiftDoc,
  assignments: ShiftAssignmentDoc[],
  nowIso: string,
): OrganizerShift {
  const active = assignments
    .filter((a) => isShiftAssignmentActive(a, nowIso))
    .map(toShiftAssignmentDto);
  return {
    id: doc._id,
    eventId: doc.eventId,
    taskId: doc.taskId,
    date: doc.date,
    startTime: doc.startTime,
    endTime: doc.endTime,
    arrivalTime: doc.arrivalTime,
    headcountNeeded: doc.headcountNeeded,
    ...(doc.tournamentId ? { tournamentId: doc.tournamentId } : {}),
    ...(doc.note ? { note: doc.note } : {}),
    assignments: active,
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
  };
}

async function ensureShiftConfig(
  db: ApiDatabase,
  eventId: string,
  nowIso: string = new Date().toISOString(),
): Promise<EventShiftConfigDoc> {
  const existing = await db.eventShiftConfigs.findByEventId(eventId);
  if (existing) return existing;
  const token = generateOpaqueToken();
  const doc: EventShiftConfigDoc = {
    _id: eventId,
    eventId,
    shiftSignupOpen: false,
    shiftSignupToken: token,
    shiftSignupTokenHash: hashToken(token),
    createdAt: nowIso,
    updatedAt: nowIso,
  };
  await db.eventShiftConfigs.upsert(doc);
  return doc;
}

async function ensureVolunteerAccessToken(
  db: ApiDatabase,
  eventId: string,
  email: string,
  nowIso: string,
): Promise<VolunteerAccessTokenDoc> {
  const norm = email.trim().toLowerCase();
  const existing = await db.volunteerAccessTokens.findByEventAndEmail(eventId, norm);
  if (existing) return existing;
  const rawToken = generateOpaqueToken();
  const doc: VolunteerAccessTokenDoc = {
    _id: generateId('vat'),
    eventId,
    email: norm,
    token: rawToken,
    tokenHash: hashToken(rawToken),
    createdAt: nowIso,
  };
  await db.volunteerAccessTokens.insert(doc);
  return doc;
}

function toEmailShiftDetail(
  assignmentId: string,
  shift: ShiftDoc,
  task: ShiftTaskDoc,
  tournament?: TournamentDoc,
): VolunteerEmailShiftDetail {
  return {
    uid: assignmentId,
    taskTitle: task.title,
    date: shift.date,
    arrivalTime: shift.arrivalTime,
    startTime: shift.startTime,
    endTime: shift.endTime,
    ...(task.location ? { location: task.location } : {}),
    ...(task.instructions ? { instructions: task.instructions } : {}),
    ...(shift.note ? { note: shift.note } : {}),
    ...(task.contact ? { contact: task.contact } : {}),
    ...(tournament ? { linkedTournamentLabel: tournament.customName } : {}),
  };
}

function parseQueryNotifyFlag(raw: unknown): boolean {
  if (raw === false || raw === 'false' || raw === '0') return false;
  return true;
}

async function buildOrganizerShiftPlan(
  db: ApiDatabase,
  eventId: string,
  nowIso: string = new Date().toISOString(),
): Promise<OrganizerEventShiftPlan> {
  await db.shiftAssignments.deleteExpiredPending(nowIso);
  const [config, taskDocs, shiftDocs, assignmentDocs] = await Promise.all([
    ensureShiftConfig(db, eventId, nowIso),
    db.shiftTasks.listByEventId(eventId),
    db.shifts.listByEventId(eventId),
    db.shiftAssignments.listByEventId(eventId),
  ]);

  const assignmentsByShift = new Map<string, ShiftAssignmentDoc[]>();
  for (const a of assignmentDocs) {
    if (!isShiftAssignmentActive(a, nowIso)) continue;
    const list = assignmentsByShift.get(a.shiftId) ?? [];
    list.push(a);
    assignmentsByShift.set(a.shiftId, list);
  }

  const tasks = taskDocs.map(toShiftTaskDto);
  const shifts = sortShiftsChronologically(
    shiftDocs.map((s) =>
      toOrganizerShiftDto(s, assignmentsByShift.get(s._id) ?? [], nowIso),
    ),
  );
  const summary = computeShiftCoverageSummary(tasks, shifts, nowIso);

  return {
    config: {
      eventId: config.eventId,
      shiftSignupOpen: config.shiftSignupOpen,
      shiftSignupToken: config.shiftSignupToken,
      ...(config.volunteersPurgedAt
        ? { volunteersPurgedAt: config.volunteersPurgedAt }
        : {}),
    },
    tasks,
    shifts,
    summary,
  };
}

async function buildPersonalShiftsView(
  db: ApiDatabase,
  event: EventDoc,
  email: string,
): Promise<VolunteerPersonalShiftsView> {
  const [assignmentDocs, taskDocs, shiftDocs, tourDocs] = await Promise.all([
    db.shiftAssignments.listByEventAndEmail(event._id, email),
    db.shiftTasks.listByEventId(event._id),
    db.shifts.listByEventId(event._id),
    db.tournaments.listByEventId(event._id),
  ]);

  const tasksById = new Map(taskDocs.map((t) => [t._id, t]));
  const shiftsById = new Map(shiftDocs.map((s) => [s._id, s]));
  const toursById = new Map(tourDocs.map((t) => [t._id, t]));

  const confirmedOrAssigned = assignmentDocs.filter(
    (a): a is ShiftAssignmentDoc & { status: 'ASSIGNED' | 'CONFIRMED' } =>
      a.status === 'ASSIGNED' || a.status === 'CONFIRMED',
  );

  const items: VolunteerPersonalShiftItem[] = [];
  for (const a of confirmedOrAssigned) {
    const shift = shiftsById.get(a.shiftId);
    const task = tasksById.get(a.taskId);
    if (!shift || !task) continue;
    const linkedTournament = shift.tournamentId
      ? toLinkedTournamentInfo(toursById.get(shift.tournamentId))
      : undefined;
    items.push({
      assignmentId: a._id,
      shiftId: shift._id,
      taskId: task._id,
      taskTitle: task.title,
      ...(task.category ? { category: task.category } : {}),
      date: shift.date,
      arrivalTime: shift.arrivalTime,
      startTime: shift.startTime,
      endTime: shift.endTime,
      ...(task.location ? { location: task.location } : {}),
      ...(task.instructions ? { instructions: task.instructions } : {}),
      ...(shift.note ? { note: shift.note } : {}),
      ...(task.contact ? { contact: task.contact } : {}),
      ...(linkedTournament ? { linkedTournament } : {}),
      status: a.status,
      ...(a.confirmedAt ? { confirmedAt: a.confirmedAt } : {}),
    });
  }

  const volunteerName =
    confirmedOrAssigned[confirmedOrAssigned.length - 1]?.volunteerName ?? email;

  return {
    event: toVolunteerEventMeta(event),
    volunteerName,
    shifts: sortShiftsChronologically(items),
  };
}

async function notifyAffectedVolunteersOfUpdate(
  deps: RouteDeps,
  event: EventDoc,
  affectedAssignments: ShiftAssignmentDoc[],
  shiftsById: Map<string, ShiftDoc>,
  tasksById: Map<string, ShiftTaskDoc>,
  toursById: Map<string, TournamentDoc>,
  nowIso: string,
): Promise<number> {
  const active = affectedAssignments.filter(
    (a) => a.status === 'ASSIGNED' || a.status === 'CONFIRMED',
  );
  if (active.length === 0) return 0;

  const byEmail = new Map<string, ShiftAssignmentDoc[]>();
  for (const a of active) {
    const list = byEmail.get(a.volunteerEmail) ?? [];
    list.push(a);
    byEmail.set(a.volunteerEmail, list);
  }

  let notifiedCount = 0;
  for (const [email, list] of byEmail) {
    const details: VolunteerEmailShiftDetail[] = [];
    for (const a of list) {
      const shift = shiftsById.get(a.shiftId);
      const task = tasksById.get(a.taskId);
      if (!shift || !task) continue;
      details.push(
        toEmailShiftDetail(
          a._id,
          shift,
          task,
          shift.tournamentId ? toursById.get(shift.tournamentId) : undefined,
        ),
      );
    }
    if (details.length === 0) continue;
    const accessToken = await ensureVolunteerAccessToken(
      deps.db,
      event._id,
      email,
      nowIso,
    );
    try {
      await deps.emailService.send(
        buildVolunteerShiftUpdatedEmail({
          appBaseUrl: deps.config.APP_BASE_URL,
          to: email,
          volunteerName: list[0]!.volunteerName,
          eventName: event.name,
          venue: event.venue,
          organizerContactEmail: getEffectiveEventContactEmail(event),
          personalAccessToken: accessToken.token,
          shifts: sortShiftsChronologically(details),
        }),
      );
      notifiedCount += 1;
    } catch {
      // Best-effort notification on organizer edit; do not roll back saved shift edit.
    }
  }
  return notifiedCount;
}

export async function registerShiftRoutes(
  app: FastifyInstance,
  deps: RouteDeps,
): Promise<void> {
  // =========================================================================
  // ORGANIZER SHIFT PLAN MANAGEMENT (UC-22, UC-23, UC-25, UI-16)
  // =========================================================================

  // GET /api/organizer/events/:eventId/shift-plan
  app.get<{ Params: { eventId: string } }>(
    '/api/organizer/events/:eventId/shift-plan',
    async (request) => {
      const user = await requireVerifiedUser(request, deps);
      const event = await requireEventOrganizer(deps, request.params.eventId, user._id);
      return buildOrganizerShiftPlan(deps.db, event._id);
    },
  );

  // PATCH /api/organizer/events/:eventId/shift-plan
  app.patch<{ Params: { eventId: string } }>(
    '/api/organizer/events/:eventId/shift-plan',
    async (request) => {
      const user = await requireVerifiedUser(request, deps);
      const event = await requireEventOrganizer(deps, request.params.eventId, user._id);
      const body = parseWithSchema(updateShiftPlanInputSchema, request.body);
      const nowIso = new Date().toISOString();
      const config = await ensureShiftConfig(deps.db, event._id, nowIso);

      if (body.shiftSignupOpen && config.volunteersPurgedAt) {
        throw new ApiError(
          409,
          'INVALID_STATE_TRANSITION',
          'Die Helferdaten für diesen Anlass wurden bereits gelöscht. Neue Anmeldungen sind nicht mehr möglich.',
        );
      }

      await deps.db.eventShiftConfigs.update(event._id, {
        shiftSignupOpen: body.shiftSignupOpen,
        updatedAt: nowIso,
      });

      await logEventActivity(deps.db, {
        eventId: event._id,
        type: 'SHIFT_SIGNUP_TOGGLED',
        detail: body.shiftSignupOpen
          ? 'Helfer-Selbstanmeldung geöffnet.'
          : 'Helfer-Selbstanmeldung geschlossen.',
      });

      return buildOrganizerShiftPlan(deps.db, event._id, nowIso);
    },
  );

  // PUT /api/organizer/events/:eventId/shift-plan/signup-token
  app.put<{ Params: { eventId: string } }>(
    '/api/organizer/events/:eventId/shift-plan/signup-token',
    async (request) => {
      const user = await requireVerifiedUser(request, deps);
      const event = await requireEventOrganizer(deps, request.params.eventId, user._id);
      const nowIso = new Date().toISOString();
      const config = await ensureShiftConfig(deps.db, event._id, nowIso);
      if (config.volunteersPurgedAt) {
        throw new ApiError(
          409,
          'INVALID_STATE_TRANSITION',
          'Die Helferdaten für diesen Anlass wurden bereits gelöscht.',
        );
      }
      const nextToken = generateOpaqueToken();
      await deps.db.eventShiftConfigs.update(event._id, {
        shiftSignupToken: nextToken,
        shiftSignupTokenHash: hashToken(nextToken),
        updatedAt: nowIso,
      });

      await logEventActivity(deps.db, {
        eventId: event._id,
        type: 'SHIFT_SIGNUP_TOGGLED',
        detail: 'Ungelisteter Helfer-Anmeldelink wurde neu generiert.',
      });

      return { shiftSignupToken: nextToken };
    },
  );

  // DELETE /api/organizer/events/:eventId/shift-plan/volunteers
  app.delete<{ Params: { eventId: string } }>(
    '/api/organizer/events/:eventId/shift-plan/volunteers',
    async (request, reply) => {
      const user = await requireVerifiedUser(request, deps);
      const event = await requireEventOrganizer(deps, request.params.eventId, user._id);
      const nowIso = new Date().toISOString();
      const config = await ensureShiftConfig(deps.db, event._id, nowIso);

      await Promise.all([
        deps.db.shiftAssignments.deleteByEventId(event._id),
        deps.db.volunteerAccessTokens.deleteByEventId(event._id),
      ]);

      const purgedAt = config.volunteersPurgedAt ?? nowIso;
      await deps.db.eventShiftConfigs.update(event._id, {
        shiftSignupOpen: false,
        volunteersPurgedAt: purgedAt,
        updatedAt: nowIso,
      });

      if (!config.volunteersPurgedAt) {
        await logEventActivity(deps.db, {
          eventId: event._id,
          type: 'SHIFT_DATA_PURGED',
          detail: 'Alle personenbezogenen Helferdaten wurden manuell gelöscht.',
        });
      }

      return reply.code(204).send();
    },
  );

  // POST /api/organizer/events/:eventId/shift-tasks
  app.post<{ Params: { eventId: string } }>(
    '/api/organizer/events/:eventId/shift-tasks',
    async (request, reply) => {
      const user = await requireVerifiedUser(request, deps);
      const event = await requireEventOrganizer(deps, request.params.eventId, user._id);
      const body = parseWithSchema(shiftTaskInputSchema, request.body);
      const nowIso = new Date().toISOString();
      await ensureShiftConfig(deps.db, event._id, nowIso);

      const existingTasks = await deps.db.shiftTasks.listByEventId(event._id);
      const maxSort = existingTasks.reduce(
        (acc, t) => Math.max(acc, t.sortOrder),
        -1,
      );

      const doc: ShiftTaskDoc = {
        _id: generateId('st'),
        eventId: event._id,
        title: body.title,
        ...(body.category ? { category: body.category } : {}),
        ...(body.location ? { location: body.location } : {}),
        ...(body.instructions ? { instructions: body.instructions } : {}),
        ...(body.contact ? { contact: body.contact } : {}),
        assignmentMode: body.assignmentMode,
        defaultArrivalOffsetMinutes: body.defaultArrivalOffsetMinutes,
        sortOrder: maxSort + 1,
        createdAt: nowIso,
        updatedAt: nowIso,
      };
      await deps.db.shiftTasks.insert(doc);

      reply.header(
        'Location',
        `/api/organizer/events/${event._id}/shift-tasks/${doc._id}`,
      );
      return reply.code(201).send(toShiftTaskDto(doc));
    },
  );

  // PATCH /api/organizer/events/:eventId/shift-tasks/:taskId
  app.patch<{ Params: { eventId: string; taskId: string } }>(
    '/api/organizer/events/:eventId/shift-tasks/:taskId',
    async (request) => {
      const user = await requireVerifiedUser(request, deps);
      const event = await requireEventOrganizer(deps, request.params.eventId, user._id);
      const existing = await deps.db.shiftTasks.findById(request.params.taskId);
      if (!existing || existing.eventId !== event._id) {
        throw new ApiError(404, 'NOT_FOUND', 'Aufgabe nicht gefunden.');
      }

      const body = parseWithSchema(updateShiftTaskInputSchema, request.body);
      const nowIso = new Date().toISOString();

      const patch: Partial<Omit<ShiftTaskDoc, '_id'>> = { updatedAt: nowIso };
      if (body.title !== undefined) patch.title = body.title;
      if (body.category !== undefined) {
        patch.category = body.category === null ? undefined : body.category;
      }
      if (body.location !== undefined) {
        patch.location =
          body.location === null || body.location.length === 0
            ? undefined
            : body.location;
      }
      if (body.instructions !== undefined) {
        patch.instructions =
          body.instructions === null || body.instructions.length === 0
            ? undefined
            : body.instructions;
      }
      if (body.contact !== undefined) {
        patch.contact = body.contact === null ? undefined : body.contact;
      }
      if (body.assignmentMode !== undefined) {
        patch.assignmentMode = body.assignmentMode;
      }
      if (body.defaultArrivalOffsetMinutes !== undefined) {
        patch.defaultArrivalOffsetMinutes = body.defaultArrivalOffsetMinutes;
      }

      const updated = await deps.db.shiftTasks.update(existing._id, patch);
      if (!updated) {
        throw new ApiError(404, 'NOT_FOUND', 'Aufgabe nicht gefunden.');
      }

      const volunteerDetailsChanged =
        updated.title !== existing.title ||
        updated.location !== existing.location ||
        updated.instructions !== existing.instructions ||
        JSON.stringify(updated.contact ?? null) !==
          JSON.stringify(existing.contact ?? null);

      let notifiedCount = 0;
      const shouldNotify = body.notifyVolunteers ?? volunteerDetailsChanged;
      if (shouldNotify && volunteerDetailsChanged) {
        const [assignments, shifts, tours] = await Promise.all([
          deps.db.shiftAssignments.listByTaskId(updated._id),
          deps.db.shifts.listByTaskId(updated._id),
          deps.db.tournaments.listByEventId(event._id),
        ]);
        notifiedCount = await notifyAffectedVolunteersOfUpdate(
          deps,
          event,
          assignments,
          new Map(shifts.map((s) => [s._id, s])),
          new Map([[updated._id, updated]]),
          new Map(tours.map((t) => [t._id, t])),
          nowIso,
        );
      }

      return { task: toShiftTaskDto(updated), notifiedCount };
    },
  );

  // DELETE /api/organizer/events/:eventId/shift-tasks/:taskId
  app.delete<{
    Params: { eventId: string; taskId: string };
    Querystring: { notifyVolunteers?: string };
  }>(
    '/api/organizer/events/:eventId/shift-tasks/:taskId',
    async (request, reply) => {
      const user = await requireVerifiedUser(request, deps);
      const event = await requireEventOrganizer(deps, request.params.eventId, user._id);
      const task = await deps.db.shiftTasks.findById(request.params.taskId);
      if (!task || task.eventId !== event._id) {
        throw new ApiError(404, 'NOT_FOUND', 'Aufgabe nicht gefunden.');
      }

      const notify = parseQueryNotifyFlag(request.query?.notifyVolunteers);
      const [shifts, assignments] = await Promise.all([
        deps.db.shifts.listByTaskId(task._id),
        deps.db.shiftAssignments.listByTaskId(task._id),
      ]);
      const shiftsById = new Map(shifts.map((s) => [s._id, s]));

      await deps.db.shiftAssignments.deleteByTaskId(task._id);
      await deps.db.shifts.deleteByTaskId(task._id);
      await deps.db.shiftTasks.delete(task._id);

      if (notify) {
        const contactEmail = getEffectiveEventContactEmail(event);
        for (const a of assignments) {
          if (a.status !== 'ASSIGNED' && a.status !== 'CONFIRMED') continue;
          const shift = shiftsById.get(a.shiftId);
          if (!shift) continue;
          try {
            await deps.emailService.send(
              buildVolunteerShiftRemovedEmail({
                to: a.volunteerEmail,
                volunteerName: a.volunteerName,
                eventName: event.name,
                taskTitle: task.title,
                date: shift.date,
                startTime: shift.startTime,
                endTime: shift.endTime,
                reason: 'SHIFT_DELETED',
                organizerContactEmail: contactEmail,
              }),
            );
          } catch {
            // Best-effort notice
          }
        }
      }

      return reply.code(204).send();
    },
  );

  // POST /api/organizer/events/:eventId/shifts
  app.post<{ Params: { eventId: string } }>(
    '/api/organizer/events/:eventId/shifts',
    async (request, reply) => {
      const user = await requireVerifiedUser(request, deps);
      const event = await requireEventOrganizer(deps, request.params.eventId, user._id);
      const body = parseWithSchema(createShiftsInputSchema, request.body);

      const task = await deps.db.shiftTasks.findById(body.taskId);
      if (!task || task.eventId !== event._id) {
        throw new ApiError(404, 'NOT_FOUND', 'Aufgabe nicht gefunden.');
      }

      const eventTours = await deps.db.tournaments.listByEventId(event._id);
      const validTourIds = new Set(eventTours.map((t) => t._id));
      for (const item of body.shifts) {
        if (item.tournamentId && !validTourIds.has(item.tournamentId)) {
          throw new ApiError(
            400,
            'VALIDATION_ERROR',
            'Verknüpftes Turnier gehört nicht zu diesem Anlass.',
          );
        }
      }

      const nowIso = new Date().toISOString();
      const docs: ShiftDoc[] = body.shifts.map((item) => ({
        _id: generateId('sh'),
        eventId: event._id,
        taskId: task._id,
        date: item.date,
        startTime: item.startTime,
        endTime: item.endTime,
        arrivalTime: item.arrivalTime,
        headcountNeeded: item.headcountNeeded,
        ...(item.tournamentId ? { tournamentId: item.tournamentId } : {}),
        ...(item.note ? { note: item.note } : {}),
        createdAt: nowIso,
        updatedAt: nowIso,
      }));
      await deps.db.shifts.insertMany(docs);

      return reply.code(201).send({
        items: sortShiftsChronologically(
          docs.map((d) => toOrganizerShiftDto(d, [], nowIso)),
        ),
      });
    },
  );

  // PATCH /api/organizer/events/:eventId/shifts/:shiftId
  app.patch<{ Params: { eventId: string; shiftId: string } }>(
    '/api/organizer/events/:eventId/shifts/:shiftId',
    async (request) => {
      const user = await requireVerifiedUser(request, deps);
      const event = await requireEventOrganizer(deps, request.params.eventId, user._id);
      const existing = await deps.db.shifts.findById(request.params.shiftId);
      if (!existing || existing.eventId !== event._id) {
        throw new ApiError(404, 'NOT_FOUND', 'Schicht nicht gefunden.');
      }

      const body = parseWithSchema(updateShiftInputSchema, request.body);
      const nowIso = new Date().toISOString();
      await deps.db.shiftAssignments.deleteExpiredPending(nowIso);

      const nextArrival = body.arrivalTime ?? existing.arrivalTime;
      const nextStart = body.startTime ?? existing.startTime;
      const nextEnd = body.endTime ?? existing.endTime;
      if (!isValidShiftTimeWindow(nextArrival, nextStart, nextEnd)) {
        throw new ApiError(
          400,
          'VALIDATION_ERROR',
          'Eintreffzeit darf nicht nach der Startzeit liegen und die Endzeit muss nach der Startzeit liegen.',
        );
      }

      if (body.tournamentId !== undefined && body.tournamentId !== null) {
        const tour = await deps.db.tournaments.findById(body.tournamentId);
        if (!tour || tour.eventId !== event._id) {
          throw new ApiError(
            400,
            'VALIDATION_ERROR',
            'Verknüpftes Turnier gehört nicht zu diesem Anlass.',
          );
        }
      }

      const currentAssignments = (
        await deps.db.shiftAssignments.listByShiftId(existing._id)
      ).filter((a) => isShiftAssignmentActive(a, nowIso));

      if (
        body.headcountNeeded !== undefined &&
        body.headcountNeeded < currentAssignments.length
      ) {
        throw new ApiError(
          409,
          'SHIFT_CAPACITY_CONFLICT',
          `Anzahl Helfer kann nicht unter die aktuell besetzten Plätze (${currentAssignments.length}) reduziert werden.`,
          { activeAssignmentsCount: currentAssignments.length },
        );
      }

      const patch: Partial<Omit<ShiftDoc, '_id'>> = { updatedAt: nowIso };
      if (body.date !== undefined) patch.date = body.date;
      if (body.startTime !== undefined) patch.startTime = body.startTime;
      if (body.endTime !== undefined) patch.endTime = body.endTime;
      if (body.arrivalTime !== undefined) patch.arrivalTime = body.arrivalTime;
      if (body.headcountNeeded !== undefined) {
        patch.headcountNeeded = body.headcountNeeded;
      }
      if (body.tournamentId !== undefined) {
        patch.tournamentId =
          body.tournamentId === null ? undefined : body.tournamentId;
      }
      if (body.note !== undefined) {
        patch.note =
          body.note === null || body.note.length === 0 ? undefined : body.note;
      }

      const updated = await deps.db.shifts.update(existing._id, patch);
      if (!updated) {
        throw new ApiError(404, 'NOT_FOUND', 'Schicht nicht gefunden.');
      }

      const detailsChanged =
        updated.date !== existing.date ||
        updated.startTime !== existing.startTime ||
        updated.endTime !== existing.endTime ||
        updated.arrivalTime !== existing.arrivalTime ||
        updated.note !== existing.note ||
        updated.tournamentId !== existing.tournamentId;

      let notifiedCount = 0;
      const shouldNotify = body.notifyVolunteers ?? detailsChanged;
      if (shouldNotify && detailsChanged) {
        const [task, tours] = await Promise.all([
          deps.db.shiftTasks.findById(updated.taskId),
          deps.db.tournaments.listByEventId(event._id),
        ]);
        if (task) {
          notifiedCount = await notifyAffectedVolunteersOfUpdate(
            deps,
            event,
            currentAssignments,
            new Map([[updated._id, updated]]),
            new Map([[task._id, task]]),
            new Map(tours.map((t) => [t._id, t])),
            nowIso,
          );
        }
      }

      return {
        shift: toOrganizerShiftDto(updated, currentAssignments, nowIso),
        notifiedCount,
      };
    },
  );

  // DELETE /api/organizer/events/:eventId/shifts/:shiftId
  app.delete<{
    Params: { eventId: string; shiftId: string };
    Querystring: { notifyVolunteers?: string };
  }>(
    '/api/organizer/events/:eventId/shifts/:shiftId',
    async (request, reply) => {
      const user = await requireVerifiedUser(request, deps);
      const event = await requireEventOrganizer(deps, request.params.eventId, user._id);
      const shift = await deps.db.shifts.findById(request.params.shiftId);
      if (!shift || shift.eventId !== event._id) {
        throw new ApiError(404, 'NOT_FOUND', 'Schicht nicht gefunden.');
      }

      const notify = parseQueryNotifyFlag(request.query?.notifyVolunteers);
      const [task, assignments] = await Promise.all([
        deps.db.shiftTasks.findById(shift.taskId),
        deps.db.shiftAssignments.listByShiftId(shift._id),
      ]);

      await deps.db.shiftAssignments.deleteByShiftId(shift._id);
      await deps.db.shifts.delete(shift._id);

      if (notify && task) {
        const contactEmail = getEffectiveEventContactEmail(event);
        for (const a of assignments) {
          if (a.status !== 'ASSIGNED' && a.status !== 'CONFIRMED') continue;
          try {
            await deps.emailService.send(
              buildVolunteerShiftRemovedEmail({
                to: a.volunteerEmail,
                volunteerName: a.volunteerName,
                eventName: event.name,
                taskTitle: task.title,
                date: shift.date,
                startTime: shift.startTime,
                endTime: shift.endTime,
                reason: 'SHIFT_DELETED',
                organizerContactEmail: contactEmail,
              }),
            );
          } catch {
            // Best-effort notice
          }
        }
      }

      return reply.code(204).send();
    },
  );

  // POST /api/organizer/events/:eventId/shifts/:shiftId/assignments (UC-23)
  app.post<{ Params: { eventId: string; shiftId: string } }>(
    '/api/organizer/events/:eventId/shifts/:shiftId/assignments',
    async (request, reply) => {
      const user = await requireVerifiedUser(request, deps);
      const event = await requireEventOrganizer(deps, request.params.eventId, user._id);
      const body = parseWithSchema(directAssignVolunteerInputSchema, request.body);
      const nowIso = new Date().toISOString();

      const config = await ensureShiftConfig(deps.db, event._id, nowIso);
      if (config.volunteersPurgedAt) {
        throw new ApiError(
          409,
          'INVALID_STATE_TRANSITION',
          'Die Helferdaten für diesen Anlass wurden bereits gelöscht.',
        );
      }

      await deps.db.shiftAssignments.deleteExpiredPending(nowIso);
      const shift = await deps.db.shifts.findById(request.params.shiftId);
      if (!shift || shift.eventId !== event._id) {
        throw new ApiError(404, 'NOT_FOUND', 'Schicht nicht gefunden.');
      }
      const task = await deps.db.shiftTasks.findById(shift.taskId);
      if (!task) {
        throw new ApiError(404, 'NOT_FOUND', 'Aufgabe nicht gefunden.');
      }

      const [shiftAssignments, eventAssignments, eventShifts] = await Promise.all([
        deps.db.shiftAssignments.listByShiftId(shift._id),
        deps.db.shiftAssignments.listByEventAndEmail(event._id, body.volunteerEmail),
        deps.db.shifts.listByEventId(event._id),
      ]);

      if (computeRemainingShiftSpots(shift.headcountNeeded, shiftAssignments, nowIso) <= 0) {
        throw new ApiError(
          409,
          'SHIFT_FULL',
          'Alle Plätze dieser Schicht sind bereits besetzt.',
        );
      }

      if (!body.allowOverlaps) {
        const shiftsById = new Map(eventShifts.map((s) => [s._id, s]));
        const existingActiveSlots = eventAssignments
          .filter((a) => isShiftAssignmentActive(a, nowIso))
          .map((a) => shiftsById.get(a.shiftId))
          .filter((s): s is ShiftDoc => Boolean(s))
          .map((s) => ({
            id: s._id,
            date: s.date,
            startTime: s.startTime,
            endTime: s.endTime,
          }));
        const overlaps = findOverlappingShiftIds(
          [
            {
              id: shift._id,
              date: shift.date,
              startTime: shift.startTime,
              endTime: shift.endTime,
            },
          ],
          existingActiveSlots,
        );
        if (overlaps.length > 0) {
          throw new ApiError(
            409,
            'SHIFT_TIME_OVERLAP',
            'Für diese E-Mail-Adresse besteht bereits eine zeitlich überschneidende Schicht in diesem Anlass.',
            { overlappingShiftIds: overlaps },
          );
        }
      }

      await reserveSecurityEmail(deps, body.volunteerEmail);

      const assignmentDoc: ShiftAssignmentDoc = {
        _id: generateId('sa'),
        eventId: event._id,
        taskId: task._id,
        shiftId: shift._id,
        volunteerName: body.volunteerName,
        volunteerEmail: body.volunteerEmail,
        ...(body.volunteerPhone ? { volunteerPhone: body.volunteerPhone } : {}),
        ...(body.clubTeamAffiliation
          ? { clubTeamAffiliation: body.clubTeamAffiliation }
          : {}),
        source: 'ORGANIZER_ASSIGNED',
        status: 'ASSIGNED',
        createdAt: nowIso,
        updatedAt: nowIso,
      };
      await deps.db.shiftAssignments.insert(assignmentDoc);

      const accessToken = await ensureVolunteerAccessToken(
        deps.db,
        event._id,
        body.volunteerEmail,
        nowIso,
      );
      const linkedTour = shift.tournamentId
        ? (await deps.db.tournaments.findById(shift.tournamentId)) ?? undefined
        : undefined;

      try {
        await deps.emailService.send(
          buildVolunteerAssignedEmail({
            appBaseUrl: deps.config.APP_BASE_URL,
            to: body.volunteerEmail,
            volunteerName: body.volunteerName,
            eventName: event.name,
            venue: event.venue,
            organizerContactEmail: getEffectiveEventContactEmail(event),
            personalAccessToken: accessToken.token,
            shift: toEmailShiftDetail(assignmentDoc._id, shift, task, linkedTour),
          }),
        );
      } catch {
        await deps.db.shiftAssignments.delete(assignmentDoc._id);
        throw new ApiError(
          502,
          'EMAIL_SEND_FAILED',
          'Die Einteilungs-E-Mail konnte nicht versendet werden. Die Zuteilung wurde nicht gespeichert.',
        );
      }

      await logEventActivity(deps.db, {
        eventId: event._id,
        type: 'SHIFT_ASSIGNED',
        detail: `${body.volunteerName} direkt für «${task.title}» (${shift.date} ${shift.startTime}–${shift.endTime}) eingeteilt.`,
        emailSentTo: body.volunteerEmail,
      });

      reply.header(
        'Location',
        `/api/organizer/events/${event._id}/shift-assignments/${assignmentDoc._id}`,
      );
      return reply.code(201).send(toShiftAssignmentDto(assignmentDoc));
    },
  );

  // DELETE /api/organizer/events/:eventId/shift-assignments/:assignmentId (UC-25)
  app.delete<{
    Params: { eventId: string; assignmentId: string };
    Querystring: { notifyVolunteer?: string };
  }>(
    '/api/organizer/events/:eventId/shift-assignments/:assignmentId',
    async (request, reply) => {
      const user = await requireVerifiedUser(request, deps);
      const event = await requireEventOrganizer(deps, request.params.eventId, user._id);
      const assignment = await deps.db.shiftAssignments.findById(
        request.params.assignmentId,
      );
      if (!assignment || assignment.eventId !== event._id) {
        throw new ApiError(404, 'NOT_FOUND', 'Helfereinsatz nicht gefunden.');
      }

      const notify = parseQueryNotifyFlag(request.query?.notifyVolunteer);
      const [shift, task] = await Promise.all([
        deps.db.shifts.findById(assignment.shiftId),
        deps.db.shiftTasks.findById(assignment.taskId),
      ]);

      await deps.db.shiftAssignments.delete(assignment._id);

      if (
        notify &&
        shift &&
        task &&
        (assignment.status === 'ASSIGNED' || assignment.status === 'CONFIRMED')
      ) {
        try {
          await deps.emailService.send(
            buildVolunteerShiftRemovedEmail({
              to: assignment.volunteerEmail,
              volunteerName: assignment.volunteerName,
              eventName: event.name,
              taskTitle: task.title,
              date: shift.date,
              startTime: shift.startTime,
              endTime: shift.endTime,
              reason: 'REMOVED',
              organizerContactEmail: getEffectiveEventContactEmail(event),
            }),
          );
        } catch {
          // Best-effort notice
        }
      }

      await logEventActivity(deps.db, {
        eventId: event._id,
        type: 'SHIFT_REMOVED',
        detail: `${assignment.volunteerName} aus «${task?.title ?? 'Schicht'}» entfernt.`,
        ...(notify ? { emailSentTo: assignment.volunteerEmail } : {}),
      });

      return reply.code(204).send();
    },
  );

  // =========================================================================
  // VOLUNTEER SELF-SIGNUP & PERSONAL SHIFT VIEWS (UC-24, UC-25, UI-08, UI-09)
  // =========================================================================

  // POST /api/volunteer-shift-boards (UI-08 — strictly anonymous remaining counts)
  app.post('/api/volunteer-shift-boards', async (request) => {
    await limitVolunteerAccess(deps, request.ip, 'board');
    const body = parseWithSchema(volunteerTokenInputSchema, request.body);
    const config = await deps.db.eventShiftConfigs.findBySignupTokenHash(
      hashToken(body.token),
    );
    if (!config) {
      throw new ApiError(
        404,
        'NOT_FOUND',
        'Dieser Helfer-Anmeldelink ist ungültig oder nicht mehr aktiv.',
      );
    }

    const event = await deps.db.events.findById(config.eventId);
    if (!event) {
      throw new ApiError(404, 'NOT_FOUND', 'Anlass nicht gefunden.');
    }

    const nowIso = new Date().toISOString();
    await deps.db.shiftAssignments.deleteExpiredPending(nowIso);
    const signedInUser = await getOptionalVerifiedUser(request, deps);

    if (!config.shiftSignupOpen || config.volunteersPurgedAt) {
      const closedBoard: VolunteerShiftBoard = {
        state: 'CLOSED',
        event: toVolunteerEventMeta(event),
        tasks: [],
        shifts: [],
        ...(signedInUser
          ? {
              signedInUser: {
                name: signedInUser.name,
                email: signedInUser.email,
                ...(signedInUser.phone ? { phone: signedInUser.phone } : {}),
              },
            }
          : {}),
      };
      return closedBoard;
    }

    const [taskDocs, shiftDocs, assignmentDocs, tourDocs] = await Promise.all([
      deps.db.shiftTasks.listByEventId(event._id),
      deps.db.shifts.listByEventId(event._id),
      deps.db.shiftAssignments.listByEventId(event._id),
      deps.db.tournaments.listByEventId(event._id),
    ]);

    const openTasks = taskDocs.filter((t) => t.assignmentMode === 'OPEN_SELF_SIGNUP');
    const openTaskIds = new Set(openTasks.map((t) => t._id));
    const toursById = new Map(tourDocs.map((t) => [t._id, t]));

    const assignmentsByShift = new Map<string, ShiftAssignmentDoc[]>();
    for (const a of assignmentDocs) {
      if (!isShiftAssignmentActive(a, nowIso)) continue;
      const list = assignmentsByShift.get(a.shiftId) ?? [];
      list.push(a);
      assignmentsByShift.set(a.shiftId, list);
    }

    const tasks: VolunteerBoardTask[] = openTasks.map((t) => ({
      id: t._id,
      title: t.title,
      ...(t.category ? { category: t.category } : {}),
      ...(t.location ? { location: t.location } : {}),
      ...(t.instructions ? { instructions: t.instructions } : {}),
      ...(t.contact ? { contact: t.contact } : {}),
      sortOrder: t.sortOrder,
    }));

    const shifts: VolunteerBoardShift[] = sortShiftsChronologically(
      shiftDocs
        .filter((s) => openTaskIds.has(s.taskId))
        .map((s) => {
          const linkedTournament = s.tournamentId
            ? toLinkedTournamentInfo(toursById.get(s.tournamentId))
            : undefined;
          return {
            id: s._id,
            taskId: s.taskId,
            date: s.date,
            startTime: s.startTime,
            endTime: s.endTime,
            arrivalTime: s.arrivalTime,
            headcountNeeded: s.headcountNeeded,
            remainingSpots: computeRemainingShiftSpots(
              s.headcountNeeded,
              assignmentsByShift.get(s._id) ?? [],
              nowIso,
            ),
            ...(s.note ? { note: s.note } : {}),
            ...(linkedTournament ? { linkedTournament } : {}),
          };
        }),
    );

    const board: VolunteerShiftBoard = {
      state: 'OPEN',
      event: toVolunteerEventMeta(event),
      tasks,
      shifts,
      ...(signedInUser
        ? {
            signedInUser: {
              name: signedInUser.name,
              email: signedInUser.email,
              ...(signedInUser.phone ? { phone: signedInUser.phone } : {}),
            },
          }
        : {}),
    };
    return board;
  });

  // POST /api/volunteer-signups (UC-24, UI-08)
  app.post('/api/volunteer-signups', async (request, reply) => {
    await limitVolunteerAccess(deps, request.ip, 'signup');
    const body = parseWithSchema(volunteerSignupInputSchema, request.body);
    const config = await deps.db.eventShiftConfigs.findBySignupTokenHash(
      hashToken(body.token),
    );
    if (!config) {
      throw new ApiError(
        404,
        'NOT_FOUND',
        'Dieser Helfer-Anmeldelink ist ungültig oder nicht mehr aktiv.',
      );
    }
    if (!config.shiftSignupOpen || config.volunteersPurgedAt) {
      throw new ApiError(
        409,
        'INVALID_STATE_TRANSITION',
        'Die Helfer-Anmeldung für diesen Anlass ist derzeit geschlossen.',
      );
    }

    const event = await deps.db.events.findById(config.eventId);
    if (!event) {
      throw new ApiError(404, 'NOT_FOUND', 'Anlass nicht gefunden.');
    }

    const nowIso = new Date().toISOString();
    await deps.db.shiftAssignments.deleteExpiredPending(nowIso);

    const [taskDocs, shiftDocs, eventAssignments, tourDocs] = await Promise.all([
      deps.db.shiftTasks.listByEventId(event._id),
      deps.db.shifts.listByEventId(event._id),
      deps.db.shiftAssignments.listByEventId(event._id),
      deps.db.tournaments.listByEventId(event._id),
    ]);

    const tasksById = new Map(taskDocs.map((t) => [t._id, t]));
    const shiftsById = new Map(shiftDocs.map((s) => [s._id, s]));
    const toursById = new Map(tourDocs.map((t) => [t._id, t]));

    const selectedShifts: Array<{ shift: ShiftDoc; task: ShiftTaskDoc }> = [];
    for (const shiftId of body.shiftIds) {
      const shift = shiftsById.get(shiftId);
      if (!shift) {
        throw new ApiError(404, 'NOT_FOUND', 'Ausgewählte Schicht nicht gefunden.');
      }
      const task = tasksById.get(shift.taskId);
      if (!task || task.assignmentMode !== 'OPEN_SELF_SIGNUP') {
        throw new ApiError(
          409,
          'INVALID_STATE_TRANSITION',
          'Mindestens eine ausgewählte Schicht ist nicht für die Selbstanmeldung freigegeben.',
        );
      }
      selectedShifts.push({ shift, task });
    }

    const assignmentsByShift = new Map<string, ShiftAssignmentDoc[]>();
    const existingForEmailSlots: Array<{
      id: string;
      date: string;
      startTime: string;
      endTime: string;
    }> = [];
    for (const a of eventAssignments) {
      if (!isShiftAssignmentActive(a, nowIso)) continue;
      const list = assignmentsByShift.get(a.shiftId) ?? [];
      list.push(a);
      assignmentsByShift.set(a.shiftId, list);

      if (a.volunteerEmail === body.volunteerEmail) {
        const s = shiftsById.get(a.shiftId);
        if (s) {
          existingForEmailSlots.push({
            id: s._id,
            date: s.date,
            startTime: s.startTime,
            endTime: s.endTime,
          });
        }
      }
    }

    const fullShiftIds = selectedShifts
      .filter(
        ({ shift }) =>
          computeRemainingShiftSpots(
            shift.headcountNeeded,
            assignmentsByShift.get(shift._id) ?? [],
            nowIso,
          ) <= 0,
      )
      .map(({ shift }) => shift._id);

    if (fullShiftIds.length > 0) {
      throw new ApiError(
        409,
        'SHIFT_FULL',
        'Mindestens eine ausgewählte Schicht wurde soeben vollständig besetzt. Bitte aktualisiere deine Auswahl.',
        { fullShiftIds },
      );
    }

    if (!body.allowOverlaps) {
      const candidateSlots = selectedShifts.map(({ shift }) => ({
        id: shift._id,
        date: shift.date,
        startTime: shift.startTime,
        endTime: shift.endTime,
      }));
      const overlaps = findOverlappingShiftIds(candidateSlots, existingForEmailSlots);
      if (overlaps.length > 0) {
        throw new ApiError(
          409,
          'SHIFT_TIME_OVERLAP',
          'Die ausgewählten Schichten überschneiden sich zeitlich oder kollidieren mit einer bestehenden Anmeldung für diese E-Mail-Adresse.',
          { overlappingShiftIds: overlaps },
        );
      }
    }

    await reserveSecurityEmail(deps, body.volunteerEmail);

    const signedInUser = await getOptionalVerifiedUser(request, deps);
    const isVerifiedMatchingAccount =
      signedInUser !== null && signedInUser.email === body.volunteerEmail;

    if (isVerifiedMatchingAccount) {
      const docs: ShiftAssignmentDoc[] = selectedShifts.map(({ shift, task }) => ({
        _id: generateId('sa'),
        eventId: event._id,
        taskId: task._id,
        shiftId: shift._id,
        volunteerName: body.volunteerName,
        volunteerEmail: body.volunteerEmail,
        ...(body.volunteerPhone ? { volunteerPhone: body.volunteerPhone } : {}),
        ...(body.clubTeamAffiliation
          ? { clubTeamAffiliation: body.clubTeamAffiliation }
          : {}),
        source: 'SELF_SIGNUP',
        status: 'CONFIRMED',
        confirmedAt: nowIso,
        createdAt: nowIso,
        updatedAt: nowIso,
      }));
      await deps.db.shiftAssignments.insertMany(docs);

      const accessToken = await ensureVolunteerAccessToken(
        deps.db,
        event._id,
        body.volunteerEmail,
        nowIso,
      );
      const emailShiftDetails = sortShiftsChronologically(
        docs.map((d, idx) => {
          const { shift, task } = selectedShifts[idx]!;
          return toEmailShiftDetail(
            d._id,
            shift,
            task,
            shift.tournamentId ? toursById.get(shift.tournamentId) : undefined,
          );
        }),
      );

      try {
        await deps.emailService.send(
          buildVolunteerConfirmedEmail({
            appBaseUrl: deps.config.APP_BASE_URL,
            to: body.volunteerEmail,
            volunteerName: body.volunteerName,
            eventName: event.name,
            venue: event.venue,
            organizerContactEmail: getEffectiveEventContactEmail(event),
            personalAccessToken: accessToken.token,
            shifts: emailShiftDetails,
          }),
        );
      } catch {
        await deps.db.shiftAssignments.deleteByIds(docs.map((d) => d._id));
        throw new ApiError(
          502,
          'EMAIL_SEND_FAILED',
          'Die Bestätigungs-E-Mail konnte nicht versendet werden. Bitte versuche es erneut.',
        );
      }

      await logEventActivity(deps.db, {
        eventId: event._id,
        type: 'SHIFT_SELF_SIGNUP',
        detail: `${body.volunteerName} hat sich für ${docs.length} ${docs.length === 1 ? 'Schicht' : 'Schichten'} angemeldet (bestätigt).`,
        emailSentTo: body.volunteerEmail,
      });

      const personalShifts = await buildPersonalShiftsView(
        deps.db,
        event,
        body.volunteerEmail,
      );
      const result: VolunteerSignupResult = {
        mode: 'CONFIRMED',
        shiftCount: docs.length,
        personalAccessToken: accessToken.token,
        personalShifts,
      };
      return reply.code(201).send(result);
    }

    // Zero-account guest flow: 30-min PENDING_VERIFICATION hold
    const verificationToken = generateOpaqueToken();
    const verificationTokenHash = hashToken(verificationToken);
    const expiresAt = computeShiftHoldExpiresAt(nowIso);

    const holdDocs: ShiftAssignmentDoc[] = selectedShifts.map(({ shift, task }) => ({
      _id: generateId('sa'),
      eventId: event._id,
      taskId: task._id,
      shiftId: shift._id,
      volunteerName: body.volunteerName,
      volunteerEmail: body.volunteerEmail,
      ...(body.volunteerPhone ? { volunteerPhone: body.volunteerPhone } : {}),
      ...(body.clubTeamAffiliation
        ? { clubTeamAffiliation: body.clubTeamAffiliation }
        : {}),
      source: 'SELF_SIGNUP',
      status: 'PENDING_VERIFICATION',
      expiresAt,
      verificationTokenHash,
      createdAt: nowIso,
      updatedAt: nowIso,
    }));
    await deps.db.shiftAssignments.insertMany(holdDocs);

    const emailShiftDetails = sortShiftsChronologically(
      holdDocs.map((d, idx) => {
        const { shift, task } = selectedShifts[idx]!;
        return toEmailShiftDetail(
          d._id,
          shift,
          task,
          shift.tournamentId ? toursById.get(shift.tournamentId) : undefined,
        );
      }),
    );

    try {
      await deps.emailService.send(
        buildVolunteerVerificationEmail({
          appBaseUrl: deps.config.APP_BASE_URL,
          to: body.volunteerEmail,
          volunteerName: body.volunteerName,
          eventName: event.name,
          venue: event.venue,
          verificationToken,
          expiresAt,
          shifts: emailShiftDetails,
        }),
      );
    } catch {
      await deps.db.shiftAssignments.deleteByIds(holdDocs.map((d) => d._id));
      throw new ApiError(
        502,
        'EMAIL_SEND_FAILED',
        'Die Bestätigungs-E-Mail konnte nicht versendet werden. Die Reservierung wurde zurückgesetzt.',
      );
    }

    const result: VolunteerSignupResult = {
      mode: 'PENDING_VERIFICATION',
      shiftCount: holdDocs.length,
      expiresAt,
    };
    return reply.code(201).send(result);
  });

  // POST /api/volunteer-signup-verifications (UC-24 step 3)
  app.post('/api/volunteer-signup-verifications', async (request, reply) => {
    await limitVolunteerAccess(deps, request.ip, 'verify');
    const body = parseWithSchema(volunteerTokenInputSchema, request.body);
    const nowIso = new Date().toISOString();
    const tokenHash = hashToken(body.token);

    const matched = await deps.db.shiftAssignments.listByVerificationTokenHash(tokenHash);
    if (matched.length === 0) {
      throw new ApiError(
        404,
        'NOT_FOUND',
        'Dieser Bestätigungslink ist ungültig oder wurde bereits verwendet.',
      );
    }

    const pending = matched.filter((a) => a.status === 'PENDING_VERIFICATION');
    if (pending.length === 0) {
      throw new ApiError(
        404,
        'NOT_FOUND',
        'Dieser Bestätigungslink wurde bereits verwendet.',
      );
    }

    const expired = pending.filter((a) => !a.expiresAt || a.expiresAt <= nowIso);
    if (expired.length === pending.length) {
      await deps.db.shiftAssignments.deleteByIds(expired.map((a) => a._id));
      throw new ApiError(
        409,
        'SHIFT_VERIFICATION_EXPIRED',
        'Die 30-Minuten-Reservierung ist abgelaufen und der Platz wurde wieder freigegeben. Bitte melde dich erneut an.',
      );
    }

    const validPending = pending.filter((a) => a.expiresAt && a.expiresAt > nowIso);
    const eventId = validPending[0]!.eventId;
    const volunteerEmail = validPending[0]!.volunteerEmail;
    const volunteerName = validPending[0]!.volunteerName;

    const event = await deps.db.events.findById(eventId);
    if (!event) {
      throw new ApiError(404, 'NOT_FOUND', 'Anlass nicht gefunden.');
    }

    const confirmedDocs: ShiftAssignmentDoc[] = [];
    for (const a of validPending) {
      const updated = await deps.db.shiftAssignments.update(
        a._id,
        {
          status: 'CONFIRMED',
          confirmedAt: nowIso,
          expiresAt: undefined,
          verificationTokenHash: undefined,
          updatedAt: nowIso,
        },
        'PENDING_VERIFICATION',
      );
      if (updated) confirmedDocs.push(updated);
    }

    if (confirmedDocs.length === 0) {
      throw new ApiError(
        404,
        'NOT_FOUND',
        'Dieser Bestätigungslink wurde bereits verwendet.',
      );
    }

    const accessToken = await ensureVolunteerAccessToken(
      deps.db,
      event._id,
      volunteerEmail,
      nowIso,
    );

    const [taskDocs, shiftDocs, tourDocs] = await Promise.all([
      deps.db.shiftTasks.listByEventId(event._id),
      deps.db.shifts.listByEventId(event._id),
      deps.db.tournaments.listByEventId(event._id),
    ]);
    const tasksById = new Map(taskDocs.map((t) => [t._id, t]));
    const shiftsById = new Map(shiftDocs.map((s) => [s._id, s]));
    const toursById = new Map(tourDocs.map((t) => [t._id, t]));

    const emailShifts = sortShiftsChronologically(
      confirmedDocs
        .map((a) => {
          const shift = shiftsById.get(a.shiftId);
          const task = tasksById.get(a.taskId);
          if (!shift || !task) return null;
          return toEmailShiftDetail(
            a._id,
            shift,
            task,
            shift.tournamentId ? toursById.get(shift.tournamentId) : undefined,
          );
        })
        .filter((item): item is VolunteerEmailShiftDetail => item !== null),
    );

    try {
      await deps.emailService.send(
        buildVolunteerConfirmedEmail({
          appBaseUrl: deps.config.APP_BASE_URL,
          to: volunteerEmail,
          volunteerName,
          eventName: event.name,
          venue: event.venue,
          organizerContactEmail: getEffectiveEventContactEmail(event),
          personalAccessToken: accessToken.token,
          shifts: emailShifts,
        }),
      );
    } catch {
      // Confirmed in DB; email delivery failure should not lose the verified slot.
    }

    await logEventActivity(deps.db, {
      eventId: event._id,
      type: 'SHIFT_SELF_SIGNUP',
      detail: `${volunteerName} hat ${confirmedDocs.length} ${confirmedDocs.length === 1 ? 'Schicht' : 'Schichten'} per E-Mail bestätigt.`,
      emailSentTo: volunteerEmail,
    });

    const personalShifts = await buildPersonalShiftsView(
      deps.db,
      event,
      volunteerEmail,
    );

    const result: VolunteerVerificationResult = {
      confirmedCount: confirmedDocs.length,
      personalAccessToken: accessToken.token,
      personalShifts,
    };
    return reply.code(201).send(result);
  });

  // POST /api/volunteer-personal-shifts (UI-09 read-only personal shift view)
  app.post('/api/volunteer-personal-shifts', async (request) => {
    await limitVolunteerAccess(deps, request.ip, 'personal');
    const body = parseWithSchema(volunteerTokenInputSchema, request.body);
    const tokenDoc = await deps.db.volunteerAccessTokens.findByTokenHash(
      hashToken(body.token),
    );
    if (!tokenDoc) {
      throw new ApiError(
        404,
        'NOT_FOUND',
        'Dieser persönliche Einsatzplan-Link ist ungültig oder nicht mehr verfügbar.',
      );
    }
    const event = await deps.db.events.findById(tokenDoc.eventId);
    if (!event) {
      throw new ApiError(404, 'NOT_FOUND', 'Anlass nicht gefunden.');
    }

    return buildPersonalShiftsView(deps.db, event, tokenDoc.email);
  });

  // POST /api/volunteer-personal-shifts/confirmations (UI-09 1-click acknowledge)
  app.post('/api/volunteer-personal-shifts/confirmations', async (request) => {
    await limitVolunteerAccess(deps, request.ip, 'personal');
    const body = parseWithSchema(
      volunteerPersonalShiftConfirmInputSchema,
      request.body,
    );
    const tokenDoc = await deps.db.volunteerAccessTokens.findByTokenHash(
      hashToken(body.token),
    );
    if (!tokenDoc) {
      throw new ApiError(
        404,
        'NOT_FOUND',
        'Dieser persönliche Einsatzplan-Link ist ungültig oder nicht mehr verfügbar.',
      );
    }

    const assignment = await deps.db.shiftAssignments.findById(body.assignmentId);
    if (
      !assignment ||
      assignment.eventId !== tokenDoc.eventId ||
      assignment.volunteerEmail !== tokenDoc.email
    ) {
      throw new ApiError(404, 'NOT_FOUND', 'Helfereinsatz nicht gefunden.');
    }

    if (assignment.status === 'PENDING_VERIFICATION') {
      throw new ApiError(
        409,
        'INVALID_STATE_TRANSITION',
        'Bitte bestätige zuerst den E-Mail-Verifizierungslink.',
      );
    }

    if (assignment.status === 'ASSIGNED') {
      const nowIso = new Date().toISOString();
      await deps.db.shiftAssignments.update(
        assignment._id,
        { status: 'CONFIRMED', confirmedAt: nowIso, updatedAt: nowIso },
        'ASSIGNED',
      );
    }

    const event = await deps.db.events.findById(tokenDoc.eventId);
    if (!event) {
      throw new ApiError(404, 'NOT_FOUND', 'Anlass nicht gefunden.');
    }

    return buildPersonalShiftsView(deps.db, event, tokenDoc.email);
  });

  // =========================================================================
  // AUTHENTICATED VERIFIED ACCOUNT SHIFT VIEW (UC-23, UC-24, UC-25, UI-09)
  // =========================================================================

  // GET /api/users/me/shifts
  app.get('/api/users/me/shifts', async (request) => {
    const user = await requireVerifiedUser(request, deps);
    const allAssignments = await deps.db.shiftAssignments.listByEmail(user.email);
    const active = allAssignments.filter(
      (a) => a.status === 'ASSIGNED' || a.status === 'CONFIRMED',
    );
    const eventIds = Array.from(new Set(active.map((a) => a.eventId)));

    const items: VolunteerPersonalShiftsView[] = [];
    for (const eventId of eventIds) {
      const event = await deps.db.events.findById(eventId);
      if (!event) continue;
      const view = await buildPersonalShiftsView(deps.db, event, user.email);
      if (view.shifts.length > 0) {
        items.push(view);
      }
    }

    items.sort((a, b) => a.event.startDate.localeCompare(b.event.startDate));
    return { items };
  });

  // PATCH /api/users/me/shifts/:assignmentId
  app.patch<{ Params: { assignmentId: string } }>(
    '/api/users/me/shifts/:assignmentId',
    async (request) => {
      const user = await requireVerifiedUser(request, deps);
      parseWithSchema(confirmMyShiftInputSchema, request.body);

      const assignment = await deps.db.shiftAssignments.findById(
        request.params.assignmentId,
      );
      if (!assignment || assignment.volunteerEmail !== user.email) {
        throw new ApiError(404, 'NOT_FOUND', 'Helfereinsatz nicht gefunden.');
      }

      if (assignment.status === 'PENDING_VERIFICATION') {
        throw new ApiError(
          409,
          'INVALID_STATE_TRANSITION',
          'Bitte bestätige zuerst den E-Mail-Verifizierungslink.',
        );
      }

      if (assignment.status === 'ASSIGNED') {
        const nowIso = new Date().toISOString();
        await deps.db.shiftAssignments.update(
          assignment._id,
          { status: 'CONFIRMED', confirmedAt: nowIso, updatedAt: nowIso },
          'ASSIGNED',
        );
      }

      const event = await deps.db.events.findById(assignment.eventId);
      if (!event) {
        throw new ApiError(404, 'NOT_FOUND', 'Anlass nicht gefunden.');
      }
      const view = await buildPersonalShiftsView(deps.db, event, user.email);
      const item = view.shifts.find((s) => s.assignmentId === assignment._id);
      if (!item) {
        throw new ApiError(404, 'NOT_FOUND', 'Helfereinsatz nicht gefunden.');
      }
      return item;
    },
  );
}
