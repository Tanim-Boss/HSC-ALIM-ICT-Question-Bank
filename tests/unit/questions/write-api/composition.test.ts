import { describe, expect, it, vi } from 'vitest';

import { loadStaffWriteComposition } from '@/server/questions/write-api/composition';
import { PostgresRateLimiter } from '@/server/shared/postgres-rate-limiter';
import type { RateLimiterPort } from '@/server/shared/rate-limit';
import { PERSISTENT_RATE_LIMIT_ENV } from '@/server/shared/persistent-rate-limit-config';

vi.mock('server-only', () => ({}));
vi.mock('@/server/shared/postgres-rate-limit-store', () => ({
  PrismaPostgresRateLimitCounterStore: class PrismaPostgresRateLimitCounterStore {},
}));

const TRANSPORT_ENV: Record<string, string> = {
  STAFF_WRITE_TRUSTED_ORIGINS: 'https://atlas.test',
  STAFF_WRITE_TRUSTED_HOSTS: 'atlas.test',
  STAFF_WRITE_MAX_BODY_BYTES: '4096',
  STAFF_WRITE_TRUSTED_PROXY_HOPS: '1',
};

const PERSISTENT_ENV: Record<string, string> = {
  ...TRANSPORT_ENV,
  DATABASE_URL: 'postgresql://local:test@localhost:5432/ict_atlas_test',
  [PERSISTENT_RATE_LIMIT_ENV.keySecret]: 'c'.repeat(48),
  [PERSISTENT_RATE_LIMIT_ENV.ipLimit]: '8',
  [PERSISTENT_RATE_LIMIT_ENV.ipWindowMs]: '30000',
  [PERSISTENT_RATE_LIMIT_ENV.actorLimit]: '4',
  [PERSISTENT_RATE_LIMIT_ENV.actorWindowMs]: '60000',
  [PERSISTENT_RATE_LIMIT_ENV.statementTimeoutMs]: '1500',
  [PERSISTENT_RATE_LIMIT_ENV.cleanupBatchSize]: '12',
};

const fakeLimiter: RateLimiterPort = { consume: async () => ({ outcome: 'allowed' }) };

describe('Phase 04L composition', () => {
  it('keeps both production limiters absent when persistent-store config is missing', () => {
    const result = loadStaffWriteComposition({ env: TRANSPORT_ENV });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.composition.guard.ipLimiter).toBeUndefined();
    expect(result.composition.actorLimiter).toBeUndefined();
  });

  it('composes separate PostgreSQL adapter instances with validated policies', () => {
    const result = loadStaffWriteComposition({ env: PERSISTENT_ENV });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    const ipLimiter = result.composition.guard.ipLimiter;
    const actorLimiter = result.composition.actorLimiter;
    expect(ipLimiter).toBeInstanceOf(PostgresRateLimiter);
    expect(actorLimiter).toBeInstanceOf(PostgresRateLimiter);
    expect(ipLimiter).not.toBe(actorLimiter);
  });

  it.each([
    [PERSISTENT_RATE_LIMIT_ENV.ipLimit, '0'],
    [PERSISTENT_RATE_LIMIT_ENV.ipLimit, '1001'],
    [PERSISTENT_RATE_LIMIT_ENV.ipWindowMs, '999'],
    [PERSISTENT_RATE_LIMIT_ENV.ipWindowMs, '86400001'],
    [PERSISTENT_RATE_LIMIT_ENV.actorLimit, '1001'],
    [PERSISTENT_RATE_LIMIT_ENV.actorWindowMs, '86400001'],
    [PERSISTENT_RATE_LIMIT_ENV.statementTimeoutMs, '800'],
    [PERSISTENT_RATE_LIMIT_ENV.statementTimeoutMs, '5001'],
    [PERSISTENT_RATE_LIMIT_ENV.cleanupBatchSize, '51'],
    [PERSISTENT_RATE_LIMIT_ENV.ipLimit, '008'],
  ])(
    'fails closed (leaves both limiters absent) when %s is out of bounds or non-canonical (%j)',
    (key, value) => {
      const result = loadStaffWriteComposition({
        env: { ...PERSISTENT_ENV, [key]: value },
      });
      expect(result.ok).toBe(true);
      if (!result.ok) return;
      expect(result.composition.guard.ipLimiter).toBeUndefined();
      expect(result.composition.actorLimiter).toBeUndefined();
    },
  );

  it('does not fill a missing explicitly injected test port from production configuration', () => {
    const result = loadStaffWriteComposition({ env: PERSISTENT_ENV, ipLimiter: fakeLimiter });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.composition.guard.ipLimiter).toBe(fakeLimiter);
    expect(result.composition.actorLimiter).toBeUndefined();
  });
});
