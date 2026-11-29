/**
 * Shared fixtures for the Phase 04J staff write transport tests.
 *
 * These helpers exist so each test states its OWN input and never depends on a
 * default that could quietly make an assertion vacuous:
 *
 *   · `testConfig()` is a CONTROLLED fixture (a made-up origin, host, ceiling and
 *     proxy hop count). It is not, and must never become, a production default —
 *     the application reads these from explicit configuration and fails closed
 *     when it cannot.
 *   · `writeHeaders()` starts from a request that satisfies every Stage A check,
 *     so a test that changes one header is testing exactly that header.
 *   · `trackedBody()` records how many chunks were delivered and whether the
 *     stream was cancelled, which is how "not buffered" and "not read" are
 *     proved rather than asserted.
 *   · `fakeLimiter()` records the exact key each call spent a unit against.
 */

import type { StaffWriteRequest } from '@/server/questions/write-api/guard';
import type { HeaderSource } from '@/server/questions/write-api/metadata';
import type { StaffWriteTransportConfig } from '@/server/questions/write-api/transport-config';
import type {
  RateLimitAttempt,
  RateLimitDecision,
  RateLimiterPort,
} from '@/server/shared/rate-limit';

export const TRUSTED_ORIGIN = 'https://atlas.test';
export const TRUSTED_HOST = 'atlas.test';
export const CLIENT_IP = '203.0.113.9';

/** A controlled test configuration. Never a production value. */
export function testConfig(
  overrides: Partial<StaffWriteTransportConfig> = {},
): StaffWriteTransportConfig {
  return {
    trustedOrigins: [TRUSTED_ORIGIN],
    trustedHosts: [TRUSTED_HOST],
    maxBodyBytes: 64,
    trustedProxyHops: 1,
    ...overrides,
  };
}

/**
 * A request whose headers pass Stage A by default.
 *
 * `null` deletes a header (to test "missing"); a repeated `append` is deliberate
 * in the duplicate-header tests.
 */
export function writeHeaders(overrides: Record<string, string | null> = {}): Headers {
  const headers = new Headers();
  headers.set('host', TRUSTED_HOST);
  headers.set('origin', TRUSTED_ORIGIN);
  headers.set('sec-fetch-site', 'same-origin');
  headers.set('content-type', 'application/json');
  headers.set('x-forwarded-for', CLIENT_IP);

  for (const [name, value] of Object.entries(overrides)) {
    if (value === null) headers.delete(name);
    else headers.set(name, value);
  }
  return headers;
}

const encoder = new TextEncoder();

export interface TrackedBody {
  readonly stream: ReadableStream<Uint8Array>;
  /** How many chunks were handed to the reader (NOT how many were read). */
  readonly stats: { delivered: number; cancelled: boolean };
}

/** A body built from string/byte chunks, with delivery and cancellation counted. */
export function trackedBody(chunks: readonly (string | Uint8Array)[]): TrackedBody {
  const encoded = chunks.map((chunk) =>
    typeof chunk === 'string' ? encoder.encode(chunk) : chunk,
  );
  const stats = { delivered: 0, cancelled: false };
  let index = 0;

  const stream = new ReadableStream<Uint8Array>({
    pull(controller) {
      if (index >= encoded.length) {
        controller.close();
        return;
      }
      const chunk = encoded[index] as Uint8Array;
      index += 1;
      stats.delivered += 1;
      controller.enqueue(chunk);
    },
    cancel() {
      stats.cancelled = true;
    },
  });

  return { stream, stats };
}

/** A body that throws if the guard ever touches it. Proves "not read". */
export function requestWithUntouchableBody(
  overrides: Partial<Omit<StaffWriteRequest, 'body'>> = {},
): StaffWriteRequest {
  return {
    method: 'POST',
    headers: writeHeaders(),
    ...overrides,
    get body(): never {
      throw new Error('Stage A/B must not read the request body');
    },
  };
}

/** A request that satisfies every transport check, carrying `chunks`. */
export function writeRequest(
  chunks: readonly (string | Uint8Array)[] = ['{"ok":true}'],
  overrides: Partial<Omit<StaffWriteRequest, 'body'>> = {},
): StaffWriteRequest & { readonly stats?: TrackedBody['stats'] } {
  const tracked = trackedBody(chunks);
  return {
    method: 'POST',
    headers: writeHeaders(),
    ...overrides,
    body: tracked.stream,
    stats: tracked.stats,
  } as StaffWriteRequest & { readonly stats?: TrackedBody['stats'] };
}

export interface FakeLimiter {
  readonly port: RateLimiterPort;
  readonly attempts: RateLimitAttempt[];
}

/** A limiter whose decision the test owns; records every key it was asked about. */
export function fakeLimiter(
  decide: (attempt: RateLimitAttempt) => RateLimitDecision | Promise<RateLimitDecision>,
): FakeLimiter {
  const attempts: RateLimitAttempt[] = [];
  return {
    attempts,
    port: {
      async consume(attempt) {
        attempts.push(attempt);
        return decide(attempt);
      },
    },
  };
}

/** A limiter that always allows. */
export function allowingLimiter(): FakeLimiter {
  return fakeLimiter(() => ({ outcome: 'allowed' }));
}

/** A limiter that always denies, optionally with a retry duration. */
export function denyingLimiter(retryAfterSeconds?: number): FakeLimiter {
  return fakeLimiter(() =>
    retryAfterSeconds === undefined
      ? { outcome: 'denied' }
      : { outcome: 'denied', retryAfterSeconds },
  );
}

/** A limiter whose adapter is down (throws). */
export function brokenLimiter(): FakeLimiter {
  return fakeLimiter(() => {
    throw new Error('limiter store unreachable: redis://user:secret@cache.internal');
  });
}

/** A `HeaderSource` over raw pairs, so multiplicity is explicit. */
export class PairHeaders implements HeaderSource {
  private readonly pairs: [string, string][];

  constructor(pairs: readonly (readonly [string, string])[]) {
    this.pairs = pairs.map(([name, value]) => [name, value]);
  }

  get(name: string): string | null {
    const lower = name.toLowerCase();
    const values = this.pairs.filter(([key]) => key.toLowerCase() === lower).map(([, v]) => v);
    if (values.length === 0) return null;
    // Matches how Node/undici fold repeated headers for a Route Handler.
    return values.join(', ');
  }
}
