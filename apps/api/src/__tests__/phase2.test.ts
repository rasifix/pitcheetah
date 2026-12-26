import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import type { FastifyInstance } from 'fastify';
import { RULE_PRESETS } from '@pitcheetah/shared';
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
    phone?: string;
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
  // Existing organizer scenarios represent already invited pilot organizers.
  const createdUser = signupRes.json().user as { id: string };
  await db.users.update(createdUser.id, { canCreateEvents: true });
  return {
    userId: signupRes.json().user.id as string,
    email: signupRes.json().user.email as string,
    cookie,
  };
}

describe('Pitcheetah API — Phase 2 Organizer Events, Tournaments & Trainer Workspace', () => {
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
    });
    app = await buildApp({ config, db, emailService, logger: false });
  });

  afterEach(async () => {
    await app.close();
  });

  it('blocks unverified accounts with 403 EMAIL_NOT_VERIFIED on organizer and trainer writes', async () => {
    const signupRes = await app.inject({
      method: 'POST',
      url: '/api/users',
      headers: CSRF,
      payload: {
        firstName: 'Unverified',
        lastName: 'User',
        email: 'unverified@club.ch',
        password: 'gruener rasen am samstag',
      },
    });
    const cookie = extractSessionCookie(signupRes.headers['set-cookie']);

    const evRes = await app.inject({
      method: 'POST',
      url: '/api/organizer/events',
      headers: { ...CSRF, cookie },
      payload: {
        name: 'Test Cup',
        clubName: 'FC Test',
        regionalAssociation: 'FVBJ',
        venue: 'Halle',
        contactEmail: 'unverified@club.ch',
        tournamentDays: ['2027-06-12'],
      },
    });
    expect(evRes.statusCode).toBe(403);
    expect(evRes.json().error.code).toBe('EMAIL_NOT_VERIFIED');

    const teamRes = await app.inject({
      method: 'POST',
      url: '/api/trainer/teams',
      headers: { ...CSRF, cookie },
      payload: { clubName: 'FC Test', sfvCategory: 'JUNIOREN_E' },
    });
    expect(teamRes.statusCode).toBe(403);
    expect(teamRes.json().error.code).toBe('EMAIL_NOT_VERIFIED');
  });

  it('requires verifying distinct Event contactEmail before publishing, and handles full Co-Organizer invitation & removal guards', async () => {
    const owner = await createVerifiedUser(app, emailService, db, {
      firstName: 'Marco',
      lastName: 'Duss',
      email: 'marco@scmuenchenbuchsee.ch',
      password: 'OwnerPassword2027!',
    });

    // Create Event with distinct contactEmail (buchsicup@...) -> starts unverified & private
    const createEvRes = await app.inject({
      method: 'POST',
      url: '/api/organizer/events',
      headers: { ...CSRF, cookie: owner.cookie },
      payload: {
        name: '30. Buchsicup 2027',
        clubName: 'SC Münchenbuchsee',
        regionalAssociation: 'FVBJ',
        venue: 'Bodenackerhalle',
        description: 'Grosse Festwirtschaft vor Ort.\nGratis Parkplätze.',
        contactEmail: 'buchsicup@scmuenchenbuchsee.ch',
        tournamentDays: ['2027-01-23', '2027-01-16', '2027-01-17'],
        defaultEntryFeeChf: 120,
      },
    });
    expect(createEvRes.statusCode).toBe(201);
    const event = createEvRes.json();
    expect(event.published).toBe(false);
    expect(event.contactEmailVerified).toBe(false);
    expect(event.tournamentDays).toEqual([
      '2027-01-16',
      '2027-01-17',
      '2027-01-23',
    ]);
    expect(event.startDate).toBe('2027-01-16');
    expect(event.endDate).toBe('2027-01-23');
    expect(event.description).toContain('Grosse Festwirtschaft');

    // Publishing before verifying contactEmail fails with 403 EMAIL_NOT_VERIFIED
    const pubFail = await app.inject({
      method: 'PUT',
      url: `/api/organizer/events/${event.id}/publication`,
      headers: { ...CSRF, cookie: owner.cookie },
      payload: {
        registrationOpensAt: '2026-10-01T08:00:00Z',
        registrationClosesAt: '2027-10-01T08:00:00Z',
      },
    });
    expect(pubFail.statusCode).toBe(403);
    expect(pubFail.json().error.code).toBe('EMAIL_NOT_VERIFIED');

    // Verify contactEmail using token sent via Brevo
    const contactToken = emailService.sent.at(-1)?.meta?.token;
    expect(contactToken).toBeTruthy();
    const verifyContact = await app.inject({
      method: 'POST',
      url: '/api/email-verifications',
      headers: CSRF,
      payload: { token: contactToken },
    });
    expect(verifyContact.statusCode).toBe(201);
    expect(verifyContact.json().purpose).toBe('EVENT_CONTACT');

    const tournamentRes = await app.inject({
      method: 'POST',
      url: `/api/organizer/events/${event.id}/tournaments`,
      headers: { ...CSRF, cookie: owner.cookie },
      payload: {
        customName: 'Junioren E',
        sfvCategory: 'JUNIOREN_E',
        strengthLevels: ['LEVEL_1'],
        date: '2027-01-16',
        startTime: '09:00',
        maxTeams: 4,
        groupCount: 1,
        fieldCount: 1,
        playersOnPitch: '5v5',
        maxSquadSize: 9,
        withReferee: true,
        playingMode: 'GROUP_ONLY',
        includeLowerPlacementGames: false,
        playTimeMinutes: 10,
        pauseMinutes: 2,
        tiebreakers: ['POINTS', 'GOAL_DIFFERENCE'],
        showScoresPublicly: true,
        playerListRequired: true,
        rules: RULE_PRESETS.SFV_OUTDOOR,
      },
    });
    expect(tournamentRes.statusCode).toBe(201);
    const scheduleRes = await app.inject({
      method: 'PUT',
      url: `/api/organizer/tournaments/${tournamentRes.json().id}/schedule`,
      headers: { ...CSRF, cookie: owner.cookie },
    });
    expect(scheduleRes.statusCode).toBe(200);

    const invalidDeadline = await app.inject({
      method: 'PUT',
      url: `/api/organizer/events/${event.id}/publication`,
      headers: { ...CSRF, cookie: owner.cookie },
      payload: {
        registrationOpensAt: '2026-10-01T08:00:00Z',
        registrationClosesAt: '2026-09-30T08:00:00Z',
      },
    });
    expect(invalidDeadline.statusCode).toBe(409);
    expect(invalidDeadline.json().error.code).toBe('INVALID_STATE_TRANSITION');

    // Now publishing succeeds
    const pubOk = await app.inject({
      method: 'PUT',
      url: `/api/organizer/events/${event.id}/publication`,
      headers: { ...CSRF, cookie: owner.cookie },
      payload: {
        registrationOpensAt: '2026-10-01T08:00:00Z',
        registrationClosesAt: '2027-10-01T08:00:00Z',
      },
    });
    expect(pubOk.statusCode).toBe(200);
    expect(pubOk.json().published).toBe(true);
    expect(pubOk.json().registrationClosesAt).toBe('2027-10-01T08:00:00Z');

    // Invite a Co-Organizer -> creates PENDING invitation & sends invite email
    const invRes = await app.inject({
      method: 'POST',
      url: `/api/organizer/events/${event.id}/organizer-invitations`,
      headers: { ...CSRF, cookie: owner.cookie },
      payload: { email: 'co-ok@scmuenchenbuchsee.ch' },
    });
    expect(invRes.statusCode).toBe(201);
    const invToken = emailService.sent.at(-1)?.meta?.token;
    expect(invToken).toBeTruthy();

    // New user creates account with invitationToken -> verified immediately & gets Organizer access
    const coOrgRes = await app.inject({
      method: 'POST',
      url: '/api/users',
      headers: CSRF,
      payload: {
        firstName: 'Anna',
        lastName: 'Bühler',
        email: 'co-ok@scmuenchenbuchsee.ch',
        password: 'CoOkPassword2027!',
        invitationToken: invToken,
      },
    });
    expect(coOrgRes.statusCode).toBe(201);
    const coOrgId = coOrgRes.json().user.id as string;
    const coOrgCookie = extractSessionCookie(coOrgRes.headers['set-cookie']);

    // Co-Organizer can now read Event Workspace and rotate desk credentials
    const deskRotate = await app.inject({
      method: 'PUT',
      url: `/api/organizer/events/${event.id}/desk-credentials`,
      headers: { ...CSRF, cookie: coOrgCookie },
    });
    expect(deskRotate.statusCode).toBe(200);
    expect(deskRotate.json().password).toMatch(/^[A-Za-z0-9]{10}$/);

    // Removing co-organizer works, then removing last remaining organizer is blocked (409)
    const delCoOrg = await app.inject({
      method: 'DELETE',
      url: `/api/organizer/events/${event.id}/organizers/${coOrgId}`,
      headers: { ...CSRF, cookie: owner.cookie },
    });
    expect(delCoOrg.statusCode).toBe(204);

    const delLast = await app.inject({
      method: 'DELETE',
      url: `/api/organizer/events/${event.id}/organizers/${owner.userId}`,
      headers: { ...CSRF, cookie: owner.cookie },
    });
    expect(delLast.statusCode).toBe(409);
  });

  it('supports Trainer saved teams/master squads, multi-team registration with capacity guards, player lists, privacy purge, activity log, and post-tournament receipt', async () => {
    const org = await createVerifiedUser(app, emailService, db, {
      firstName: 'Marc',
      lastName: 'Haldimann',
      email: 'turnier@fckoeniz.ch',
      password: 'KoenizPassword2027!',
    });
    const trainer = await createVerifiedUser(app, emailService, db, {
      firstName: 'Sandra',
      lastName: 'Moser',
      email: 'sandra@fcbelp.ch',
      password: 'belp spielt turnier am sonntag',
      phone: '+41 79 512 44 18',
    });

    // 1. Trainer creates a saved team & adds a player to master squad
    const teamCreate = await app.inject({
      method: 'POST',
      url: '/api/trainer/teams',
      headers: { ...CSRF, cookie: trainer.cookie },
      payload: {
        clubName: 'FC Belp',
        teamSuffix: 'Juniorinnen',
        sfvCategory: 'JUNIORINNEN_FF14',
      },
    });
    expect(teamCreate.statusCode).toBe(201);
    const savedTeamId = teamCreate.json().id as string;

    const addSquadPl = await app.inject({
      method: 'POST',
      url: `/api/trainer/teams/${savedTeamId}/players`,
      headers: { ...CSRF, cookie: trainer.cookie },
      payload: {
        firstName: 'Lina',
        lastName: 'Moser',
        dateOfBirth: '2014-05-12',
        jerseyNumber: 10,
      },
    });
    expect(addSquadPl.statusCode).toBe(201);

    const listTeams = await app.inject({
      method: 'GET',
      url: '/api/trainer/teams',
      headers: { cookie: trainer.cookie },
    });
    expect(listTeams.json().items[0].players).toHaveLength(1);

    // 2. Organizer creates & publishes an Event + small 2-team Tournament (for quick capacity test)
    const evRes = await app.inject({
      method: 'POST',
      url: '/api/organizer/events',
      headers: { ...CSRF, cookie: org.cookie },
      payload: {
        name: 'Frühlingsturnier Köniz 2027',
        clubName: 'FC Köniz',
        regionalAssociation: 'FVBJ',
        venue: 'Liebefeld-Hessgut',
        contactEmail: 'turnier@fckoeniz.ch',
        tournamentDays: ['2027-05-08'],
        defaultEntryFeeChf: 130,
      },
    });
    const eventId = evRes.json().id as string;

    const tourRes = await app.inject({
      method: 'POST',
      url: `/api/organizer/events/${eventId}/tournaments`,
      headers: { ...CSRF, cookie: org.cookie },
      payload: {
        customName: 'FF-14 Cup',
        sfvCategory: 'JUNIORINNEN_FF14',
        strengthLevels: ['PROMOTION'],
        date: '2027-05-08',
        startTime: '09:00',
        maxTeams: 2,
        groupCount: 1,
        fieldCount: 1,
        playersOnPitch: '7v7',
        maxSquadSize: 11,
        withReferee: true,
        entryFeeChf: 130,
        playingMode: 'GROUP_ONLY',
        includeLowerPlacementGames: false,
        playTimeMinutes: 15,
        pauseMinutes: 3,
        tiebreakers: ['POINTS', 'GOAL_DIFFERENCE'],
        showScoresPublicly: true,
        playerListRequired: true,
        rules: RULE_PRESETS.SFV_OUTDOOR,
      },
    });
    expect(tourRes.statusCode).toBe(201);
    const tourId = tourRes.json().id as string;

    const scheduleRes = await app.inject({
      method: 'PUT',
      url: `/api/organizer/tournaments/${tourId}/schedule`,
      headers: { ...CSRF, cookie: org.cookie },
    });
    expect(scheduleRes.statusCode).toBe(200);
    const publishRes = await app.inject({
      method: 'PUT',
      url: `/api/organizer/events/${eventId}/publication`,
      headers: { ...CSRF, cookie: org.cookie },
      payload: {
        registrationOpensAt: '2026-01-01T08:00:00Z',
        registrationClosesAt: '2028-01-01T08:00:00Z',
      },
    });
    expect(publishRes.statusCode).toBe(200);

    // 3. Trainer submits 2 teams (team 1 with self as coach -> verified; team 2 with distinct coach -> triggers verification)
    const regSubmit = await app.inject({
      method: 'POST',
      url: `/api/events/${eventId}/registrations`,
      headers: { ...CSRF, cookie: trainer.cookie },
      payload: {
        trainerName: 'Sandra Moser',
        trainerEmail: 'sandra@fcbelp.ch',
        trainerPhone: '+41 79 512 44 18',
        teams: [
          {
            tournamentId: tourId,
            clubName: 'FC Belp',
            teamSuffix: 'a',
          },
          {
            tournamentId: tourId,
            clubName: 'FC Belp',
            teamSuffix: 'b',
            trainerName: 'Laura Co-Coach',
            trainerEmail: 'laura@fcbelp.ch',
            trainerPhone: '+41 79 999 88 77',
          },
        ],
      },
    });
    expect(regSubmit.statusCode).toBe(201);
    const [regA, regB] = regSubmit.json().items;
    expect(regA.teamName).toBe('FC Belp a');
    expect(regA.status).toBe('PENDING');
    expect(regA.trainerEmailVerified).toBe(true);
    expect(regB.teamName).toBe('FC Belp b');
    expect(regB.trainerEmailVerified).toBe(false);

    const expectListLocked = async () => {
      const response = await app.inject({
        method: 'PUT',
        url: '/api/trainer/registrations/' + regA.id + '/players',
        headers: { ...CSRF, cookie: trainer.cookie },
        payload: { items: [] },
      });
      expect(response.statusCode).toBe(409);
      expect(response.json().error.code).toBe('INVALID_STATE_TRANSITION');
    };
    await expectListLocked();

    const batchConfirm = await app.inject({
      method: 'PATCH',
      url: `/api/organizer/events/${eventId}/registrations`,
      headers: { ...CSRF, cookie: org.cookie },
      payload: { registrationIds: [regA.id, regB.id, 'reg-missing'] },
    });
    expect(batchConfirm.statusCode).toBe(200);
    expect(batchConfirm.json().updated.map((item: { id: string }) => item.id)).toEqual([
      regA.id,
      regB.id,
    ]);
    expect(batchConfirm.json().updated.every(
      (item: { status: string }) => item.status === 'CONFIRMED',
    )).toBe(true);
    expect(batchConfirm.json().rejected).toEqual([
      expect.objectContaining({
        registrationId: 'reg-missing',
        code: 'NOT_FOUND',
      }),
    ]);

    // Unpublish is now BLOCKED because teams are registered
    const unpubBlocked = await app.inject({
      method: 'DELETE',
      url: `/api/organizer/events/${eventId}/publication`,
      headers: { ...CSRF, cookie: org.cookie },
    });
    expect(unpubBlocked.statusCode).toBe(409);

    // 4. Organizer confirms both teams (fills maxTeams = 2) and marks regA as PAID
    const confA = await app.inject({
      method: 'PATCH',
      url: `/api/organizer/registrations/${regA.id}`,
      headers: { ...CSRF, cookie: org.cookie },
      payload: { status: 'CONFIRMED' },
    });
    expect(confA.statusCode).toBe(200);

    const paidA = await app.inject({
      method: 'PATCH',
      url: `/api/organizer/registrations/${regA.id}`,
      headers: { ...CSRF, cookie: org.cookie },
      payload: { status: 'PAID' },
    });
    expect(paidA.statusCode).toBe(200);

    // PAID -> WAITLISTED must be strictly forbidden (409)
    const forbidPaidWaitlist = await app.inject({
      method: 'PATCH',
      url: `/api/organizer/registrations/${regA.id}`,
      headers: { ...CSRF, cookie: org.cookie },
      payload: { status: 'WAITLISTED' },
    });
    expect(forbidPaidWaitlist.statusCode).toBe(409);
    expect(forbidPaidWaitlist.json().error.code).toBe('INVALID_STATE_TRANSITION');

    // PAID -> CONFIRMED undo must succeed (and can be marked PAID again)
    const undoPaidA = await app.inject({
      method: 'PATCH',
      url: `/api/organizer/registrations/${regA.id}`,
      headers: { ...CSRF, cookie: org.cookie },
      payload: { status: 'CONFIRMED' },
    });
    expect(undoPaidA.statusCode).toBe(200);
    expect(undoPaidA.json().status).toBe('CONFIRMED');
    const rePaidA = await app.inject({
      method: 'PATCH',
      url: `/api/organizer/registrations/${regA.id}`,
      headers: { ...CSRF, cookie: org.cookie },
      payload: { status: 'PAID' },
    });
    expect(rePaidA.statusCode).toBe(200);

    await app.inject({
      method: 'PATCH',
      url: `/api/organizer/registrations/${regB.id}`,
      headers: { ...CSRF, cookie: org.cookie },
      payload: { status: 'CONFIRMED' },
    });

    // Fresh registration when tournament is FULL (2/2) -> automatically WAITLISTED!
    const regFullRes = await app.inject({
      method: 'POST',
      url: `/api/events/${eventId}/registrations`,
      headers: { ...CSRF, cookie: trainer.cookie },
      payload: {
        trainerName: 'Sandra Moser',
        trainerEmail: 'sandra@fcbelp.ch',
        trainerPhone: '+41 79 512 44 18',
        teams: [{ tournamentId: tourId, clubName: 'FC Belp', teamSuffix: 'c' }],
      },
    });
    expect(regFullRes.statusCode).toBe(201);
    const regC = regFullRes.json().items[0];
    expect(regC.status).toBe('WAITLISTED');

    await db.events.update(eventId, {
      registrationClosesAt: new Date(Date.now() - 1).toISOString(),
    });
    const afterDeadline = await app.inject({
      method: 'POST',
      url: `/api/events/${eventId}/registrations`,
      headers: { ...CSRF, cookie: trainer.cookie },
      payload: {
        trainerName: 'Sandra Moser',
        trainerEmail: 'sandra@fcbelp.ch',
        trainerPhone: '+41 79 512 44 18',
        teams: [{ tournamentId: tourId, clubName: 'FC Belp', teamSuffix: 'd' }],
      },
    });
    expect(afterDeadline.statusCode).toBe(409);
    expect(afterDeadline.json().error.message).toContain('Anmeldefrist');

    // Promoting waitlisted regC while full must fail with 409 TOURNAMENT_FULL
    const promoteFull = await app.inject({
      method: 'PATCH',
      url: `/api/organizer/registrations/${regC.id}`,
      headers: { ...CSRF, cookie: org.cookie },
      payload: { status: 'CONFIRMED' },
    });
    expect(promoteFull.statusCode).toBe(409);
    expect(promoteFull.json().error.code).toBe('TOURNAMENT_FULL');

    // 5. Trainer saves tournament player list; Organizer purges all player lists -> cleared to []
    const savePlayers = await app.inject({
      method: 'PUT',
      url: `/api/trainer/registrations/${regA.id}/players`,
      headers: { ...CSRF, cookie: trainer.cookie },
      payload: {
        items: [
          {
            id: 'p1',
            firstName: 'Lina',
            lastName: 'Moser',
            dateOfBirth: '2014-05-12',
            jerseyNumber: 10,
          },
        ],
      },
    });
    expect(savePlayers.statusCode).toBe(200);
    expect(savePlayers.json().players).toHaveLength(1);

    const purgeRes = await app.inject({
      method: 'DELETE',
      url: `/api/organizer/events/${eventId}/player-lists`,
      headers: { ...CSRF, cookie: org.cookie },
    });
    expect(purgeRes.statusCode).toBe(204);
    expect((await db.registrations.findById(regA.id))?.players).toEqual([]);

    // 6. Receipt unavailable before FINISHED, then available once FINISHED with zero player data
    const receiptBefore = await app.inject({
      method: 'GET',
      url: `/api/trainer/registrations/${regA.id}/receipt`,
      headers: { cookie: trainer.cookie },
    });
    expect(receiptBefore.statusCode).toBe(409);
    expect(receiptBefore.json().error.code).toBe('RECEIPT_UNAVAILABLE');

    await db.tournaments.update(tourId, { registrationStatus: 'FINISHED' });
    const receiptAfter = await app.inject({
      method: 'GET',
      url: `/api/trainer/registrations/${regA.id}/receipt`,
      headers: { cookie: trainer.cookie },
    });
    expect(receiptAfter.statusCode).toBe(200);
    expect(receiptAfter.json()).toMatchObject({
      teamName: 'FC Belp a',
      entryFeeChf: 130,
      eventName: 'Frühlingsturnier Köniz 2027',
    });
    expect(receiptAfter.json().players).toBeUndefined();

    // 7. Activity Log contains expected registrations, payments, and purge entries
    const actRes = await app.inject({
      method: 'GET',
      url: `/api/organizer/events/${eventId}/activities?category=ALL`,
      headers: { cookie: org.cookie },
    });
    expect(actRes.statusCode).toBe(200);
    const types = actRes.json().items.map((i: { type: string }) => i.type);
    expect(types).toContain('EVENT_PUBLISHED');
    expect(types).toContain('REGISTRATION_RECEIVED');
    expect(types).toContain('REGISTRATION_WAITLISTED');
    expect(types).toContain('CONFIRMATION_SENT');
    expect(types).toContain('PAYMENT_RECORDED');
    expect(types).toContain('PLAYER_LISTS_PURGED');

    await db.tournaments.update(tourId, { registrationStatus: 'OPEN', date: '2099-01-01' });
    const cancel = (cookie: string, policyAccepted: boolean) => app.inject({
      method: 'POST',
      url: '/api/trainer/registrations/' + regA.id + '/cancellation',
      headers: { ...CSRF, cookie },
      payload: { policyAccepted },
    });
    expect((await cancel(org.cookie, true)).statusCode).toBe(403);
    expect((await cancel(trainer.cookie, false)).statusCode).toBe(409);
    const mailCount = emailService.sent.length;
    const cancelled = await cancel(trainer.cookie, true);
    expect(cancelled.json()).toMatchObject({
      registration: { id: regA.id, status: 'CANCELLED' }, chargePercent: 0,
    });
    expect((await cancel(trainer.cookie, true)).json()).toEqual(cancelled.json());
    expect(emailService.sent.slice(mailCount)).toContainEqual(expect.objectContaining({
      to: 'turnier@fckoeniz.ch', subject: 'Pitcheetah — Anmeldung annulliert',
    }));
    expect(emailService.sent.slice(mailCount).filter(mail => mail.to === 'turnier@fckoeniz.ch')).toHaveLength(1);
    expect((await db.tournaments.findById(tourId))?.confirmedTeamsCount).toBe(1);
    await expectListLocked();
    expect((await db.registrations.findById(regB.id))?.status).toBe('CONFIRMED');

    // 8. Security/privacy regression (B-1): distinct coach with unverified trainerEmailVerified=false cannot access registration or child DOBs
    const laura = await createVerifiedUser(app, emailService, db, {
      firstName: 'Laura',
      lastName: 'Co-Coach',
      email: 'laura@fcbelp.ch',
      password: 'bergsee-fuchs-kaffee-9284',
    });
    const lauraListBefore = await app.inject({
      method: 'GET',
      url: '/api/trainer/registrations',
      headers: { cookie: laura.cookie },
    });
    expect(lauraListBefore.statusCode).toBe(200);
    expect(lauraListBefore.json().items).toEqual([]);

    const lauraGetBlocked = await app.inject({
      method: 'GET',
      url: `/api/trainer/registrations/${regB.id}`,
      headers: { cookie: laura.cookie },
    });
    expect(lauraGetBlocked.statusCode).toBe(403);

    const lauraPatchBlocked = await app.inject({
      method: 'PATCH',
      url: `/api/trainer/registrations/${regB.id}`,
      headers: { ...CSRF, cookie: laura.cookie },
      payload: {
        trainerName: 'Laura Hijack',
        trainerEmail: 'laura@fcbelp.ch',
        trainerPhone: '+41 79 999 88 77',
      },
    });
    expect(lauraPatchBlocked.statusCode).toBe(403);

    const lauraPlayersBlocked = await app.inject({
      method: 'PUT',
      url: `/api/trainer/registrations/${regB.id}/players`,
      headers: { ...CSRF, cookie: laura.cookie },
      payload: {
        items: [
          {
            id: 'p-blocked',
            firstName: 'Mia',
            lastName: 'Muster',
            dateOfBirth: '2014-03-04',
            jerseyNumber: 7,
          },
        ],
      },
    });
    expect(lauraPlayersBlocked.statusCode).toBe(403);

    const lauraCancelBlocked = await app.inject({
      method: 'POST',
      url: `/api/trainer/registrations/${regB.id}/cancellation`,
      headers: { ...CSRF, cookie: laura.cookie },
      payload: { policyAccepted: true },
    });
    expect(lauraCancelBlocked.statusCode).toBe(403);

    const lauraReceiptBlocked = await app.inject({
      method: 'GET',
      url: `/api/trainer/registrations/${regB.id}/receipt`,
      headers: { cookie: laura.cookie },
    });
    expect(lauraReceiptBlocked.statusCode).toBe(403);

    // Once Laura verifies the TEAM_COACH email, she gains COACH access
    await db.registrations.markTrainerEmailVerified(regB.id);
    const lauraGetAllowed = await app.inject({
      method: 'GET',
      url: `/api/trainer/registrations/${regB.id}`,
      headers: { cookie: laura.cookie },
    });
    expect(lauraGetAllowed.statusCode).toBe(200);
    expect(lauraGetAllowed.json().role).toBe('COACH');

    // 9. Privacy regression (B-8): Organizer cannot store child DOBs when playerListRequired=false
    await db.tournaments.update(tourId, { playerListRequired: false });
    const orgPlayersDisabled = await app.inject({
      method: 'PUT',
      url: `/api/organizer/registrations/${regB.id}/players`,
      headers: { ...CSRF, cookie: org.cookie },
      payload: {
        items: [
          {
            id: 'p-disabled',
            firstName: 'Lina',
            lastName: 'Moser',
            dateOfBirth: '2014-05-12',
            jerseyNumber: 8,
          },
        ],
      },
    });
    expect(orgPlayersDisabled.statusCode).toBe(409);
    expect(orgPlayersDisabled.json().error.code).toBe('PLAYER_LIST_DISABLED');
    expect((await db.registrations.findById(regB.id))?.players).toEqual([]);

    // 10. Wave 2 (v10): Extending an expired registrationClosesAt reopens registration
    const extendRes = await app.inject({
      method: 'PUT',
      url: `/api/organizer/events/${eventId}/publication`,
      headers: { ...CSRF, cookie: org.cookie },
      payload: {
        registrationOpensAt: '2026-01-01T08:00:00Z',
        registrationClosesAt: '2098-12-31T20:00:00Z',
      },
    });
    expect(extendRes.statusCode).toBe(200);
    expect(extendRes.json().registrationClosesAt).toBe('2098-12-31T20:00:00Z');

    // 11. Wave 2 (v10): DELETE /api/organizer/events/:id blocked on PUBLISHED, succeeds on PRIVATE draft
    const delPublished = await app.inject({
      method: 'DELETE',
      url: `/api/organizer/events/${eventId}`,
      headers: { ...CSRF, cookie: org.cookie },
    });
    expect(delPublished.statusCode).toBe(409);
    expect(delPublished.json().error.code).toBe('INVALID_STATE_TRANSITION');

    const draftEvRes = await app.inject({
      method: 'POST',
      url: '/api/organizer/events',
      headers: { ...CSRF, cookie: org.cookie },
      payload: {
        name: 'Entwurf zum Löschen',
        clubName: 'FC Köniz',
        regionalAssociation: 'FVBJ',
        venue: 'Halle',
        contactEmail: 'turnier@fckoeniz.ch',
        tournamentDays: ['2027-09-01'],
      },
    });
    expect(draftEvRes.statusCode).toBe(201);
    const draftEventId = draftEvRes.json().id as string;
    const delDraft = await app.inject({
      method: 'DELETE',
      url: `/api/organizer/events/${draftEventId}`,
      headers: { ...CSRF, cookie: org.cookie },
    });
    expect(delDraft.statusCode).toBe(204);
    expect(await db.events.findById(draftEventId)).toBeNull();
  });
});
