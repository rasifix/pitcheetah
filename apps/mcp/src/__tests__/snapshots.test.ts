import { describe, expect, it, vi } from 'vitest';
import { loadConfig } from '../config.js';
import {
  HttpSnapshotClient,
  InvalidSnapshotIdError,
  SnapshotFetchError,
  SnapshotNotFoundError,
  assertSafeSnapshotId,
} from '../snapshots.js';

describe('config and snapshot client', () => {
  it('requires SNAPSHOT_BASE_URL in production and strips trailing slashes', () => {
    expect(() => loadConfig({ NODE_ENV: 'production' })).toThrow(
      /SNAPSHOT_BASE_URL is required/,
    );

    const cfg = loadConfig({
      NODE_ENV: 'production',
      SNAPSHOT_BASE_URL: 'https://storage.googleapis.com/pitcheetah/snapshots///',
      PUBLIC_WEB_BASE_URL: 'https://pitcheetah.ch/',
    });
    expect(cfg.snapshotBaseUrl).toBe(
      'https://storage.googleapis.com/pitcheetah/snapshots',
    );
    expect(cfg.publicWebBaseUrl).toBe('https://pitcheetah.ch');
  });

  it('rejects unsafe snapshot identifiers to prevent path traversal', () => {
    expect(assertSafeSnapshotId('eventId', 'ev_2026-winter-1')).toBe(
      'ev_2026-winter-1',
    );
    for (const bad of ['../secret', 'a/b', 'id with spaces', 'id?x=1', '']) {
      expect(() => assertSafeSnapshotId('eventId', bad)).toThrow(
        InvalidSnapshotIdError,
      );
    }
  });

  it('caches snapshots within TTL and refreshes after expiration', async () => {
    let clock = 1_000;
    const fetchMock = vi.fn<typeof fetch>().mockImplementation(async () =>
      new Response(JSON.stringify({ generatedAt: '2026-11-01T10:00:00Z', items: [] }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    );

    const client = new HttpSnapshotClient({
      baseUrl: 'https://example.test/snapshots',
      cacheTtlMs: 5_000,
      fetchImpl: fetchMock,
      now: () => clock,
    });

    await client.getDirectory();
    await client.getDirectory();
    expect(fetchMock).toHaveBeenCalledTimes(1);

    clock += 5_001;
    await client.getDirectory();
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('deduplicates concurrent in-flight requests for the same snapshot', async () => {
    let release!: () => void;
    const gate = new Promise<void>((resolve) => {
      release = resolve;
    });

    const fetchMock = vi.fn<typeof fetch>().mockImplementation(async () => {
      await gate;
      return new Response(
        JSON.stringify({ generatedAt: '2026-11-01T10:00:00Z', items: [] }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      );
    });

    const client = new HttpSnapshotClient({
      baseUrl: 'https://example.test/snapshots',
      cacheTtlMs: 5_000,
      fetchImpl: fetchMock,
    });

    const p1 = client.getDirectory();
    const p2 = client.getDirectory();
    release();
    const [r1, r2] = await Promise.all([p1, p2]);

    expect(r1).toEqual(r2);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('maps 404 to SnapshotNotFoundError and 5xx to SnapshotFetchError', async () => {
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(new Response('not found', { status: 404 }))
      .mockResolvedValueOnce(new Response('upstream error', { status: 503 }));

    const client = new HttpSnapshotClient({
      baseUrl: 'https://example.test/snapshots',
      cacheTtlMs: 0,
      fetchImpl: fetchMock,
    });

    await expect(client.getEvent('missing-event')).rejects.toThrow(
      SnapshotNotFoundError,
    );
    await expect(client.getTournament('broken-tour')).rejects.toThrow(
      SnapshotFetchError,
    );
  });
});
