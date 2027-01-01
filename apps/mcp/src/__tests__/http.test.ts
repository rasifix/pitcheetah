import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js';
import type { FastifyInstance } from 'fastify';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ApiUnauthorizedError } from '../apiClient.js';
import type { PitcheetahApiClient } from '../apiClient.js';
import { loadConfig } from '../config.js';
import { buildHttpServer } from '../server.js';
import { SnapshotNotFoundError } from '../snapshots.js';
import type { SnapshotClient } from '../snapshots.js';

function createStubSnapshotClient(): SnapshotClient {
  return {
    async getDirectory() {
      return {
        generatedAt: '2026-11-14T09:00:00.000Z',
        items: [],
      };
    },
    async getEvent(eventId: string) {
      throw new SnapshotNotFoundError(`event "${eventId}"`);
    },
    async getTournament(tournamentId: string) {
      throw new SnapshotNotFoundError(`tournament "${tournamentId}"`);
    },
  };
}

function createFastifyInjectFetch(app: FastifyInstance): typeof fetch {
  return async (input, init) => {
    const reqUrl =
      typeof input === 'string'
        ? input
        : input instanceof URL
          ? input.toString()
          : input.url;
    const parsed = new URL(reqUrl);
    const method = (init?.method ??
      (input instanceof Request ? input.method : 'GET')) as
      | 'GET'
      | 'POST'
      | 'DELETE'
      | 'OPTIONS';

    const headers: Record<string, string> = {};
    const rawHeaders = new Headers(
      init?.headers ?? (input instanceof Request ? input.headers : undefined),
    );
    rawHeaders.forEach((value, key) => {
      headers[key] = value;
    });

    const payload =
      typeof init?.body === 'string'
        ? init.body
        : init?.body instanceof Uint8Array
          ? Buffer.from(init.body)
          : undefined;

    const injected = await app.inject({
      method,
      url: `${parsed.pathname}${parsed.search}`,
      headers,
      payload,
    });

    const responseHeaders = new Headers();
    for (const [key, value] of Object.entries(injected.headers)) {
      if (Array.isArray(value)) {
        for (const item of value) responseHeaders.append(key, String(item));
      } else if (value !== undefined) {
        responseHeaders.set(key, String(value));
      }
    }

    return new Response(
      injected.statusCode === 204 ? null : injected.rawPayload,
      {
        status: injected.statusCode,
        headers: responseHeaders,
      },
    );
  };
}

describe('Pitcheetah MCP Streamable HTTP server', () => {
  let app: FastifyInstance | undefined;

  afterEach(async () => {
    if (app) {
      await app.close();
      app = undefined;
    }
  });

  it('serves /health, rejects GET/DELETE on /mcp, and handles MCP JSON-RPC over POST /mcp', async () => {
    const config = loadConfig({
      NODE_ENV: 'test',
      PORT: '8081',
      HOST: '127.0.0.1',
      SNAPSHOT_BASE_URL: 'http://127.0.0.1:3000/snapshots',
      PUBLIC_WEB_BASE_URL: 'https://pitcheetah.ch',
    });

    app = await buildHttpServer({
      config,
      snapshots: createStubSnapshotClient(),
      logger: false,
    });
    await app.ready();

    // Health endpoint
    const healthRes = await app.inject({ method: 'GET', url: '/health' });
    expect(healthRes.statusCode).toBe(200);
    expect(healthRes.headers['x-content-type-options']).toBe('nosniff');
    expect(healthRes.headers['x-frame-options']).toBe('DENY');
    expect(healthRes.json()).toEqual({
      status: 'ok',
      service: 'pitcheetah-mcp',
    });

    // Stateless HTTP server rejects GET and DELETE on /mcp with 405
    const getRes = await app.inject({ method: 'GET', url: '/mcp' });
    expect(getRes.statusCode).toBe(405);
    const delRes = await app.inject({ method: 'DELETE', url: '/mcp' });
    expect(delRes.statusCode).toBe(405);

    // CORS preflight
    const optRes = await app.inject({ method: 'OPTIONS', url: '/mcp' });
    expect(optRes.statusCode).toBe(204);
    expect(String(optRes.headers['access-control-allow-methods'])).toContain(
      'POST',
    );

    // Verify security headers directly on POST /mcp
    const initRes = await app.inject({
      method: 'POST',
      url: '/mcp',
      headers: {
        'content-type': 'application/json',
        accept: 'application/json, text/event-stream',
      },
      payload: JSON.stringify({
        jsonrpc: '2.0',
        id: 1,
        method: 'initialize',
        params: {
          protocolVersion: '2025-03-26',
          capabilities: {},
          clientInfo: { name: 'inject-test', version: '1.0.0' },
        },
      }),
    });
    expect(initRes.statusCode).toBe(200);
    expect(initRes.headers['x-content-type-options']).toBe('nosniff');
    expect(initRes.headers['x-frame-options']).toBe('DENY');
    expect(initRes.headers['cache-control']).toBe('no-store');

    // End-to-end MCP client over Streamable HTTP transport
    const client = new Client({ name: 'http-test-client', version: '1.0.0' });
    const transport = new StreamableHTTPClientTransport(
      new URL('http://mcp.pitcheetah.local/mcp'),
      { fetch: createFastifyInjectFetch(app) },
    );

    await client.connect(transport);
    try {
      const tools = await client.listTools();
      expect(tools.tools).toHaveLength(9);

      const dirCall = await client.callTool({
        name: 'search_tournaments',
        arguments: {},
      });
      expect(dirCall.isError).toBeFalsy();
      const text = (dirCall.content as Array<{ text: string }>)[0].text;
      expect(JSON.parse(text).totalMatches).toBe(0);

      const sfvCall = await client.callTool({
        name: 'get_sfv_category_eligibility',
        arguments: {
          date: '2026-11-15',
          sfvCategory: 'JUNIOREN_E',
          birthYear: 2016,
        },
      });
      expect(sfvCall.isError).toBeFalsy();
      const sfvPayload = JSON.parse(
        (sfvCall.content as Array<{ text: string }>)[0].text,
      ) as Record<string, unknown>;
      expect(sfvPayload.status).toBe('ELIGIBLE');
      expect(sfvPayload.isEligible).toBe(true);
    } finally {
      await client.close();
    }
  });

  it('enforces per-IP rate limiting on /mcp with Retry-After while exempting /health and respecting TRUST_PROXY_HOPS', async () => {
    const config = loadConfig({
      NODE_ENV: 'test',
      PORT: '8081',
      HOST: '127.0.0.1',
      SNAPSHOT_BASE_URL: 'http://127.0.0.1:3000/snapshots',
      PUBLIC_WEB_BASE_URL: 'https://pitcheetah.ch',
      TRUST_PROXY_HOPS: '1',
      RATE_LIMIT_MAX: '2',
    });

    app = await buildHttpServer({
      config,
      snapshots: createStubSnapshotClient(),
      logger: false,
      enableRateLimit: true,
    });
    await app.ready();

    const initPayload = JSON.stringify({
      jsonrpc: '2.0',
      id: 1,
      method: 'initialize',
      params: {
        protocolVersion: '2025-03-26',
        capabilities: {},
        clientInfo: { name: 'rate-limit-test', version: '1.0.0' },
      },
    });

    const postAs = (ip: string) =>
      app!.inject({
        method: 'POST',
        url: '/mcp',
        headers: {
          'content-type': 'application/json',
          accept: 'application/json, text/event-stream',
          'x-forwarded-for': ip,
        },
        payload: initPayload,
      });

    // First two requests from IP A succeed
    expect((await postAs('198.51.100.10')).statusCode).toBe(200);
    expect((await postAs('198.51.100.10')).statusCode).toBe(200);

    // Third request from IP A hits 429 with Retry-After and JSON-RPC error
    const blocked = await postAs('198.51.100.10');
    expect(blocked.statusCode).toBe(429);
    expect(blocked.headers['retry-after']).toBeDefined();
    expect(blocked.json()).toMatchObject({
      jsonrpc: '2.0',
      error: { code: -32000 },
      id: null,
    });

    // Distinct client IP B still succeeds (TRUST_PROXY_HOPS=1)
    expect((await postAs('198.51.100.20')).statusCode).toBe(200);

    // /health remains exempt from rate limiting even from blocked IP A
    const health = await app.inject({
      method: 'GET',
      url: '/health',
      headers: { 'x-forwarded-for': '198.51.100.10' },
    });
    expect(health.statusCode).toBe(200);
  });

  it('publishes RFC 9728 metadata, challenges unauthenticated /account/mcp with 401, and exposes scoped Trainer & Draft Organizer tools', async () => {
    const config = loadConfig({
      NODE_ENV: 'test',
      PORT: '8081',
      HOST: '127.0.0.1',
      SNAPSHOT_BASE_URL: 'http://127.0.0.1:3000/snapshots',
      API_BASE_URL: 'http://127.0.0.1:3000',
      PUBLIC_WEB_BASE_URL: 'https://pitcheetah.ch',
      MCP_PUBLIC_BASE_URL: 'https://mcp.pitcheetah.ch',
    });

    const apiStub: PitcheetahApiClient = {
      getMe: vi.fn(async (token: string) => {
        if (token !== 'valid-oauth-token') throw new ApiUnauthorizedError();
        return {
          id: 'u_1',
          email: 'coach@example.ch',
          firstName: 'Lukas',
          lastName: 'Meier',
          name: 'Lukas Meier',
          phone: '+41 79 111 22 33',
          defaultClubName: 'SC Münchenbuchsee',
          emailVerified: true,
          platformAdmin: false,
          canCreateEvents: true,
          oauthScopes: [
            'trainer:read',
            'trainer:register',
            'organizer:read',
            'organizer:draft',
          ],
        };
      }),
      listMyTeams: vi.fn(async () => ({
        items: [
          {
            id: 'team_1',
            clubName: 'SC Münchenbuchsee',
            teamSuffix: 'a',
            sfvCategory: 'JUNIOREN_D7',
            playerCount: 10,
          },
        ],
      })),
      listMyRegistrations: vi.fn(async () => ({ items: [] })),
      registerTeams: vi.fn(async () => ({
        items: [{ id: 'reg_1', status: 'PENDING', teamName: 'SC Münchenbuchsee a' }],
      })),
      listMyEvents: vi.fn(async () => ({ items: [] })),
      getMyEvent: vi.fn(async () => ({ id: 'ev_1', published: false })),
      listRuleTemplates: vi.fn(async () => ({ tournamentTemplates: [] })),
      createDraftEvent: vi.fn(async (_t, body) => ({
        id: 'ev_buchsicup_2028',
        name: body.name,
        published: false,
      })),
      updateDraftEvent: vi.fn(async () => ({ id: 'ev_buchsicup_2028', published: false })),
      createDraftTournament: vi.fn(async (_t, _ev, body) => ({
        id: 'tour_e1',
        customName: body.customName,
      })),
      updateDraftTournament: vi.fn(async () => ({ id: 'tour_e1' })),
      generateDraftSchedule: vi.fn(async () => ({ id: 'tour_e1', matches: [] })),
    };

    app = await buildHttpServer({
      config,
      snapshots: createStubSnapshotClient(),
      apiClient: apiStub,
      logger: false,
    });
    await app.ready();

    // RFC 9728 Protected Resource Metadata
    const prm = await app.inject({
      method: 'GET',
      url: '/.well-known/oauth-protected-resource/account/mcp',
    });
    expect(prm.statusCode).toBe(200);
    expect(prm.json()).toMatchObject({
      resource: 'https://mcp.pitcheetah.ch/account/mcp',
      authorization_servers: ['https://pitcheetah.ch'],
      scopes_supported: [
        'trainer:read',
        'trainer:register',
        'organizer:read',
        'organizer:draft',
      ],
    });

    // Unauthenticated POST /account/mcp returns 401 with WWW-Authenticate
    const unauth = await app.inject({
      method: 'POST',
      url: '/account/mcp',
      headers: { 'content-type': 'application/json' },
      payload: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/list' }),
    });
    expect(unauth.statusCode).toBe(401);
    expect(String(unauth.headers['www-authenticate'])).toContain(
      'resource_metadata="https://mcp.pitcheetah.ch/.well-known/oauth-protected-resource/account/mcp"',
    );

    // Authenticated Streamable HTTP client sees 9 public + 11 account tools = 20 tools
    const client = new Client({ name: 'oauth-mcp-client', version: '1.0.0' });
    const transport = new StreamableHTTPClientTransport(
      new URL('http://mcp.pitcheetah.local/account/mcp'),
      {
        fetch: createFastifyInjectFetch(app),
        requestInit: {
          headers: { Authorization: 'Bearer valid-oauth-token' },
        },
      },
    );

    await client.connect(transport);
    try {
      const tools = await client.listTools();
      const names = tools.tools.map((t) => t.name);
      expect(names).toHaveLength(20);
      expect(names).toContain('list_my_teams');
      expect(names).toContain('register_team');
      expect(names).toContain('create_draft_event');
      expect(names).toContain('add_draft_tournament');

      const draftEvRes = await client.callTool({
        name: 'create_draft_event',
        arguments: {
          name: 'Buchsicup 2028',
          clubName: 'SC Münchenbuchsee',
          regionalAssociation: 'FVBJ',
          venue: 'Sporthalle Bodenacker',
          tournamentDays: ['2028-01-15', '2028-01-16'],
          dayStartTime: '08:30',
          dayEndTime: '19:00',
        },
      });
      expect(draftEvRes.isError).toBeFalsy();
      const draftPayload = JSON.parse(
        (draftEvRes.content as Array<{ text: string }>)[0].text,
      ) as Record<string, unknown>;
      expect((draftPayload.urls as Record<string, string>).dayPlannerUrl).toBe(
        'https://pitcheetah.ch/organizer/events/ev_buchsicup_2028?tab=planner',
      );
    } finally {
      await client.close();
    }
  });
});
