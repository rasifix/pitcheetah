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
}

export function buildHttpServer(
  options: BuildHttpServerOptions,
): FastifyInstance {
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

  const app = Fastify({
    logger: options.logger ?? config.nodeEnv !== 'test',
    bodyLimit: 256 * 1024,
  });

  app.addHook('onSend', async (_request, reply, payload) => {
    reply.header('X-Content-Type-Options', 'nosniff');
    reply.header('Referrer-Policy', 'no-referrer');
    if (config.corsOrigin) {
      reply.header('Access-Control-Allow-Origin', config.corsOrigin);
    }
    return payload;
  });

  app.get('/health', async () => ({
    status: 'ok',
    service: 'pitcheetah-mcp',
  }));

  app.options('/mcp', async (_request, reply) => {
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
  });

  app.post('/mcp', async (request, reply) => {
    const mcpServer = createPitcheetahMcpServer(deps);
    const transport = new StreamableHTTPServerTransport({
      sessionIdGenerator: undefined,
      enableJsonResponse: true,
    });

    reply.raw.setHeader('X-Content-Type-Options', 'nosniff');
    reply.raw.setHeader('Referrer-Policy', 'no-referrer');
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

  const methodNotAllowed = async (_request: unknown, reply: { status: (code: number) => { header: (k: string, v: string) => { send: (body: unknown) => unknown } } }) =>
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
