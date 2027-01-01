import type {
  PublicDirectorySnapshot,
  PublicEventSnapshot,
  PublicTournamentSnapshot,
} from './types.js';

export const SAFE_SNAPSHOT_ID_RE = /^[A-Za-z0-9_-]{1,128}$/;

export class InvalidSnapshotIdError extends Error {
  readonly code = 'INVALID_ID';
  constructor(kind: string, id: string) {
    super(`Invalid ${kind} identifier "${id}". Expected 1–128 alphanumeric, hyphen, or underscore characters.`);
    this.name = 'InvalidSnapshotIdError';
  }
}

export class SnapshotNotFoundError extends Error {
  readonly code = 'NOT_FOUND';
  constructor(resource: string) {
    super(`Public snapshot not found for ${resource}. It may not exist or the event may not be published.`);
    this.name = 'SnapshotNotFoundError';
  }
}

export class SnapshotFetchError extends Error {
  readonly code = 'SNAPSHOT_FETCH_FAILED';
  readonly status?: number;
  constructor(message: string, status?: number) {
    super(message);
    this.name = 'SnapshotFetchError';
    this.status = status;
  }
}

export interface SnapshotClient {
  getDirectory(): Promise<PublicDirectorySnapshot>;
  getEvent(eventId: string): Promise<PublicEventSnapshot>;
  getTournament(tournamentId: string): Promise<PublicTournamentSnapshot>;
}

export function assertSafeSnapshotId(kind: 'eventId' | 'tournamentId', id: string): string {
  const trimmed = id.trim();
  if (!SAFE_SNAPSHOT_ID_RE.test(trimmed)) {
    throw new InvalidSnapshotIdError(kind, id);
  }
  return trimmed;
}

interface CacheEntry {
  value: unknown;
  expiresAt: number;
}

export interface HttpSnapshotClientOptions {
  baseUrl: string;
  cacheTtlMs?: number;
  fetchTimeoutMs?: number;
  maxCacheEntries?: number;
  fetchImpl?: typeof fetch;
  now?: () => number;
}

export class HttpSnapshotClient implements SnapshotClient {
  private readonly baseUrl: string;
  private readonly cacheTtlMs: number;
  private readonly fetchTimeoutMs: number;
  private readonly maxCacheEntries: number;
  private readonly fetchImpl: typeof fetch;
  private readonly now: () => number;
  private readonly cache = new Map<string, CacheEntry>();
  private readonly inFlight = new Map<string, Promise<unknown>>();

  constructor(options: HttpSnapshotClientOptions) {
    this.baseUrl = options.baseUrl.replace(/\/+$/, '');
    this.cacheTtlMs = options.cacheTtlMs ?? 5_000;
    this.fetchTimeoutMs = options.fetchTimeoutMs ?? 5_000;
    this.maxCacheEntries = options.maxCacheEntries ?? 500;
    this.fetchImpl = options.fetchImpl ?? fetch;
    this.now = options.now ?? (() => Date.now());
  }

  getDirectory(): Promise<PublicDirectorySnapshot> {
    return this.fetchJson<PublicDirectorySnapshot>('directory.json', 'directory');
  }

  getEvent(eventId: string): Promise<PublicEventSnapshot> {
    const safeId = assertSafeSnapshotId('eventId', eventId);
    return this.fetchJson<PublicEventSnapshot>(
      `events/${safeId}.json`,
      `event "${safeId}"`,
    );
  }

  getTournament(tournamentId: string): Promise<PublicTournamentSnapshot> {
    const safeId = assertSafeSnapshotId('tournamentId', tournamentId);
    return this.fetchJson<PublicTournamentSnapshot>(
      `tournaments/${safeId}.json`,
      `tournament "${safeId}"`,
    );
  }

  private readCache<T>(key: string): T | undefined {
    if (this.cacheTtlMs <= 0) return undefined;
    const entry = this.cache.get(key);
    if (!entry) return undefined;
    if (this.now() >= entry.expiresAt) {
      this.cache.delete(key);
      return undefined;
    }
    return entry.value as T;
  }

  private writeCache(key: string, value: unknown): void {
    if (this.cacheTtlMs <= 0) return;
    if (this.cache.size >= this.maxCacheEntries && !this.cache.has(key)) {
      const oldestKey = this.cache.keys().next().value;
      if (oldestKey !== undefined) {
        this.cache.delete(oldestKey);
      }
    }
    this.cache.set(key, {
      value,
      expiresAt: this.now() + this.cacheTtlMs,
    });
  }

  private async fetchJson<T>(relativePath: string, label: string): Promise<T> {
    const cached = this.readCache<T>(relativePath);
    if (cached !== undefined) {
      return cached;
    }

    const existing = this.inFlight.get(relativePath);
    if (existing) {
      return existing as Promise<T>;
    }

    const promise = (async () => {
      const url = `${this.baseUrl}/${relativePath}`;
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), this.fetchTimeoutMs);
      try {
        const res = await this.fetchImpl(url, {
          method: 'GET',
          headers: { Accept: 'application/json' },
          signal: controller.signal,
        });
        if (res.status === 404) {
          throw new SnapshotNotFoundError(label);
        }
        if (!res.ok) {
          throw new SnapshotFetchError(
            `Failed to fetch public snapshot for ${label} (HTTP ${res.status}).`,
            res.status,
          );
        }
        const data = (await res.json()) as T;
        this.writeCache(relativePath, data);
        return data;
      } catch (err) {
        if (
          err instanceof SnapshotNotFoundError ||
          err instanceof SnapshotFetchError
        ) {
          throw err;
        }
        if (err instanceof Error && err.name === 'AbortError') {
          throw new SnapshotFetchError(
            `Timed out fetching public snapshot for ${label} after ${this.fetchTimeoutMs}ms.`,
          );
        }
        throw new SnapshotFetchError(
          `Unable to reach public snapshot store for ${label}.`,
        );
      } finally {
        clearTimeout(timer);
      }
    })();

    this.inFlight.set(relativePath, promise);
    try {
      return await promise;
    } finally {
      this.inFlight.delete(relativePath);
    }
  }
}
