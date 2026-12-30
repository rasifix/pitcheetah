import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { FastifyInstance } from 'fastify';
import * as security from '../lib/security.js';
import { buildApp } from '../app.js';
import { loadConfig } from '../config.js';
import type { EventDoc, RegistrationDoc } from '../db/types.js';
import { InMemoryDatabase } from '../db/memory.js';
import {
  CSRF_HEADER_NAME,
  CSRF_HEADER_VALUE,
  generateOpaqueToken,
  hashToken,
  SESSION_COOKIE_NAME,
} from '../lib/security.js';
import { MemoryEmailService } from '../services/email.js';

const CSRF = { [CSRF_HEADER_NAME]: CSRF_HEADER_VALUE };

function extractSessionCookie(setCookieHeader: string | string[] | undefined): string {
  const raw = Array.isArray(setCookieHeader)
    ? setCookieHeader.find((c) => c.startsWith(`${SESSION_COOKIE_NAME}=`))
    : setCookieHeader;
  if (!raw) throw new Error('Missing __session cookie');
  return raw.split(';')[0];
}

function makeTestEventDoc(
  overrides: Partial<EventDoc> & Pick<EventDoc, '_id' | 'name' | 'clubName'>,
): EventDoc {
  const now = new Date().toISOString();
  return {
    regionalAssociation: 'FVBJ',
    venue: 'Bodenackerhalle',
    contactEmail: 'ok@scmuenchenbuchsee.ch',
    contactEmailVerified: true,
    tournamentDays: ['2027-01-16'],
    startDate: '2027-01-16',
    endDate: '2027-01-16',
    dayStartTime: '08:00',
    dayEndTime: '19:00',
    published: true,
    organizerUserIds: ['usr_owner'],
    organizerEmails: ['ok@scmuenchenbuchsee.ch'],
    sharedDesk: { eventCode: 'TEST27', passwordHash: 'hash', tokenVersion: 1 },
    regulations: {
      entries: [
        {
          id: 'evt_shin_guards',
          title: 'Schienbeinschoner',
          explanation: 'Schienbeinschoner sind obligatorisch.',
          enabled: true,
          templateKey: 'shin_guards',
        },
      ],
    },
    createdAt: now,
    updatedAt: now,
    ...overrides,
  };
}

function makeTestRegistrationDoc(
  overrides: Partial<RegistrationDoc> &
    Pick<RegistrationDoc, '_id' | 'eventId' | 'tournamentId' | 'submitterUserId' | 'trainerEmail'>,
): RegistrationDoc {
  const now = new Date().toISOString();
  return {
    teamName: 'FC Test',
    clubName: 'FC Test',
    trainerName: 'Trainer Test',
    trainerEmailVerified: false,
    trainerPhone: '+41 79 000 00 00',
    status: 'PENDING',
    players: [],
    createdAt: now,
    updatedAt: now,
    ...overrides,
  };
}

describe('Pitcheetah API — Phase 1 Identity, Sessions & Mandatory Email Verification', () => {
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

  it('logs only the route template and status for failed requests', async () => {
    const entries: string[] = [];
    const logged = await buildApp({
      config: loadConfig({ NODE_ENV: 'test' }), db, emailService, logger: true,
      logStream: { write: (line) => { entries.push(line); } },
    });
    logged.get('/api/fixture/:id', async () => { throw new Error('private-provider-data'); });
    try {
      const result = await logged.inject({
        method: 'GET', url: '/api/fixture/private-path?token=private-token',
        headers: { authorization: 'Bearer private-bearer', cookie: '__session=private-cookie' },
      });
      expect(result.statusCode).toBe(500);
      await logged.inject({ method: 'GET', url: '/unknown/private-path?token=private-token' });
      expect(entries.join('')).toContain('/api/fixture/:id');
      expect(entries.join('')).not.toContain('private-');
    } finally {
      await logged.close();
    }
  });

  it('runs one password check for each unknown and invalid sign-in', async () => {
    const email = 'coach@example.ch';
    await app.inject({
      method: 'POST', url: '/api/users', headers: CSRF,
      payload: { firstName: 'Reto', lastName: 'Coach', email, password: 'turnierleitung am samstag' },
    });
    const check = vi.spyOn(security, 'verifyPassword');
    const login = (address: string) => app.inject({
      method: 'POST', url: '/api/sessions', headers: CSRF, payload: { email: address, password: 'incorrect' },
    });
    try {
      const unknown = await login('missing@example.ch');
      const known = await login(email);
      expect(unknown.statusCode).toBe(401);
      expect(known.statusCode).toBe(401);
      expect(unknown.json()).toEqual(known.json());
      expect(check).toHaveBeenCalledTimes(2);
      for (const [, hash] of check.mock.calls) expect(hash).toMatch(/^scrypt\$[a-f0-9]{32}\$[a-f0-9]{128}$/);
    } finally {
      check.mockRestore();
    }
  });

  it('serves GET /api/health with Cache-Control: private, no-store', async () => {
    const res = await app.inject({ method: 'GET', url: '/api/health' });
    expect(res.statusCode).toBe(200);
    expect(res.headers['cache-control']).toBe('private, no-store');
    expect(res.json()).toMatchObject({ status: 'ok', db: 'connected' });
  });

  it('returns 429 and retry seconds through the real global limiter, ignoring untrusted forwarding', async () => {
    const limited = await buildApp({
      config: loadConfig({ NODE_ENV: 'development', RATE_LIMIT_MAX: '1' }),
      db, emailService, logger: false,
    });
    try {
      const health = (ip: string) => limited.inject({
        method: 'GET', url: '/api/health', headers: { 'x-forwarded-for': ip },
      });
      expect((await health('192.0.2.1')).statusCode).toBe(200);
      const blocked = await health('192.0.2.2');
      expect(blocked.statusCode).toBe(429);
      expect(blocked.json().error.code).toBe('RATE_LIMITED');
      expect(Number(blocked.headers['retry-after'])).toBeGreaterThan(0);
    } finally {
      await limited.close();
    }
  });

  it('shares account, desk and recovery quotas between instances and clears expired buckets', async () => {
    const other = await buildApp({ config: loadConfig({ NODE_ENV: 'test' }), db, emailService, logger: false });
    const clock = vi.spyOn(Date, 'now').mockReturnValue(Date.now());
    try {
      for (const [url, payload, limit] of [
        ['/api/sessions', { email: 'missing@example.ch', password: 'test password example' }, 10],
        ['/api/desk-sessions', { eventCode: 'TEST27', password: 'test password example' }, 10],
        ['/api/password-reset-requests', { email: 'missing@example.ch' }, 5],
      ] as const) {
        for (let i = 0; i <= limit; i++) {
          const res = await (i === limit ? other : app).inject({
            method: 'POST', url, headers: CSRF, payload, remoteAddress: `192.0.2.${i + 1}`,
          });
          expect(res.statusCode).toBe(i === limit ? 429 : limit === 5 ? 202 : 401);
          if (i === limit) expect(Number(res.headers['retry-after'])).toBeGreaterThan(0);
        }
      }
      expect(emailService.sent).toHaveLength(0);
      await db.rateLimits.purgeExpired('9999-01-01');
      expect((await other.inject({
        method: 'POST', url: '/api/password-reset-requests', headers: CSRF, payload: { email: 'missing@example.ch' },
      })).statusCode).toBe(202);
    } finally {
      clock.mockRestore();
      await other.close();
    }
  });

  it('enforces CSRF header X-Requested-With: pitcheetah on mutating requests', async () => {
    const res = await app.inject({
      method: 'POST',
      url: '/api/sessions',
      payload: { email: 'a@b.ch', password: 'password123' },
    });
    expect(res.statusCode).toBe(403);
    expect(res.json().error.code).toBe('FORBIDDEN');
  });

  it('rejects short/trivial/personal/HIBP-breached passwords and missing firstName/lastName on POST /api/users, while accepting >= 15-char lowercase passphrases', async () => {
    const shortPw = await app.inject({
      method: 'POST',
      url: '/api/users',
      headers: CSRF,
      payload: {
        firstName: 'Marco',
        lastName: 'Duss',
        email: 'weak@example.ch',
        password: 'TooShort1234!#', // 14 chars
      },
    });
    expect(shortPw.statusCode).toBe(400);
    expect(shortPw.json().error.code).toBe('VALIDATION_ERROR');

    const trivialPattern = await app.inject({
      method: 'POST',
      url: '/api/users',
      headers: CSRF,
      payload: {
        firstName: 'Marco',
        lastName: 'Duss',
        email: 'trivial@example.ch',
        password: 'qwertzuiopasdfg',
      },
    });
    expect(trivialPattern.statusCode).toBe(400);

    const personalInfo = await app.inject({
      method: 'POST',
      url: '/api/users',
      headers: CSRF,
      payload: {
        firstName: 'Marco',
        lastName: 'Duss',
        email: 'personal@example.ch',
        password: 'marco spielt fussball am sonntag',
      },
    });
    expect(personalInfo.statusCode).toBe(400);

    const missingLastName = await app.inject({
      method: 'POST',
      url: '/api/users',
      headers: CSRF,
      payload: {
        firstName: 'FC Belp',
        lastName: '   ',
        email: 'club@example.ch',
        password: 'gruener rasen am sonntag',
      },
    });
    expect(missingLastName.statusCode).toBe(400);

    // Lowercase passphrase with spaces (no digits/uppercase/symbols) is accepted!
    const phraseOk = await app.inject({
      method: 'POST',
      url: '/api/users',
      headers: CSRF,
      payload: {
        firstName: 'Reto',
        lastName: 'Keller',
        email: 'phrase@example.ch',
        password: 'gruener rasen am sonntag',
      },
    });
    expect(phraseOk.statusCode).toBe(201);

    // HIBP-breached password rejected via injected PasswordBreachChecker
    const hibpApp = await buildApp({
      config: loadConfig({
        NODE_ENV: 'test',
        DB_DRIVER: 'memory',
        APP_BASE_URL: 'https://pitcheetah.ch',
      }),
      db: new InMemoryDatabase(),
      emailService: new MemoryEmailService(false),
      passwordBreachChecker: {
        isCompromised: async (pw) => pw === 'bekanntes geleaktes passwort',
      },
      logger: false,
    });
    const breachedRes = await hibpApp.inject({
      method: 'POST',
      url: '/api/users',
      headers: CSRF,
      payload: {
        firstName: 'Reto',
        lastName: 'Keller',
        email: 'breached@example.ch',
        password: 'bekanntes geleaktes passwort',
      },
    });
    expect(breachedRes.statusCode).toBe(400);
    expect(breachedRes.json().error.message).toContain('Datenleck');
    await hibpApp.close();
  });

  it('creates a Unified Account with emailVerified=false, sends verification email, verifies it, and supports login/profile/logout', async () => {
    // 1. POST /api/users
    const createRes = await app.inject({
      method: 'POST',
      url: '/api/users',
      headers: CSRF,
      payload: {
        firstName: 'Marco',
        lastName: 'Duss',
        email: 'Marco@SCMuenchenbuchsee.ch',
        password: 'SuperSecretPassword2027!',
        phone: '+41 79 123 45 67',
        defaultClubName: 'SC Münchenbuchsee',
        defaultClubSfvClubNumber: '12345',
      },
    });
    expect(createRes.statusCode).toBe(201);
    expect(createRes.headers.location).toBe('/api/users/me');
    const createdBody = createRes.json();
    expect(createdBody.user).toMatchObject({
      email: 'marco@scmuenchenbuchsee.ch',
      firstName: 'Marco',
      lastName: 'Duss',
      name: 'Marco Duss',
      defaultClubName: 'SC Münchenbuchsee',
      defaultClubSfvClubNumber: '12345',
      emailVerified: false,
    });

    const cookie = extractSessionCookie(createRes.headers['set-cookie']);
    expect(emailService.sent).toHaveLength(1);
    const verifyToken = emailService.sent[0].meta?.token;
    expect(verifyToken).toBeTruthy();

    // Duplicate email rejected with 409 EMAIL_ALREADY_EXISTS
    const dupRes = await app.inject({
      method: 'POST',
      url: '/api/users',
      headers: CSRF,
      payload: {
        firstName: 'Other',
        lastName: 'Person',
        email: 'marco@scmuenchenbuchsee.ch',
        password: 'zweiter versuch am sonntag',
      },
    });
    expect(dupRes.statusCode).toBe(409);
    expect(dupRes.json().error.code).toBe('EMAIL_ALREADY_EXISTS');

    // 2. Confirm verification token -> POST /api/email-verifications
    const verifyRes = await app.inject({
      method: 'POST',
      url: '/api/email-verifications',
      headers: CSRF,
      payload: { token: verifyToken },
    });
    expect(verifyRes.statusCode).toBe(201);
    expect(verifyRes.json()).toEqual({
      verified: true,
      purpose: 'ACCOUNT',
      email: 'marco@scmuenchenbuchsee.ch',
    });

    // Reusing the same token must fail
    const reuseRes = await app.inject({
      method: 'POST',
      url: '/api/email-verifications',
      headers: CSRF,
      payload: { token: verifyToken },
    });
    expect(reuseRes.statusCode).toBe(400);

    // 3. GET /api/users/me now shows emailVerified=true
    const meRes = await app.inject({
      method: 'GET',
      url: '/api/users/me',
      headers: { cookie },
    });
    expect(meRes.statusCode).toBe(200);
    expect(meRes.json().emailVerified).toBe(true);

    // 4. PATCH /api/users/me updates profile
    const patchRes = await app.inject({
      method: 'PATCH',
      url: '/api/users/me',
      headers: { ...CSRF, cookie },
      payload: {
        firstName: 'Marco',
        lastName: 'Duss-Keller',
        defaultClubSfvClubNumber: '23456',
      },
    });
    expect(patchRes.statusCode).toBe(200);
    expect(patchRes.json().firstName).toBe('Marco');
    expect(patchRes.json().lastName).toBe('Duss-Keller');
    expect(patchRes.json().name).toBe('Marco Duss-Keller');
    expect(patchRes.json().defaultClubSfvClubNumber).toBe('23456');

    // 5. DELETE /api/sessions/current logs out
    const logoutRes = await app.inject({
      method: 'DELETE',
      url: '/api/sessions/current',
      headers: { ...CSRF, cookie },
    });
    expect(logoutRes.statusCode).toBe(204);
    expect((await app.inject({ method: 'GET', url: '/api/users/me', headers: { cookie } })).statusCode).toBe(401);

    // 6. POST /api/sessions logs back in
    const loginRes = await app.inject({
      method: 'POST',
      url: '/api/sessions',
      headers: CSRF,
      payload: {
        email: 'marco@scmuenchenbuchsee.ch',
        password: 'SuperSecretPassword2027!',
      },
    });
    expect(loginRes.statusCode).toBe(201);
    expect(loginRes.headers.location).toBe('/api/sessions/current');
    expect(loginRes.json().email).toBe('marco@scmuenchenbuchsee.ch');
  });

  it('supports password reset flow with neutral 202 response and updates password hash', async () => {
    const signup = await app.inject({
      method: 'POST',
      url: '/api/users',
      headers: CSRF,
      payload: {
        firstName: 'Elena',
        lastName: 'Rossi',
        email: 'elena@winti.ch',
        password: 'OldPassword2027!',
      },
    });

    const original = extractSessionCookie(signup.headers['set-cookie']);
    const login = await app.inject({
      method: 'POST', url: '/api/sessions', headers: CSRF,
      payload: { email: 'elena@winti.ch', password: 'OldPassword2027!' },
    });
    const other = extractSessionCookie(login.headers['set-cookie']);
    expect(other).not.toBe(original);
    const me = (cookie: string) => app.inject({ method: 'GET', url: '/api/users/me', headers: { cookie } });
    await app.inject({ method: 'DELETE', url: '/api/sessions/current', headers: { ...CSRF, cookie: other } });
    expect((await me(other)).statusCode).toBe(401);
    expect((await me(original)).statusCode).toBe(200);

    // Unknown email still returns neutral 202 without sending email
    const unknownRes = await app.inject({
      method: 'POST',
      url: '/api/password-reset-requests',
      headers: CSRF,
      payload: { email: 'nobody@example.ch' },
    });
    expect(unknownRes.statusCode).toBe(202);
    expect(emailService.sent).toHaveLength(1); // only signup verification

    // Known email triggers reset email
    const reqRes = await app.inject({
      method: 'POST',
      url: '/api/password-reset-requests',
      headers: CSRF,
      payload: { email: 'elena@winti.ch' },
    });
    expect(reqRes.statusCode).toBe(202);
    expect(emailService.sent).toHaveLength(2);
    const resetToken = emailService.sent[1].meta?.token;
    expect(resetToken).toBeTruthy();

    // Weak reset password rejected
    const weakResetRes = await app.inject({
      method: 'POST',
      url: '/api/password-resets',
      headers: CSRF,
      payload: { token: resetToken, newPassword: 'weakpassword' },
    });
    expect(weakResetRes.statusCode).toBe(400);

    // Complete password reset
    const reset = () => app.inject({
      method: 'POST',
      url: '/api/password-resets',
      headers: CSRF,
      payload: { token: resetToken, newPassword: 'BrandNewPassword2027!' },
    });
    const results = await Promise.all([reset(), reset()]);
    expect(results.map((result) => result.statusCode).sort()).toEqual([201, 400]);
    expect((await me(original)).statusCode).toBe(401);
    const desk = await app.inject({ method: 'GET', url: '/api/desk/event', headers: { cookie: original } });
    // An active verified account without a desk event would get 403 here.
    expect(desk.statusCode).toBe(401);

    // Old password fails, new password succeeds
    const failLogin = await app.inject({
      method: 'POST',
      url: '/api/sessions',
      headers: CSRF,
      payload: { email: 'elena@winti.ch', password: 'OldPassword2027!' },
    });
    expect(failLogin.statusCode).toBe(401);

    const okLogin = await app.inject({
      method: 'POST',
      url: '/api/sessions',
      headers: CSRF,
      payload: { email: 'elena@winti.ch', password: 'BrandNewPassword2027!' },
    });
    expect(okLogin.statusCode).toBe(201);
    expect(okLogin.json().emailVerified).toBe(true);
  });

  it('requires new Co-Organizer invitees to create an account and treats opening/redeeming the invitation as email verification', async () => {
    // Seed an Event and a PENDING invitation for an email that has NO account yet
    db.eventStore.set(
      'ev_buchsi',
      makeTestEventDoc({
        _id: 'ev_buchsi',
        name: '29. Buchsicup 2027',
        clubName: 'SC Münchenbuchsee',
        contactEmail: 'ok@scmuenchenbuchsee.ch',
        contactEmailVerified: true,
        organizerUserIds: ['usr_owner'],
        organizerEmails: ['ok@scmuenchenbuchsee.ch'],
      }),
    );
    const rawInviteToken = generateOpaqueToken();
    await db.organizerInvitations.insert({
      _id: 'inv_1',
      eventId: 'ev_buchsi',
      email: 'co-org@scmuenchenbuchsee.ch',
      tokenHash: hashToken(rawInviteToken),
      invitedByUserId: 'usr_owner',
      status: 'PENDING',
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
      createdAt: new Date().toISOString(),
    });

    // 1. Preview invitation -> tells UI accountExists: false (must create account)
    const previewRes = await app.inject({
      method: 'POST',
      url: '/api/organizer-invitation-previews',
      headers: CSRF,
      payload: { token: rawInviteToken },
    });
    expect(previewRes.statusCode).toBe(200);
    expect(previewRes.json()).toMatchObject({
      email: 'co-org@scmuenchenbuchsee.ch',
      eventName: '29. Buchsicup 2027',
      clubName: 'SC Münchenbuchsee',
      accountExists: false,
    });

    // 2. Trying to create an account with a mismatched email fails
    const mismatchRes = await app.inject({
      method: 'POST',
      url: '/api/users',
      headers: CSRF,
      payload: {
        firstName: 'Wrong',
        lastName: 'Person',
        email: 'other@example.ch',
        password: 'sonntag morgen rasenplatz',
        invitationToken: rawInviteToken,
      },
    });
    expect(mismatchRes.statusCode).toBe(409);
    expect(mismatchRes.json().error.code).toBe('INVITATION_EMAIL_MISMATCH');

    // 3. Creating the account with matching email + invitationToken verifies email immediately & joins Event
    const acceptCreateRes = await app.inject({
      method: 'POST',
      url: '/api/users',
      headers: CSRF,
      payload: {
        firstName: 'Lukas',
        lastName: 'Meier',
        email: 'co-org@scmuenchenbuchsee.ch',
        password: 'CoOrgPassword2027!',
        invitationToken: rawInviteToken,
      },
    });
    expect(acceptCreateRes.statusCode).toBe(201);
    expect(acceptCreateRes.json()).toMatchObject({
      user: {
        email: 'co-org@scmuenchenbuchsee.ch',
        emailVerified: true,
      },
      acceptedEventId: 'ev_buchsi',
    });
    // No extra verification email sent because invitation redemption verified the address!
    expect(emailService.sent).toHaveLength(0);

    // Event now contains the new verified organizer
    const ev = await db.events.findById('ev_buchsi');
    expect(ev?.organizerEmails).toContain('co-org@scmuenchenbuchsee.ch');
    expect(ev?.organizerUserIds).toContain(acceptCreateRes.json().user.id);

    // Reusing the accepted invitation fails
    const previewUsed = await app.inject({
      method: 'POST',
      url: '/api/organizer-invitation-previews',
      headers: CSRF,
      payload: { token: rawInviteToken },
    });
    expect(previewUsed.statusCode).toBe(409);
    expect(previewUsed.json().error.code).toBe('INVITATION_EXPIRED_OR_USED');
  });

  it('rolls back an unverified signup when revocation wins the invitation claim', async () => {
    const token = generateOpaqueToken();
    const email = 'new-organizer@club.ch';
    await db.events.insert(makeTestEventDoc({ _id: 'cup', name: 'Cup', clubName: 'FC Club' }));
    await db.organizerInvitations.insert({
      _id: 'invite', eventId: 'cup', email, tokenHash: hashToken(token), invitedByUserId: 'usr_owner',
      status: 'PENDING', expiresAt: '2099-01-01T00:00:00.000Z', createdAt: new Date().toISOString(),
    });
    const claim = db.organizerInvitations.claim;
    vi.spyOn(db.organizerInvitations, 'claim').mockImplementationOnce(async (invite, now) => {
      await db.organizerInvitations.markRevoked(invite);
      return claim(invite, now);
    });
    const result = await app.inject({
      method: 'POST', url: '/api/users', headers: CSRF,
      payload: { firstName: 'Lukas', lastName: 'Meier', email, password: 'CoOrgPassword2027!', invitationToken: token },
    });
    expect(result.statusCode).toBe(409);
    expect(result.headers['set-cookie']).toBeUndefined();
    expect(await db.users.findByEmail(email)).toBeNull();
    expect((await db.events.findById('cup'))?.organizerEmails).not.toContain(email);
  });

  it('allows an existing user to accept a Co-Organizer invitation and verifies their account email', async () => {
    // Create an unverified existing user
    const signup = await app.inject({
      method: 'POST',
      url: '/api/users',
      headers: CSRF,
      payload: {
        firstName: 'Existing',
        lastName: 'Coach',
        email: 'coach@fcbelp.ch',
        password: 'trainer spielt am wochenende',
      },
    });
    const cookie = extractSessionCookie(signup.headers['set-cookie']);
    expect(signup.json().user.emailVerified).toBe(false);

    // Seed Event + pending invitation for coach@fcbelp.ch
    db.eventStore.set(
      'ev_koeniz',
      makeTestEventDoc({
        _id: 'ev_koeniz',
        name: 'Frühlingsturnier Köniz 2027',
        clubName: 'FC Köniz',
        contactEmail: 'turnier@fckoeniz.ch',
        contactEmailVerified: true,
        organizerUserIds: ['usr_koeniz'],
        organizerEmails: ['turnier@fckoeniz.ch'],
      }),
    );
    const rawInviteToken = generateOpaqueToken();
    await db.organizerInvitations.insert({
      _id: 'inv_2',
      eventId: 'ev_koeniz',
      email: 'coach@fcbelp.ch',
      tokenHash: hashToken(rawInviteToken),
      invitedByUserId: 'usr_koeniz',
      status: 'PENDING',
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
      createdAt: new Date().toISOString(),
    });

    // Preview reports accountExists: true
    const previewRes = await app.inject({
      method: 'POST',
      url: '/api/organizer-invitation-previews',
      headers: CSRF,
      payload: { token: rawInviteToken },
    });
    expect(previewRes.statusCode).toBe(200);
    expect(previewRes.json().accountExists).toBe(true);

    // Accept invitation while signed in -> verifies email AND joins Event
    const accept = () => app.inject({
      method: 'POST',
      url: '/api/organizer-invitation-acceptances',
      headers: { ...CSRF, cookie },
      payload: { token: rawInviteToken },
    });
    const attempts = await Promise.all([accept(), accept()]);
    expect(attempts.map((res) => res.statusCode).sort()).toEqual([201, 409]);
    const acceptRes = attempts.find((res) => res.statusCode === 201)!;
    expect(acceptRes.json()).toEqual({
      eventId: 'ev_koeniz',
      eventName: 'Frühlingsturnier Köniz 2027',
      emailVerified: true,
    });

    const meRes = await app.inject({
      method: 'GET',
      url: '/api/users/me',
      headers: { cookie },
    });
    expect(meRes.json().emailVerified).toBe(true);
  });

  it('verifies distinct Event contactEmail and Team Coach email via POST /api/email-verification-requests and /api/email-verifications', async () => {
    const signup = await app.inject({
      method: 'POST',
      url: '/api/users',
      headers: CSRF,
      payload: {
        firstName: 'Reto',
        lastName: 'Lead',
        email: 'lead@club.ch',
        password: 'turnierleitung am samstag',
      },
    });
    const userId = signup.json().user.id as string;
    const cookie = extractSessionCookie(signup.headers['set-cookie']);

    db.eventStore.set(
      'ev_1',
      makeTestEventDoc({
        _id: 'ev_1',
        name: 'Hallencup',
        clubName: 'FC Club',
        contactEmail: 'ok@club.ch',
        contactEmailVerified: false,
        organizerUserIds: [userId],
        organizerEmails: ['lead@club.ch'],
      }),
    );
    db.registrationStore.set(
      'reg_1',
      makeTestRegistrationDoc({
        _id: 'reg_1',
        eventId: 'ev_1',
        tournamentId: 'tour_1',
        submitterUserId: userId,
        trainerEmail: 'trainer2@guest.ch',
        trainerEmailVerified: false,
      }),
    );

    // Request verification for EVENT_CONTACT
    const reqEv = await app.inject({
      method: 'POST',
      url: '/api/email-verification-requests',
      headers: { ...CSRF, cookie },
      payload: { purpose: 'EVENT_CONTACT', targetId: 'ev_1' },
    });
    expect(reqEv.statusCode).toBe(202);
    const evToken = emailService.sent.at(-1)?.meta?.token;

    const confirm = () => app.inject({
      method: 'POST',
      url: '/api/email-verifications',
      headers: CSRF,
      payload: { token: evToken },
    });
    const confirmations = await Promise.all([confirm(), confirm()]);
    expect(confirmations.map((res) => res.statusCode).sort()).toEqual([201, 400]);
    const confirmEv = confirmations.find((res) => res.statusCode === 201)!;
    expect(confirmEv.json().purpose).toBe('EVENT_CONTACT');
    expect((await db.events.findById('ev_1'))?.contactEmailVerified).toBe(true);

    // Request verification for TEAM_COACH
    const reqCoach = await app.inject({
      method: 'POST',
      url: '/api/email-verification-requests',
      headers: { ...CSRF, cookie },
      payload: { purpose: 'TEAM_COACH', targetId: 'reg_1' },
    });
    expect(reqCoach.statusCode).toBe(202);
    const coachToken = emailService.sent.at(-1)?.meta?.token;

    // Change the destination after the token lookup but before the target write.
    const original = db.registrations.markTrainerEmailVerified;
    vi.spyOn(db.registrations, 'markTrainerEmailVerified').mockImplementationOnce(async (id, email) => {
      await db.registrations.update(id, { trainerEmail: 'replacement@example.ch' });
      return original(id, email);
    });
    const stale = await app.inject({
      method: 'POST', url: '/api/email-verifications', headers: CSRF, payload: { token: coachToken },
    });
    expect(stale.statusCode).toBe(400);
    expect((await db.registrations.findById('reg_1'))?.trainerEmailVerified).toBe(false);
    await app.inject({
      method: 'POST', url: '/api/email-verification-requests', headers: { ...CSRF, cookie },
      payload: { purpose: 'TEAM_COACH', targetId: 'reg_1' },
    });
    const confirmCoach = await app.inject({
      method: 'POST',
      url: '/api/email-verifications',
      headers: CSRF,
      payload: { token: emailService.sent.at(-1)?.meta?.token },
    });
    expect(confirmCoach.statusCode).toBe(201);
    expect(confirmCoach.json().purpose).toBe('TEAM_COACH');
    expect(
      (await db.registrations.findById('reg_1'))?.trainerEmailVerified,
    ).toBe(true);
  });

  it('keeps the verified contact public through replacements and rejects superseded links', async () => {
    const signup = await app.inject({
      method: 'POST', url: '/api/users', headers: CSRF,
      payload: { firstName: 'Reto', lastName: 'Lead', email: 'lead@club.ch', password: 'turnierleitung am samstag' },
    });
    const cookie = extractSessionCookie(signup.headers['set-cookie']);
    const owner = signup.json().user.id;
    await db.users.update(owner, { emailVerified: true });
    await db.events.insert(makeTestEventDoc({
      _id: 'ev_contact', name: 'Cup', clubName: 'FC Club', contactEmail: 'verified@club.ch',
      organizerUserIds: [owner], organizerEmails: ['lead@club.ch'],
    }));
    const patch = (payload: object) => app.inject({
      method: 'PATCH', url: '/api/organizer/events/ev_contact', headers: { ...CSRF, cookie }, payload,
    });
    const snapshot = async () => (await app.inject({ method: 'GET', url: '/snapshots/events/ev_contact.json' })).json();
    const confirm = (token: unknown) => app.inject({
      method: 'POST', url: '/api/email-verifications', headers: CSRF, payload: { token },
    });
    expect((await patch({ contactEmail: 'pending@club.ch' })).statusCode).toBe(200);
    const superseded = emailService.sent.at(-1)?.meta?.token;
    const stale = [...db.verificationStore.values()].find((doc) => doc.purpose === 'EVENT_CONTACT')!;
    expect((await snapshot()).contactEmail).toBe('verified@club.ch');
    expect((await patch({ contactEmail: 'final@club.ch' })).statusCode).toBe(200);
    const token = emailService.sent.at(-1)?.meta?.token;
    expect(await db.emailVerifications.claim(stale, new Date().toISOString())).toBe(false);
    expect((await confirm(superseded)).statusCode).toBe(400);
    await patch({ name: 'Cup updated' });
    expect((await snapshot()).contactEmail).toBe('verified@club.ch');
    const before = (await db.events.findById('ev_contact'))!;
    expect((await confirm(token)).statusCode).toBe(201);
    const staleEdit = await db.events.update('ev_contact', { contactEmail: 'other@club.ch' }, {
      endDate: before.endDate, contactEmail: before.contactEmail, contactEmailVerified: before.contactEmailVerified,
    });
    expect(staleEdit).toBeNull();
    expect((await snapshot()).contactEmail).toBe('final@club.ch');
    await db.events.update('ev_contact', { contactEmailVerified: false });
    await patch({ name: 'Legacy Cup' });
    expect(await snapshot()).not.toHaveProperty('contactEmail');
  });
});
