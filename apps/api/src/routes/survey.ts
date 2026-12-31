import type { FastifyInstance } from 'fastify';
import {
  aggregateSurveyDebrief,
  closeSurveyInputSchema,
  computeSurveyClosesAt,
  computeSurveyRecipientsAndEligibility,
  createDefaultSurveyConfig,
  getEffectiveSurveyStatus,
  submitSurveyResponseInputSchema,
  surveyConfigInputSchema,
  surveyInvitationPreviewInputSchema,
} from '@pitcheetah/shared';
import type {
  OrganizerEventSurveyView,
  SurveyConfig,
  SurveyCustomAnswer,
  SurveyFollowUpContact,
  SurveyInvitationPreview,
  SurveyTournamentMeta,
} from '@pitcheetah/shared';
import type {
  EventDoc,
  EventSurveyDoc,
  SurveyInvitationDoc,
  SurveyResponseDoc,
  TournamentDoc,
} from '../db/types.js';
import { ApiError, parseWithSchema } from '../lib/errors.js';
import { limitSurveyAccess, reserveSecurityEmail } from '../lib/rateLimits.js';
import { generateId, generateOpaqueToken, hashToken } from '../lib/security.js';
import { logEventActivity } from '../services/domainSync.js';
import type { RouteDeps } from '../services/domainSync.js';
import { buildSurveyInvitationEmail } from '../services/email.js';
import { requireUserSession, requireVerifiedUser } from './identity.js';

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

function toTournamentMeta(doc: TournamentDoc): SurveyTournamentMeta {
  return {
    id: doc._id,
    customName: doc.customName,
    sfvCategory: doc.sfvCategory,
    strengthLevels: doc.strengthLevels,
    date: doc.date,
    startTime: doc.startTime,
    registrationStatus: doc.registrationStatus,
  };
}

async function resolveSurveyDocWithAutoClose(
  deps: RouteDeps,
  doc: EventSurveyDoc | null,
  now: string,
): Promise<EventSurveyDoc | null> {
  if (!doc) return null;
  const effective = getEffectiveSurveyStatus(doc, now);
  if (effective.autoClosed) {
    const updated = await deps.db.eventSurveys.update(
      doc.eventId,
      {
        status: 'CLOSED',
        closedAt: effective.closedAt ?? now,
        updatedAt: now,
      },
      'OPEN',
    );
    return updated ?? {
      ...doc,
      status: 'CLOSED',
      closedAt: effective.closedAt ?? now,
      updatedAt: now,
    };
  }
  return doc;
}

async function buildOrganizerSurveyView(
  deps: RouteDeps,
  event: EventDoc,
  now: string = new Date().toISOString(),
): Promise<OrganizerEventSurveyView> {
  const existing = await resolveSurveyDocWithAutoClose(
    deps,
    await deps.db.eventSurveys.findByEventId(event._id),
    now,
  );
  const status = existing?.status ?? 'DRAFT';
  const config = existing?.config ?? createDefaultSurveyConfig();

  const [tournaments, registrations] = await Promise.all([
    deps.db.tournaments.listByEventId(event._id),
    deps.db.registrations.listByEventId(event._id),
  ]);
  const tournamentMeta = tournaments.map(toTournamentMeta);

  const { eligibility } = computeSurveyRecipientsAndEligibility({
    eventPublished: event.published,
    surveyStatus: status,
    tournaments: tournamentMeta,
    registrations: registrations.map((r) => ({
      tournamentId: r.tournamentId,
      status: r.status,
      trainerEmail: r.trainerEmail,
      trainerEmailVerified: r.trainerEmailVerified,
    })),
  });

  const invitedCount = existing?.invitedCount ?? 0;
  let submittedCount = 0;
  let summary: OrganizerEventSurveyView['summary'];

  if (existing && status !== 'DRAFT' && !existing.purgedAt) {
    const [countedSubmitted, responseDocs] = await Promise.all([
      deps.db.surveyInvitations.countSubmittedByEventId(event._id),
      deps.db.surveyResponses.listByEventId(event._id),
    ]);
    submittedCount = countedSubmitted;
    summary = aggregateSurveyDebrief({
      config,
      tournaments: tournamentMeta,
      responses: responseDocs.map((r) => ({
        id: r._id,
        eventId: r.eventId,
        tournamentIds: r.tournamentIds,
        overallSatisfaction: r.overallSatisfaction,
        ...(r.communicationAndRegistration !== undefined
          ? { communicationAndRegistration: r.communicationAndRegistration }
          : {}),
        ...(r.scheduleAndWaitingTimes !== undefined
          ? { scheduleAndWaitingTimes: r.scheduleAndWaitingTimes }
          : {}),
        ...(r.playingFormatAndFields !== undefined
          ? { playingFormatAndFields: r.playingFormatAndFields }
          : {}),
        ...(r.refereeingAndFairPlay !== undefined
          ? { refereeingAndFairPlay: r.refereeingAndFairPlay }
          : {}),
        ...(r.cateringAndHospitality !== undefined
          ? { cateringAndHospitality: r.cateringAndHospitality }
          : {}),
        ...(r.returnNextYear !== undefined ? { returnNextYear: r.returnNextYear } : {}),
        ...(r.whatWentWell ? { whatWentWell: r.whatWentWell } : {}),
        ...(r.whatCanImprove ? { whatCanImprove: r.whatCanImprove } : {}),
        customAnswers: r.customAnswers,
        ...(r.followUpContact ? { followUpContact: r.followUpContact } : {}),
      })),
      invitedCount,
      submittedCount,
    });
  }

  return {
    eventId: event._id,
    status,
    config,
    eligibility,
    ...(existing?.sentAt ? { sentAt: existing.sentAt } : {}),
    ...(existing?.closesAt ? { closesAt: existing.closesAt } : {}),
    ...(existing?.closedAt ? { closedAt: existing.closedAt } : {}),
    ...(existing?.purgedAt ? { purgedAt: existing.purgedAt } : {}),
    invitedCount,
    submittedCount,
    ...(summary ? { summary } : {}),
  };
}

function normalizeCustomQuestions(
  inputs: Array<{ id?: string; type: 'RATING_1_5' | 'TEXT'; prompt: string }>,
): SurveyConfig['customQuestions'] {
  const usedIds = new Set<string>();
  return inputs.map((item) => {
    let id = item.id?.trim();
    if (!id || usedIds.has(id)) {
      id = generateId('sq');
    }
    usedIds.add(id);
    return {
      id,
      type: item.type,
      prompt: item.prompt.trim(),
    };
  });
}

export async function registerSurveyRoutes(
  app: FastifyInstance,
  deps: RouteDeps,
): Promise<void> {
  // GET /api/organizer/events/:eventId/survey
  app.get<{ Params: { eventId: string } }>(
    '/api/organizer/events/:eventId/survey',
    async (request) => {
      const user = await requireUserSession(request, deps);
      const event = await requireEventOrganizer(
        deps,
        request.params.eventId,
        user._id,
      );
      return buildOrganizerSurveyView(deps, event);
    },
  );

  // PUT /api/organizer/events/:eventId/survey (save DRAFT config)
  app.put<{ Params: { eventId: string } }>(
    '/api/organizer/events/:eventId/survey',
    async (request) => {
      const user = await requireVerifiedUser(request, deps);
      const event = await requireEventOrganizer(
        deps,
        request.params.eventId,
        user._id,
      );
      const body = parseWithSchema(surveyConfigInputSchema, request.body);
      const now = new Date().toISOString();
      const existing = await resolveSurveyDocWithAutoClose(
        deps,
        await deps.db.eventSurveys.findByEventId(event._id),
        now,
      );

      if (existing && (existing.status !== 'DRAFT' || existing.dispatching)) {
        throw new ApiError(
          409,
          'INVALID_STATE_TRANSITION',
          'Die Fragen können nach dem Versand der Umfrage nicht mehr geändert werden.',
        );
      }

      const config: SurveyConfig = {
        defaultQuestions: body.defaultQuestions,
        customQuestions: normalizeCustomQuestions(body.customQuestions),
      };

      const doc: EventSurveyDoc = {
        _id: event._id,
        eventId: event._id,
        status: 'DRAFT',
        config,
        invitedCount: 0,
        createdAt: existing?.createdAt ?? now,
        updatedAt: now,
      };
      await deps.db.eventSurveys.upsert(doc);

      return buildOrganizerSurveyView(deps, event, now);
    },
  );

  // POST /api/organizer/events/:eventId/survey/invitations (one-shot send DRAFT -> OPEN)
  app.post<{ Params: { eventId: string } }>(
    '/api/organizer/events/:eventId/survey/invitations',
    async (request, reply) => {
      const user = await requireVerifiedUser(request, deps);
      const event = await requireEventOrganizer(
        deps,
        request.params.eventId,
        user._id,
      );
      const now = new Date().toISOString();
      let existing = await resolveSurveyDocWithAutoClose(
        deps,
        await deps.db.eventSurveys.findByEventId(event._id),
        now,
      );

      if (existing && existing.status !== 'DRAFT') {
        throw new ApiError(
          409,
          'INVALID_STATE_TRANSITION',
          'Die Feedback-Umfrage für diesen Anlass wurde bereits einmalig versendet.',
        );
      }

      if (!existing) {
        const draftDoc: EventSurveyDoc = {
          _id: event._id,
          eventId: event._id,
          status: 'DRAFT',
          config: createDefaultSurveyConfig(),
          invitedCount: 0,
          createdAt: now,
          updatedAt: now,
        };
        await deps.db.eventSurveys.upsert(draftDoc);
        existing = draftDoc;
      }

      const claimed = await deps.db.eventSurveys.claimDraftForDispatch(
        event._id,
        now,
      );
      if (!claimed) {
        throw new ApiError(
          409,
          'INVALID_STATE_TRANSITION',
          'Die Feedback-Umfrage wird bereits versendet oder wurde schon versendet.',
        );
      }

      const releaseDraft = async () => {
        await deps.db.eventSurveys.update(
          event._id,
          { dispatching: undefined, updatedAt: new Date().toISOString() },
          'DRAFT',
        );
      };

      const [tournaments, registrations] = await Promise.all([
        deps.db.tournaments.listByEventId(event._id),
        deps.db.registrations.listByEventId(event._id),
      ]);

      const { eligibility, recipients } = computeSurveyRecipientsAndEligibility({
        eventPublished: event.published,
        surveyStatus: 'DRAFT',
        tournaments: tournaments.map(toTournamentMeta),
        registrations: registrations.map((r) => ({
          tournamentId: r.tournamentId,
          status: r.status,
          trainerEmail: r.trainerEmail,
          trainerEmailVerified: r.trainerEmailVerified,
        })),
      });

      if (!event.published || !eligibility.allTournamentsFinished) {
        await releaseDraft();
        throw new ApiError(
          409,
          'INVALID_STATE_TRANSITION',
          'Die Umfrage kann erst versendet werden, wenn alle aktiven Turniere des Anlasses beendet sind.',
          {
            activeTournamentsCount: eligibility.activeTournamentsCount,
            finishedTournamentsCount: eligibility.finishedTournamentsCount,
          },
        );
      }

      if (recipients.length === 0) {
        await releaseDraft();
        throw new ApiError(
          409,
          'INVALID_STATE_TRANSITION',
          'Keine berechtigten verifizierten Trainer:innen für den Versand vorhanden.',
          {
            eligibleCoachCount: 0,
            unverifiedCoachCount: eligibility.unverifiedCoachCount,
          },
        );
      }

      try {
        await reserveSecurityEmail(
          deps,
          ...recipients.map((r) => r.email),
        );
      } catch (err) {
        await releaseDraft();
        throw err;
      }

      const sentAt = new Date().toISOString();
      const closesAt = computeSurveyClosesAt(sentAt);

      const pending: Array<{
        doc: SurveyInvitationDoc;
        rawToken: string;
      }> = recipients.map((recipient) => {
        const rawToken = generateOpaqueToken();
        return {
          rawToken,
          doc: {
            _id: generateId('sinv'),
            eventId: event._id,
            tokenHash: hashToken(rawToken),
            recipientEmail: recipient.email,
            eligibleTournamentIds: recipient.eligibleTournamentIds,
            submitted: false,
          },
        };
      });

      try {
        await deps.db.surveyInvitations.insertMany(pending.map((p) => p.doc));
      } catch (err) {
        await releaseDraft();
        throw err;
      }

      const failedIds: string[] = [];
      let deliveredCount = 0;

      for (const item of pending) {
        try {
          await deps.emailService.send(
            buildSurveyInvitationEmail({
              appBaseUrl: deps.config.APP_BASE_URL,
              to: item.doc.recipientEmail,
              token: item.rawToken,
              eventName: event.name,
              clubName: event.clubName,
              closesAt,
            }),
          );
          deliveredCount += 1;
        } catch {
          failedIds.push(item.doc._id);
        }
      }

      if (deliveredCount === 0) {
        await deps.db.surveyInvitations.deleteByIds(pending.map((p) => p.doc._id));
        await releaseDraft();
        throw new ApiError(
          502,
          'EMAIL_SEND_FAILED',
          'Die Umfrage-Einladungen konnten nicht per E-Mail versendet werden. Bitte versuche es später erneut.',
        );
      }

      if (failedIds.length > 0) {
        await deps.db.surveyInvitations.deleteByIds(failedIds);
      }

      await deps.db.eventSurveys.update(
        event._id,
        {
          status: 'OPEN',
          dispatching: undefined,
          sentAt,
          closesAt,
          invitedCount: deliveredCount,
          updatedAt: sentAt,
        },
        'DRAFT',
      );

      await logEventActivity(deps.db, {
        eventId: event._id,
        type: 'SURVEY_SENT',
        detail:
          failedIds.length > 0
            ? `Feedback-Umfrage an ${deliveredCount} Trainer:innen versendet (${failedIds.length} Zustellung(en) fehlgeschlagen).`
            : `Feedback-Umfrage einmalig an ${deliveredCount} Trainer:innen versendet.`,
      });

      const survey = await buildOrganizerSurveyView(deps, event, sentAt);
      return reply
        .code(201)
        .header('Location', `/api/organizer/events/${event._id}/survey`)
        .send({
          survey,
          failedDeliveryCount: failedIds.length,
        });
    },
  );

  // PATCH /api/organizer/events/:eventId/survey (manual early close OPEN -> CLOSED)
  app.patch<{ Params: { eventId: string } }>(
    '/api/organizer/events/:eventId/survey',
    async (request) => {
      const user = await requireVerifiedUser(request, deps);
      const event = await requireEventOrganizer(
        deps,
        request.params.eventId,
        user._id,
      );
      parseWithSchema(closeSurveyInputSchema, request.body);
      const now = new Date().toISOString();

      const existing = await resolveSurveyDocWithAutoClose(
        deps,
        await deps.db.eventSurveys.findByEventId(event._id),
        now,
      );

      if (!existing || existing.status !== 'OPEN') {
        throw new ApiError(
          409,
          'INVALID_STATE_TRANSITION',
          'Nur eine offene Feedback-Umfrage kann manuell geschlossen werden.',
        );
      }

      const updated = await deps.db.eventSurveys.update(
        event._id,
        { status: 'CLOSED', closedAt: now, updatedAt: now },
        'OPEN',
      );
      if (!updated) {
        throw new ApiError(
          409,
          'INVALID_STATE_TRANSITION',
          'Die Feedback-Umfrage ist bereits geschlossen.',
        );
      }

      await logEventActivity(deps.db, {
        eventId: event._id,
        type: 'SURVEY_CLOSED',
        detail: 'Feedback-Umfrage vorzeitig manuell geschlossen.',
      });

      return buildOrganizerSurveyView(deps, event, now);
    },
  );

  // DELETE /api/organizer/events/:eventId/survey/responses (manual immediate purge)
  app.delete<{ Params: { eventId: string } }>(
    '/api/organizer/events/:eventId/survey/responses',
    async (request, reply) => {
      const user = await requireVerifiedUser(request, deps);
      const event = await requireEventOrganizer(
        deps,
        request.params.eventId,
        user._id,
      );
      const now = new Date().toISOString();
      const existing = await resolveSurveyDocWithAutoClose(
        deps,
        await deps.db.eventSurveys.findByEventId(event._id),
        now,
      );

      if (!existing || existing.status === 'DRAFT') {
        throw new ApiError(
          409,
          'INVALID_STATE_TRANSITION',
          'Es sind noch keine Umfragedaten zum Löschen vorhanden.',
        );
      }

      await Promise.all([
        deps.db.surveyResponses.deleteByEventId(event._id),
        deps.db.surveyInvitations.deleteByEventId(event._id),
      ]);

      if (!existing.purgedAt) {
        await deps.db.eventSurveys.update(event._id, {
          status: 'CLOSED',
          closedAt: existing.closedAt ?? now,
          purgedAt: now,
          updatedAt: now,
        });

        await logEventActivity(deps.db, {
          eventId: event._id,
          type: 'SURVEY_PURGED',
          detail: 'Alle Feedback-Antworten und Umfrage-Einladungen manuell und endgültig gelöscht.',
        });
      }

      return reply.code(204).send();
    },
  );

  // POST /api/survey-invitation-previews (anonymous, token in JSON body)
  app.post('/api/survey-invitation-previews', async (request) => {
    await limitSurveyAccess(deps, request.ip, 'preview');
    const body = parseWithSchema(surveyInvitationPreviewInputSchema, request.body);
    const tokenHash = hashToken(body.token);

    const invitation = await deps.db.surveyInvitations.findByTokenHash(tokenHash);
    if (!invitation) {
      throw new ApiError(
        404,
        'NOT_FOUND',
        'Ungültiger oder gelöschter Umfrage-Link.',
      );
    }

    const now = new Date().toISOString();
    const [event, surveyRaw] = await Promise.all([
      deps.db.events.findById(invitation.eventId),
      deps.db.eventSurveys.findByEventId(invitation.eventId),
    ]);
    const survey = await resolveSurveyDocWithAutoClose(deps, surveyRaw, now);

    if (!event || !survey || survey.purgedAt || survey.status === 'DRAFT') {
      throw new ApiError(
        404,
        'NOT_FOUND',
        'Ungültiger oder gelöschter Umfrage-Link.',
      );
    }

    const eventSummary = {
      name: event.name,
      clubName: event.clubName,
      venue: event.venue,
      startDate: event.startDate,
      endDate: event.endDate,
    };

    if (invitation.submitted) {
      const response: SurveyInvitationPreview = {
        state: 'ALREADY_SUBMITTED',
        event: eventSummary,
      };
      return response;
    }

    if (survey.status === 'CLOSED') {
      const response: SurveyInvitationPreview = {
        state: 'CLOSED',
        event: eventSummary,
        ...(survey.closesAt ? { closesAt: survey.closesAt } : {}),
      };
      return response;
    }

    const allTournaments = await deps.db.tournaments.listByEventId(event._id);
    const byId = new Map(allTournaments.map((t) => [t._id, t]));
    const eligibleTournaments = invitation.eligibleTournamentIds
      .map((id) => byId.get(id))
      .filter((t): t is TournamentDoc => Boolean(t))
      .map((t) => ({
        id: t._id,
        customName: t.customName,
        sfvCategory: t.sfvCategory,
        strengthLevels: t.strengthLevels,
        date: t.date,
      }));

    const response: SurveyInvitationPreview = {
      state: 'OPEN',
      event: eventSummary,
      ...(survey.closesAt ? { closesAt: survey.closesAt } : {}),
      eligibleTournaments,
      config: survey.config,
    };
    return response;
  });

  // POST /api/survey-responses (anonymous, token in JSON body, decoupled write)
  app.post('/api/survey-responses', async (request, reply) => {
    await limitSurveyAccess(deps, request.ip, 'submit');
    const body = parseWithSchema(submitSurveyResponseInputSchema, request.body);
    const tokenHash = hashToken(body.token);

    const invitation = await deps.db.surveyInvitations.findByTokenHash(tokenHash);
    if (!invitation) {
      throw new ApiError(
        404,
        'NOT_FOUND',
        'Ungültiger oder gelöschter Umfrage-Link.',
      );
    }

    const now = new Date().toISOString();
    const survey = await resolveSurveyDocWithAutoClose(
      deps,
      await deps.db.eventSurveys.findByEventId(invitation.eventId),
      now,
    );

    if (!survey || survey.purgedAt || survey.status === 'DRAFT') {
      throw new ApiError(
        404,
        'NOT_FOUND',
        'Ungültiger oder gelöschter Umfrage-Link.',
      );
    }

    if (invitation.submitted) {
      throw new ApiError(
        409,
        'SURVEY_ALREADY_SUBMITTED',
        'Du hast dein Feedback bereits abgesendet — vielen Dank!',
      );
    }

    if (survey.status === 'CLOSED') {
      throw new ApiError(
        409,
        'SURVEY_CLOSED',
        'Diese Feedback-Umfrage ist bereits geschlossen.',
      );
    }

    // Resolve and validate tournamentIds against invitation's eligibleTournamentIds
    const eligibleSet = new Set(invitation.eligibleTournamentIds);
    let selectedTournamentIds: string[];
    if (!body.tournamentIds || body.tournamentIds.length === 0) {
      if (invitation.eligibleTournamentIds.length === 1) {
        selectedTournamentIds = [invitation.eligibleTournamentIds[0]];
      } else {
        throw new ApiError(
          400,
          'VALIDATION_ERROR',
          'Bitte wähle mindestens ein Turnier aus, für das du Feedback gibst.',
        );
      }
    } else {
      selectedTournamentIds = [...new Set(body.tournamentIds)];
      for (const tid of selectedTournamentIds) {
        if (!eligibleSet.has(tid)) {
          throw new ApiError(
            400,
            'VALIDATION_ERROR',
            'Ungültige Turnierauswahl für diesen Einladungslink.',
          );
        }
      }
    }

    // Validate custom answers against locked survey schema
    const customQuestionMap = new Map(
      survey.config.customQuestions.map((q) => [q.id, q]),
    );
    const seenCustomIds = new Set<string>();
    const validatedCustomAnswers: SurveyCustomAnswer[] = [];
    for (const answer of body.customAnswers ?? []) {
      const question = customQuestionMap.get(answer.questionId);
      if (!question) {
        throw new ApiError(
          400,
          'VALIDATION_ERROR',
          'Unbekannte benutzerdefinierte Frage.',
        );
      }
      if (seenCustomIds.has(answer.questionId)) {
        throw new ApiError(
          400,
          'VALIDATION_ERROR',
          'Doppelte Antwort für eine benutzerdefinierte Frage.',
        );
      }
      seenCustomIds.add(answer.questionId);

      if (question.type === 'RATING_1_5') {
        if (answer.text !== undefined) {
          throw new ApiError(
            400,
            'VALIDATION_ERROR',
            'Diese Frage erwartet eine Sternebewertung (1–5).',
          );
        }
        if (answer.rating !== undefined) {
          validatedCustomAnswers.push({
            questionId: answer.questionId,
            rating: answer.rating,
          });
        }
      } else {
        if (answer.rating !== undefined) {
          throw new ApiError(
            400,
            'VALIDATION_ERROR',
            'Diese Frage erwartet eine Textantwort.',
          );
        }
        const trimmed = answer.text?.trim();
        if (trimmed) {
          validatedCustomAnswers.push({
            questionId: answer.questionId,
            text: trimmed,
          });
        }
      }
    }

    // Normalize optional opt-in follow-up contact
    let followUpContact: SurveyFollowUpContact | undefined;
    if (body.followUpContact) {
      const name = body.followUpContact.name?.trim() || undefined;
      const email = body.followUpContact.email?.trim() || undefined;
      if (name || email) {
        followUpContact = {
          ...(name ? { name } : {}),
          ...(email ? { email } : {}),
        };
      }
    }

    // Atomically mark invitation submitted BEFORE inserting decoupled response
    const claimed = await deps.db.surveyInvitations.claimByTokenHash(tokenHash);
    if (!claimed) {
      throw new ApiError(
        409,
        'SURVEY_ALREADY_SUBMITTED',
        'Du hast dein Feedback bereits abgesendet — vielen Dank!',
      );
    }

    const dq = survey.config.defaultQuestions;
    const whatWentWell = dq.whatWentWell ? body.whatWentWell?.trim() || undefined : undefined;
    const whatCanImprove = dq.whatCanImprove ? body.whatCanImprove?.trim() || undefined : undefined;

    // Strictly decoupled SurveyResponse: zero invitationId, registrationId, userId, recipientEmail, or timestamp
    const responseDoc: SurveyResponseDoc = {
      _id: generateId('sres'),
      eventId: survey.eventId,
      tournamentIds: selectedTournamentIds,
      overallSatisfaction: body.overallSatisfaction,
      ...(dq.communicationAndRegistration && body.communicationAndRegistration !== undefined
        ? { communicationAndRegistration: body.communicationAndRegistration }
        : {}),
      ...(dq.scheduleAndWaitingTimes && body.scheduleAndWaitingTimes !== undefined
        ? { scheduleAndWaitingTimes: body.scheduleAndWaitingTimes }
        : {}),
      ...(dq.playingFormatAndFields && body.playingFormatAndFields !== undefined
        ? { playingFormatAndFields: body.playingFormatAndFields }
        : {}),
      ...(dq.refereeingAndFairPlay && body.refereeingAndFairPlay !== undefined
        ? { refereeingAndFairPlay: body.refereeingAndFairPlay }
        : {}),
      ...(dq.cateringAndHospitality && body.cateringAndHospitality !== undefined
        ? { cateringAndHospitality: body.cateringAndHospitality }
        : {}),
      ...(dq.returnNextYear && body.returnNextYear !== undefined
        ? { returnNextYear: body.returnNextYear }
        : {}),
      ...(whatWentWell ? { whatWentWell } : {}),
      ...(whatCanImprove ? { whatCanImprove } : {}),
      customAnswers: validatedCustomAnswers,
      ...(followUpContact ? { followUpContact } : {}),
    };

    await deps.db.surveyResponses.insert(responseDoc);

    return reply.code(201).send({ submitted: true });
  });
}
