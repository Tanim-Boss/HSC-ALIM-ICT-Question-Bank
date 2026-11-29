import { describe, expect, it, vi } from 'vitest';

import {
  PostgresRateLimiter,
  type AtomicRateLimitCounterInput,
  type AtomicRateLimitCounterResult,
  type AtomicRateLimitCounterStore,
  type PostgresRateLimiterConfig,
} from '@/server/shared/postgres-rate-limiter';

vi.mock('server-only', () => ({}));

const CONFIG: PostgresRateLimiterConfig = {
  namespace: 'staff-write-ip',
  keySecret: 'unit-test-secret-only-not-a-production-value-0000',
  limit: 2,
  windowMs: 60_000,
  cleanupBatchSize: 4,
  statementTimeoutMs: 100,
};

function stubStore(
  increment: (input: AtomicRateLimitCounterInput) => Promise<AtomicRateLimitCounterResult>,
): AtomicRateLimitCounterStore {
  return { increment };
}

describe('PostgresRateLimiter adapter contract', () => {
  it('allows requests below and exactly at the configured limit, then denies over it', async () => {
    let count = 0n;
    const store = stubStore(async () => ({ count: ++count, retryAfterSeconds: 23 }));
    const limiter = new PostgresRateLimiter(CONFIG, store);

    expect(await limiter.consume({ key: 'ip:203.0.113.7' })).toEqual({ outcome: 'allowed' });
    expect(await limiter.consume({ key: 'ip:203.0.113.7' })).toEqual({ outcome: 'allowed' });
    expect(await limiter.consume({ key: 'ip:203.0.113.7' })).toEqual({
      outcome: 'denied',
      retryAfterSeconds: 23,
    });
  });

  it('keeps IP and actor/action scopes separate without parsing the opaque key', async () => {
    const hashes: Buffer[] = [];
    const store = stubStore(async (input) => {
      hashes.push(input.keyHash);
      return { count: 1n };
    });
    const ipLimiter = new PostgresRateLimiter(CONFIG, store);
    const actorLimiter = new PostgresRateLimiter(
      { ...CONFIG, namespace: 'staff-write-actor-action' },
      store,
    );

    await ipLimiter.consume({ key: 'same-opaque-value' });
    await actorLimiter.consume({ key: 'same-opaque-value' });
    expect(hashes[0]).toHaveLength(32);
    expect(hashes[1]).toHaveLength(32);
    expect(hashes[0]).not.toEqual(hashes[1]);
  });

  it('returns a denial without Retry-After when the store has no reliable reset duration', async () => {
    const limiter = new PostgresRateLimiter(
      CONFIG,
      stubStore(async () => ({ count: 3n, retryAfterSeconds: 0 })),
    );
    expect(await limiter.consume({ key: 'actor:user-id:question.publish' })).toEqual({
      outcome: 'denied',
    });
  });

  it('fails closed on a database error or timeout; it does not keep an in-memory count', async () => {
    const increment = vi.fn(async () => {
      throw new Error('database statement timeout');
    });
    const limiter = new PostgresRateLimiter(CONFIG, stubStore(increment));

    expect(await limiter.consume({ key: 'ip:203.0.113.8' })).toEqual({ outcome: 'unavailable' });
    expect(await limiter.consume({ key: 'ip:203.0.113.8' })).toEqual({ outcome: 'unavailable' });
    expect(increment).toHaveBeenCalledTimes(2);
  });

  it('fails closed on invalid adapter configuration and unbounded input keys', async () => {
    const increment = vi.fn(async () => ({ count: 1n }));
    const store = stubStore(increment);
    const invalidLimiter = new PostgresRateLimiter({ ...CONFIG, limit: 0 }, store);
    const configuredLimiter = new PostgresRateLimiter(CONFIG, store);

    expect(await invalidLimiter.consume({ key: 'valid' })).toEqual({ outcome: 'unavailable' });
    expect(await configuredLimiter.consume({ key: 'x'.repeat(513) })).toEqual({
      outcome: 'unavailable',
    });
    expect(increment).not.toHaveBeenCalled();
  });
});
