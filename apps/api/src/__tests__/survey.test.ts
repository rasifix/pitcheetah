import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import type { FastifyInstance } from 'fastify';
import {
  BUILTIN_TEMPLATE_IDS,
  createDefaultSurveyConfig,
  createDefaultTournamentRules,
} from '@pitcheetah/shared';
import type {
  OrganizerEventSurveyView,
  SurveyInvitationPreview,
} from '@pitcheetah/shared';
import { buildApp } from '../app.js';
import { loadConfig } from '../config.js';
import { InMemoryDatabase } from '../db/memory.js';
import {
  CSRF_HEADER_NAME,
  CSRF_HEADER_VALUE,
  SESSION_COOKIE_NAME,
} from '../lib/security.js';
import { MemoryEmailService } from '../services/email.js';
import type { EmailService, OutgoingEmail } from '../services/email.js';

const CSRF = { [CSRF_HEADER_NAME]: CSRF_HEADER_VALUE };

function extractSessionCookie(
  setCookieHeader: string | string[] | undefined,
): string {
  const raw = Array.isArray(setCookieHeader)
    ? setCookieHeader.find((c) => c.startsWith(`${SESSION_COOKIE_NAME}=`))
    : setCookieHeader;
  if (!raw) throw new Error('Missing __session cookie');
  return raw.split(';')[0];
}

async function createVerifiedUser(
  app: FastifyInstance,
  emailService: MemoryEmailService,
  db: InMemoryDatabase,
  input: {
    firstName: string;
    lastName: string;
    email: string;
    password: string;
  },
) {
  const signupRes = await app.inject({
    method: 'POST',
    url: '/api/users',
    headers: CSRF,
    payload: input,
  });
  expect(signupRes.statusCode).toBe(201);
  const cookie = extractSessionCookie(signupRes.headers['set-cookie']);
  const verifyToken = emailService.sent.at(-1)?.meta?.token;
  expect(verifyToken).toBeTruthy();

  const verifyRes = await app.inject({
    method: 'POST',
    url: '/api/email-verifications',
    headers: CSRF,
    payload: { token: verifyToken },
  });
  expect(verifyRes.statusCode).toBe(201);
  const userId = signupRes.json().user.id as string;
  await db.users.update(userId, { canCreateEvents: true });
  return { userId, email: signupRes.json().user.email as string, cookie };
}

async function seedEventWithTwoTournaments(
  app: FastifyInstance,
  db: InMemoryDatabase,
  organizerCookie: string,
) {
  const eventRes = await app.inject({
    method: 'POST',
    url: '/api/organizer/events',
    headers: { ...CSRF, cookie: organizerCookie },
    payload: {
      name: 'Hallenturnier FC Beispiel',
      clubName: 'FC Beispiel',
      regionalAssociation: 'FVRZ',
      venue: 'Sporthalle Beispiel',
      contactEmail: 'ok@beispiel.ch',
      tournamentDays: ['2026-06-13', '2026-06-14'],
    },
  });
  expect(eventRes.statusCode).toBe(201);
  const eventId = eventRes.json().id as string;

  const baseTournament = {
    strengthLevels: ['LEVEL_1'],
    date: '2026-06-13',
    startTime: '09:00',
    maxTeams: 6,
    groupCount: 1,
    fieldCount: 1,
    playersOnPitch: '5v5',
    maxSquadSize: 10,
    withReferee: true,
    playingMode: 'GROUP_ONLY',
    includeLowerPlacementGames: false,
    playTimeMinutes: 10,
    pauseMinutes: 2,
    tiebreakers: ['POINTS', 'GOAL_DIFFERENCE', 'GOALS_SCORED'],
    showScoresPublicly: true,
    playerListRequired: false,
    rules: createDefaultTournamentRules(BUILTIN_TEMPLATE_IDS.INDOOR_HALL),
  };

  const t1Res = await app.inject({
    method: 'POST',
    url: `/api/organizer/events/${eventId}/tournaments`,
    headers: { ...CSRF, cookie: organizerCookie },
    payload: {
      ...baseTournament,
      customName: 'Junioren E 1. Stärkeklasse',
      sfvCategory: 'JUNIOREN_E',
    },
  });
  expect(t1Res.statusCode).toBe(201);
  const t1Id = t1Res.json().id as string;

  const t2Res = await app.inject({
    method: 'POST',
    url: `/api/organizer/events/${eventId}/tournaments`,
    headers: { ...CSRF, cookie: organizerCookie },
    payload: {
      ...baseTournament,
      customName: 'Junioren D7 1. Stärkeklasse',
      sfvCategory: 'JUNIOREN_D7',
      startTime: '14:00',
    },
  });
  expect(t2Res.statusCode).toBe(201);
  const t2Id = t2Res.json().id as string;

  // Generate schedules and publish Event
  await app.inject({
    method: 'PUT',
    url: `/api/organizer/tournaments/${t1Id}/schedule`,
    headers: { ...CSRF, cookie: organizerCookie },
    payload: {},
  });
  await app.inject({
    method: 'PUT',
    url: `/api/organizer/tournaments/${t2Id}/schedule`,
    headers: { ...CSRF, cookie: organizerCookie },
    payload: {},
  });

  const pubRes = await app.inject({
    method: 'PUT',
    url: `/api/organizer/events/${eventId}/publication`,
    headers: { ...CSRF, cookie: organizerCookie },
    payload: {
      registrationOpensAt: '2026-01-01T08:00:00.000Z',
      registrationClosesAt: '2026-06-10T18:00:00.000Z',
    },
  });
  expect(pubRes.statusCode).toBe(200);

  // Seed registrations directly for clean eligibility testing
  const now = new Date().toISOString();
  const regs = [
    // Verified coach 1 in BOTH tournaments (CONFIRMED + PAID) -> 1 deduplicated email
    {
      _id: 'reg-1',
      eventId,
      tournamentId: t1Id,
      submitterUserId: 'u-sub',
      teamName: 'FC Nord a',
      clubName: 'FC Nord',
      trainerName: 'Coach Eins',
      trainerEmail: 'coach1@nord.ch',
      trainerEmailVerified: true,
      trainerPhone: '+41 79 111 11 11',
      status: 'PAID' as const,
      players: [],
      createdAt: now,
      updatedAt: now,
    },
    {
      _id: 'reg-2',
      eventId,
      tournamentId: t2Id,
      submitterUserId: 'u-sub',
      teamName: 'FC Nord b',
      clubName: 'FC Nord',
      trainerName: 'Coach Eins',
      trainerEmail: 'COACH1@NORD.CH',
      trainerEmailVerified: true,
      trainerPhone: '+41 79 111 11 11',
      status: 'CONFIRMED' as const,
      players: [],
      createdAt: now,
      updatedAt: now,
    },
    // Verified coach 2 in ONLY t2
    {
      _id: 'reg-3',
      eventId,
      tournamentId: t2Id,
      submitterUserId: 'u-sub2',
      teamName: 'FC Süd a',
      clubName: 'FC Süd',
      trainerName: 'Coach Zwei',
      trainerEmail: 'coach2@sued.ch',
      trainerEmailVerified: true,
      trainerPhone: '+41 79 222 22 22',
      status: 'CONFIRMED' as const,
      players: [],
      createdAt: now,
      updatedAt: now,
    },
    // Excluded: NO_SHOW
    {
      _id: 'reg-noshow',
      eventId,
      tournamentId: t1Id,
      submitterUserId: 'u-sub3',
      teamName: 'FC Weg',
      clubName: 'FC Weg',
      trainerName: 'No Show',
      trainerEmail: 'noshow@weg.ch',
      trainerEmailVerified: true,
      trainerPhone: '+41 79 333 33 33',
      status: 'NO_SHOW' as const,
      players: [],
      createdAt: now,
      updatedAt: now,
    },
    // Excluded: CANCELLED
    {
      _id: 'reg-cancel',
      eventId,
      tournamentId: t1Id,
      submitterUserId: 'u-sub4',
      teamName: 'FC Cancel',
      clubName: 'FC Cancel',
      trainerName: 'Cancelled',
      trainerEmail: 'cancel@fc.ch',
      trainerEmailVerified: true,
      trainerPhone: '+41 79 444 44 44',
      status: 'CANCELLED' as const,
      players: [],
      createdAt: now,
      updatedAt: now,
    },
    // Excluded: unverified coach email
    {
      _id: 'reg-unverified',
      eventId,
      tournamentId: t1Id,
      submitterUserId: 'u-sub5',
      teamName: 'FC Unverified',
      clubName: 'FC Unverified',
      trainerName: 'Unverified',
      trainerEmail: 'unverified@fc.ch',
      trainerEmailVerified: false,
      trainerPhone: '+41 79 555 55 55',
      status: 'CONFIRMED' as const,
      players: [],
      createdAt: now,
      updatedAt: now,
    },
  ];
  for (const reg of regs) {
    await db.registrations.insert(reg);
  }

  return { eventId, t1Id, t2Id };
}

describe('Post-Tournament Trainer Feedback Survey API (UC-30)', () => {
  let app: FastifyInstance;
  let db: InMemoryDatabase;
  let emailService: MemoryEmailService;

  beforeEach(async () => {
    db = new InMemoryDatabase();
    emailService = new MemoryEmailService(false);
    const config = loadConfig({
      NODE_ENV: 'test',
      DB_DRIVER: 'memory',
      APP_BASE_URL: 'https://pitcheetah.ch',
      INTERNAL_JOB_SECRET: 'test-internal-secret-1234',
    });
    app = await buildApp({ config, db, emailService, logger: false });
  });

  afterEach(async () => {
    await app.close();
  });

  it('supports draft config, enforces all-finished gate, deduplicates one-shot emails, records decoupled responses, aggregates debrief, and purges cleanly', async () => {
    const organizer = await createVerifiedUser(app, emailService, db, {
      firstName: 'Anna',
      lastName: 'Meier',
      email: 'ok@beispiel.ch',
      password: 'swiss tournament organizer passphrase',
    });
    const outsider = await createVerifiedUser(app, emailService, db, {
      firstName: 'Reto',
      lastName: 'Fremd',
      email: 'outsider@beispiel.ch',
      password: 'another secure swiss passphrase',
    });

    const { eventId, t1Id, t2Id } = await seedEventWithTwoTournaments(
      app,
      db,
      organizer.cookie,
    );

    // Outsider cannot read survey
    const forbiddenRes = await app.inject({
      method: 'GET',
      url: `/api/organizer/events/${eventId}/survey`,
      headers: { cookie: outsider.cookie },
    });
    expect(forbiddenRes.statusCode).toBe(403);

    // Default DRAFT view before tournaments finish
    const initialGet = await app.inject({
      method: 'GET',
      url: `/api/organizer/events/${eventId}/survey`,
      headers: { cookie: organizer.cookie },
    });
    expect(initialGet.statusCode).toBe(200);
    const initialView = initialGet.json() as OrganizerEventSurveyView;
    expect(initialView.status).toBe('DRAFT');
    expect(initialView.eligibility.allTournamentsFinished).toBe(false);
    expect(initialView.eligibility.canSend).toBe(false);

    // Customize draft config (disable catering, add 2 custom questions)
    const putRes = await app.inject({
      method: 'PUT',
      url: `/api/organizer/events/${eventId}/survey`,
      headers: { ...CSRF, cookie: organizer.cookie },
      payload: {
        defaultQuestions: {
          ...createDefaultSurveyConfig().defaultQuestions,
          cateringAndHospitality: false,
        },
        customQuestions: [
          { type: 'RATING_1_5', prompt: 'Anreise & Parkplätze' },
          { type: 'TEXT', prompt: 'Ideen fürs Rahmenprogramm?' },
        ],
      },
    });
    expect(putRes.statusCode).toBe(200);
    const draftView = putRes.json() as OrganizerEventSurveyView;
    expect(draftView.config.defaultQuestions.cateringAndHospitality).toBe(false);
    expect(draftView.config.customQuestions).toHaveLength(2);
    const [qPark, qIdea] = draftView.config.customQuestions;

    // Cannot send while tournaments are not FINISHED
    const blockedSend = await app.inject({
      method: 'POST',
      url: `/api/organizer/events/${eventId}/survey/invitations`,
      headers: { ...CSRF, cookie: organizer.cookie },
    });
    expect(blockedSend.statusCode).toBe(409);
    expect(blockedSend.json().error.code).toBe('INVALID_STATE_TRANSITION');

    // Mark only 1 tournament FINISHED -> still blocked
    await db.tournaments.update(t1Id, { registrationStatus: 'FINISHED' });
    const halfFinishedSend = await app.inject({
      method: 'POST',
      url: `/api/organizer/events/${eventId}/survey/invitations`,
      headers: { ...CSRF, cookie: organizer.cookie },
    });
    expect(halfFinishedSend.statusCode).toBe(409);

    // Mark both tournaments FINISHED -> eligibleCoachCount = 2, unverifiedCoachCount = 1
    await db.tournaments.update(t2Id, { registrationStatus: 'FINISHED' });
    const readyGet = await app.inject({
      method: 'GET',
      url: `/api/organizer/events/${eventId}/survey`,
      headers: { cookie: organizer.cookie },
    });
    expect(readyGet.json().eligibility).toEqual({
      allTournamentsFinished: true,
      activeTournamentsCount: 2,
      finishedTournamentsCount: 2,
      eligibleCoachCount: 2,
      unverifiedCoachCount: 1,
      canSend: true,
    });

    const emailCountBeforeSend = emailService.sent.length;
    const sendRes = await app.inject({
      method: 'POST',
      url: `/api/organizer/events/${eventId}/survey/invitations`,
      headers: { ...CSRF, cookie: organizer.cookie },
    });
    expect(sendRes.statusCode).toBe(201);
    expect(sendRes.json().failedDeliveryCount).toBe(0);
    expect(sendRes.json().survey.status).toBe('OPEN');
    expect(sendRes.json().survey.invitedCount).toBe(2);
    expect(sendRes.json().survey.closesAt).toBeTruthy();

    // Strictly 2 deduplicated emails sent with URL fragment tokens
    const surveyEmails = emailService.sent.slice(emailCountBeforeSend);
    expect(surveyEmails).toHaveLength(2);
    expect(surveyEmails.map((m) => m.to).sort()).toEqual([
      'coach1@nord.ch',
      'coach2@sued.ch',
    ]);
    for (const mail of surveyEmails) {
      expect(mail.meta?.link).toContain('/survey#token=');
      expect(mail.meta?.link).not.toContain('?token=');
    }

    // Cannot edit config or re-send after dispatch
    const lockedPut = await app.inject({
      method: 'PUT',
      url: `/api/organizer/events/${eventId}/survey`,
      headers: { ...CSRF, cookie: organizer.cookie },
      payload: createDefaultSurveyConfig(),
    });
    expect(lockedPut.statusCode).toBe(409);

    const secondSend = await app.inject({
      method: 'POST',
      url: `/api/organizer/events/${eventId}/survey/invitations`,
      headers: { ...CSRF, cookie: organizer.cookie },
    });
    expect(secondSend.statusCode).toBe(409);

    const coach1Token = surveyEmails.find((m) => m.to === 'coach1@nord.ch')!.meta!.token;
    const coach2Token = surveyEmails.find((m) => m.to === 'coach2@sued.ch')!.meta!.token;

    // Preview coach 1 (2 eligible tournaments, NO email exposed!)
    const prev1Res = await app.inject({
      method: 'POST',
      url: '/api/survey-invitation-previews',
      headers: CSRF,
      payload: { token: coach1Token },
    });
    expect(prev1Res.statusCode).toBe(200);
    const prev1 = prev1Res.json() as SurveyInvitationPreview;
    expect(prev1.state).toBe('OPEN');
    expect(prev1.eligibleTournaments).toHaveLength(2);
    expect(JSON.stringify(prev1)).not.toContain('coach1@nord.ch');

    // Coach 1 submits response for both tournaments (including disabled catering -> ignored)
    const submit1 = await app.inject({
      method: 'POST',
      url: '/api/survey-responses',
      headers: CSRF,
      payload: {
        token: coach1Token,
        tournamentIds: [t1Id, t2Id],
        overallSatisfaction: 5,
        communicationAndRegistration: 5,
        cateringAndHospitality: 1, // disabled in config -> must not be stored!
        returnNextYear: 'YES',
        whatWentWell: 'Sehr pünktlicher Spielplan!',
        customAnswers: [
          { questionId: qPark.id, rating: 4 },
          { questionId: qIdea.id, text: 'Torwandschiessen' },
        ],
        followUpContact: { name: 'Coach Eins', email: 'coach1@nord.ch' },
      },
    });
    expect(submit1.statusCode).toBe(201);
    expect(submit1.json()).toEqual({ submitted: true });

    // Re-previewing coach 1 shows ALREADY_SUBMITTED; re-submitting fails 409
    const prev1After = await app.inject({
      method: 'POST',
      url: '/api/survey-invitation-previews',
      headers: CSRF,
      payload: { token: coach1Token },
    });
    expect(prev1After.statusCode).toBe(200);
    expect(prev1After.json().state).toBe('ALREADY_SUBMITTED');

    const resubmit1 = await app.inject({
      method: 'POST',
      url: '/api/survey-responses',
      headers: CSRF,
      payload: {
        token: coach1Token,
        tournamentIds: [t1Id],
        overallSatisfaction: 2,
      },
    });
    expect(resubmit1.statusCode).toBe(409);
    expect(resubmit1.json().error.code).toBe('SURVEY_ALREADY_SUBMITTED');

    // Coach 2 has 1 eligible tournament (t2Id) -> cannot pick t1Id, auto-tags t2Id when omitted
    const badTourSubmit = await app.inject({
      method: 'POST',
      url: '/api/survey-responses',
      headers: CSRF,
      payload: {
        token: coach2Token,
        tournamentIds: [t1Id],
        overallSatisfaction: 4,
      },
    });
    expect(badTourSubmit.statusCode).toBe(400);

    const submit2 = await app.inject({
      method: 'POST',
      url: '/api/survey-responses',
      headers: CSRF,
      payload: {
        token: coach2Token,
        overallSatisfaction: 3,
        returnNextYear: 'MAYBE',
        whatCanImprove: 'Kürzere Wartezeiten zwischen Spielen',
      },
    });
    expect(submit2.statusCode).toBe(201);

    // Verify true architectural decoupling in database!
    const storedInvitations = [...db.surveyInvitationStore.values()];
    expect(storedInvitations).toHaveLength(2);
    for (const inv of storedInvitations) {
      expect(inv.submitted).toBe(true);
      expect('submittedAt' in inv).toBe(false);
    }
    const storedResponses = [...db.surveyResponseStore.values()];
    expect(storedResponses).toHaveLength(2);
    for (const resp of storedResponses) {
      expect('invitationId' in resp).toBe(false);
      expect('registrationId' in resp).toBe(false);
      expect('userId' in resp).toBe(false);
      expect('recipientEmail' in resp).toBe(false);
      expect('createdAt' in resp).toBe(false);
      expect('submittedAt' in resp).toBe(false);
      expect(resp.cateringAndHospitality).toBeUndefined();
    }

    // Organizer views aggregated debrief summary
    const debriefRes = await app.inject({
      method: 'GET',
      url: `/api/organizer/events/${eventId}/survey`,
      headers: { cookie: organizer.cookie },
    });
    expect(debriefRes.statusCode).toBe(200);
    const debrief = debriefRes.json() as OrganizerEventSurveyView;
    expect(debrief.invitedCount).toBe(2);
    expect(debrief.submittedCount).toBe(2);
    expect(debrief.summary?.responseRate).toBe(1);
    expect(debrief.summary?.overall.overallSatisfaction.average).toBe(4);
    expect(debrief.summary?.overall.cateringAndHospitality).toBeUndefined();
    expect(debrief.summary?.byTournament).toHaveLength(2);
    expect(debrief.summary?.byTournament[0].aggregate.responseCount).toBe(1);
    expect(debrief.summary?.byTournament[1].aggregate.responseCount).toBe(2);
    expect(debrief.summary?.followUpContacts).toHaveLength(1);

    // Manual early close
    const closeRes = await app.inject({
      method: 'PATCH',
      url: `/api/organizer/events/${eventId}/survey`,
      headers: { ...CSRF, cookie: organizer.cookie },
      payload: { status: 'CLOSED' },
    });
    expect(closeRes.statusCode).toBe(200);
    expect(closeRes.json().status).toBe('CLOSED');
    expect(closeRes.json().summary.responseCount).toBe(2);

    // Manual purge deletes invitations & responses and hides summary
    const purgeRes = await app.inject({
      method: 'DELETE',
      url: `/api/organizer/events/${eventId}/survey/responses`,
      headers: { ...CSRF, cookie: organizer.cookie },
    });
    expect(purgeRes.statusCode).toBe(204);
    expect(db.surveyInvitationStore.size).toBe(0);
    expect(db.surveyResponseStore.size).toBe(0);

    const afterPurge = await app.inject({
      method: 'GET',
      url: `/api/organizer/events/${eventId}/survey`,
      headers: { cookie: organizer.cookie },
    });
    expect(afterPurge.json().purgedAt).toBeTruthy();
    expect(afterPurge.json().summary).toBeUndefined();

    // Old token now returns 404
    const deadPreview = await app.inject({
      method: 'POST',
      url: '/api/survey-invitation-previews',
      headers: CSRF,
      payload: { token: coach1Token },
    });
    expect(deadPreview.statusCode).toBe(404);

    // Activity log recorded SURVEY_SENT, SURVEY_CLOSED, SURVEY_PURGED under OPERATIONS
    const actRes = await app.inject({
      method: 'GET',
      url: `/api/organizer/events/${eventId}/activities?category=OPERATIONS`,
      headers: { cookie: organizer.cookie },
    });
    const actTypes = (actRes.json().items as Array<{ type: string }>).map((a) => a.type);
    expect(actTypes).toContain('SURVEY_SENT');
    expect(actTypes).toContain('SURVEY_CLOSED');
    expect(actTypes).toContain('SURVEY_PURGED');
  });

  it('auto-closes expired surveys after 14 days and purges survey data on +3-month retention run', async () => {
    const organizer = await createVerifiedUser(app, emailService, db, {
      firstName: 'Lukas',
      lastName: 'Weber',
      email: 'ok@beispiel.ch',
      password: 'swiss tournament organizer passphrase',
    });
    const { eventId, t1Id, t2Id } = await seedEventWithTwoTournaments(
      app,
      db,
      organizer.cookie,
    );
    await db.tournaments.update(t1Id, { registrationStatus: 'FINISHED' });
    await db.tournaments.update(t2Id, { registrationStatus: 'FINISHED' });

    const countBefore = emailService.sent.length;
    const sendRes = await app.inject({
      method: 'POST',
      url: `/api/organizer/events/${eventId}/survey/invitations`,
      headers: { ...CSRF, cookie: organizer.cookie },
    });
    expect(sendRes.statusCode).toBe(201);
    const token = emailService.sent[countBefore].meta!.token;

    // Backdate closesAt to the past -> auto-close triggers on read & submit
    await db.eventSurveys.update(eventId, {
      closesAt: '2020-01-01T00:00:00.000Z',
    });

    const previewRes = await app.inject({
      method: 'POST',
      url: '/api/survey-invitation-previews',
      headers: CSRF,
      payload: { token },
    });
    expect(previewRes.statusCode).toBe(200);
    expect(previewRes.json().state).toBe('CLOSED');

    const submitRes = await app.inject({
      method: 'POST',
      url: '/api/survey-responses',
      headers: CSRF,
      payload: { token, overallSatisfaction: 5 },
    });
    expect(submitRes.statusCode).toBe(409);
    expect(submitRes.json().error.code).toBe('SURVEY_CLOSED');

    // Backdate event endDate > 3 months ago and run daily retention purge job
    await db.events.update(eventId, { endDate: '2020-01-01' });
    const purgeJobRes = await app.inject({
      method: 'POST',
      url: '/api/internal/player-list-purges',
      headers: { authorization: 'Bearer test-internal-secret-1234' },
    });
    expect(purgeJobRes.statusCode).toBe(201);
    expect(db.eventSurveyStore.size).toBe(0);
    expect(db.surveyInvitationStore.size).toBe(0);
    expect(db.surveyResponseStore.size).toBe(0);
  });

  it('rolls back to DRAFT with 502 EMAIL_SEND_FAILED if all email deliveries fail', async () => {
    let failSurveyEmails = false;
    const flakyEmail: EmailService = {
      send: async (mail: OutgoingEmail) => {
        if (failSurveyEmails) {
          throw new Error('Brevo unavailable');
        }
        await emailService.send(mail);
      },
    };
    const config = loadConfig({
      NODE_ENV: 'test',
      DB_DRIVER: 'memory',
      APP_BASE_URL: 'https://pitcheetah.ch',
    });
    const flakyApp = await buildApp({
      config,
      db,
      emailService: flakyEmail,
      logger: false,
    });

    try {
      const organizer = await createVerifiedUser(flakyApp, emailService, db, {
        firstName: 'Nora',
        lastName: 'Brunner',
        email: 'ok@beispiel.ch',
        password: 'swiss tournament organizer passphrase',
      });
      const { eventId, t1Id, t2Id } = await seedEventWithTwoTournaments(
        flakyApp,
        db,
        organizer.cookie,
      );
      await db.tournaments.update(t1Id, { registrationStatus: 'FINISHED' });
      await db.tournaments.update(t2Id, { registrationStatus: 'FINISHED' });

      failSurveyEmails = true;
      const failedSend = await flakyApp.inject({
        method: 'POST',
        url: `/api/organizer/events/${eventId}/survey/invitations`,
        headers: { ...CSRF, cookie: organizer.cookie },
      });
      expect(failedSend.statusCode).toBe(502);
      expect(failedSend.json().error.code).toBe('EMAIL_SEND_FAILED');
      expect(db.surveyInvitationStore.size).toBe(0);

      // Survey remains in DRAFT and can be retried once Brevo recovers
      failSurveyEmails = false;
      const retrySend = await flakyApp.inject({
        method: 'POST',
        url: `/api/organizer/events/${eventId}/survey/invitations`,
        headers: { ...CSRF, cookie: organizer.cookie },
      });
      expect(retrySend.statusCode).toBe(201);
      expect(retrySend.json().survey.status).toBe('OPEN');
    } finally {
      await flakyApp.close();
    }
  });
});
