import Fastify from 'fastify';
import type { FastifyInstance } from 'fastify';
import cookie from '@fastify/cookie';
import helmet from '@fastify/helmet';
import rateLimit from '@fastify/rate-limit';
import type { AppConfig } from './config.js';
import type { ApiDatabase } from './db/types.js';
import { RateLimitError } from './lib/rateLimits.js';
import { ApiError } from './lib/errors.js';
import { CSRF_HEADER_NAME, CSRF_HEADER_VALUE } from './lib/security.js';
import { registerDeskRoutes } from './routes/desk.js';
import { registerAccountDeletionRoutes } from './routes/accountDeletion.js';
import { registerIdentityRoutes } from './routes/identity.js';
import { registerInternalRoutes } from './routes/internal.js';
import { registerOAuthRoutes } from './routes/oauth.js';
import { registerOrganizerRoutes } from './routes/organizer.js';
import { registerPlatformAdminRoutes } from './routes/platformAdmin.js';
import { registerShiftRoutes } from './routes/shifts.js';
import { registerSurveyRoutes } from './routes/survey.js';
import { registerTrainerRoutes } from './routes/trainer.js';
import type { SnapshotPublisher } from './services/domainSync.js';
import type { EmailService } from './services/email.js';
import {
  HibpPasswordBreachChecker,
  NoopPasswordBreachChecker,
} from './services/hibp.js';
import type { PasswordBreachChecker } from './services/hibp.js';
import {
  MemorySnapshotStore,
  PitcheetahSnapshotPublisher,
  registerSnapshotServeRoutes,
} from './services/snapshots.js';
import type { SnapshotStore } from './services/snapshots.js';
import {
  DEFAULT_RULE_TEMPLATES_DIR,
  RuleTemplateService,
} from './services/ruleTemplates.js';

export interface BuildAppOptions {
  config: AppConfig;
  db: ApiDatabase;
  emailService: EmailService;
  snapshots?: SnapshotPublisher;
  snapshotStore?: SnapshotStore;
  ruleTemplates?: RuleTemplateService;
  passwordBreachChecker?: PasswordBreachChecker;
  verifyInternalOidcToken?: (token: string) => Promise<boolean>;
  serveLocalSnapshots?: boolean;
  logger?: boolean;
  logStream?: { write(message: string): void };
}

const MUTATING_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

export async function buildApp(
  opts: BuildAppOptions,
): Promise<FastifyInstance> {
  const enableLogger = opts.logger ?? opts.config.NODE_ENV !== 'test';
  const app = Fastify({
    logController: new Fastify.LogController({ disableRequestLogging: true }),
    logger: enableLogger
      ? {
          ...(opts.logStream ? { stream: opts.logStream } : {}),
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
    trustProxy: opts.config.TRUST_PROXY_HOPS ? (_address, hop) => hop < opts.config.TRUST_PROXY_HOPS : false,
  });

  // Use registered route templates. Raw request paths and error messages
  // can contain addresses, identifiers, credentials or provider responses.
  app.addHook('onResponse', async (request, reply) => {
    request.log.info({
      method: request.method,
      route: request.routeOptions.url ?? 'unmatched',
      statusCode: reply.statusCode,
      responseTime: reply.elapsedTime,
    }, 'Request completed');
  });

  await app.register(helmet, {
    contentSecurityPolicy: false,
  });

  await app.register(cookie);

  // Support application/x-www-form-urlencoded for RFC 6749 / OAuth 2.1 /api/oauth/token & /revoke
  app.addContentTypeParser(
    'application/x-www-form-urlencoded',
    { parseAs: 'string' },
    (_request, body, done) => {
      try {
        const params = new URLSearchParams(String(body));
        const obj: Record<string, string> = {};
        for (const [k, v] of params.entries()) {
          obj[k] = v;
        }
        done(null, obj);
      } catch (err) {
        done(err instanceof Error ? err : new Error('Invalid form payload'));
      }
    },
  );

  if (opts.config.NODE_ENV !== 'test') {
    await app.register(rateLimit, {
      max: opts.config.RATE_LIMIT_MAX,
      timeWindow: '1 minute',
      errorResponseBuilder: (_request, context) =>
        new RateLimitError(Math.max(1, Math.ceil(context.ttl / 1000))),
    });
  }

  // Enforce private, non-cacheable API responses (Firebase Hosting requirement);
  // static /snapshots/* responses manage their own public Cache-Control headers.
  app.addHook('onSend', async (request, reply, payload) => {
    if (request.url.startsWith('/api/')) {
      reply.header('Cache-Control', 'private, no-store');
    }
    return payload;
  });

  // CSRF guard on mutating cookie-based API routes (exempts OIDC internal jobs,
  // public OAuth 2.1 protocol endpoints, and Bearer-authenticated requests).
  app.addHook('preHandler', async (request) => {
    if (!MUTATING_METHODS.has(request.method)) return;
    if (request.url.startsWith('/api/internal/')) return;
    if (
      request.url === '/api/oauth/register' ||
      request.url === '/api/oauth/token' ||
      request.url === '/api/oauth/revoke'
    ) {
      return;
    }
    if (request.headers.authorization?.toLowerCase().startsWith('bearer ')) {
      return;
    }
    const headerVal = request.headers[CSRF_HEADER_NAME];
    if (headerVal !== CSRF_HEADER_VALUE) {
      throw new ApiError(
        403,
        'FORBIDDEN',
        `Fehlender oder ungültiger Header ${CSRF_HEADER_NAME}: ${CSRF_HEADER_VALUE}.`,
      );
    }
  });

  // Uniform API error envelope
  app.setErrorHandler((err, request, reply) => {
    if (err instanceof RateLimitError) reply.header('Retry-After', String(err.retryAfter));
    if (err instanceof ApiError) {
      return reply.code(err.statusCode).send(err.toEnvelope());
    }
    const statusCode =
      typeof (err as { statusCode?: unknown }).statusCode === 'number'
        ? (err as { statusCode: number }).statusCode
        : 500;
    if (statusCode >= 500) {
      request.log.error({ statusCode, route: request.routeOptions.url }, 'Request failed');
    }
    return reply.code(statusCode).send({
      error: {
        code: statusCode === 429 ? 'RATE_LIMITED' : 'INTERNAL_ERROR',
        message:
          statusCode >= 500
            ? 'Interner Serverfehler.'
            : err instanceof Error
              ? err.message
              : 'Anfrage fehlgeschlagen.',
      },
    });
  });

  const snapshotStore = opts.snapshotStore ?? new MemorySnapshotStore();
  const ruleTemplates =
    opts.ruleTemplates ??
    new RuleTemplateService(
      opts.config.RULE_TEMPLATES_DIR || DEFAULT_RULE_TEMPLATES_DIR,
    );
  const snapshots =
    opts.snapshots ??
    new PitcheetahSnapshotPublisher(opts.db, snapshotStore, ruleTemplates);
  const passwordBreachChecker =
    opts.passwordBreachChecker ??
    (opts.config.NODE_ENV === 'test'
      ? new NoopPasswordBreachChecker()
      : new HibpPasswordBreachChecker({
          onError: () => app.log.warn('HIBP breach check skipped'),
        }));

  const deps = {
    config: opts.config,
    db: opts.db,
    emailService: opts.emailService,
    snapshots,
    ruleTemplates,
    passwordBreachChecker,
    ...(opts.verifyInternalOidcToken
      ? { verifyInternalOidcToken: opts.verifyInternalOidcToken }
      : {}),
  };

  await registerIdentityRoutes(app, deps);
  await registerOAuthRoutes(app, deps);
  await registerAccountDeletionRoutes(app, deps);
  await registerPlatformAdminRoutes(app, deps);
  await registerTrainerRoutes(app, deps);
  await registerOrganizerRoutes(app, deps);
  await registerShiftRoutes(app, deps);
  await registerSurveyRoutes(app, deps);
  await registerDeskRoutes(app, deps);
  await registerInternalRoutes(app, deps);

  if (opts.serveLocalSnapshots ?? opts.config.SNAPSHOT_STORAGE !== 'gcs') {
    await registerSnapshotServeRoutes(app, snapshotStore);
  }

  return app;
}
