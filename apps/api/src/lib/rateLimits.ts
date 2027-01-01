import { createHmac } from 'node:crypto';
import type { RouteDeps } from '../services/domainSync.js';
import { ApiError } from './errors.js';

export class RateLimitError extends ApiError {
  constructor(readonly retryAfter: number) {
    super(429, 'RATE_LIMITED', 'Zu viele Anfragen. Bitte versuche es in Kürze erneut.');
  }
}

type QuotaDeps = Pick<RouteDeps, 'config' | 'db'>;

async function reserve(
  { config, db }: QuotaDeps, scope: string, value: string,
  limit: number, minutes: number, count = 1,
) {
  const now = Date.now();
  const duration = minutes * 60_000;
  const end = now - now % duration + duration;
  const key = createHmac('sha256', config.SESSION_SECRET)
    .update(JSON.stringify(['quota', scope, value.trim().toLowerCase(), end]))
    .digest('hex');
  const total = await db.rateLimits.increment(key, new Date(end).toISOString(), count);
  if (total > limit) throw new RateLimitError(Math.ceil((end - now) / 1000));
}

export async function limitAuthentication(
  deps: QuotaDeps, ip: string, scope: 'account' | 'desk' | 'signup' | 'reset', identity: string,
) {
  await reserve(deps, 'auth-ip', ip, 60, 1);
  await reserve(deps, scope, identity, scope === 'reset' ? 5 : 10, scope === 'reset' ? 15 : 1);
}

// Reserve the whole batch before changing any account, invitation or registration.
// Recovery has its own quota, including requests for nonexistent accounts.
export async function reserveSecurityEmail(deps: QuotaDeps, ...addresses: string[]) {
  const counts = new Map<string, number>();
  for (const address of addresses) {
    const key = address.trim().toLowerCase();
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  for (const [email, count] of counts) await reserve(deps, 'email', email, 10, 15, count);
}

export async function limitSurveyAccess(
  deps: QuotaDeps,
  ip: string,
  kind: 'preview' | 'submit',
) {
  await reserve(deps, `survey-${kind}-ip`, ip, kind === 'preview' ? 60 : 30, 1);
}

export async function limitVolunteerAccess(
  deps: QuotaDeps,
  ip: string,
  kind: 'board' | 'signup' | 'verify' | 'personal',
) {
  const limit = kind === 'board' || kind === 'personal' ? 60 : 30;
  await reserve(deps, `volunteer-${kind}-ip`, ip, limit, 1);
}

export async function limitOAuthAccess(
  deps: QuotaDeps,
  ip: string,
  kind: 'register' | 'authorize' | 'token' | 'revoke',
) {
  const limit = kind === 'register' ? 20 : 60;
  await reserve(deps, `oauth-${kind}-ip`, ip, limit, 1);
}
