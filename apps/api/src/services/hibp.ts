import { createHash } from 'node:crypto';

export interface PasswordBreachChecker {
  isCompromised(password: string): Promise<boolean>;
}

export class NoopPasswordBreachChecker implements PasswordBreachChecker {
  async isCompromised(): Promise<boolean> {
    return false;
  }
}

export interface HibpCheckerOptions {
  endpointBaseUrl?: string;
  timeoutMs?: number;
  fetchFn?: typeof fetch;
  onError?: (err: unknown) => void;
}

const DEFAULT_HIBP_ENDPOINT = 'https://api.pwnedpasswords.com/range';
const DEFAULT_TIMEOUT_MS = 2_500;

export function sha1UpperHex(input: string): string {
  return createHash('sha1').update(input, 'utf8').digest('hex').toUpperCase();
}

/**
 * Checks passwords against the Have I Been Pwned Pwned Passwords API using
 * k-anonymity (only the first 5 hex characters of the SHA-1 hash are sent).
 * Fails open on network errors, timeouts, or non-2xx responses.
 */
export class HibpPasswordBreachChecker implements PasswordBreachChecker {
  private readonly endpointBaseUrl: string;
  private readonly timeoutMs: number;
  private readonly fetchFn: typeof fetch;
  private readonly onError?: (err: unknown) => void;

  constructor(options: HibpCheckerOptions = {}) {
    this.endpointBaseUrl = (
      options.endpointBaseUrl ?? DEFAULT_HIBP_ENDPOINT
    ).replace(/\/+$/, '');
    this.timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS;
    this.fetchFn = options.fetchFn ?? fetch;
    this.onError = options.onError;
  }

  async isCompromised(password: string): Promise<boolean> {
    const hash = sha1UpperHex(password);
    const prefix = hash.slice(0, 5);
    const suffix = hash.slice(5);

    try {
      const response = await this.fetchFn(
        `${this.endpointBaseUrl}/${prefix}`,
        {
          method: 'GET',
          headers: {
            'Add-Padding': 'true',
            'User-Agent': 'Pitcheetah-API',
          },
          signal: AbortSignal.timeout(this.timeoutMs),
        },
      );

      if (!response.ok) {
        this.onError?.(
          new Error(`HIBP returned HTTP ${response.status} for prefix ${prefix}`),
        );
        return false;
      }

      const text = await response.text();
      for (const rawLine of text.split(/\r?\n/)) {
        const line = rawLine.trim();
        if (!line) continue;
        const colonIdx = line.indexOf(':');
        if (colonIdx <= 0) continue;
        const candidateSuffix = line.slice(0, colonIdx).trim().toUpperCase();
        if (candidateSuffix !== suffix) continue;
        const count = Number.parseInt(line.slice(colonIdx + 1).trim(), 10);
        return Number.isFinite(count) && count > 0;
      }
      return false;
    } catch (err) {
      this.onError?.(err);
      return false;
    }
  }
}
