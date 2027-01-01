import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js';
import type { FastifyInstance } from 'fastify';
import { afterEach, describe, expect, it } from 'vitest';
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
      expect(tools.tools).toHaveLength(7);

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
});
