import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import type { FastifyInstance } from 'fastify';
import type {
  OrganizerEventShiftPlan,
  VolunteerPersonalShiftsView,
  VolunteerShiftBoard,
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

const CSRF = { [CSRF_HEADER_NAME]: CSRF_HEADER_VALUE };

function extractSessionCookie(
  setCookieHeader: string | string[] | undefined,
): string {
  const raw = Array.isArray(setCookieHeader)
    ? setCookieHeader.find((c) => c.startsWith(`${SESSION_COOKIE_NAME}=`))
    : setCookieHeader;
  if (!raw) throw new Error('Missing __session cookie');
  return raw.split(';')[0]!;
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
    canCreateEvents?: boolean;
  },
) {
  const signupRes = await app.inject({
    method: 'POST',
    url: '/api/users',
    headers: CSRF,
    payload: {
      firstName: input.firstName,
      lastName: input.lastName,
      email: input.email,
      password: input.password,
    },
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
  if (input.canCreateEvents) {
    await db.users.update(userId, { canCreateEvents: true });
  }
  return { userId, email: signupRes.json().user.email as string, cookie };
}

async function createDraftEvent(app: FastifyInstance, cookie: string) {
  const res = await app.inject({
    method: 'POST',
    url: '/api/organizer/events',
    headers: { ...CSRF, cookie },
    payload: {
      name: 'Hallenturnier FC Muster',
      clubName: 'FC Muster',
      regionalAssociation: 'FVRZ',
      venue: 'Dreifachturnhalle Muster',
      contactEmail: 'ok@fcmuster.ch',
      tournamentDays: ['2026-06-13', '2026-06-14'],
    },
  });
  expect(res.statusCode).toBe(201);
  return res.json().id as string;
}

describe('Event-Wide Shift Planning & Volunteers (UC-22 – UC-25)', () => {
  let app: FastifyInstance;
  let db: InMemoryDatabase;
  let emailService: MemoryEmailService;
  let organizerCookie: string;
  let eventId: string;

  beforeEach(async () => {
    db = new InMemoryDatabase();
    emailService = new MemoryEmailService();
    const config = loadConfig({
      NODE_ENV: 'test',
      INTERNAL_JOB_SECRET: 'test-internal-secret',
    });
    app = await buildApp({ config, db, emailService });

    const org = await createVerifiedUser(app, emailService, db, {
      firstName: 'Lukas',
      lastName: 'Meier',
      email: 'ok@fcmuster.ch',
      password: 'sehr-sicheres-passwort-123',
      canCreateEvents: true,
    });
    organizerCookie = org.cookie;
    eventId = await createDraftEvent(app, organizerCookie);
    emailService.sent.length = 0;
  });

  afterEach(async () => {
    await app.close();
  });

  it('manages tasks, time-block shifts, direct assignments, .ics emails, and UI-09 acknowledgement on a PRIVATE draft event', async () => {
    const initialPlanRes = await app.inject({
      method: 'GET',
      url: `/api/organizer/events/${eventId}/shift-plan`,
      headers: { cookie: organizerCookie },
    });
    expect(initialPlanRes.statusCode).toBe(200);
    const initialPlan = initialPlanRes.json() as OrganizerEventShiftPlan;
    expect(initialPlan.config.shiftSignupOpen).toBe(false);
    expect(initialPlan.config.shiftSignupToken.length).toBeGreaterThanOrEqual(16);

    // Create an ORGANIZER_ASSIGNED_ONLY task (Referees)
    const taskRes = await app.inject({
      method: 'POST',
      url: `/api/organizer/events/${eventId}/shift-tasks`,
      headers: { ...CSRF, cookie: organizerCookie },
      payload: {
        title: 'Schiedsrichter',
        category: 'SPIELBETRIEB',
        location: 'Halle A',
        instructions: 'Pfeife mitbringen',
        contact: { name: 'Marco Frei', phone: '+41 79 111 22 33' },
        assignmentMode: 'ORGANIZER_ASSIGNED_ONLY',
        defaultArrivalOffsetMinutes: 20,
      },
    });
    expect(taskRes.statusCode).toBe(201);
    const taskId = taskRes.json().id as string;

    // Create a 2-block shift series
    const shiftsRes = await app.inject({
      method: 'POST',
      url: `/api/organizer/events/${eventId}/shifts`,
      headers: { ...CSRF, cookie: organizerCookie },
      payload: {
        taskId,
        shifts: [
          {
            date: '2026-06-13',
            arrivalTime: '08:40',
            startTime: '09:00',
            endTime: '12:00',
            headcountNeeded: 2,
          },
          {
            date: '2026-06-13',
            arrivalTime: '11:40',
            startTime: '12:00',
            endTime: '15:00',
            headcountNeeded: 2,
          },
        ],
      },
    });
    expect(shiftsRes.statusCode).toBe(201);
    const shiftId = shiftsRes.json().items[0].id as string;

    // Direct assignment locks slot as ASSIGNED and emails .ics + personal UI-09 link
    const assignRes = await app.inject({
      method: 'POST',
      url: `/api/organizer/events/${eventId}/shifts/${shiftId}/assignments`,
      headers: { ...CSRF, cookie: organizerCookie },
      payload: {
        volunteerName: 'Reto Schmid',
        volunteerEmail: 'reto@club.ch',
        volunteerPhone: '+41 79 555 66 77',
        clubTeamAffiliation: '1. Mannschaft',
      },
    });
    expect(assignRes.statusCode).toBe(201);
    const assignment = assignRes.json();
    expect(assignment.status).toBe('ASSIGNED');
    expect(assignment.source).toBe('ORGANIZER_ASSIGNED');

    const sentMail = emailService.sent.at(-1);
    expect(sentMail?.to).toBe('reto@club.ch');
    expect(sentMail?.attachments?.[0]?.name).toMatch(/\.ics$/);
    const icsDecoded = Buffer.from(
      sentMail!.attachments![0]!.contentBase64,
      'base64',
    ).toString('utf8');
    expect(icsDecoded).toContain('BEGIN:VCALENDAR');
    expect(icsDecoded).toContain('DTSTART;TZID=Europe/Zurich:20260613T090000');

    const personalToken = sentMail?.meta?.personalAccessToken;
    expect(personalToken).toBeTruthy();

    // Volunteer views personal shifts on UI-09 (zero login) and acknowledges ASSIGNED -> CONFIRMED
    const personalRes = await app.inject({
      method: 'POST',
      url: '/api/volunteer-personal-shifts',
      headers: CSRF,
      payload: { token: personalToken },
    });
    expect(personalRes.statusCode).toBe(200);
    const personalView = personalRes.json() as VolunteerPersonalShiftsView;
    expect(personalView.shifts).toHaveLength(1);
    expect(personalView.shifts[0]?.status).toBe('ASSIGNED');
    expect(personalView.shifts[0]?.arrivalTime).toBe('08:40');

    const confirmRes = await app.inject({
      method: 'POST',
      url: '/api/volunteer-personal-shifts/confirmations',
      headers: CSRF,
      payload: { token: personalToken, assignmentId: assignment.id },
    });
    expect(confirmRes.statusCode).toBe(200);
    expect(confirmRes.json().shifts[0].status).toBe('CONFIRMED');

    // Organizer event detail & summary reflect shiftSummary
    const detailRes = await app.inject({
      method: 'GET',
      url: `/api/organizer/events/${eventId}`,
      headers: { cookie: organizerCookie },
    });
    expect(detailRes.statusCode).toBe(200);
    expect(detailRes.json().shiftSummary).toMatchObject({
      totalSlots: 4,
      filledSlots: 1,
      confirmedSlots: 1,
      openSlots: 3,
    });

    // Cannot reduce headcountNeeded below active assignment count
    const reduceRes = await app.inject({
      method: 'PATCH',
      url: `/api/organizer/events/${eventId}/shifts/${shiftId}`,
      headers: { ...CSRF, cookie: organizerCookie },
      payload: { headcountNeeded: 1 },
    });
    expect(reduceRes.statusCode).toBe(200);

    // Editing shift time emails the confirmed volunteer
    const beforeMailCount = emailService.sent.length;
    const editTimeRes = await app.inject({
      method: 'PATCH',
      url: `/api/organizer/events/${eventId}/shifts/${shiftId}`,
      headers: { ...CSRF, cookie: organizerCookie },
      payload: { startTime: '09:30', arrivalTime: '09:10', notifyVolunteers: true },
    });
    expect(editTimeRes.statusCode).toBe(200);
    expect(editTimeRes.json().notifiedCount).toBe(1);
    expect(emailService.sent.length).toBe(beforeMailCount + 1);
    expect(emailService.sent.at(-1)?.meta?.kind).toBe('SHIFT_UPDATED');

    // Removing assignment frees slot & emails volunteer
    const removeRes = await app.inject({
      method: 'DELETE',
      url: `/api/organizer/events/${eventId}/shift-assignments/${assignment.id}?notifyVolunteer=true`,
      headers: { ...CSRF, cookie: organizerCookie },
    });
    expect(removeRes.statusCode).toBe(204);
    expect(emailService.sent.at(-1)?.meta?.kind).toBe('SHIFT_REMOVED');
  });

  it('enforces privacy on UI-08, 30-min guest hold & verification, overlap override, token rotation, and signed-in instant confirm', async () => {
    // Open self-signup
    const openRes = await app.inject({
      method: 'PATCH',
      url: `/api/organizer/events/${eventId}/shift-plan`,
      headers: { ...CSRF, cookie: organizerCookie },
      payload: { shiftSignupOpen: true },
    });
    expect(openRes.statusCode).toBe(200);
    const signupToken = openRes.json().config.shiftSignupToken as string;

    // Create one OPEN task and one ORGANIZER_ASSIGNED_ONLY task
    const openTaskRes = await app.inject({
      method: 'POST',
      url: `/api/organizer/events/${eventId}/shift-tasks`,
      headers: { ...CSRF, cookie: organizerCookie },
      payload: {
        title: 'Festwirtschaft / Kiosk',
        category: 'FESTWIRTSCHAFT',
        assignmentMode: 'OPEN_SELF_SIGNUP',
        defaultArrivalOffsetMinutes: 15,
      },
    });
    const openTaskId = openTaskRes.json().id as string;

    const privateTaskRes = await app.inject({
      method: 'POST',
      url: `/api/organizer/events/${eventId}/shift-tasks`,
      headers: { ...CSRF, cookie: organizerCookie },
      payload: {
        title: 'Turnierleitung',
        category: 'SPIELBETRIEB',
        assignmentMode: 'ORGANIZER_ASSIGNED_ONLY',
        defaultArrivalOffsetMinutes: 15,
      },
    });
    const privateTaskId = privateTaskRes.json().id as string;

    const shiftsRes = await app.inject({
      method: 'POST',
      url: `/api/organizer/events/${eventId}/shifts`,
      headers: { ...CSRF, cookie: organizerCookie },
      payload: {
        taskId: openTaskId,
        shifts: [
          {
            date: '2026-06-13',
            arrivalTime: '08:45',
            startTime: '09:00',
            endTime: '12:00',
            headcountNeeded: 2,
          },
          {
            date: '2026-06-13',
            arrivalTime: '10:45',
            startTime: '11:00',
            endTime: '14:00',
            headcountNeeded: 1,
          },
        ],
      },
    });
    const [shiftA, shiftB] = shiftsRes.json().items as Array<{ id: string }>;

    await app.inject({
      method: 'POST',
      url: `/api/organizer/events/${eventId}/shifts`,
      headers: { ...CSRF, cookie: organizerCookie },
      payload: {
        taskId: privateTaskId,
        shifts: [
          {
            date: '2026-06-13',
            arrivalTime: '08:45',
            startTime: '09:00',
            endTime: '12:00',
            headcountNeeded: 1,
          },
        ],
      },
    });

    // Directly assign someone to shiftA so we can verify UI-08 leaks ZERO volunteer PII
    await app.inject({
      method: 'POST',
      url: `/api/organizer/events/${eventId}/shifts/${shiftA!.id}/assignments`,
      headers: { ...CSRF, cookie: organizerCookie },
      payload: {
        volunteerName: 'Geheim Name',
        volunteerEmail: 'secret@example.ch',
        volunteerPhone: '+41 79 999 88 77',
      },
    });

    const boardRes = await app.inject({
      method: 'POST',
      url: '/api/volunteer-shift-boards',
      headers: CSRF,
      payload: { token: signupToken },
    });
    expect(boardRes.statusCode).toBe(200);
    const board = boardRes.json() as VolunteerShiftBoard;
    expect(board.state).toBe('OPEN');
    // Only OPEN_SELF_SIGNUP task exposed
    expect(board.tasks.map((t) => t.id)).toEqual([openTaskId]);
    expect(JSON.stringify(board)).not.toContain('Geheim Name');
    expect(JSON.stringify(board)).not.toContain('secret@example.ch');
    expect(board.shifts.find((s) => s.id === shiftA!.id)?.remainingSpots).toBe(1);

    // Guest submits overlapping shifts without allowOverlaps -> 409 SHIFT_TIME_OVERLAP
    const overlapRes = await app.inject({
      method: 'POST',
      url: '/api/volunteer-signups',
      headers: CSRF,
      payload: {
        token: signupToken,
        shiftIds: [shiftA!.id, shiftB!.id],
        volunteerName: 'Familie Keller',
        volunteerEmail: 'keller@example.ch',
      },
    });
    expect(overlapRes.statusCode).toBe(409);
    expect(overlapRes.json().error.code).toBe('SHIFT_TIME_OVERLAP');

    // Guest overrides overlap -> 201 PENDING_VERIFICATION (30-min hold)
    const guestSignupRes = await app.inject({
      method: 'POST',
      url: '/api/volunteer-signups',
      headers: CSRF,
      payload: {
        token: signupToken,
        shiftIds: [shiftA!.id, shiftB!.id],
        volunteerName: 'Familie Keller',
        volunteerEmail: 'keller@example.ch',
        clubTeamAffiliation: 'Junioren E1',
        allowOverlaps: true,
      },
    });
    expect(guestSignupRes.statusCode).toBe(201);
    expect(guestSignupRes.json().mode).toBe('PENDING_VERIFICATION');
    expect(guestSignupRes.json().shiftCount).toBe(2);
    const verifyToken = emailService.sent.at(-1)?.meta?.token;
    expect(verifyToken).toBeTruthy();

    // While held, shiftA has 0 remaining spots -> another signup fails with SHIFT_FULL
    const fullRes = await app.inject({
      method: 'POST',
      url: '/api/volunteer-signups',
      headers: CSRF,
      payload: {
        token: signupToken,
        shiftIds: [shiftA!.id],
        volunteerName: 'Zweiter Helfer',
        volunteerEmail: 'second@example.ch',
      },
    });
    expect(fullRes.statusCode).toBe(409);
    expect(fullRes.json().error.code).toBe('SHIFT_FULL');

    // Guest clicks verification link -> both shifts become CONFIRMED & combined .ics emailed
    const verifyRes = await app.inject({
      method: 'POST',
      url: '/api/volunteer-signup-verifications',
      headers: CSRF,
      payload: { token: verifyToken },
    });
    expect(verifyRes.statusCode).toBe(201);
    expect(verifyRes.json().confirmedCount).toBe(2);
    expect(verifyRes.json().personalShifts.shifts).toHaveLength(2);
    const guestPersonalToken = verifyRes.json().personalAccessToken as string;

    // Rotating the unlisted signup token invalidates the old UI-08 link but preserves UI-09
    const rotateRes = await app.inject({
      method: 'PUT',
      url: `/api/organizer/events/${eventId}/shift-plan/signup-token`,
      headers: { ...CSRF, cookie: organizerCookie },
    });
    expect(rotateRes.statusCode).toBe(200);
    const rotatedToken = rotateRes.json().shiftSignupToken as string;
    expect(rotatedToken).not.toBe(signupToken);

    const oldBoardRes = await app.inject({
      method: 'POST',
      url: '/api/volunteer-shift-boards',
      headers: CSRF,
      payload: { token: signupToken },
    });
    expect(oldBoardRes.statusCode).toBe(404);

    const personalStillWorks = await app.inject({
      method: 'POST',
      url: '/api/volunteer-personal-shifts',
      headers: CSRF,
      payload: { token: guestPersonalToken },
    });
    expect(personalStillWorks.statusCode).toBe(200);

    // Signed-in verified user self-signup confirms immediately and shows in GET /api/users/me/shifts
    const signedIn = await createVerifiedUser(app, emailService, db, {
      firstName: 'Anna',
      lastName: 'Bauer',
      email: 'anna@club.ch',
      password: 'ein-sehr-sicheres-passwort-99',
    });

    // Add a fresh open shift for Anna
    const extraShiftRes = await app.inject({
      method: 'POST',
      url: `/api/organizer/events/${eventId}/shifts`,
      headers: { ...CSRF, cookie: organizerCookie },
      payload: {
        taskId: openTaskId,
        shifts: [
          {
            date: '2026-06-14',
            arrivalTime: '08:45',
            startTime: '09:00',
            endTime: '12:00',
            headcountNeeded: 2,
          },
        ],
      },
    });
    const extraShiftId = extraShiftRes.json().items[0].id as string;

    const instantRes = await app.inject({
      method: 'POST',
      url: '/api/volunteer-signups',
      headers: { ...CSRF, cookie: signedIn.cookie },
      payload: {
        token: rotatedToken,
        shiftIds: [extraShiftId],
        volunteerName: 'Anna Bauer',
        volunteerEmail: 'anna@club.ch',
      },
    });
    expect(instantRes.statusCode).toBe(201);
    expect(instantRes.json().mode).toBe('CONFIRMED');

    const myShiftsRes = await app.inject({
      method: 'GET',
      url: '/api/users/me/shifts',
      headers: { cookie: signedIn.cookie },
    });
    expect(myShiftsRes.statusCode).toBe(200);
    expect(myShiftsRes.json().items).toHaveLength(1);
    expect(myShiftsRes.json().items[0].shifts[0].status).toBe('CONFIRMED');

    // Account deletion impact is NOT blocked by volunteer shifts (UC-33)
    const impactRes = await app.inject({
      method: 'GET',
      url: '/api/account-deletion-impact',
      headers: { cookie: signedIn.cookie },
    });
    expect(impactRes.statusCode).toBe(200);
    expect(impactRes.json().items).toEqual([]);
  });

  it('expires 30-min guest holds automatically, supports manual purge, and cleans up on +3-month retention purge', async () => {
    const openRes = await app.inject({
      method: 'PATCH',
      url: `/api/organizer/events/${eventId}/shift-plan`,
      headers: { ...CSRF, cookie: organizerCookie },
      payload: { shiftSignupOpen: true },
    });
    const signupToken = openRes.json().config.shiftSignupToken as string;

    const taskRes = await app.inject({
      method: 'POST',
      url: `/api/organizer/events/${eventId}/shift-tasks`,
      headers: { ...CSRF, cookie: organizerCookie },
      payload: {
        title: 'Grill',
        category: 'FESTWIRTSCHAFT',
        assignmentMode: 'OPEN_SELF_SIGNUP',
      },
    });
    const taskId = taskRes.json().id as string;

    const shiftRes = await app.inject({
      method: 'POST',
      url: `/api/organizer/events/${eventId}/shifts`,
      headers: { ...CSRF, cookie: organizerCookie },
      payload: {
        taskId,
        shifts: [
          {
            date: '2026-06-13',
            arrivalTime: '10:45',
            startTime: '11:00',
            endTime: '14:00',
            headcountNeeded: 1,
          },
        ],
      },
    });
    const shiftId = shiftRes.json().items[0].id as string;

    // Create a guest hold, then manually backdate expiresAt into the past
    const signupRes = await app.inject({
      method: 'POST',
      url: '/api/volunteer-signups',
      headers: CSRF,
      payload: {
        token: signupToken,
        shiftIds: [shiftId],
        volunteerName: 'Late Guest',
        volunteerEmail: 'late@example.ch',
      },
    });
    expect(signupRes.statusCode).toBe(201);
    const expiredToken = emailService.sent.at(-1)?.meta?.token as string;

    const holds = await db.shiftAssignments.listByEventId(eventId);
    expect(holds).toHaveLength(1);
    await db.shiftAssignments.update(holds[0]!._id, {
      expiresAt: '2020-01-01T00:00:00.000Z',
    });

    // Attempting to verify expired token returns 409 SHIFT_VERIFICATION_EXPIRED and frees slot
    const verifyExpired = await app.inject({
      method: 'POST',
      url: '/api/volunteer-signup-verifications',
      headers: CSRF,
      payload: { token: expiredToken },
    });
    expect(verifyExpired.statusCode).toBe(409);
    expect(verifyExpired.json().error.code).toBe('SHIFT_VERIFICATION_EXPIRED');

    // Slot is now free again for direct assignment
    const assignRes = await app.inject({
      method: 'POST',
      url: `/api/organizer/events/${eventId}/shifts/${shiftId}/assignments`,
      headers: { ...CSRF, cookie: organizerCookie },
      payload: {
        volunteerName: 'Peter Graf',
        volunteerEmail: 'peter@example.ch',
      },
    });
    expect(assignRes.statusCode).toBe(201);

    // Manual purge deletes assignments & tokens and blocks reopening signup
    const purgeRes = await app.inject({
      method: 'DELETE',
      url: `/api/organizer/events/${eventId}/shift-plan/volunteers`,
      headers: { ...CSRF, cookie: organizerCookie },
    });
    expect(purgeRes.statusCode).toBe(204);
    expect(await db.shiftAssignments.listByEventId(eventId)).toHaveLength(0);

    const reopenAfterPurge = await app.inject({
      method: 'PATCH',
      url: `/api/organizer/events/${eventId}/shift-plan`,
      headers: { ...CSRF, cookie: organizerCookie },
      payload: { shiftSignupOpen: true },
    });
    expect(reopenAfterPurge.statusCode).toBe(409);

    // Simulate +3-month automatic Event purge
    await db.events.update(eventId, { endDate: '2025-01-01', startDate: '2025-01-01' });
    const internalPurgeRes = await app.inject({
      method: 'POST',
      url: '/api/internal/player-list-purges',
      headers: { authorization: 'Bearer test-internal-secret' },
    });
    expect(internalPurgeRes.statusCode).toBe(201);
    expect(await db.shiftTasks.listByEventId(eventId)).toHaveLength(0);
    expect(await db.shifts.listByEventId(eventId)).toHaveLength(0);
    expect(await db.eventShiftConfigs.findByEventId(eventId)).toBeNull();
  });
});
