import { createHmac, randomUUID } from 'node:crypto';

import { beforeAll, describe, expect, it } from 'vitest';

import type { Prisma } from '@/lib/generated/prisma/client';
import { getPrisma } from '@/lib/db';
import { PostgresRateLimiter } from '@/server/shared/postgres-rate-limiter';
import { PrismaPostgresRateLimitCounterStore } from '@/server/shared/postgres-rate-limit-store';

type Namespace = 'staff-write-ip' | 'staff-write-actor-action';

const DATABASE_URL = process.env.DATABASE_URL;
const hasDatabase = typeof DATABASE_URL === 'string' && DATABASE_URL.length > 0;
const describeDb = hasDatabase ? describe : describe.skip;

if (!hasDatabase) {
  console.warn('[04L] DATABASE_URL is not set — PostgreSQL rate-limiter tests were SKIPPED.');
}

const KEY_SECRET = 'integration-only-secret-not-for-production-000000000';
const store = new PrismaPostgresRateLimitCounterStore();

function limiter(
  overrides: {
    namespace?: Namespace;
    limit?: number;
    windowMs?: number;
    statementTimeoutMs?: number;
  } = {},
): PostgresRateLimiter {
  return new PostgresRateLimiter(
    {
      namespace: overrides.namespace ?? 'staff-write-ip',
      keySecret: KEY_SECRET,
      limit: overrides.limit ?? 7,
      windowMs: overrides.windowMs ?? 60_000,
      cleanupBatchSize: 16,
      statementTimeoutMs: overrides.statementTimeoutMs ?? 2_000,
    },
    store,
  );
}

function delay(milliseconds: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, milliseconds));
}

describeDb('Phase 04L — PostgreSQL persistent rate limiter', () => {
  const prisma = getPrisma();

  beforeAll(async () => {
    await prisma.$queryRaw`SELECT 1`;
  });

  it('migration creates the constrained, indexed, RLS-enabled server-only table', async () => {
    const catalog = await prisma.$queryRaw<
      Array<{
        rls_enabled: boolean;
        index_names: string[];
        check_names: string[];
      }>
    >`
      SELECT
        c.relrowsecurity AS rls_enabled,
        ARRAY(
          SELECT indexname::text FROM pg_indexes
          WHERE schemaname = 'public' AND tablename = 'rate_limit_counters'
          ORDER BY indexname
        ) AS index_names,
        ARRAY(
          SELECT conname::text FROM pg_constraint
          WHERE conrelid = 'public.rate_limit_counters'::regclass AND contype = 'c'
          ORDER BY conname
        ) AS check_names
      FROM pg_class c
      WHERE c.oid = 'public.rate_limit_counters'::regclass
    `;
    expect(catalog).toHaveLength(1);
    expect(catalog[0]?.rls_enabled).toBe(true);
    expect(catalog[0]?.index_names).toContain('pk_rate_limit_counters');
    expect(catalog[0]?.index_names).toContain('ix_rate_limit_counters_window_end');
    expect(catalog[0]?.check_names).toEqual([
      'ck_rate_limit_counters_count_positive',
      'ck_rate_limit_counters_key_hash_len',
      'ck_rate_limit_counters_window_bounds',
      'ck_rate_limit_counters_window_ms_positive',
    ]);
  });

  it('atomically permits exactly the configured number of simultaneous same-key requests', async () => {
    const key = `ip:${randomUUID()}`;
    const fixedWindow = limiter({ limit: 7 });
    const decisions = await Promise.all(
      Array.from({ length: 32 }, () => fixedWindow.consume({ key })),
    );

    expect(decisions.filter((decision) => decision.outcome === 'allowed')).toHaveLength(7);
    const denied = decisions.filter((decision) => decision.outcome === 'denied');
    expect(denied).toHaveLength(25);
    expect(
      denied.every(
        (decision) =>
          decision.outcome === 'denied' &&
          Number.isSafeInteger(decision.retryAfterSeconds) &&
          (decision.retryAfterSeconds ?? 0) > 0,
      ),
    ).toBe(true);
  });

  it('allows concurrent requests for different keys independently', async () => {
    const fixedWindow = limiter({ limit: 1 });
    const decisions = await Promise.all(
      Array.from({ length: 24 }, (_, index) =>
        fixedWindow.consume({ key: `ip:${randomUUID()}:${index}` }),
      ),
    );
    expect(decisions.every((decision) => decision.outcome === 'allowed')).toBe(true);
  });

  it('keeps IP and actor/action namespaces isolated, even for identical opaque keys', async () => {
    const key = `same-key:${randomUUID()}`;
    const ip = limiter({ namespace: 'staff-write-ip', limit: 1 });
    const actor = limiter({ namespace: 'staff-write-actor-action', limit: 1 });

    expect(await ip.consume({ key })).toEqual({ outcome: 'allowed' });
    expect(await actor.consume({ key })).toEqual({ outcome: 'allowed' });
    expect((await ip.consume({ key })).outcome).toBe('denied');
    expect((await actor.consume({ key })).outcome).toBe('denied');
  });

  it('persists counters across adapter instances (simulated application restart)', async () => {
    const key = `actor:${randomUUID()}:question.publish`;
    const firstInstance = limiter({ namespace: 'staff-write-actor-action', limit: 2 });
    const restartedInstance = limiter({ namespace: 'staff-write-actor-action', limit: 2 });

    expect(await firstInstance.consume({ key })).toEqual({ outcome: 'allowed' });
    expect(await restartedInstance.consume({ key })).toEqual({ outcome: 'allowed' });
    expect((await firstInstance.consume({ key })).outcome).toBe('denied');
  });

  it('starts a fresh bucket after expiry and removes expired rows in bounded cleanup', async () => {
    const key = `ip:expiry:${randomUUID()}`;
    const shortWindowMs = 250;
    const fixedWindow = limiter({ limit: 1, windowMs: shortWindowMs });
    const keyHash = createHmac('sha256', KEY_SECRET)
      .update('staff-write-ip')
      .update('\0')
      .update(key, 'utf8')
      .digest();

    expect(await fixedWindow.consume({ key })).toEqual({ outcome: 'allowed' });
    await delay(shortWindowMs + 300);
    expect(await fixedWindow.consume({ key })).toEqual({ outcome: 'allowed' });

    const rows = await prisma.$queryRaw<Array<{ count: bigint }>>`
      SELECT count(*)::bigint AS count
      FROM rate_limit_counters
      WHERE key_hash = ${keyHash}
    `;
    expect(rows[0]?.count).toBe(1n);
  });

  it('fails closed on a real PostgreSQL lock timeout', async () => {
    const uniqueKey = `timeout:${randomUUID()}`;
    const result = await prisma.$transaction(
      async (transaction: Prisma.TransactionClient) => {
        await transaction.$executeRaw`LOCK TABLE rate_limit_counters IN ACCESS EXCLUSIVE MODE`;
        return limiter({ statementTimeoutMs: 75 }).consume({ key: uniqueKey });
      },
      { maxWait: 5_000, timeout: 10_000 },
    );

    expect(result).toEqual({ outcome: 'unavailable' });
  });

  it('consumes under the maximum accepted int32 statement timeout on the real path', async () => {
    // The parser accepts PostgreSQL's int32-millisecond statement_timeout. The
    // Prisma transaction timeout derived from it must stay inside Node's
    // 32-bit signed setTimeout ceiling, otherwise Node clamps the delay to
    // 1 ms and the transaction closes almost immediately. This runs one cheap
    // consume against the real table — it does not wait anywhere near the
    // configured duration.
    const key = `max-timeout:${randomUUID()}`;
    const fixedWindow = limiter({ limit: 1, statementTimeoutMs: 2_147_483_647 });

    expect(await fixedWindow.consume({ key })).toEqual({ outcome: 'allowed' });
  });
});
