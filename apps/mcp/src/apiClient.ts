import type { AuthUserDto, OAuthScope } from '@pitcheetah/shared';
import { assertSafeSnapshotId } from './snapshots.js';

export class ApiUnauthorizedError extends Error {
  readonly code = 'UNAUTHORIZED';
  constructor(message = 'Authentication required or OAuth token invalid.') {
    super(message);
    this.name = 'ApiUnauthorizedError';
  }
}

export class ApiRequestError extends Error {
  readonly status: number;
  readonly code: string;
  constructor(status: number, code: string, message: string) {
    super(message);
    this.name = 'ApiRequestError';
    this.status = status;
    this.code = code;
  }
}

export interface AuthenticatedAccountInfo extends AuthUserDto {
  oauthScopes?: OAuthScope[];
}

export interface PitcheetahApiClient {
  getMe(bearerToken: string): Promise<AuthenticatedAccountInfo>;
  listMyTeams(bearerToken: string): Promise<{ items: Array<Record<string, unknown>> }>;
  listMyRegistrations(
    bearerToken: string,
  ): Promise<{ items: Array<Record<string, unknown>> }>;
  registerTeams(
    bearerToken: string,
    eventId: string,
    body: Record<string, unknown>,
  ): Promise<{ items: Array<Record<string, unknown>> }>;
  listMyEvents(
    bearerToken: string,
  ): Promise<{ items: Array<Record<string, unknown>> }>;
  getMyEvent(
    bearerToken: string,
    eventId: string,
  ): Promise<Record<string, unknown>>;
  listRuleTemplates(bearerToken: string): Promise<Record<string, unknown>>;
  createDraftEvent(
    bearerToken: string,
    body: Record<string, unknown>,
  ): Promise<Record<string, unknown>>;
  updateDraftEvent(
    bearerToken: string,
    eventId: string,
    body: Record<string, unknown>,
  ): Promise<Record<string, unknown>>;
  createDraftTournament(
    bearerToken: string,
    eventId: string,
    body: Record<string, unknown>,
  ): Promise<Record<string, unknown>>;
  updateDraftTournament(
    bearerToken: string,
    tournamentId: string,
    body: Record<string, unknown>,
  ): Promise<Record<string, unknown>>;
  generateDraftSchedule(
    bearerToken: string,
    tournamentId: string,
  ): Promise<Record<string, unknown>>;
}

/**
 * Defensive child-PII sanitizer: strips any `players` arrays recursively so
 * children's names or birthdates can never be returned by MCP tools.
 */
function stripPlayerPii(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map(stripPlayerPii);
  }
  if (value !== null && typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (k === 'players') {
        if (Array.isArray(v) && out.playerCount === undefined) {
          out.playerCount = v.length;
        }
        continue;
      }
      out[k] = stripPlayerPii(v);
    }
    return out;
  }
  return value;
}

export interface HttpPitcheetahApiClientOptions {
  baseUrl: string;
  fetchTimeoutMs?: number;
  fetchImpl?: typeof fetch;
}

export class HttpPitcheetahApiClient implements PitcheetahApiClient {
  private readonly baseUrl: string;
  private readonly fetchTimeoutMs: number;
  private readonly fetchImpl: typeof fetch;

  constructor(options: HttpPitcheetahApiClientOptions) {
    this.baseUrl = options.baseUrl.replace(/\/+$/, '');
    this.fetchTimeoutMs = options.fetchTimeoutMs ?? 10_000;
    this.fetchImpl = options.fetchImpl ?? fetch;
  }

  private async request<T>(
    bearerToken: string,
    method: 'GET' | 'POST' | 'PATCH' | 'PUT',
    path: string,
    body?: Record<string, unknown>,
  ): Promise<T> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.fetchTimeoutMs);
    try {
      const res = await this.fetchImpl(`${this.baseUrl}${path}`, {
        method,
        headers: {
          Accept: 'application/json',
          Authorization: `Bearer ${bearerToken}`,
          ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
        },
        ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
        signal: controller.signal,
      });

      if (res.status === 401) {
        throw new ApiUnauthorizedError();
      }

      const text = await res.text();
      let parsed: unknown = null;
      if (text) {
        try {
          parsed = JSON.parse(text);
        } catch {
          parsed = null;
        }
      }

      if (!res.ok) {
        const errObj = (parsed as { error?: { code?: string; message?: string } } | null)
          ?.error;
        throw new ApiRequestError(
          res.status,
          errObj?.code ?? `HTTP_${res.status}`,
          errObj?.message ?? `API request failed with HTTP ${res.status}.`,
        );
      }

      return stripPlayerPii(parsed) as T;
    } catch (err) {
      if (
        err instanceof ApiUnauthorizedError ||
        err instanceof ApiRequestError
      ) {
        throw err;
      }
      if (err instanceof Error && err.name === 'AbortError') {
        throw new ApiRequestError(
          504,
          'API_TIMEOUT',
          `Timed out calling Pitcheetah API after ${this.fetchTimeoutMs}ms.`,
        );
      }
      throw new ApiRequestError(
        502,
        'API_UNREACHABLE',
        'Unable to reach Pitcheetah API.',
      );
    } finally {
      clearTimeout(timer);
    }
  }

  getMe(bearerToken: string) {
    return this.request<AuthenticatedAccountInfo>(
      bearerToken,
      'GET',
      '/api/users/me',
    );
  }

  listMyTeams(bearerToken: string) {
    return this.request<{ items: Array<Record<string, unknown>> }>(
      bearerToken,
      'GET',
      '/api/trainer/teams',
    );
  }

  listMyRegistrations(bearerToken: string) {
    return this.request<{ items: Array<Record<string, unknown>> }>(
      bearerToken,
      'GET',
      '/api/trainer/registrations',
    );
  }

  registerTeams(
    bearerToken: string,
    eventId: string,
    body: Record<string, unknown>,
  ) {
    const safeId = assertSafeSnapshotId('eventId', eventId);
    return this.request<{ items: Array<Record<string, unknown>> }>(
      bearerToken,
      'POST',
      `/api/events/${encodeURIComponent(safeId)}/registrations`,
      body,
    );
  }

  listMyEvents(bearerToken: string) {
    return this.request<{ items: Array<Record<string, unknown>> }>(
      bearerToken,
      'GET',
      '/api/organizer/events',
    );
  }

  getMyEvent(bearerToken: string, eventId: string) {
    const safeId = assertSafeSnapshotId('eventId', eventId);
    return this.request<Record<string, unknown>>(
      bearerToken,
      'GET',
      `/api/organizer/events/${encodeURIComponent(safeId)}`,
    );
  }

  listRuleTemplates(bearerToken: string) {
    return this.request<Record<string, unknown>>(
      bearerToken,
      'GET',
      '/api/organizer/rule-templates',
    );
  }

  createDraftEvent(bearerToken: string, body: Record<string, unknown>) {
    return this.request<Record<string, unknown>>(
      bearerToken,
      'POST',
      '/api/organizer/events',
      body,
    );
  }

  updateDraftEvent(
    bearerToken: string,
    eventId: string,
    body: Record<string, unknown>,
  ) {
    const safeId = assertSafeSnapshotId('eventId', eventId);
    return this.request<Record<string, unknown>>(
      bearerToken,
      'PATCH',
      `/api/organizer/events/${encodeURIComponent(safeId)}`,
      body,
    );
  }

  createDraftTournament(
    bearerToken: string,
    eventId: string,
    body: Record<string, unknown>,
  ) {
    const safeId = assertSafeSnapshotId('eventId', eventId);
    return this.request<Record<string, unknown>>(
      bearerToken,
      'POST',
      `/api/organizer/events/${encodeURIComponent(safeId)}/tournaments`,
      body,
    );
  }

  updateDraftTournament(
    bearerToken: string,
    tournamentId: string,
    body: Record<string, unknown>,
  ) {
    const safeId = assertSafeSnapshotId('tournamentId', tournamentId);
    return this.request<Record<string, unknown>>(
      bearerToken,
      'PATCH',
      `/api/organizer/tournaments/${encodeURIComponent(safeId)}`,
      body,
    );
  }

  generateDraftSchedule(bearerToken: string, tournamentId: string) {
    const safeId = assertSafeSnapshotId('tournamentId', tournamentId);
    return this.request<Record<string, unknown>>(
      bearerToken,
      'PUT',
      `/api/organizer/tournaments/${encodeURIComponent(safeId)}/schedule`,
    );
  }
}
