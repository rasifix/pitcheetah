import { z } from 'zod';

const envSchema = z.object({
  NODE_ENV: z
    .enum(['development', 'test', 'production'])
    .default('development'),
  PORT: z.coerce.number().int().min(1).max(65535).default(8081),
  HOST: z.string().min(1).default('127.0.0.1'),
  SNAPSHOT_BASE_URL: z.string().url().optional(),
  API_BASE_URL: z.string().url().optional(),
  PUBLIC_WEB_BASE_URL: z.string().url().default('https://pitcheetah.ch'),
  MCP_PUBLIC_BASE_URL: z.string().url().default('https://mcp.pitcheetah.ch'),
  SNAPSHOT_CACHE_TTL_MS: z.coerce
    .number()
    .int()
    .min(0)
    .max(300_000)
    .default(5_000),
  SNAPSHOT_FETCH_TIMEOUT_MS: z.coerce
    .number()
    .int()
    .min(500)
    .max(30_000)
    .default(5_000),
  TRUST_PROXY_HOPS: z.coerce.number().int().min(0).max(10).default(0),
  RATE_LIMIT_MAX: z.coerce.number().int().min(1).max(10_000).default(60),
  CORS_ORIGIN: z.string().default('*'),
});

export interface McpAppConfig {
  nodeEnv: 'development' | 'test' | 'production';
  port: number;
  host: string;
  snapshotBaseUrl: string;
  apiBaseUrl: string;
  publicWebBaseUrl: string;
  mcpPublicBaseUrl: string;
  snapshotCacheTtlMs: number;
  snapshotFetchTimeoutMs: number;
  trustProxyHops: number;
  rateLimitMax: number;
  corsOrigin: string;
}

function stripTrailingSlashes(url: string): string {
  return url.replace(/\/+$/, '');
}

export function loadConfig(
  env: NodeJS.ProcessEnv = process.env,
): McpAppConfig {
  const parsed = envSchema.parse(env);

  if (parsed.NODE_ENV === 'production' && !parsed.SNAPSHOT_BASE_URL) {
    throw new Error(
      'SNAPSHOT_BASE_URL is required when NODE_ENV=production',
    );
  }

  const publicWebBaseUrl = stripTrailingSlashes(parsed.PUBLIC_WEB_BASE_URL);
  const defaultApiBaseUrl =
    parsed.NODE_ENV === 'production'
      ? publicWebBaseUrl
      : 'http://127.0.0.1:3000';

  return {
    nodeEnv: parsed.NODE_ENV,
    port: parsed.PORT,
    host: parsed.HOST,
    snapshotBaseUrl: stripTrailingSlashes(
      parsed.SNAPSHOT_BASE_URL ?? 'http://127.0.0.1:3000/snapshots',
    ),
    apiBaseUrl: stripTrailingSlashes(parsed.API_BASE_URL ?? defaultApiBaseUrl),
    publicWebBaseUrl,
    mcpPublicBaseUrl: stripTrailingSlashes(parsed.MCP_PUBLIC_BASE_URL),
    snapshotCacheTtlMs: parsed.SNAPSHOT_CACHE_TTL_MS,
    snapshotFetchTimeoutMs: parsed.SNAPSHOT_FETCH_TIMEOUT_MS,
    trustProxyHops: parsed.TRUST_PROXY_HOPS,
    rateLimitMax: parsed.RATE_LIMIT_MAX,
    corsOrigin: parsed.CORS_ORIGIN,
  };
}
