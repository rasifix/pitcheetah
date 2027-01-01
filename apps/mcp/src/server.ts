import rateLimit from '@fastify/rate-limit';
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import Fastify from 'fastify';
import type { FastifyInstance } from 'fastify';
import type { McpAppConfig } from './config.js';
import { createPitcheetahMcpServer } from './mcpServer.js';
import { HttpSnapshotClient } from './snapshots.js';
import type { SnapshotClient } from './snapshots.js';
import { createUrlBuilder } from './urls.js';

export interface BuildHttpServerOptions {
  config: McpAppConfig;
  snapshots?: SnapshotClient;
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
  const urls = createUrlBuilder(config.publicWebBaseUrl);
  const deps = { snapshots, urls, now: options.now };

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

  app.get(
    '/health',
    { config: { rateLimit: false } },
    async () => ({
      status: 'ok',
      service: 'pitcheetah-mcp',
    }),
  );

  app.options(
    '/mcp',
    { config: { rateLimit: false } },
    async (_request, reply) => {
      if (config.corsOrigin) {
        reply.header('Access-Control-Allow-Origin', config.corsOrigin);
      }
      reply.header('Access-Control-Allow-Methods', 'POST, OPTIONS');
      reply.header(
        'Access-Control-Allow-Headers',
        'Content-Type, Accept, MCP-Protocol-Version',
      );
      reply.header('Access-Control-Max-Age', '600');
      return reply.status(204).send();
    },
  );

  app.post('/mcp', async (request, reply) => {
    const mcpServer = createPitcheetahMcpServer(deps);
    const transport = new StreamableHTTPServerTransport({
      sessionIdGenerator: undefined,
      enableJsonResponse: true,
    });

    for (const [key, value] of Object.entries(SECURITY_HEADERS)) {
      reply.raw.setHeader(key, value);
    }
    reply.raw.setHeader('Cache-Control', 'no-store');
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
  });

  const methodNotAllowed = async (
    _request: unknown,
    reply: {
      status: (code: number) => {
        header: (k: string, v: string) => { send: (body: unknown) => unknown };
      };
    },
  ) =>
    reply
      .status(405)
      .header('Allow', 'POST, OPTIONS')
      .send({
        jsonrpc: '2.0',
        error: {
          code: -32000,
          message:
            'Method not allowed. This stateless MCP server accepts POST /mcp requests.',
        },
        id: null,
      });

  app.get('/mcp', methodNotAllowed);
  app.delete('/mcp', methodNotAllowed);

  return app;
}
