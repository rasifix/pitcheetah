import { describe, expect, it, vi } from 'vitest';
import {
  HibpPasswordBreachChecker,
  sha1UpperHex,
} from '../services/hibp.js';

describe('HibpPasswordBreachChecker (k-anonymity)', () => {
  it('sends only the 5-char SHA-1 prefix with Add-Padding and flags count > 0', async () => {
    const password = 'sonntag morgen am rasenplatz';
    const hash = sha1UpperHex(password);
    const prefix = hash.slice(0, 5);
    const suffix = hash.slice(5);

    const mockFetch = vi.fn<typeof fetch>(async (url, init) => {
      expect(String(url)).toBe(`https://api.pwnedpasswords.com/range/${prefix}`);
      expect((init?.headers as Record<string, string>)['Add-Padding']).toBe(
        'true',
      );
      return new Response(
        `00000000000000000000000000000000000:0\r\n${suffix}:42\r\n`,
        { status: 200 },
      );
    });

    const checker = new HibpPasswordBreachChecker({ fetchFn: mockFetch });
    expect(await checker.isCompromised(password)).toBe(true);
    expect(mockFetch).toHaveBeenCalledTimes(1);
  });

  it('ignores padded zero-count lines and returns false when not breached', async () => {
    const password = 'gruener rasen sonntag morgen';
    const suffix = sha1UpperHex(password).slice(5);

    const mockFetch = vi.fn<typeof fetch>(
      async () => new Response(`${suffix}:0\r\n`, { status: 200 }),
    );

    const checker = new HibpPasswordBreachChecker({ fetchFn: mockFetch });
    expect(await checker.isCompromised(password)).toBe(false);
  });

  it('fails open on network error or non-2xx HTTP status', async () => {
    const onError = vi.fn();
    const failingFetch = vi.fn<typeof fetch>(async () => {
      throw new Error('network down');
    });
    const checkerErr = new HibpPasswordBreachChecker({
      fetchFn: failingFetch,
      onError,
    });
    expect(await checkerErr.isCompromised('irgendeine gute passphrase')).toBe(
      false,
    );
    expect(onError).toHaveBeenCalledTimes(1);

    const http503Fetch = vi.fn<typeof fetch>(
      async () => new Response('unavailable', { status: 503 }),
    );
    const checker503 = new HibpPasswordBreachChecker({
      fetchFn: http503Fetch,
      onError,
    });
    expect(await checker503.isCompromised('irgendeine gute passphrase')).toBe(
      false,
    );
    expect(onError).toHaveBeenCalledTimes(2);
  });
});
