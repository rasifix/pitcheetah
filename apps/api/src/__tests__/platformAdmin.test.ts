import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import type { FastifyInstance } from 'fastify';
import { buildApp } from '../app.js';
import { loadConfig } from '../config.js';
import { InMemoryDatabase } from '../db/memory.js';
import type { EventDoc, RegistrationDoc, TournamentDoc } from '../db/types.js';
import { CSRF_HEADER_NAME, CSRF_HEADER_VALUE, hashToken, SESSION_COOKIE_NAME } from '../lib/security.js';
import { MemoryEmailService } from '../services/email.js';

const csrf = { [CSRF_HEADER_NAME]: CSRF_HEADER_VALUE };
function cookieOf(value: string | string[] | undefined) {
  const raw = Array.isArray(value) ? value.find((part) => part.startsWith(`${SESSION_COOKIE_NAME}=`)) : value;
  if (!raw) throw new Error('Expected session cookie.');
  return raw.split(';')[0];
}

describe('Platform Admin pilot access', () => {
  let app: FastifyInstance;
  let db: InMemoryDatabase;
  let mail: MemoryEmailService;
  beforeEach(async () => {
    db = new InMemoryDatabase();
    mail = new MemoryEmailService();
    app = await buildApp({ config: loadConfig({ NODE_ENV: 'test', DB_DRIVER: 'memory', APP_BASE_URL: 'https://pitcheetah.ch' }), db, emailService: mail, logger: false });
  });
  afterEach(async () => app.close());

  async function createAdmin() {
    const signup = await app.inject({ method: 'POST', url: '/api/users', headers: csrf, payload: { firstName: 'Ada', lastName: 'Admin', email: 'ada@example.ch', password: 'hallenturnier am wochenende' } });
    const cookie = cookieOf(signup.headers['set-cookie']);
    await app.inject({ method: 'POST', url: '/api/email-verifications', headers: csrf, payload: { token: mail.sent.at(-1)?.meta?.token } });
    await db.users.update(signup.json().user.id as string, { platformAdmin: true });
    return cookie;
  }

  async function invite(adminCookie: string, email: string, expiresInDays = 14) {
    const response = await app.inject({ method: 'POST', url: '/api/platform-admin/pilot-invitations', headers: { ...csrf, cookie: adminCookie }, payload: { email, expiresInDays } });
    expect(response.statusCode).toBe(201);
    return mail.sent.at(-1)?.meta?.token as string;
  }

  it('restricts event creation to invited accounts and allows admins to invite and appoint verified users', async () => {
    const adminCookie = await createAdmin();

    const denied = await app.inject({ method: 'POST', url: '/api/organizer/events', headers: { ...csrf, cookie: adminCookie }, payload: { name: 'Pilot Cup', clubName: 'FC Test', regionalAssociation: 'FVBJ', venue: 'Halle', contactEmail: 'ada@example.ch', tournamentDays: ['2027-06-12'] } });
    expect(denied.statusCode).toBe(403);
    expect(denied.json().error.code).toBe('PILOT_ACCESS_REQUIRED');

    const createdInvite = await app.inject({ method: 'POST', url: '/api/platform-admin/pilot-invitations', headers: { ...csrf, cookie: adminCookie }, payload: { email: 'lead@example.ch', expiresInDays: 14 } });
    expect(createdInvite.statusCode).toBe(201);
    expect(createdInvite.json()).toMatchObject({
      email: 'lead@example.ch',
      status: 'PENDING',
      invitedBy: 'Ada Admin',
    });
    expect(createdInvite.json().createdAt).toBeTruthy();
    const token = mail.sent.at(-1)?.meta?.token;
    expect(token).toBeTruthy();
    expect((await app.inject({ method: 'POST', url: '/api/pilot-invitation-previews', headers: csrf, payload: { token } })).json()).toMatchObject({ email: 'lead@example.ch', accountExists: false });

    const mailCountBeforeSignup = mail.sent.length;
    const invited = await app.inject({ method: 'POST', url: '/api/users', headers: csrf, payload: { firstName: 'Lee', lastName: 'Lead', email: 'lead@example.ch', password: 'hallenturnier am wochenende', pilotInvitationToken: token } });
    expect(invited.statusCode).toBe(201);
    expect(invited.json().user).toMatchObject({ emailVerified: true, canCreateEvents: true, platformAdmin: false });
    // Pilot-invited signup must NOT send a spurious account verification email
    expect(mail.sent.length).toBe(mailCountBeforeSignup);
    expect((await app.inject({ method: 'POST', url: '/api/pilot-invitation-previews', headers: csrf, payload: { token } })).statusCode).toBe(409);

    // Revoking an already-accepted invitation must return 409 (not 404)
    const revokeAccepted = await app.inject({
      method: 'DELETE',
      url: `/api/platform-admin/pilot-invitations/${createdInvite.json().id}`,
      headers: { ...csrf, cookie: adminCookie },
    });
    expect(revokeAccepted.statusCode).toBe(409);

    const appoint = await app.inject({ method: 'PUT', url: `/api/platform-admin/users/${invited.json().user.id}/platform-admin`, headers: { ...csrf, cookie: adminCookie }, payload: {} });
    expect(appoint.statusCode).toBe(200);
    expect(appoint.json().platformAdmin).toBe(true);
    await db.users.update(invited.json().user.id as string, {
      defaultClubName: 'FC Test',
      defaultClubSfvClubNumber: '12345',
    });
    const userId = invited.json().user.id as string;
    db.eventStore.set('evt_admin_counts', {
      _id: 'evt_admin_counts', name: 'Pilot Cup', organizerUserIds: [userId],
      sharedDesk: { eventCode: 'CNT001', passwordHash: '', tokenVersion: 0 },
    } as EventDoc);
    await db.tournaments.insert({ _id: 'tour_admin_counts_1', eventId: 'evt_admin_counts' } as TournamentDoc);
    await db.tournaments.insert({ _id: 'tour_admin_counts_2', eventId: 'evt_admin_counts' } as TournamentDoc);
    await db.registrations.insert({
      _id: 'reg_admin_counts_1', eventId: 'evt_admin_counts', tournamentId: 'tour_admin_counts_1',
      submitterUserId: userId, teamName: 'FC Test U11', trainerEmail: 'lead@example.ch', trainerEmailVerified: false,
      status: 'CONFIRMED',
    } as RegistrationDoc);
    await db.registrations.insert({
      _id: 'reg_admin_counts_2', eventId: 'evt_admin_counts', tournamentId: 'tour_admin_counts_2',
      submitterUserId: userId, teamName: 'FC Test U12', trainerEmail: 'lead@example.ch', trainerEmailVerified: false,
      status: 'CANCELLED',
    } as RegistrationDoc);
    const directory = await app.inject({ method: 'GET', url: '/api/platform-admin/users', headers: { cookie: adminCookie } });
    expect(directory.json().items.map((user: { name: string }) => user.name)).toEqual(['Ada Admin', 'Lee Lead']);
    expect(directory.json().items).toEqual(expect.arrayContaining([expect.objectContaining({
      email: 'lead@example.ch', platformAdmin: true, canCreateEvents: true,
      defaultClubName: 'FC Test', defaultClubSfvClubNumber: '12345',
      organizedTournamentCount: 2, registeredTeamCount: 1,
    })]));
    const clubFilter = await app.inject({ method: 'GET', url: '/api/platform-admin/users?club=12345', headers: { cookie: adminCookie } });
    expect(clubFilter.json().items.map((user: { email: string }) => user.email)).toEqual(['lead@example.ch']);
    expect(JSON.stringify(directory.json())).not.toContain('phone');
  });

  it('rejects an expired invitation without creating an account or granting event access', async () => {
    const token = 'expired-pilot-token';
    await db.pilotInvitations.insert({ _id: 'pinv_expired', email: 'late@example.ch', tokenHash: hashToken(token), invitedByUserId: 'usr_admin', status: 'PENDING', createdAt: '2026-01-01T00:00:00.000Z', expiresAt: '2026-01-02T00:00:00.000Z' });
    const accepted = await app.inject({ method: 'POST', url: '/api/users', headers: csrf, payload: { firstName: 'Late', lastName: 'Lead', email: 'late@example.ch', password: 'hallenturnier am wochenende', pilotInvitationToken: token } });
    expect(accepted.statusCode).toBe(409);
    expect(accepted.json().error.code).toBe('INVITATION_EXPIRED_OR_USED');
    expect(await db.users.findByEmail('late@example.ch')).toBeNull();
  });

  it('rejects revoked invitations and invitations used with a different email', async () => {
    const adminCookie = await createAdmin();
    const revokedToken = await invite(adminCookie, 'revoked@example.ch');
    const invitationId = (await db.pilotInvitations.findPendingByEmail('revoked@example.ch'))?._id;
    expect(invitationId).toBeTruthy();
    const revoked = await app.inject({ method: 'DELETE', url: `/api/platform-admin/pilot-invitations/${invitationId}`, headers: { ...csrf, cookie: adminCookie } });
    expect(revoked.statusCode).toBe(204);
    const revokedAttempt = await app.inject({ method: 'POST', url: '/api/users', headers: csrf, payload: { firstName: 'Revoked', lastName: 'Lead', email: 'revoked@example.ch', password: 'hallenturnier am wochenende', pilotInvitationToken: revokedToken } });
    expect(revokedAttempt.statusCode).toBe(409);
    expect(revokedAttempt.json().error.code).toBe('INVITATION_EXPIRED_OR_USED');

    const token = await invite(adminCookie, 'invited@example.ch');
    const mismatch = await app.inject({ method: 'POST', url: '/api/users', headers: csrf, payload: { firstName: 'Wrong', lastName: 'Address', email: 'other@example.ch', password: 'hallenturnier am wochenende', pilotInvitationToken: token } });
    expect(mismatch.statusCode).toBe(409);
    expect(mismatch.json().error.code).toBe('INVITATION_EMAIL_MISMATCH');
    expect(await db.users.findByEmail('other@example.ch')).toBeNull();
  });

  it('keeps invitation email delivery failures revoked and reports the failure', async () => {
    const adminCookie = await createAdmin();
    const failingMail = new class extends MemoryEmailService {
      override async send(): Promise<void> { throw new Error('mail provider unavailable'); }
    }();
    const failingApp = await buildApp({ config: loadConfig({ NODE_ENV: 'test', DB_DRIVER: 'memory', APP_BASE_URL: 'https://pitcheetah.ch' }), db, emailService: failingMail, logger: false });
    try {
      const result = await failingApp.inject({ method: 'POST', url: '/api/platform-admin/pilot-invitations', headers: { ...csrf, cookie: adminCookie }, payload: { email: 'undelivered@example.ch' } });
      expect(result.statusCode).toBe(502);
      expect(result.json().error.code).toBe('EMAIL_SEND_FAILED');
      expect(await db.pilotInvitations.findPendingByEmail('undelivered@example.ch')).toBeNull();
    } finally {
      await failingApp.close();
    }
  });
});
