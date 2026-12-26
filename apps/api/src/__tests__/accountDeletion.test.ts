import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import type { FastifyInstance } from 'fastify';
import { buildApp } from '../app.js';
import { loadConfig } from '../config.js';
import { InMemoryDatabase } from '../db/memory.js';
import type { TournamentDoc } from '../db/types.js';
import { CSRF_HEADER_NAME, CSRF_HEADER_VALUE, SESSION_COOKIE_NAME } from '../lib/security.js';
import { MemoryEmailService } from '../services/email.js';

const csrf = { [CSRF_HEADER_NAME]: CSRF_HEADER_VALUE };
function cookieOf(value: string | string[] | undefined) {
  const raw = Array.isArray(value) ? value.find((part) => part.startsWith(`${SESSION_COOKIE_NAME}=`)) : value;
  if (!raw) throw new Error('Expected session cookie.');
  return raw.split(';')[0];
}

describe('Account deletion handovers', () => {
  let app: FastifyInstance;
  let db: InMemoryDatabase;
  let mail: MemoryEmailService;

  beforeEach(async () => {
    db = new InMemoryDatabase();
    mail = new MemoryEmailService();
    app = await buildApp({ config: loadConfig({ NODE_ENV: 'test', DB_DRIVER: 'memory', APP_BASE_URL: 'https://pitcheetah.ch' }), db, emailService: mail, logger: false });
  });
  afterEach(async () => app.close());

  async function user(firstName: string, email: string) {
    const signup = await app.inject({ method: 'POST', url: '/api/users', headers: csrf, payload: { firstName, lastName: 'Test', email, password: 'hallenturnier am wochenende' } });
    const cookie = cookieOf(signup.headers['set-cookie']);
    const token = mail.sent.at(-1)?.meta?.token;
    await app.inject({ method: 'POST', url: '/api/email-verifications', headers: csrf, payload: { token } });
    const id = signup.json().user.id as string;
    await db.users.update(id, { canCreateEvents: true });
    return { id, cookie };
  }

  it('keeps the owner active until the successor accepts, then transfers the organizer role and deletes the account', async () => {
    const owner = await user('Owner', 'owner@example.ch');
    const successor = await user('Successor', 'successor@example.ch');
    const created = await app.inject({ method: 'POST', url: '/api/organizer/events', headers: { ...csrf, cookie: owner.cookie }, payload: { name: 'Pilot Cup', clubName: 'FC Test', regionalAssociation: 'FVBJ', venue: 'Halle', contactEmail: 'owner@example.ch', tournamentDays: ['2027-06-12'] } });
    const eventId = created.json().id as string;
    const now = new Date().toISOString();
    await db.tournaments.insert({
      _id: 'active-tournament', eventId, customName: 'Junioren E', sfvCategory: 'JUNIOREN_E', strengthLevels: [],
      date: '2027-06-12', startTime: '09:00', maxTeams: 8, confirmedTeamsCount: 0, groupCount: 1, fieldCount: 1,
      playersOnPitch: 5, maxSquadSize: 10, withReferee: false, playingMode: 'GROUP_ONLY', includeLowerPlacementGames: false,
      playTimeMinutes: 10, pauseMinutes: 2, tiebreakers: [], showScoresPublicly: true, playerListRequired: false,
      schedulePublished: false, registrationOpen: true, registrationStatus: 'OPEN', rules: {} as TournamentDoc['rules'],
      teams: [], groups: [], matches: [], createdAt: now, updatedAt: now,
    });

    const request = await app.inject({ method: 'POST', url: '/api/users/me/account-deletion-requests', headers: { ...csrf, cookie: owner.cookie }, payload: { handovers: [{ scopeId: eventId, role: 'ORGANIZER', successorEmail: 'successor@example.ch' }] } });
    expect(request.statusCode).toBe(201);
    const handover = request.json().handovers[0] as { id: string };
    expect((await app.inject({ method: 'GET', url: '/api/users/me', headers: { cookie: owner.cookie } })).statusCode).toBe(200);
    expect((await db.events.findById(eventId))?.organizerUserIds).toContain(owner.id);

    const accepted = await app.inject({ method: 'POST', url: '/api/account-deletion-handover-acceptances', headers: { ...csrf, cookie: successor.cookie }, payload: { requestId: request.json().id, handoverId: handover.id } });
    expect(accepted.statusCode).toBe(200);
    expect(accepted.json()).toMatchObject({ accepted: true, deletionCompleted: true });
    expect(await db.users.findById(owner.id)).toBeNull();
    expect((await db.events.findById(eventId))?.organizerUserIds).toContain(successor.id);
    expect((await app.inject({ method: 'GET', url: '/api/users/me', headers: { cookie: owner.cookie } })).statusCode).toBe(401);
  });

  it('does not require handover for an owner whose only tournament is cancelled', async () => {
    const owner = await user('Cancelled', 'cancelled@example.ch');
    const created = await app.inject({ method: 'POST', url: '/api/organizer/events', headers: { ...csrf, cookie: owner.cookie }, payload: { name: 'Cancelled Cup', clubName: 'FC Test', regionalAssociation: 'FVBJ', venue: 'Halle', contactEmail: 'cancelled@example.ch', tournamentDays: ['2027-06-12'] } });
    const eventId = created.json().id as string;
    const now = new Date().toISOString();
    await db.tournaments.insert({
      _id: 'cancelled-tournament', eventId, customName: 'Junioren E', sfvCategory: 'JUNIOREN_E', strengthLevels: [],
      date: '2027-06-12', startTime: '09:00', maxTeams: 8, confirmedTeamsCount: 0, groupCount: 1, fieldCount: 1,
      playersOnPitch: 5, maxSquadSize: 10, withReferee: false, playingMode: 'GROUP_ONLY', includeLowerPlacementGames: false,
      playTimeMinutes: 10, pauseMinutes: 2, tiebreakers: [], showScoresPublicly: true, playerListRequired: false,
      schedulePublished: false, registrationOpen: false, registrationStatus: 'CANCELLED', cancelledAt: now,
      rules: {} as TournamentDoc['rules'], teams: [], groups: [], matches: [], createdAt: now, updatedAt: now,
    });

    const impact = await app.inject({ method: 'GET', url: '/api/account-deletion-impact', headers: { cookie: owner.cookie } });
    expect(impact.json().items).toEqual([]);
    const deleted = await app.inject({ method: 'POST', url: '/api/users/me/account-deletion-requests', headers: { ...csrf, cookie: owner.cookie }, payload: { handovers: [] } });
    expect(deleted.json()).toEqual({ deletionCompleted: true });
    expect(await db.users.findById(owner.id)).toBeNull();
    expect((await db.events.findById(eventId))?.organizerUserIds).not.toContain(owner.id);
  });

  it('excludes FINISHED tournaments, CANCELLED registrations, and co-organized events, and auto-deletes empty PRIVATE draft Events (v10 UC-33)', async () => {
    const owner = await user('Reto', 'reto@example.ch');
    const coOrg = await user('Anna', 'anna@example.ch');
    const now = new Date().toISOString();

    // 1. Empty PRIVATE draft Event (sole organizer, 0 tournaments) -> no handover, auto-deleted with account
    const emptyDraftRes = await app.inject({
      method: 'POST',
      url: '/api/organizer/events',
      headers: { ...csrf, cookie: owner.cookie },
      payload: {
        name: 'Empty Draft',
        clubName: 'FC Draft',
        regionalAssociation: 'FVBJ',
        venue: 'Halle',
        contactEmail: 'reto@example.ch',
        tournamentDays: ['2027-07-01'],
      },
    });
    const emptyDraftId = emptyDraftRes.json().id as string;

    // 2. Event whose only tournament is FINISHED -> no handover
    const finishedEvRes = await app.inject({
      method: 'POST',
      url: '/api/organizer/events',
      headers: { ...csrf, cookie: owner.cookie },
      payload: {
        name: 'Finished Cup',
        clubName: 'FC Done',
        regionalAssociation: 'FVBJ',
        venue: 'Halle',
        contactEmail: 'reto@example.ch',
        tournamentDays: ['2026-06-12'],
      },
    });
    const finishedEventId = finishedEvRes.json().id as string;
    await db.tournaments.insert({
      _id: 'finished-tour',
      eventId: finishedEventId,
      customName: 'Junioren E',
      sfvCategory: 'JUNIOREN_E',
      strengthLevels: ['OPEN'],
      date: '2026-06-12',
      startTime: '09:00',
      maxTeams: 6,
      confirmedTeamsCount: 0,
      groupCount: 1,
      fieldCount: 1,
      playersOnPitch: '5v5',
      maxSquadSize: 9,
      withReferee: false,
      playingMode: 'GROUP_ONLY',
      includeLowerPlacementGames: false,
      playTimeMinutes: 10,
      pauseMinutes: 2,
      tiebreakers: ['POINTS'],
      showScoresPublicly: true,
      playerListRequired: false,
      schedulePublished: true,
      registrationOpen: false,
      registrationStatus: 'FINISHED',
      rules: {} as TournamentDoc['rules'],
      teams: [],
      groups: [],
      matches: [],
      createdAt: now,
      updatedAt: now,
    });

    // 3. Co-organized active Event (has Anna as Co-Organizer) + CANCELLED trainer registration -> no handover
    const coEvRes = await app.inject({
      method: 'POST',
      url: '/api/organizer/events',
      headers: { ...csrf, cookie: owner.cookie },
      payload: {
        name: 'Shared Cup',
        clubName: 'FC Shared',
        regionalAssociation: 'FVBJ',
        venue: 'Halle',
        contactEmail: 'reto@example.ch',
        tournamentDays: ['2027-08-01'],
      },
    });
    const coEventId = coEvRes.json().id as string;
    await db.events.addOrganizer(coEventId, coOrg.id, 'anna@example.ch');
    await db.tournaments.insert({
      _id: 'shared-active-tour',
      eventId: coEventId,
      customName: 'Junioren D7',
      sfvCategory: 'JUNIOREN_D7',
      strengthLevels: ['OPEN'],
      date: '2027-08-01',
      startTime: '09:00',
      maxTeams: 6,
      confirmedTeamsCount: 0,
      groupCount: 1,
      fieldCount: 1,
      playersOnPitch: '7v7',
      maxSquadSize: 12,
      withReferee: false,
      playingMode: 'GROUP_ONLY',
      includeLowerPlacementGames: false,
      playTimeMinutes: 10,
      pauseMinutes: 2,
      tiebreakers: ['POINTS'],
      showScoresPublicly: true,
      playerListRequired: false,
      schedulePublished: false,
      registrationOpen: true,
      registrationStatus: 'OPEN',
      rules: {} as TournamentDoc['rules'],
      teams: [],
      groups: [],
      matches: [],
      createdAt: now,
      updatedAt: now,
    });
    await db.registrations.insert({
      _id: 'reg-cancelled-only',
      eventId: coEventId,
      tournamentId: 'shared-active-tour',
      submitterUserId: owner.id,
      teamName: 'FC Cancelled',
      clubName: 'FC Cancelled',
      trainerName: 'Reto Test',
      trainerEmail: 'reto@example.ch',
      trainerEmailVerified: true,
      trainerPhone: '+41 79 111 22 33',
      status: 'CANCELLED',
      players: [],
      createdAt: now,
      updatedAt: now,
    });

    const impact = await app.inject({
      method: 'GET',
      url: '/api/account-deletion-impact',
      headers: { cookie: owner.cookie },
    });
    expect(impact.statusCode).toBe(200);
    expect(impact.json().items).toEqual([]);

    const deleted = await app.inject({
      method: 'POST',
      url: '/api/users/me/account-deletion-requests',
      headers: { ...csrf, cookie: owner.cookie },
      payload: { handovers: [] },
    });
    expect(deleted.statusCode).toBe(200);
    expect(deleted.json()).toEqual({ deletionCompleted: true });
    expect(await db.users.findById(owner.id)).toBeNull();
    // Empty sole-organizer PRIVATE draft Event was auto-deleted!
    expect(await db.events.findById(emptyDraftId)).toBeNull();
    // Co-organized active Event remains intact with Anna!
    expect((await db.events.findById(coEventId))?.organizerUserIds).toEqual([coOrg.id]);
  });
});
