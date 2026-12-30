import { z } from 'zod';

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().min(1).max(65535).default(3000),
  HOST: z.string().default('127.0.0.1'),
  DB_DRIVER: z.enum(['mongo', 'memory']).default('mongo'),
  MONGODB_URI: z.string().default('mongodb://127.0.0.1:27017'),
  MONGODB_DB: z.string().default('pitcheetah'),
  SESSION_SECRET: z
    .string()
    .min(32)
    .default('dev-only-pitcheetah-session-secret-change-in-production-32bytes'),
  APP_BASE_URL: z.string().url().default('http://localhost:5173'),
  BREVO_API_KEY: z.string().trim().optional(),
  DEV_LOG_EMAILS: z.enum(['true', 'false']).default('false'),
  BREVO_SENDER_EMAIL: z.string().email().default('noreply@pitcheetah.ch'),
  BREVO_SENDER_NAME: z.string().default('Pitcheetah'),
  TRUST_PROXY_HOPS: z.coerce.number().int().min(0).max(10).default(0),
  RATE_LIMIT_MAX: z.coerce.number().int().min(1).default(120),
  SNAPSHOT_STORAGE: z.enum(['memory', 'local', 'gcs']).default('memory'),
  SNAPSHOT_LOCAL_DIR: z.string().default('./data/snapshots'),
  SNAPSHOT_GCS_BUCKET: z.string().optional(),
  RULE_TEMPLATES_DIR: z.string().optional(),
  INTERNAL_JOB_SECRET: z
    .string()
    .min(16)
    .default('dev-only-internal-job-secret-change-in-prod'),
  INTERNAL_JOB_OIDC_AUDIENCE: z.string().url().optional(),
  INTERNAL_JOB_OIDC_SERVICE_ACCOUNT: z.string().email().optional(),
});

export type AppConfig = z.infer<typeof envSchema>;

export function loadConfig(env: NodeJS.ProcessEnv = process.env): AppConfig {
  const parsed = envSchema.parse(env);
  if (
    parsed.NODE_ENV === 'production' &&
    parsed.SESSION_SECRET.startsWith('dev-only-')
  ) {
    throw new Error('SESSION_SECRET must be explicitly configured in production.');
  }
  if (parsed.NODE_ENV === 'production') {
    if (!parsed.INTERNAL_JOB_OIDC_AUDIENCE || !parsed.INTERNAL_JOB_OIDC_SERVICE_ACCOUNT) {
      throw new Error('INTERNAL_JOB_OIDC_AUDIENCE and INTERNAL_JOB_OIDC_SERVICE_ACCOUNT are required in production.');
    }
    if (!parsed.BREVO_API_KEY) {
      throw new Error('BREVO_API_KEY is required in production.');
    }
  }
  return parsed;
}
