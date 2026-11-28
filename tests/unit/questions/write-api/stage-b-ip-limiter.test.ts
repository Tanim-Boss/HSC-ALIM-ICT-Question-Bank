/**
 * Phase 04J — Stage B, the pre-authentication IP limiter.
 *
 * What is proved here:
 *   · the limiter is consulted with a server-composed `ip:<address>` key;
 *   · allow continues, deny is 429 (with a Retry-After only when truthful), and
 *     an outage is a fail-closed 503 — never a 500 and never a silent allow;
 *   · no trusted client address (no proxy configuration, missing/short/invalid
 *     chain) refuses the write before the limiter is consulted at all;
 *   · the body is not read before the limiter decides.
 */

import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('server-only', () => ({}));

import { guardStaffWriteRequest } from '@/server/questions/write-api/guard';
import type { WriteRejection } from '@/server/questions/write-api/errors';
import type { RateLimiterPort } from '@/server/shared/rate-limit';

import {
  CLIENT_IP,
  allowingLimiter,
  brokenLimiter,
  denyingLimiter,
  fakeLimiter,
  requestWithUntouchableBody,
  testConfig,
  writeHeaders,
  writeRequest,
} from './harness';

function rejectionOf(result: Awaited<ReturnType<typeof guardStaffWriteRequest>>): WriteRejection {
  if (result.ok) throw new Error('expected a rejection, got an acceptance');
  return result.rejection;
}

describe('Phase 04J — Stage B: limiter decisions', () => {
  it('allows a request within budget and reports the key it spent', async () => {
    const limiter = allowingLimiter();
    const result = await guardStaffWriteRequest(writeRequest(), {
      config: testConfig(),
      ipLimiter: limiter.port,
    });

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.clientIp).toBe(CLIENT_IP);
    expect(result.json).toEqual({ ok: true });
    // The composed key is not part of the success value: key material stays with
    // the limiter call, so it cannot be serialized downstream by accident.
    expect(result).not.toHaveProperty('clientRateLimitKey');

    expect(limiter.attempts).toEqual([{ key: `ip:${CLIENT_IP}` }]);
  });

  it('denies with RATE_LIMITED / 429 and a truthful Retry-After', async () => {
    const limiter = denyingLimiter(30);
    const result = await guardStaffWriteRequest(writeRequest(), {
      config: testConfig(),
      ipLimiter: limiter.port,
    });

    expect(rejectionOf(result)).toMatchObject({
      code: 'RATE_LIMITED',
      status: 429,
      reason: 'limiter_denied',
      retryAfterSeconds: 30,
    });
    expect(limiter.attempts).toHaveLength(1);
  });

  it.each([undefined, 0, -5, 1.5, Number.NaN, Number.POSITIVE_INFINITY])(
    'omits the retry duration when the limiter supplies %j',
    async (value) => {
      const limiter = fakeLimiter(() => ({ outcome: 'denied', retryAfterSeconds: value }));
      const result = await guardStaffWriteRequest(writeRequest(), {
        config: testConfig(),
        ipLimiter: limiter.port,
      });
      const rejection = rejectionOf(result);
      expect(rejection.code).toBe('RATE_LIMITED');
      expect(rejection.retryAfterSeconds).toBeUndefined();
    },
  );

  it('fails closed when the limiter adapter throws', async () => {
    const result = await guardStaffWriteRequest(writeRequest(), {
      config: testConfig(),
      ipLimiter: brokenLimiter().port,
    });

    const rejection = rejectionOf(result);
    expect(rejection).toMatchObject({
      code: 'RATE_LIMIT_UNAVAILABLE',
      status: 503,
      reason: 'limiter_unavailable',
    });
    // The adapter's own text (and its credentials) never reaches the caller.
    expect(rejection.message).not.toMatch(/redis|secret|cache\.internal/);
  });

  it.each([{ outcome: 'maybe' }, {}, null, 'allowed', 42])(
    'fails closed on the malformed decision %j',
    async (decision) => {
      const port: RateLimiterPort = {
        consume: async () => decision as never,
      };
      const result = await guardStaffWriteRequest(writeRequest(), {
        config: testConfig(),
        ipLimiter: port,
      });
      expect(rejectionOf(result).code).toBe('RATE_LIMIT_UNAVAILABLE');
    },
  );

  it('treats a denial with an unusable duration as a denial without Retry-After', async () => {
    const port: RateLimiterPort = {
      consume: async () => ({ outcome: 'denied', retryAfterSeconds: '30' }) as never,
    };
    const result = await guardStaffWriteRequest(writeRequest(), {
      config: testConfig(),
      ipLimiter: port,
    });
    const rejection = rejectionOf(result);
    expect(rejection.code).toBe('RATE_LIMITED');
    expect(rejection.retryAfterSeconds).toBeUndefined();
  });

  it('fails closed when no limiter is composed at all', async () => {
    const result = await guardStaffWriteRequest(writeRequest(), { config: testConfig() });
    expect(rejectionOf(result)).toMatchObject({
      code: 'RATE_LIMIT_UNAVAILABLE',
      status: 503,
      reason: 'limiter_unavailable',
    });
  });

  it('does not read the body when the limiter denies', async () => {
    const result = await guardStaffWriteRequest(requestWithUntouchableBody(), {
      config: testConfig(),
      ipLimiter: denyingLimiter().port,
    });
    expect(rejectionOf(result).code).toBe('RATE_LIMITED');
  });

  it('does not read the body when the limiter is unavailable', async () => {
    const result = await guardStaffWriteRequest(requestWithUntouchableBody(), {
      config: testConfig(),
      ipLimiter: brokenLimiter().port,
    });
    expect(rejectionOf(result).code).toBe('RATE_LIMIT_UNAVAILABLE');
  });
});

describe('Phase 04J — Stage B: trusted client address is mandatory', () => {
  it('refuses when no trusted-proxy configuration exists, without consulting the limiter', async () => {
    const limiter = allowingLimiter();
    const result = await guardStaffWriteRequest(requestWithUntouchableBody(), {
      config: testConfig({ trustedProxyHops: undefined }),
      ipLimiter: limiter.port,
    });

    expect(rejectionOf(result)).toMatchObject({
      code: 'RATE_LIMIT_UNAVAILABLE',
      status: 503,
      reason: 'proxy_unconfigured',
    });
    expect(limiter.attempts).toHaveLength(0);
  });

  it('refuses a missing X-Forwarded-For, without consulting the limiter', async () => {
    const limiter = allowingLimiter();
    const result = await guardStaffWriteRequest(
      requestWithUntouchableBody({ headers: writeHeaders({ 'x-forwarded-for': null }) }),
      { config: testConfig(), ipLimiter: limiter.port },
    );

    expect(rejectionOf(result).reason).toBe('client_ip_missing');
    expect(limiter.attempts).toHaveLength(0);
  });

  it('refuses a chain shorter than the trusted hop count', async () => {
    const limiter = allowingLimiter();
    const result = await guardStaffWriteRequest(
      requestWithUntouchableBody({ headers: writeHeaders() }),
      { config: testConfig({ trustedProxyHops: 2 }), ipLimiter: limiter.port },
    );

    expect(rejectionOf(result).reason).toBe('client_ip_chain_too_short');
    expect(limiter.attempts).toHaveLength(0);
  });

  it('refuses an unparseable trusted entry rather than keying on it', async () => {
    const limiter = allowingLimiter();
    const result = await guardStaffWriteRequest(
      requestWithUntouchableBody({
        headers: writeHeaders({ 'x-forwarded-for': '203.0.113.9, unknown' }),
      }),
      { config: testConfig(), ipLimiter: limiter.port },
    );

    expect(rejectionOf(result).reason).toBe('client_ip_invalid');
    expect(limiter.attempts).toHaveLength(0);
  });

  it('never uses the untrusted left-hand part of the chain as the key', async () => {
    const limiter = allowingLimiter();
    const result = await guardStaffWriteRequest(
      writeRequest(['{}'], {
        headers: writeHeaders({ 'x-forwarded-for': '10.0.0.1, 198.51.100.7, 203.0.113.9' }),
      }),
      { config: testConfig({ trustedProxyHops: 2 }), ipLimiter: limiter.port },
    );

    expect(result.ok).toBe(true);
    expect(limiter.attempts).toEqual([{ key: 'ip:198.51.100.7' }]);
  });
});

describe('Phase 04J — Stage B never runs after a Stage A refusal', () => {
  let limiter: ReturnType<typeof allowingLimiter>;

  beforeEach(() => {
    limiter = allowingLimiter();
  });

  it('does not consult the limiter when the Origin is untrusted', async () => {
    const result = await guardStaffWriteRequest(
      requestWithUntouchableBody({ headers: writeHeaders({ origin: 'https://evil.test' }) }),
      { config: testConfig(), ipLimiter: limiter.port },
    );

    expect(rejectionOf(result).code).toBe('UNTRUSTED_REQUEST');
    expect(limiter.attempts).toHaveLength(0);
  });

  it('does not consult the limiter when the Content-Type is wrong', async () => {
    const result = await guardStaffWriteRequest(
      requestWithUntouchableBody({ headers: writeHeaders({ 'content-type': 'text/plain' }) }),
      { config: testConfig(), ipLimiter: limiter.port },
    );

    expect(rejectionOf(result).code).toBe('INVALID_CONTENT_TYPE');
    expect(limiter.attempts).toHaveLength(0);
  });
});
