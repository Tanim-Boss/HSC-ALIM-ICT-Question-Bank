import { describe, expect, it } from 'vitest';

import {
  parsePersistentRateLimitConfig,
  PERSISTENT_RATE_LIMIT_ENV,
} from '@/server/shared/persistent-rate-limit-config';

const VALID_ENV: Record<string, string> = {
  DATABASE_URL: 'postgresql://local:test@localhost:5432/ict_atlas_test',
  [PERSISTENT_RATE_LIMIT_ENV.keySecret]: 'x'.repeat(48),
  [PERSISTENT_RATE_LIMIT_ENV.ipLimit]: '9',
  [PERSISTENT_RATE_LIMIT_ENV.ipWindowMs]: '30000',
  [PERSISTENT_RATE_LIMIT_ENV.actorLimit]: '12',
  [PERSISTENT_RATE_LIMIT_ENV.actorWindowMs]: '60000',
  [PERSISTENT_RATE_LIMIT_ENV.statementTimeoutMs]: '1500',
  [PERSISTENT_RATE_LIMIT_ENV.cleanupBatchSize]: '17',
};

describe('persistent rate-limit configuration', () => {
  it('parses separate IP and actor policies without adding defaults', () => {
    const result = parsePersistentRateLimitConfig(VALID_ENV);
    expect(result).toEqual({
      ok: true,
      config: {
        keySecret: 'x'.repeat(48),
        statementTimeoutMs: 1500,
        cleanupBatchSize: 17,
        ip: { limit: 9, windowMs: 30000 },
        actor: { limit: 12, windowMs: 60000 },
      },
    });
  });

  it('accepts the largest PostgreSQL int32 statement timeout', () => {
    const result = parsePersistentRateLimitConfig({
      ...VALID_ENV,
      [PERSISTENT_RATE_LIMIT_ENV.statementTimeoutMs]: '2147483647',
    });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.config.statementTimeoutMs).toBe(2_147_483_647);
  });

  it('rejects statement timeouts above the int32 range and above the safe-integer range', () => {
    for (const value of ['2147483648', '4294967295', '9007199254740991']) {
      const result = parsePersistentRateLimitConfig({
        ...VALID_ENV,
        [PERSISTENT_RATE_LIMIT_ENV.statementTimeoutMs]: value,
      });
      expect(result.ok).toBe(false);
    }
  });

  it('rejects a missing store/configuration without manufacturing policy values', () => {
    const result = parsePersistentRateLimitConfig({});
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.issues).toHaveLength(8);
  });

  it.each([
    [PERSISTENT_RATE_LIMIT_ENV.keySecret, 'short'],
    [PERSISTENT_RATE_LIMIT_ENV.ipLimit, '0'],
    [PERSISTENT_RATE_LIMIT_ENV.ipLimit, '1.5'],
    [PERSISTENT_RATE_LIMIT_ENV.ipWindowMs, '-1'],
    [PERSISTENT_RATE_LIMIT_ENV.actorLimit, '1e3'],
    [PERSISTENT_RATE_LIMIT_ENV.actorWindowMs, ''],
    [PERSISTENT_RATE_LIMIT_ENV.statementTimeoutMs, '2147483648'],
    [PERSISTENT_RATE_LIMIT_ENV.cleanupBatchSize, '0'],
  ])('rejects invalid %s configuration (%j)', (name, value) => {
    const result = parsePersistentRateLimitConfig({ ...VALID_ENV, [name]: value });
    expect(result.ok).toBe(false);
  });

  it('freezes a valid parsed configuration and its separate policies', () => {
    const result = parsePersistentRateLimitConfig(VALID_ENV);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(Object.isFrozen(result.config)).toBe(true);
    expect(Object.isFrozen(result.config.ip)).toBe(true);
    expect(Object.isFrozen(result.config.actor)).toBe(true);
  });
});
