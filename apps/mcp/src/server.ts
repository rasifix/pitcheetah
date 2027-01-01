import rateLimit from '@fastify/rate-limit';
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import { OAUTH_SCOPES } from '@pitcheetah/shared';
import Fastify from 'fastify';
import type { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import { ApiUnauthorizedError, HttpPitcheetahApiClient } from './apiClient.js';
import type { PitcheetahApiClient } from './apiClient.js';
import type { McpAppConfig } from './config.js';
import { createPitcheetahMcpServer } from './mcpServer.js';
import { HttpSnapshotClient } from './snapshots.js';
import type { SnapshotClient } from './snapshots.js';
import type { McpToolDeps } from './tools/common.js';
import { createUrlBuilder } from './urls.js';

export interface BuildHttpServerOptions {
  config: McpAppConfig;
  snapshots?: SnapshotClient;
  apiClient?: PitcheetahApiClient;
  now?: () => Date;
  logger?: boolean;
  enableRateLimit?: boolean;
}

const SECURITY_HEADERS: Record<string, string> = {
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'no-referrer',
  'X-Frame-Options': 'DENY',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
};

function extractBearerToken(authHeader?: string): string | null {
  if (!authHeader) return null;
  const match = /^Bearer\s+([^\s]+)$/i.exec(authHeader.trim());
  return match ? match[1]! : null;
}

export async function buildHttpServer(
  options: BuildHttpServerOptions,
): Promise<FastifyInstance> {
  const { config } = options;
  const snapshots =
    options.snapshots ??
    new HttpSnapshotClient({
      baseUrl: config.snapshotBaseUrl,
      cacheTtlMs: config.snapshotCacheTtlMs,
      fetchTimeoutMs: config.snapshotFetchTimeoutMs,
    });
  const apiClient =
    options.apiClient ??
    new HttpPitcheetahApiClient({
      baseUrl: config.apiBaseUrl,
      fetchTimeoutMs: Math.max(config.snapshotFetchTimeoutMs, 10_000),
    });
  const urls = createUrlBuilder(config.publicWebBaseUrl);
  const publicDeps: McpToolDeps = { snapshots, urls, now: options.now };

  const enableLogger = options.logger ?? config.nodeEnv !== 'test';
  const app = Fastify({
    logController: new Fastify.LogController({ disableRequestLogging: true }),
    logger: enableLogger
      ? {
          serializers: {
            req: (request) => ({ method: request.method }),
            err: () => ({ type: 'Error', message: 'Redacted', stack: '' }),
          },
          redact: {
            paths: [
              'req.headers.authorization',
              'req.headers.cookie',
              'res.headers["set-cookie"]',
            ],
            remove: true,
          },
        }
      : false,
    trustProxy: config.trustProxyHops
      ? (_address, hop) => hop < config.trustProxyHops
      : false,
    bodyLimit: 256 * 1024,
  });

  app.addHook('onResponse', async (request, reply) => {
    request.log.info(
      {
        method: request.method,
        route: request.routeOptions.url ?? 'unmatched',
        statusCode: reply.statusCode,
        responseTime: reply.elapsedTime,
      },
      'Request completed',
    );
  });

  const shouldEnableRateLimit =
    options.enableRateLimit ?? config.nodeEnv !== 'test';
  if (shouldEnableRateLimit) {
    await app.register(rateLimit, {
      max: config.rateLimitMax,
      timeWindow: '1 minute',
      addHeadersOnExceeding: {
        'x-ratelimit-limit': true,
        'x-ratelimit-remaining': true,
        'x-ratelimit-reset': true,
      },
      addHeaders: {
        'x-ratelimit-limit': true,
        'x-ratelimit-remaining': true,
        'x-ratelimit-reset': true,
        'retry-after': true,
      },
      errorResponseBuilder: (_request, context) => {
        const retryAfterSeconds = Math.max(1, Math.ceil(context.ttl / 1000));
        return {
          statusCode: 429,
          jsonrpc: '2.0',
          error: {
            code: -32000,
            message: `Rate limit exceeded. Retry after ${retryAfterSeconds}s.`,
          },
          id: null,
        };
      },
    });
  }

  app.addHook('onSend', async (_request, reply, payload) => {
    for (const [key, value] of Object.entries(SECURITY_HEADERS)) {
      reply.header(key, value);
    }
    if (config.corsOrigin) {
      reply.header('Access-Control-Allow-Origin', config.corsOrigin);
    }
    return payload;
  });

  app.get('/health', { config: { rateLimit: false } }, async () => ({
    status: 'ok',
    service: 'pitcheetah-mcp',
  }));

  // RFC 9728 OAuth 2.1 Protected Resource Metadata for /account/mcp
  const resourceMetadata = {
    resource: `${config.mcpPublicBaseUrl}/account/mcp`,
    authorization_servers: [config.publicWebBaseUrl],
    scopes_supported: [...OAUTH_SCOPES],
    bearer_methods_supported: ['header'],
  };

  const serveResourceMetadata = async (
    _request: FastifyRequest,
    reply: FastifyReply,
  ) => {
    reply.header('Cache-Control', 'public, max-age=300');
    return resourceMetadata;
  };

  app.get(
    '/.well-known/oauth-protected-resource',
    { config: { rateLimit: false } },
    serveResourceMetadata,
  );
  app.get(
    '/.well-known/oauth-protected-resource/account/mcp',
    { config: { rateLimit: false } },
    serveResourceMetadata,
  );

  const handleCorsPreflight = async (
    _request: FastifyRequest,
    reply: FastifyReply,
  ) => {
    if (config.corsOrigin) {
      reply.header('Access-Control-Allow-Origin', config.corsOrigin);
    }
    reply.header('Access-Control-Allow-Methods', 'POST, OPTIONS');
    reply.header(
      'Access-Control-Allow-Headers',
      'Content-Type, Accept, Authorization, MCP-Protocol-Version',
    );
    reply.header('Access-Control-Max-Age', '600');
    return reply.status(204).send();
  };

  app.options('/mcp', { config: { rateLimit: false } }, handleCorsPreflight);
  app.options(
    '/account/mcp',
    { config: { rateLimit: false } },
    handleCorsPreflight,
  );

  async function dispatchMcpRequest(
    request: FastifyRequest,
    reply: FastifyReply,
    deps: McpToolDeps,
    cacheControl: string,
  ) {
    const mcpServer = createPitcheetahMcpServer(deps);
    const transport = new StreamableHTTPServerTransport({
      sessionIdGenerator: undefined,
      enableJsonResponse: true,
    });

    for (const [key, value] of Object.entries(SECURITY_HEADERS)) {
      reply.raw.setHeader(key, value);
    }
    reply.raw.setHeader('Cache-Control', cacheControl);
    if (config.corsOrigin) {
      reply.raw.setHeader('Access-Control-Allow-Origin', config.corsOrigin);
    }

    reply.hijack();

    let closed = false;
    const cleanup = () => {
      if (closed) return;
      closed = true;
      void transport.close();
      void mcpServer.close();
    };
    reply.raw.once('close', cleanup);

    try {
      await mcpServer.connect(transport);
      await transport.handleRequest(request.raw, reply.raw, request.body);
    } catch (err) {
      request.log.error({ err }, 'MCP Streamable HTTP request failed');
      if (!reply.raw.headersSent) {
        reply.raw.statusCode = 500;
        reply.raw.setHeader('Content-Type', 'application/json');
        reply.raw.end(
          JSON.stringify({
            jsonrpc: '2.0',
            error: {
              code: -32603,
              message: 'Internal server error',
            },
            id: null,
          }),
        );
      }
      cleanup();
    }
  }

  // Public zero-auth MCP surface
  app.post('/mcp', async (request, reply) => {
    await dispatchMcpRequest(request, reply, publicDeps, 'no-store');
  });

  // Authenticated Unified Account MCP surface (OAuth 2.1 Bearer)
  app.post('/account/mcp', async (request, reply) => {
    const wwwAuth = `Bearer resource_metadata="${config.mcpPublicBaseUrl}/.well-known/oauth-protected-resource/account/mcp", scope="${OAUTH_SCOPES.join(' ')}"`;
    const bearerToken = extractBearerToken(request.headers.authorization);
    if (!bearerToken) {
      reply.header('WWW-Authenticate', wwwAuth);
      reply.header('Cache-Control', 'private, no-store');
      return reply.status(401).send({
        jsonrpc: '2.0',
        error: {
          code: -32001,
          message: 'OAuth 2.1 authentication required.',
        },
        id: null,
      });
    }

    let account;
    try {
      account = await apiClient.getMe(bearerToken);
    } catch (err) {
      if (err instanceof ApiUnauthorizedError) {
        reply.header('WWW-Authenticate', wwwAuth);
        reply.header('Cache-Control', 'private, no-store');
        return reply.status(401).send({
          jsonrpc: '2.0',
          error: {
            code: -32001,
            message: 'Invalid, expired, or revoked OAuth 2.1 access token.',
          },
          id: null,
        });
      }
      reply.header('Cache-Control', 'private, no-store');
      return reply.status(502).send({
        jsonrpc: '2.0',
        error: {
          code: -32603,
          message: 'Unable to validate OAuth session with Pitcheetah API.',
        },
        id: null,
      });
    }

    await dispatchMcpRequest(
      request,
      reply,
      {
        ...publicDeps,
        account: {
          bearerToken,
          account,
          api: apiClient,
        },
      },
      'private, no-store',
    );
  });

  const methodNotAllowed = async (
    _request: FastifyRequest,
    reply: FastifyReply,
  ) =>
    reply
      .status(405)
      .header('Allow', 'POST, OPTIONS')
      .send({
        jsonrpc: '2.0',
        error: {
          code: -32000,
          message:
            'Method not allowed. This stateless MCP server accepts POST requests.',
        },
        id: null,
      });

  app.get('/mcp', methodNotAllowed);
  app.delete('/mcp', methodNotAllowed);
  app.get('/account/mcp', methodNotAllowed);
  app.delete('/account/mcp', methodNotAllowed);

  return app;
}
