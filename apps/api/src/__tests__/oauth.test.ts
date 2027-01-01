import { createHash } from 'node:crypto';
import type { FastifyInstance } from 'fastify';
import { afterEach, describe, expect, it } from 'vitest';
import { buildApp } from '../app.js';
import { loadConfig } from '../config.js';
import { InMemoryDatabase } from '../db/memory.js';
import { CSRF_HEADER_NAME, CSRF_HEADER_VALUE } from '../lib/security.js';
import { MemoryEmailService } from '../services/email.js';

function createPkcePair(verifier: string) {
  const challenge = createHash('sha256').update(verifier).digest('base64url');
  return { verifier, challenge };
}

function extractSessionCookie(setCookie: string | string[] | undefined): string {
  const list = Array.isArray(setCookie) ? setCookie : setCookie ? [setCookie] : [];
  const found = list.find((item) => item.startsWith('__session='));
  if (!found) throw new Error('Missing __session cookie');
  return found.split(';')[0]!;
}

describe('OAuth 2.1 Authorization Server & Scoped Bearer Access', () => {
  let app: FastifyInstance | undefined;
  let db: InMemoryDatabase;

  afterEach(async () => {
    if (app) {
      await app.close();
      app = undefined;
    }
  });

  async function setupTestApp() {
    db = new InMemoryDatabase();
    const config = loadConfig({
      NODE_ENV: 'test',
      DB_DRIVER: 'memory',
      APP_BASE_URL: 'https://pitcheetah.ch',
      SESSION_SECRET: 'test-oauth-session-secret-with-at-least-32-chars',
    });
    app = await buildApp({
      config,
      db,
      emailService: new MemoryEmailService(false),
      logger: false,
    });
    await app.ready();
    return { app, db };
  }

  async function createVerifiedAccount(
    email: string,
    options: { canCreateEvents?: boolean; platformAdmin?: boolean } = {},
  ) {
    const signup = await app!.inject({
      method: 'POST',
      url: '/api/users',
      headers: { [CSRF_HEADER_NAME]: CSRF_HEADER_VALUE },
      payload: {
        firstName: 'Lukas',
        lastName: 'Trainer',
        email,
        password: 'Correct Horse Battery Staple 2027!',
        phone: '+41 79 555 12 34',
        defaultClubName: 'SC Münchenbuchsee',
      },
    });
    expect(signup.statusCode).toBe(201);
    const cookie = extractSessionCookie(signup.headers['set-cookie']);
    const userId = (signup.json() as { user: { id: string } }).user.id;
    await db.users.update(userId, {
      emailVerified: true,
      canCreateEvents: Boolean(options.canCreateEvents),
      platformAdmin: Boolean(options.platformAdmin),
    });
    return { userId, cookie };
  }

  async function completeOAuthFlow(
    cookie: string,
    scope: string,
    redirectUri = 'http://127.0.0.1:43210/callback',
  ) {
    const dcr = await app!.inject({
      method: 'POST',
      url: '/api/oauth/register',
      payload: {
        client_name: 'Antigravity Test Client',
        redirect_uris: [redirectUri],
      },
    });
    expect(dcr.statusCode).toBe(201);
    const clientId = (dcr.json() as { client_id: string }).client_id;

    const pkce = createPkcePair(
      'verifier-abcdefghijklmnopqrstuvwxyz-0123456789-pkce',
    );
    const authRes = await app!.inject({
      method: 'POST',
      url: '/api/oauth/authorizations',
      headers: {
        cookie,
        [CSRF_HEADER_NAME]: CSRF_HEADER_VALUE,
      },
      payload: {
        clientId,
        redirectUri,
        responseType: 'code',
        codeChallenge: pkce.challenge,
        codeChallengeMethod: 'S256',
        scope,
        state: 'xyz-state-123',
        resource: 'https://mcp.pitcheetah.ch/account/mcp',
        decision: 'APPROVE',
      },
    });
    expect(authRes.statusCode).toBe(200);
    const redirectUrl = new URL(
      (authRes.json() as { redirectUrl: string }).redirectUrl,
    );
    expect(redirectUrl.searchParams.get('state')).toBe('xyz-state-123');
    const code = redirectUrl.searchParams.get('code')!;
    expect(code).toBeTruthy();

    const tokenRes = await app!.inject({
      method: 'POST',
      url: '/api/oauth/token',
      headers: { 'content-type': 'application/x-www-form-urlencoded' },
      payload: new URLSearchParams({
        grant_type: 'authorization_code',
        client_id: clientId,
        code,
        redirect_uri: redirectUri,
        code_verifier: pkce.verifier,
        resource: 'https://mcp.pitcheetah.ch/account/mcp',
      }).toString(),
    });
    expect(tokenRes.statusCode).toBe(200);
    return {
      clientId,
      code,
      pkce,
      redirectUri,
      tokens: tokenRes.json() as {
        access_token: string;
        token_type: 'Bearer';
        expires_in: number;
        refresh_token: string;
        scope: string;
      },
    };
  }

  it('publishes RFC 8414 metadata and validates redirect URIs during DCR', async () => {
    await setupTestApp();

    const meta = await app!.inject({
      method: 'GET',
      url: '/.well-known/oauth-authorization-server',
    });
    expect(meta.statusCode).toBe(200);
    expect(meta.json()).toMatchObject({
      issuer: 'https://pitcheetah.ch',
      authorization_endpoint: 'https://pitcheetah.ch/oauth/authorize',
      token_endpoint: 'https://pitcheetah.ch/api/oauth/token',
      registration_endpoint: 'https://pitcheetah.ch/api/oauth/register',
      code_challenge_methods_supported: ['S256'],
      token_endpoint_auth_methods_supported: ['none'],
    });

    // Reject insecure non-loopback HTTP redirect URI
    const badHttp = await app!.inject({
      method: 'POST',
      url: '/api/oauth/register',
      payload: {
        client_name: 'Bad Client',
        redirect_uris: ['http://evil.example/callback'],
      },
    });
    expect(badHttp.statusCode).toBe(400);

    // Reject redirect URI containing fragment
    const badFrag = await app!.inject({
      method: 'POST',
      url: '/api/oauth/register',
      payload: {
        client_name: 'Frag Client',
        redirect_uris: ['https://client.example/cb#frag'],
      },
    });
    expect(badFrag.statusCode).toBe(400);
  });

  it('enforces single-use PKCE codes, rotating refresh tokens, reuse revocation, and Profile grant revocation', async () => {
    await setupTestApp();
    const { cookie } = await createVerifiedAccount('pkce@example.ch', {
      canCreateEvents: true,
    });

    const { clientId, code, pkce, redirectUri, tokens } =
      await completeOAuthFlow(cookie, 'trainer:read organizer:draft');

    // Replaying the consumed authorization code fails
    const replayCode = await app!.inject({
      method: 'POST',
      url: '/api/oauth/token',
      headers: { 'content-type': 'application/x-www-form-urlencoded' },
      payload: new URLSearchParams({
        grant_type: 'authorization_code',
        client_id: clientId,
        code,
        redirect_uri: redirectUri,
        code_verifier: pkce.verifier,
      }).toString(),
    });
    expect(replayCode.statusCode).toBe(400);
    expect(replayCode.json()).toMatchObject({ error: 'invalid_grant' });

    // Rotate refresh token once
    const rotatedRes = await app!.inject({
      method: 'POST',
      url: '/api/oauth/token',
      headers: { 'content-type': 'application/x-www-form-urlencoded' },
      payload: new URLSearchParams({
        grant_type: 'refresh_token',
        client_id: clientId,
        refresh_token: tokens.refresh_token,
      }).toString(),
    });
    expect(rotatedRes.statusCode).toBe(200);
    const rotated = rotatedRes.json() as {
      access_token: string;
      refresh_token: string;
    };
    expect(rotated.refresh_token).not.toBe(tokens.refresh_token);

    // Grant appears in /api/users/me/oauth-grants (cookie-only)
    const grantsRes = await app!.inject({
      method: 'GET',
      url: '/api/users/me/oauth-grants',
      headers: { cookie },
    });
    expect(grantsRes.statusCode).toBe(200);
    const grants = (grantsRes.json() as { items: Array<{ id: string }> }).items;
    expect(grants).toHaveLength(1);

    // Replaying the OLD refresh token revokes the entire grant immediately!
    const replayRefresh = await app!.inject({
      method: 'POST',
      url: '/api/oauth/token',
      headers: { 'content-type': 'application/x-www-form-urlencoded' },
      payload: new URLSearchParams({
        grant_type: 'refresh_token',
        client_id: clientId,
        refresh_token: tokens.refresh_token,
      }).toString(),
    });
    expect(replayRefresh.statusCode).toBe(400);
    expect(replayRefresh.json()).toMatchObject({ error: 'invalid_grant' });

    // Even the newly rotated access token is now rejected (401) because the grant was revoked
    const afterReuse = await app!.inject({
      method: 'GET',
      url: '/api/users/me',
      headers: { authorization: `Bearer ${rotated.access_token}` },
    });
    expect(afterReuse.statusCode).toBe(401);
  });

  it('strips child players[] PII at the API boundary and enforces strict allowlist & DRAFT_ONLY_SCOPE', async () => {
    await setupTestApp();
    const { cookie } = await createVerifiedAccount('org-trainer@example.ch', {
      canCreateEvents: true,
      platformAdmin: true,
    });

    // Create a saved team with private child players via cookie session
    const teamCreate = await app!.inject({
      method: 'POST',
      url: '/api/trainer/teams',
      headers: { cookie, [CSRF_HEADER_NAME]: CSRF_HEADER_VALUE },
      payload: {
        clubName: 'SC Münchenbuchsee',
        teamSuffix: 'a',
        sfvCategory: 'JUNIOREN_D7',
      },
    });
    expect(teamCreate.statusCode).toBe(201);
    const teamId = (teamCreate.json() as { id: string }).id;

    const addPlayer = await app!.inject({
      method: 'POST',
      url: `/api/trainer/teams/${teamId}/players`,
      headers: { cookie, [CSRF_HEADER_NAME]: CSRF_HEADER_VALUE },
      payload: {
        firstName: 'Noah',
        lastName: 'Kind',
        dateOfBirth: '2015-04-12',
        jerseyNumber: 10,
      },
    });
    expect(addPlayer.statusCode).toBe(201);

    // Issue OAuth token with all 4 scopes
    const { tokens } = await completeOAuthFlow(
      cookie,
      'trainer:read trainer:register organizer:read organizer:draft',
    );
    const authHeader = { authorization: `Bearer ${tokens.access_token}` };

    // GET /api/trainer/teams strips child PII and exposes playerCount=1
    const oauthTeams = await app!.inject({
      method: 'GET',
      url: '/api/trainer/teams',
      headers: authHeader,
    });
    expect(oauthTeams.statusCode).toBe(200);
    const firstTeam = (
      oauthTeams.json() as {
        items: Array<{ players: unknown[]; playerCount: number }>;
      }
    ).items[0]!;
    expect(firstTeam.players).toEqual([]);
    expect(firstTeam.playerCount).toBe(1);

    // Non-allowlisted endpoints reject OAuth Bearer tokens with 403 INSUFFICIENT_SCOPE
    const adminBlocked = await app!.inject({
      method: 'GET',
      url: '/api/platform-admin/users',
      headers: authHeader,
    });
    expect(adminBlocked.statusCode).toBe(403);
    expect(adminBlocked.json()).toMatchObject({
      error: { code: 'INSUFFICIENT_SCOPE' },
    });

    const grantsBlocked = await app!.inject({
      method: 'GET',
      url: '/api/users/me/oauth-grants',
      headers: authHeader,
    });
    expect(grantsBlocked.statusCode).toBe(403);
    expect(grantsBlocked.json()).toMatchObject({
      error: { code: 'INSUFFICIENT_SCOPE' },
    });

    // organizer:draft CAN create a PRIVATE draft Event, add a Tournament, and generate schedule
    const createEv = await app!.inject({
      method: 'POST',
      url: '/api/organizer/events',
      headers: authHeader,
      payload: {
        name: 'Buchsicup 2028',
        clubName: 'SC Münchenbuchsee',
        regionalAssociation: 'FVBJ',
        venue: 'Sporthalle Bodenacker',
        contactEmail: 'org-trainer@example.ch',
        tournamentDays: ['2028-01-15', '2028-01-16'],
        dayStartTime: '08:30',
        dayEndTime: '19:00',
        defaultEntryFeeChf: 120,
      },
    });
    expect(createEv.statusCode).toBe(201);
    const eventId = (createEv.json() as { id: string }).id;

    const createTour = await app!.inject({
      method: 'POST',
      url: `/api/organizer/events/${eventId}/tournaments`,
      headers: authHeader,
      payload: {
        customName: 'Junioren E · 1. Stärkeklasse',
        sfvCategory: 'JUNIOREN_E',
        strengthLevels: ['LEVEL_1'],
        date: '2028-01-15',
        startTime: '08:30',
        maxTeams: 6,
        groupCount: 1,
        fieldCount: 3,
        playersOnPitch: '5v5',
        maxSquadSize: 9,
        withReferee: true,
        entryFeeChf: 120,
        playingMode: 'GROUP_ONLY',
        includeLowerPlacementGames: false,
        playTimeMinutes: 12,
        pauseMinutes: 2,
        tiebreakers: ['POINTS', 'GOAL_DIFFERENCE', 'GOALS_SCORED', 'HEAD_TO_HEAD'],
        showScoresPublicly: true,
        playerListRequired: false,
        rules: {
          templateId: 'sfv-indoor-futsal',
          forfeitScore: { winner: 3, loser: 0 },
          overrides: [],
          customRules: [],
        },
      },
    });
    expect(createTour.statusCode).toBe(201);
    const tourId = (createTour.json() as { id: string }).id;

    const genSched = await app!.inject({
      method: 'PUT',
      url: `/api/organizer/tournaments/${tourId}/schedule`,
      headers: authHeader,
    });
    expect(genSched.statusCode).toBe(200);

    // OAuth token CANNOT publish the Event (non-allowlisted -> 403 INSUFFICIENT_SCOPE)
    const oauthPub = await app!.inject({
      method: 'PUT',
      url: `/api/organizer/events/${eventId}/publication`,
      headers: authHeader,
      payload: {
        registrationOpensAt: '2027-01-01T08:00:00.000Z',
        registrationClosesAt: '2028-01-10T20:00:00.000Z',
      },
    });
    expect(oauthPub.statusCode).toBe(403);
    expect(oauthPub.json()).toMatchObject({
      error: { code: 'INSUFFICIENT_SCOPE' },
    });

    // Publish via cookie session; then OAuth organizer:draft PATCH must be blocked with 403 DRAFT_ONLY_SCOPE
    const cookiePub = await app!.inject({
      method: 'PUT',
      url: `/api/organizer/events/${eventId}/publication`,
      headers: { cookie, [CSRF_HEADER_NAME]: CSRF_HEADER_VALUE },
      payload: {
        registrationOpensAt: '2027-01-01T08:00:00.000Z',
        registrationClosesAt: '2028-01-10T20:00:00.000Z',
      },
    });
    expect(cookiePub.statusCode).toBe(200);

    const patchPublished = await app!.inject({
      method: 'PATCH',
      url: `/api/organizer/events/${eventId}`,
      headers: authHeader,
      payload: { name: 'Should Not Mutate Published Event' },
    });
    expect(patchPublished.statusCode).toBe(403);
    expect(patchPublished.json()).toMatchObject({
      error: { code: 'DRAFT_ONLY_SCOPE' },
    });
  });
});
