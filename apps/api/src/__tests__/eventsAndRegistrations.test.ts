import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { FastifyInstance } from 'fastify';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
  BUILTIN_TEMPLATE_IDS,
  createDefaultTournamentRules,
} from '@pitcheetah/shared';
import {
  DEFAULT_RULE_TEMPLATES_DIR,
  RuleTemplateService,
} from '../services/ruleTemplates.js';
import { buildApp } from '../app.js';
import { loadConfig } from '../config.js';
import { InMemoryDatabase } from '../db/memory.js';
import {
  CSRF_HEADER_NAME,
  CSRF_HEADER_VALUE,
  SESSION_COOKIE_NAME,
} from '../lib/security.js';
import { savePlayers } from '../services/rosters.js';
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

describe('Events, Tournaments & Trainer Registrations API', () => {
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
        rules: createDefaultTournamentRules(BUILTIN_TEMPLATE_IDS.SFV_OUTDOOR),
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
        rules: createDefaultTournamentRules(BUILTIN_TEMPLATE_IDS.SFV_OUTDOOR),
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
    const savePlayersResponse = await app.inject({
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
    expect(savePlayersResponse.statusCode).toBe(200);
    expect(savePlayersResponse.json().players).toHaveLength(1);

    const policy = (playerListRequired: boolean) => app.inject({
      method: 'PATCH', url: `/api/organizer/tournaments/${tourId}`,
      headers: { ...CSRF, cookie: org.cookie }, payload: { playerListRequired },
    });
    const disable = await policy(false);
    expect(disable.statusCode).toBe(409);
    expect(disable.json().error.code).toBe('INVALID_STATE_TRANSITION');
    expect((await db.tournaments.findById(tourId))?.playerListRequired).toBe(true);
    expect((await db.registrations.findById(regA.id))?.players).toHaveLength(1);

    const checkHidden = async () => {
      for (const [url, cookie] of [
        ['/api/trainer/registrations', trainer.cookie],
        [`/api/trainer/registrations/${regA.id}`, trainer.cookie],
        [`/api/organizer/tournaments/${tourId}/registrations`, org.cookie],
        [`/api/desk/tournaments/${tourId}/rosters`, org.cookie],
      ]) {
        const res = await app.inject({ method: 'GET', url, headers: { cookie } });
        expect(res.statusCode).toBe(200);
        expect(res.body).not.toContain('Lina');
        expect(res.body).not.toContain('dateOfBirth');
      }
    };
    // Pre-existing inconsistent records must stay private.
    await db.tournaments.update(tourId, { playerListRequired: false });
    await checkHidden();
    expect((await policy(true)).statusCode).toBe(409);
    await db.tournaments.update(tourId, { playerListRequired: true });
    const previousReg = (await db.registrations.findById(regA.id))!;
    const previousTour = (await db.tournaments.findById(tourId))!;
    const previousEvent = (await db.events.findById(eventId))!;
    vi.spyOn(db.registrations, 'clearPlayersForEvent').mockRejectedValueOnce(new Error('unavailable'));
    const failedPurge = await app.inject({
      method: 'DELETE', url: `/api/organizer/events/${eventId}/player-lists`,
      headers: { ...CSRF, cookie: org.cookie },
    });
    expect(failedPurge.statusCode).toBe(500);
    await checkHidden();
    const purgeRes = await app.inject({
      method: 'DELETE',
      url: `/api/organizer/events/${eventId}/player-lists`,
      headers: { ...CSRF, cookie: org.cookie },
    });
    expect(purgeRes.statusCode).toBe(204);
    expect((await db.registrations.findById(regA.id))?.players).toEqual([]);

    await expect(savePlayers(db, previousReg, previousEvent, previousTour, previousReg.players))
      .rejects.toMatchObject({ statusCode: 409 });
    for (const [role, cookie] of [['organizer', org.cookie], ['trainer', trainer.cookie]]) {
      const write = await app.inject({
        method: 'PUT', url: `/api/${role}/registrations/${regA.id}/players`,
        headers: { ...CSRF, cookie }, payload: { items: previousReg.players },
      });
      expect(write.statusCode).toBe(409);
      expect(write.json().error.code).toBe('PLAYER_LIST_DISABLED');
    }
    expect((await db.registrations.findById(regA.id))?.players).toEqual([]);
    expect((await policy(false)).statusCode).toBe(200);
    expect((await policy(true)).statusCode).toBe(200);
    await checkHidden();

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
      registration: { id: regA.id, status: 'CANCELLED' }, chargePercent: 50,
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
    await db.registrations.markTrainerEmailVerified(regB.id, 'laura@fcbelp.ch');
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

  it('loads externalized rule templates from directory, supports custom event/tournament rules & overrides, and projects clean public snapshots', async () => {
    // Create a temporary template directory copying built-ins + adding one brand-new template JSON
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'pitcheetah-tpl-'));
    try {
      fs.cpSync(DEFAULT_RULE_TEMPLATES_DIR, tmpDir, { recursive: true });
      fs.writeFileSync(
        path.join(tmpDir, 'tournaments', 'buchsicup-custom.json'),
        JSON.stringify({
          id: 'buchsicup-custom',
          version: '2027.1',
          name: { de: 'Buchsicup Spezial' },
          defaultForfeitScore: { winner: 2, loser: 0 },
          rules: [
            {
              key: 'goal_scoring_zone',
              title: { de: 'Torschuss' },
              defaultOptionId: 'opponent_half_only',
              options: [
                {
                  id: 'opponent_half_only',
                  summary: { de: 'Nur aus gegnerischer Platzhälfte' },
                  explanation: {
                    de: 'Ein Tor ist nur gültig, wenn der Torschuss in der gegnerischen Platzhälfte abgegeben oder der Ball dort berührt wird. Eigentore zählen immer.',
                  },
                },
                {
                  id: 'anywhere',
                  summary: { de: 'Vom ganzen Feld' },
                  explanation: { de: 'Tore zählen vom ganzen Spielfeld.' },
                },
              ],
            },
          ],
        }),
      );

      const customDb = new InMemoryDatabase();
      const customEmailService = new MemoryEmailService(false);
      const customConfig = loadConfig({
        NODE_ENV: 'test',
        DB_DRIVER: 'memory',
        APP_BASE_URL: 'https://pitcheetah.ch',
      });
      const customApp = await buildApp({
        config: customConfig,
        db: customDb,
        emailService: customEmailService,
        ruleTemplates: new RuleTemplateService(tmpDir),
        logger: false,
      });

      try {
        // Unauthenticated request rejected
        const unauth = await customApp.inject({
          method: 'GET',
          url: '/api/organizer/rule-templates',
        });
        expect(unauth.statusCode).toBe(401);

        const org = await createVerifiedUser(
          customApp,
          customEmailService,
          customDb,
          {
            firstName: 'OK',
            lastName: 'Buchsi',
            email: 'rules@scmuenchenbuchsee.ch',
            password: 'sicheres-turnier-passwort-2027',
          },
        );

        // Authenticated organizer receives built-ins + dynamically dropped template
        const catalogRes = await customApp.inject({
          method: 'GET',
          url: '/api/organizer/rule-templates',
          headers: { cookie: org.cookie },
        });
        expect(catalogRes.statusCode).toBe(200);
        const catalog = catalogRes.json();
        expect(catalog.defaultEventTemplate.entries.length).toBeGreaterThanOrEqual(8);
        expect(
          catalog.tournamentTemplates.some(
            (t: { id: string }) => t.id === 'buchsicup-custom',
          ),
        ).toBe(true);

        // Create Event -> seeded with default Event rules
        const evRes = await customApp.inject({
          method: 'POST',
          url: '/api/organizer/events',
          headers: { ...CSRF, cookie: org.cookie },
          payload: {
            name: '30. Buchsicup',
            clubName: 'SC Münchenbuchsee',
            regionalAssociation: 'FVBJ',
            venue: 'Sporthalle Bodenacker',
            contactEmail: 'rules@scmuenchenbuchsee.ch',
            tournamentDays: ['2027-01-16'],
          },
        });
        expect(evRes.statusCode).toBe(201);
        const event = evRes.json();
        expect(event.regulations.entries.length).toBeGreaterThanOrEqual(8);

        // Edit Event rules: disable first rule, add arbitrary custom rule + cancellation addendum
        const updatedEntries = [
          { ...event.regulations.entries[0], enabled: false },
          ...event.regulations.entries.slice(1),
          {
            id: 'custom_u_players',
            title: 'U-Spieler',
            explanation: 'Nationale U-Spieler ab U15 sind nicht spielberechtigt.',
            enabled: true,
          },
        ];
        const patchEvRes = await customApp.inject({
          method: 'PATCH',
          url: `/api/organizer/events/${event.id}`,
          headers: { ...CSRF, cookie: org.cookie },
          payload: {
            regulations: {
              cancellationAddendum: 'Bei unentschuldigtem Fernbleiben folgt eine Busse.',
              entries: updatedEntries,
            },
          },
        });
        expect(patchEvRes.statusCode).toBe(200);

        // Create Tournament using the dynamically loaded external template + override + custom rule
        const tourRes = await customApp.inject({
          method: 'POST',
          url: `/api/organizer/events/${event.id}/tournaments`,
          headers: { ...CSRF, cookie: org.cookie },
          payload: {
            customName: 'Junioren E',
            sfvCategory: 'JUNIOREN_E',
            strengthLevels: ['LEVEL_1'],
            date: '2027-01-16',
            startTime: '09:00',
            maxTeams: 4,
            groupCount: 1,
            fieldCount: 2,
            playersOnPitch: '4v4',
            maxSquadSize: 7,
            withReferee: true,
            playingMode: 'GROUP_ONLY',
            includeLowerPlacementGames: false,
            playTimeMinutes: 12,
            pauseMinutes: 2,
            tiebreakers: ['POINTS', 'GOAL_DIFFERENCE'],
            showScoresPublicly: true,
            playerListRequired: true,
            rules: {
              templateId: 'buchsicup-custom',
              forfeitScore: { winner: 3, loser: 0 },
              overrides: [
                { ruleKey: 'goal_scoring_zone', optionId: 'anywhere' },
              ],
              customRules: [
                {
                  id: 'custom_foul_limit',
                  title: 'Kumulierte Fouls',
                  summary: 'Statistik durch Turnierleitung',
                  explanation: 'Die Turnierleitung führt Statistik über kumulierte Fouls.',
                },
              ],
            },
          },
        });
        expect(tourRes.statusCode).toBe(201);
        const tourId = tourRes.json().id as string;
        expect(tourRes.json().rules.templateVersion).toBe('2027.1');

        // Generate schedule and publish event -> verify clean unified public snapshot
        await customApp.inject({
          method: 'PUT',
          url: `/api/organizer/tournaments/${tourId}/schedule`,
          headers: { ...CSRF, cookie: org.cookie },
        });
        const pubRes = await customApp.inject({
          method: 'PUT',
          url: `/api/organizer/events/${event.id}/publication`,
          headers: { ...CSRF, cookie: org.cookie },
          payload: {
            registrationOpensAt: '2026-01-01T08:00:00Z',
            registrationClosesAt: '2027-01-10T18:00:00Z',
          },
        });
        expect(pubRes.statusCode).toBe(200);

        const snapRes = await customApp.inject({
          method: 'GET',
          url: `/snapshots/events/${event.id}.json`,
        });
        expect(snapRes.statusCode).toBe(200);
        const snap = snapRes.json();
        expect(snap.regulations.cancellationAddendum).toContain('Busse');
        expect(
          snap.regulations.entries.some(
            (e: { id: string }) => e.id === event.regulations.entries[0].id,
          ),
        ).toBe(false);
        expect(
          snap.regulations.entries.some(
            (e: { id: string }) => e.id === 'custom_u_players',
          ),
        ).toBe(true);

        const snapTourRules = snap.tournaments[0].rules;
        expect(snapTourRules.forfeitScore).toEqual({ winner: 3, loser: 0 });
        expect(snapTourRules.templateId).toBeUndefined();
        expect(snapTourRules.overrides).toBeUndefined();
        expect(snapTourRules.entries).toHaveLength(2);
        expect(snapTourRules.entries[0].summary).toBe('Vom ganzen Feld');
        expect(snapTourRules.entries[1].id).toBe('custom_foul_limit');
      } finally {
        await customApp.close();
      }
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it('caps defaultEntryFeeChf at 200 CHF and clears it when PATCH receives null', async () => {
    const org = await createVerifiedUser(app, emailService, db, {
      firstName: 'Fee',
      lastName: 'Organizer',
      email: 'fee-org@example.ch',
      password: 'bergsee-alpenhorn-2027-pass',
    });

    const tooHighCreate = await app.inject({
      method: 'POST',
      url: '/api/organizer/events',
      headers: { ...CSRF, cookie: org.cookie },
      payload: {
        name: 'Fee Cap Cup',
        clubName: 'FC Test',
        regionalAssociation: 'FVBJ',
        venue: 'Sporthalle',
        contactEmail: 'fee-org@example.ch',
        tournamentDays: ['2027-06-12'],
        defaultEntryFeeChf: 250,
      },
    });
    expect(tooHighCreate.statusCode).toBe(400);

    const created = await app.inject({
      method: 'POST',
      url: '/api/organizer/events',
      headers: { ...CSRF, cookie: org.cookie },
      payload: {
        name: 'Fee Cap Cup',
        clubName: 'FC Test',
        regionalAssociation: 'FVBJ',
        venue: 'Sporthalle',
        contactEmail: 'fee-org@example.ch',
        tournamentDays: ['2027-06-12'],
        defaultEntryFeeChf: 120,
      },
    });
    expect(created.statusCode).toBe(201);
    const eventId = created.json().id as string;
    expect(created.json().defaultEntryFeeChf).toBe(120);

    const tooHighPatch = await app.inject({
      method: 'PATCH',
      url: `/api/organizer/events/${eventId}`,
      headers: { ...CSRF, cookie: org.cookie },
      payload: { defaultEntryFeeChf: 201 },
    });
    expect(tooHighPatch.statusCode).toBe(400);

    const cleared = await app.inject({
      method: 'PATCH',
      url: `/api/organizer/events/${eventId}`,
      headers: { ...CSRF, cookie: org.cookie },
      payload: { defaultEntryFeeChf: null },
    });
    expect(cleared.statusCode).toBe(200);
    expect(cleared.json().defaultEntryFeeChf).toBeUndefined();

    const reloaded = await app.inject({
      method: 'GET',
      url: `/api/organizer/events/${eventId}`,
      headers: { cookie: org.cookie },
    });
    expect(reloaded.statusCode).toBe(200);
    expect(reloaded.json().defaultEntryFeeChf).toBeUndefined();

    // Tournament entryFeeChf is also capped at 200 CHF and clearable via null
    const baseTourPayload = {
      customName: 'Junioren E · 2. Stärkeklasse',
      sfvCategory: 'JUNIOREN_E',
      strengthLevels: ['LEVEL_2'],
      date: '2027-06-12',
      startTime: '09:00',
      maxTeams: 6,
      groupCount: 1,
      fieldCount: 2,
      playersOnPitch: '5v5',
      maxSquadSize: 9,
      withReferee: true,
      playingMode: 'GROUP_ONLY',
      includeLowerPlacementGames: false,
      playTimeMinutes: 10,
      pauseMinutes: 2,
      tiebreakers: ['POINTS', 'GOAL_DIFFERENCE', 'GOALS_SCORED'],
      showScoresPublicly: true,
      playerListRequired: true,
      rules: createDefaultTournamentRules(BUILTIN_TEMPLATE_IDS.SFV_INDOOR_FUTSAL),
    };

    const tooHighTour = await app.inject({
      method: 'POST',
      url: `/api/organizer/events/${eventId}/tournaments`,
      headers: { ...CSRF, cookie: org.cookie },
      payload: { ...baseTourPayload, entryFeeChf: 201 },
    });
    expect(tooHighTour.statusCode).toBe(400);

    const createdTour = await app.inject({
      method: 'POST',
      url: `/api/organizer/events/${eventId}/tournaments`,
      headers: { ...CSRF, cookie: org.cookie },
      payload: { ...baseTourPayload, entryFeeChf: 150 },
    });
    expect(createdTour.statusCode).toBe(201);
    const tourId = createdTour.json().id as string;
    expect(createdTour.json().entryFeeChf).toBe(150);

    const tooHighTourPatch = await app.inject({
      method: 'PATCH',
      url: `/api/organizer/tournaments/${tourId}`,
      headers: { ...CSRF, cookie: org.cookie },
      payload: { entryFeeChf: 250 },
    });
    expect(tooHighTourPatch.statusCode).toBe(400);

    const clearedTour = await app.inject({
      method: 'PATCH',
      url: `/api/organizer/tournaments/${tourId}`,
      headers: { ...CSRF, cookie: org.cookie },
      payload: { entryFeeChf: null },
    });
    expect(clearedTour.statusCode).toBe(200);
    expect(clearedTour.json().entryFeeChf).toBeUndefined();
  });

  it('cancels an individual tournament with registration cascade, refund flags, consolidated coach emails, and public snapshots', async () => {
    const org = await createVerifiedUser(app, emailService, db, {
      firstName: 'Cancel',
      lastName: 'Organizer',
      email: 'cancel-org@example.ch',
      password: 'bergsee-alpenhorn-2027-pass',
    });
    const coachA = await createVerifiedUser(app, emailService, db, {
      firstName: 'Coach',
      lastName: 'Alpha',
      email: 'coach-alpha@club.ch',
      password: 'bergsee-alpenhorn-2027-pass',
    });
    const coachB = await createVerifiedUser(app, emailService, db, {
      firstName: 'Coach',
      lastName: 'Beta',
      email: 'coach-beta@club.ch',
      password: 'bergsee-alpenhorn-2027-pass',
    });

    const createdEvent = await app.inject({
      method: 'POST',
      url: '/api/organizer/events',
      headers: { ...CSRF, cookie: org.cookie },
      payload: {
        name: 'Winter Cup Absage',
        clubName: 'FC Test',
        regionalAssociation: 'FVBJ',
        venue: 'Sporthalle',
        contactEmail: 'cancel-org@example.ch',
        tournamentDays: ['2027-06-12'],
        defaultEntryFeeChf: 120,
      },
    });
    expect(createdEvent.statusCode).toBe(201);
    const eventId = createdEvent.json().id as string;

    const baseTourPayload = {
      customName: 'Junioren E · 2. Stärkeklasse',
      sfvCategory: 'JUNIOREN_E',
      strengthLevels: ['LEVEL_2'],
      date: '2027-06-12',
      startTime: '09:00',
      maxTeams: 6,
      groupCount: 1,
      fieldCount: 2,
      playersOnPitch: '5v5',
      maxSquadSize: 9,
      withReferee: true,
      entryFeeChf: 120,
      playingMode: 'GROUP_ONLY',
      includeLowerPlacementGames: false,
      playTimeMinutes: 10,
      pauseMinutes: 2,
      tiebreakers: ['POINTS', 'GOAL_DIFFERENCE', 'GOALS_SCORED'],
      showScoresPublicly: true,
      playerListRequired: true,
      rules: createDefaultTournamentRules(BUILTIN_TEMPLATE_IDS.SFV_INDOOR_FUTSAL),
    };

    const tour1Res = await app.inject({
      method: 'POST',
      url: `/api/organizer/events/${eventId}/tournaments`,
      headers: { ...CSRF, cookie: org.cookie },
      payload: baseTourPayload,
    });
    expect(tour1Res.statusCode).toBe(201);
    const tour1Id = tour1Res.json().id as string;

    const tour2Res = await app.inject({
      method: 'POST',
      url: `/api/organizer/events/${eventId}/tournaments`,
      headers: { ...CSRF, cookie: org.cookie },
      payload: { ...baseTourPayload, customName: 'Junioren F · offen', sfvCategory: 'JUNIOREN_F', startTime: '13:00' },
    });
    expect(tour2Res.statusCode).toBe(201);
    const tour2Id = tour2Res.json().id as string;

    // Publish event with open registration window
    const publishRes = await app.inject({
      method: 'PUT',
      url: `/api/organizer/events/${eventId}/publication`,
      headers: { ...CSRF, cookie: org.cookie },
      payload: {
        registrationOpensAt: '2026-01-01T08:00:00.000Z',
        registrationClosesAt: '2027-06-01T18:00:00.000Z',
      },
    });
    expect(publishRes.statusCode).toBe(200);

    // Coach Alpha registers 2 teams in tour1 (one will become PAID, one stays PENDING)
    const regAlpha = await app.inject({
      method: 'POST',
      url: `/api/events/${eventId}/registrations`,
      headers: { ...CSRF, cookie: coachA.cookie },
      payload: {
        trainerName: 'Coach Alpha',
        trainerEmail: 'coach-alpha@club.ch',
        trainerPhone: '+41 79 111 22 33',
        teams: [
          { tournamentId: tour1Id, clubName: 'FC Alpha', teamSuffix: 'a' },
          { tournamentId: tour1Id, clubName: 'FC Alpha', teamSuffix: 'b' },
        ],
      },
    });
    expect(regAlpha.statusCode).toBe(201);
    const [alphaPaidReg, alphaPendingReg] = regAlpha.json().items as Array<{ id: string }>;

    // Coach Beta registers 1 team in tour1 (becomes CONFIRMED, unpaid)
    const regBeta = await app.inject({
      method: 'POST',
      url: `/api/events/${eventId}/registrations`,
      headers: { ...CSRF, cookie: coachB.cookie },
      payload: {
        trainerName: 'Coach Beta',
        trainerEmail: 'coach-beta@club.ch',
        trainerPhone: '+41 79 444 55 66',
        teams: [{ tournamentId: tour1Id, clubName: 'FC Beta' }],
      },
    });
    expect(regBeta.statusCode).toBe(201);
    const [betaReg] = regBeta.json().items as Array<{ id: string }>;

    // Confirm and mark Paid for Alpha a; Confirm Beta
    expect(
      (
        await app.inject({
          method: 'PATCH',
          url: `/api/organizer/registrations/${alphaPaidReg.id}`,
          headers: { ...CSRF, cookie: org.cookie },
          payload: { status: 'CONFIRMED' },
        })
      ).statusCode,
    ).toBe(200);
    expect(
      (
        await app.inject({
          method: 'PATCH',
          url: `/api/organizer/registrations/${alphaPaidReg.id}`,
          headers: { ...CSRF, cookie: org.cookie },
          payload: { status: 'PAID' },
        })
      ).statusCode,
    ).toBe(200);
    expect(
      (
        await app.inject({
          method: 'PATCH',
          url: `/api/organizer/registrations/${betaReg.id}`,
          headers: { ...CSRF, cookie: org.cookie },
          payload: { status: 'CONFIRMED' },
        })
      ).statusCode,
    ).toBe(200);

    const emailsBeforeCancel = emailService.sent.length;
    const cancelRes = await app.inject({
      method: 'POST',
      url: `/api/organizer/tournaments/${tour1Id}/cancellation`,
      headers: { ...CSRF, cookie: org.cookie },
      payload: { reason: 'Zu wenige Anmeldungen in dieser Kategorie.' },
    });
    expect(cancelRes.statusCode).toBe(200);
    expect(cancelRes.json()).toMatchObject({
      cancelledRegistrationsCount: 3,
      refundsFlaggedCount: 1,
      notifiedRecipientsCount: 2,
      tournament: {
        id: tour1Id,
        cancelled: true,
        cancellationReason: 'Zu wenige Anmeldungen in dieser Kategorie.',
        registrationStatus: 'CANCELLED',
        registrationOpen: false,
        confirmedTeamsCount: 0,
      },
    });

    // Verify consolidated emails (1 for Coach Alpha covering both teams + refund notice, 1 for Coach Beta)
    const cancelEmails = emailService.sent.slice(emailsBeforeCancel);
    expect(cancelEmails).toHaveLength(2);
    const alphaEmail = cancelEmails.find((m) => m.to === 'coach-alpha@club.ch');
    expect(alphaEmail?.textContent).toContain('FC Alpha a');
    expect(alphaEmail?.textContent).toContain('FC Alpha b');
    expect(alphaEmail?.textContent).toContain('Rückzahlung');
    expect(alphaEmail?.textContent).toContain('Zu wenige Anmeldungen');
    const betaEmail = cancelEmails.find((m) => m.to === 'coach-beta@club.ch');
    expect(betaEmail?.textContent).toContain('FC Beta');
    expect(betaEmail?.textContent).not.toContain('Bereits bezahlte Startgelder');

    // Verify registrations state & refund flags
    const regsAfter = await app.inject({
      method: 'GET',
      url: `/api/organizer/tournaments/${tour1Id}/registrations`,
      headers: { cookie: org.cookie },
    });
    expect(regsAfter.statusCode).toBe(200);
    const byId = new Map(
      (regsAfter.json().items as Array<Record<string, unknown>>).map((r) => [r.id as string, r]),
    );
    expect(byId.get(alphaPaidReg.id)).toMatchObject({
      status: 'CANCELLED',
      cancelledBy: 'TOURNAMENT_CANCELLED',
      cancellationChargePercent: 0,
      cancellationFeeChf: 0,
      refundRequired: true,
      refundProcessed: false,
    });
    expect(byId.get(alphaPendingReg.id)).toMatchObject({
      status: 'CANCELLED',
      cancelledBy: 'TOURNAMENT_CANCELLED',
    });
    expect(byId.get(alphaPendingReg.id)?.refundRequired).toBeUndefined();

    // Mark refund as processed even though tournament is CANCELLED
    const refundDone = await app.inject({
      method: 'PATCH',
      url: `/api/organizer/registrations/${alphaPaidReg.id}`,
      headers: { ...CSRF, cookie: org.cookie },
      payload: { refundProcessed: true },
    });
    expect(refundDone.statusCode).toBe(200);
    expect(refundDone.json()).toMatchObject({
      refundRequired: true,
      refundProcessed: true,
    });
    expect(refundDone.json().refundProcessedAt).toBeTruthy();

    // Non-refund mutations on cancelled tournament are blocked
    expect(
      (
        await app.inject({
          method: 'PATCH',
          url: `/api/organizer/registrations/${betaReg.id}`,
          headers: { ...CSRF, cookie: org.cookie },
          payload: { refundProcessed: true },
        })
      ).statusCode,
    ).toBe(409);
    expect(
      (
        await app.inject({
          method: 'POST',
          url: `/api/organizer/tournaments/${tour1Id}/cancellation`,
          headers: { ...CSRF, cookie: org.cookie },
          payload: {},
        })
      ).statusCode,
    ).toBe(409);
    expect(
      (
        await app.inject({
          method: 'PATCH',
          url: `/api/organizer/tournaments/${tour1Id}`,
          headers: { ...CSRF, cookie: org.cookie },
          payload: { playTimeMinutes: 12 },
        })
      ).statusCode,
    ).toBe(409);

    // Public snapshots reflect cancelled tournament while sibling tournament stays open
    const dirSnap = (await app.inject({ method: 'GET', url: '/snapshots/directory.json' })).json();
    const dirEvent = dirSnap.items.find((item: { id: string }) => item.id === eventId);
    const dirTour1 = dirEvent.tournaments.find((t: { id: string }) => t.id === tour1Id);
    const dirTour2 = dirEvent.tournaments.find((t: { id: string }) => t.id === tour2Id);
    expect(dirTour1).toMatchObject({
      cancelled: true,
      registrationStatus: 'CANCELLED',
      cancellationReason: 'Zu wenige Anmeldungen in dieser Kategorie.',
    });
    expect(dirTour2.registrationStatus).toBe('OPEN');

    const tourSnap = (
      await app.inject({ method: 'GET', url: `/snapshots/tournaments/${tour1Id}.json` })
    ).json();
    expect(tourSnap.tournament).toMatchObject({
      cancelled: true,
      registrationStatus: 'CANCELLED',
      cancellationReason: 'Zu wenige Anmeldungen in dieser Kategorie.',
    });

    // Activity log records TOURNAMENT_CANCELLED and REFUND_PROCESSED under CANCELLATIONS
    const actsRes = await app.inject({
      method: 'GET',
      url: `/api/organizer/events/${eventId}/activities?category=CANCELLATIONS`,
      headers: { cookie: org.cookie },
    });
    const actTypes = (actsRes.json().items as Array<{ type: string }>).map((a) => a.type);
    expect(actTypes).toContain('TOURNAMENT_CANCELLED');
    expect(actTypes).toContain('REFUND_PROCESSED');
  });

  it('cancels an entire event cascading to non-finished tournaments while preserving finished ones and tracking refunds', async () => {
    const org = await createVerifiedUser(app, emailService, db, {
      firstName: 'Event',
      lastName: 'Canceller',
      email: 'event-cancel-org@example.ch',
      password: 'bergsee-alpenhorn-2027-pass',
    });
    const coach = await createVerifiedUser(app, emailService, db, {
      firstName: 'Multi',
      lastName: 'Coach',
      email: 'multi-coach@club.ch',
      password: 'bergsee-alpenhorn-2027-pass',
    });

    const createdEvent = await app.inject({
      method: 'POST',
      url: '/api/organizer/events',
      headers: { ...CSRF, cookie: org.cookie },
      payload: {
        name: 'Hallen-Weekend Absage',
        clubName: 'FC Test',
        regionalAssociation: 'FVRZ',
        venue: 'Dreifachhalle',
        contactEmail: 'event-cancel-org@example.ch',
        tournamentDays: ['2027-06-12', '2027-06-13'],
        defaultEntryFeeChf: 100,
      },
    });
    const eventId = createdEvent.json().id as string;

    const baseTour = {
      customName: 'Junioren E',
      sfvCategory: 'JUNIOREN_E',
      strengthLevels: ['LEVEL_1'],
      date: '2027-06-12',
      startTime: '09:00',
      maxTeams: 6,
      groupCount: 1,
      fieldCount: 2,
      playersOnPitch: '5v5',
      maxSquadSize: 9,
      withReferee: true,
      entryFeeChf: 100,
      playingMode: 'GROUP_ONLY',
      includeLowerPlacementGames: false,
      playTimeMinutes: 10,
      pauseMinutes: 2,
      tiebreakers: ['POINTS', 'GOAL_DIFFERENCE', 'GOALS_SCORED'],
      showScoresPublicly: true,
      playerListRequired: false,
      rules: createDefaultTournamentRules(BUILTIN_TEMPLATE_IDS.SFV_INDOOR_FUTSAL),
    };

    const tFinishedId = (
      await app.inject({
        method: 'POST',
        url: `/api/organizer/events/${eventId}/tournaments`,
        headers: { ...CSRF, cookie: org.cookie },
        payload: { ...baseTour, customName: 'Samstag Turnier' },
      })
    ).json().id as string;
    const tActiveId = (
      await app.inject({
        method: 'POST',
        url: `/api/organizer/events/${eventId}/tournaments`,
        headers: { ...CSRF, cookie: org.cookie },
        payload: { ...baseTour, customName: 'Sonntag Turnier', date: '2027-06-13' },
      })
    ).json().id as string;

    await app.inject({
      method: 'PUT',
      url: `/api/organizer/events/${eventId}/publication`,
      headers: { ...CSRF, cookie: org.cookie },
      payload: {
        registrationOpensAt: '2026-01-01T08:00:00.000Z',
        registrationClosesAt: '2027-06-01T18:00:00.000Z',
      },
    });

    // Mark Saturday tournament as FINISHED
    await db.tournaments.update(tFinishedId, {
      registrationStatus: 'FINISHED',
      schedulePublished: true,
      registrationOpen: false,
      matches: [
        {
          id: 'm1',
          tournamentId: tFinishedId,
          stage: 'GROUP',
          fieldNumber: 1,
          kickoffTime: '09:00',
          homeSlot: { type: 'TEAM', teamId: 'a' },
          awaySlot: { type: 'TEAM', teamId: 'b' },
          status: 'FINISHED',
          regularScore: { home: 2, away: 1 },
        },
      ],
    });

    // Coach registers in Sunday tournament and pays
    const regRes = await app.inject({
      method: 'POST',
      url: `/api/events/${eventId}/registrations`,
      headers: { ...CSRF, cookie: coach.cookie },
      payload: {
        trainerName: 'Multi Coach',
        trainerEmail: 'multi-coach@club.ch',
        trainerPhone: '+41 79 999 00 11',
        teams: [{ tournamentId: tActiveId, clubName: 'FC Sonntag' }],
      },
    });
    const regId = regRes.json().items[0].id as string;
    await app.inject({
      method: 'PATCH',
      url: `/api/organizer/registrations/${regId}`,
      headers: { ...CSRF, cookie: org.cookie },
      payload: { status: 'CONFIRMED' },
    });
    await app.inject({
      method: 'PATCH',
      url: `/api/organizer/registrations/${regId}`,
      headers: { ...CSRF, cookie: org.cookie },
      payload: { status: 'PAID' },
    });

    const beforeEmails = emailService.sent.length;
    const cancelEvRes = await app.inject({
      method: 'POST',
      url: `/api/organizer/events/${eventId}/cancellation`,
      headers: { ...CSRF, cookie: org.cookie },
      payload: { reason: 'Hallensperrung wegen Wasserschaden.' },
    });
    expect(cancelEvRes.statusCode).toBe(200);
    expect(cancelEvRes.json()).toMatchObject({
      cancelledTournamentsCount: 1,
      cancelledRegistrationsCount: 1,
      refundsFlaggedCount: 1,
      notifiedRecipientsCount: 1,
      event: {
        id: eventId,
        cancelled: true,
        cancellationReason: 'Hallensperrung wegen Wasserschaden.',
      },
    });

    // Finished tournament remains FINISHED; active tournament is CANCELLED
    const toursAfter = cancelEvRes.json().event.tournaments as Array<{
      id: string;
      registrationStatus: string;
    }>;
    expect(toursAfter.find((t) => t.id === tFinishedId)?.registrationStatus).toBe('FINISHED');
    expect(toursAfter.find((t) => t.id === tActiveId)?.registrationStatus).toBe('CANCELLED');

    const sent = emailService.sent.slice(beforeEmails);
    expect(sent).toHaveLength(1);
    expect(sent[0].subject).toContain('Anlass abgesagt');
    expect(sent[0].textContent).toContain('Hallensperrung wegen Wasserschaden');
    expect(sent[0].textContent).toContain('Rückzahlung');

    // Event snapshot reflects cancelled banner; edits & registrations are blocked
    const evSnap = (await app.inject({ method: 'GET', url: `/snapshots/events/${eventId}.json` })).json();
    expect(evSnap).toMatchObject({
      cancelled: true,
      cancellationReason: 'Hallensperrung wegen Wasserschaden.',
    });
    expect(
      (
        await app.inject({
          method: 'PATCH',
          url: `/api/organizer/events/${eventId}`,
          headers: { ...CSRF, cookie: org.cookie },
          payload: { name: 'Neuer Name' },
        })
      ).statusCode,
    ).toBe(409);
    expect(
      (
        await app.inject({
          method: 'POST',
          url: `/api/organizer/events/${eventId}/cancellation`,
          headers: { ...CSRF, cookie: org.cookie },
          payload: {},
        })
      ).statusCode,
    ).toBe(409);

    // Refund toggle still works on cancelled event
    const refundRes = await app.inject({
      method: 'PATCH',
      url: `/api/organizer/registrations/${regId}`,
      headers: { ...CSRF, cookie: org.cookie },
      payload: { refundProcessed: true },
    });
    expect(refundRes.statusCode).toBe(200);
    expect(refundRes.json()).toMatchObject({
      cancelledBy: 'EVENT_CANCELLED',
      refundRequired: true,
      refundProcessed: true,
    });

    // Trainer sees cancelled event/tournament & refund status on GET /api/trainer/registrations
    const trainerRegs = (
      await app.inject({
        method: 'GET',
        url: '/api/trainer/registrations',
        headers: { cookie: coach.cookie },
      })
    ).json().items;
    expect(trainerRegs[0]).toMatchObject({
      event: { cancelled: true, cancellationReason: 'Hallensperrung wegen Wasserschaden.' },
      tournament: { cancelled: true, registrationStatus: 'CANCELLED' },
      registration: {
        status: 'CANCELLED',
        cancelledBy: 'EVENT_CANCELLED',
        refundRequired: true,
        refundProcessed: true,
      },
    });
  });
});
