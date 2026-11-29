import { createHmac, randomUUID } from 'node:crypto';

import { beforeAll, describe, expect, it } from 'vitest';

import type { Prisma } from '@/lib/generated/prisma/client';
import { getPrisma } from '@/lib/db';
import { DomainError } from '@/server/shared/errors';
import { enforceRateLimit, type RateLimiterPort } from '@/server/shared/rate-limit';
import { PostgresRateLimiter } from '@/server/shared/postgres-rate-limiter';
import { PrismaPostgresRateLimitCounterStore } from '@/server/shared/postgres-rate-limit-store';
import {
  staffWriteErrorResponse,
  staffWriteRejectionResponse,
  writeRejection,
} from '@/server/questions/write-api/errors';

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
    cleanupBatchSize?: number;
  } = {},
): PostgresRateLimiter {
  return new PostgresRateLimiter(
    {
      namespace: overrides.namespace ?? 'staff-write-ip',
      keySecret: KEY_SECRET,
      limit: overrides.limit ?? 7,
      windowMs: overrides.windowMs ?? 60_000,
      cleanupBatchSize: overrides.cleanupBatchSize ?? 16,
      statementTimeoutMs: overrides.statementTimeoutMs ?? 2_000,
    },
    store,
  );
}

function delay(milliseconds: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, milliseconds));
}

const scratchPrisma = getPrisma;

/** Poll the database clock until at least `minRemainingMs` of the current window remain. */
async function waitForFreshWindow(windowMs: number, minRemainingMs: number): Promise<void> {
  const deadline = Date.now() + windowMs + 10_000;
  for (;;) {
    const rows = await scratchPrisma().$queryRaw<Array<{ remaining_ms: number | string }>>`
      SELECT (EXTRACT(EPOCH FROM (bucket_end - clock_timestamp())) * 1000)::double precision AS remaining_ms
      FROM (
        SELECT to_timestamp(
          floor(extract(epoch FROM clock_timestamp()) * 1000 / ${windowMs}::numeric)
            * ${windowMs}::numeric / 1000
        ) + (${windowMs}::double precision * interval '1 millisecond') AS bucket_end
      ) b
    `;
    const remaining = Number(rows[0]?.remaining_ms ?? Number.NaN);
    if (remaining >= minRemainingMs) return;
    if (Date.now() > deadline) {
      throw new Error('timed out waiting for a window with enough time remaining');
    }
    await delay(25);
  }
}

interface FixedBucket {
  readonly windowStart: Date;
  readonly windowEnd: Date;
}

/** The bucket the counter SQL derives from a DB clock sample taken now. */
async function currentBucket(windowMs: number): Promise<FixedBucket> {
  const rows = await scratchPrisma().$queryRaw<Array<{ window_start: Date; window_end: Date }>>`
    SELECT window_start,
           window_start + (${windowMs}::double precision * interval '1 millisecond') AS window_end
    FROM (
      SELECT to_timestamp(
        floor(extract(epoch FROM clock_timestamp()) * 1000 / ${windowMs}::numeric)
        * ${windowMs}::numeric / 1000
      ) AS window_start
    ) b
  `;
  const row = rows[0];
  if (!row) throw new Error('no bucket row returned');
  return { windowStart: row.window_start, windowEnd: row.window_end };
}

function keyHashFor(namespace: Namespace, key: string): Buffer {
  return createHmac('sha256', KEY_SECRET)
    .update(namespace)
    .update('\0')
    .update(key, 'utf8')
    .digest();
}

/**
 * Seeds an uncommitted row in the current fixed window (count = seededCount) and
 * returns once the INSERT has completed inside an interactive transaction. The
 * transaction is held open by the caller until `sleepSeconds` has elapsed (or
 * an explicit gate is released); it then commits. Callers must wait for
 * `inserted` before starting the blocking consume, so the limiter transaction
 * is guaranteed to wait on this row's lock.
 */
function seedCounterInHeldTransaction(
  keyHash: Buffer,
  windowMs: number,
  bucket: FixedBucket,
  seededCount: number,
  sleepSeconds: number,
): { inserted: Promise<void>; committed: Promise<'committed'> } {
  let releaseInserted!: () => void;
  const inserted = new Promise<void>((resolve) => {
    releaseInserted = resolve;
  });
  const committed = getPrisma().$transaction(
    async (tx: Prisma.TransactionClient) => {
      await tx.$executeRaw`
        INSERT INTO rate_limit_counters (key_hash, window_ms, window_start, window_end, count)
        VALUES (${keyHash}, ${windowMs}::bigint, ${bucket.windowStart}, ${bucket.windowEnd}, ${seededCount})
        ON CONFLICT (key_hash, window_ms, window_start)
        DO UPDATE SET count = ${seededCount}, window_end = EXCLUDED.window_end
      `;
      releaseInserted();
      await tx.$executeRaw`SELECT pg_sleep(${Math.max(0.02, sleepSeconds)})`;
      return 'committed' as const;
    },
    { timeout: 15_000, maxWait: 5_000 },
  );
  return { inserted, committed };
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

  it('waits on a same-key row lock and, when the wait crosses the sampled window boundary, reports no stale Retry-After', async () => {
    const windowMs = 3_000;
    await waitForFreshWindow(windowMs, 1_200);
    const key = `lock-cross:${randomUUID()}`;
    const bucket = await currentBucket(windowMs);
    const remainingSeconds = (bucket.windowEnd.getTime() - Date.now()) / 1000;
    // Seed an uncommitted row at the full limit in this window, hold it past the
    // boundary, then commit — the limiter below will wait on this row's lock.
    const seed = seedCounterInHeldTransaction(
      keyHashFor('staff-write-ip', key),
      windowMs,
      bucket,
      1,
      remainingSeconds + 0.25,
    );
    await seed.inserted;

    const decisionPromise = limiter({
      limit: 1,
      windowMs,
      statementTimeoutMs: 10_000,
    }).consume({ key });
    const decision = await decisionPromise;
    await seed.committed;

    // Enforcement decision: count increments to 2 > limit -> denied. The bucket
    // follows the sampled database time, so the count stays in the sampled
    // (already expired) bucket and no new bucket appears.
    expect(decision).toEqual({ outcome: 'denied' });
    expect(decision).not.toHaveProperty('retryAfterSeconds');

    const keyHash = keyHashFor('staff-write-ip', key);
    const rows = await prisma.$queryRaw<Array<{ count: bigint; window_start: Date }>>`
      SELECT count, window_start FROM rate_limit_counters WHERE key_hash = ${keyHash}
    `;
    expect(rows).toHaveLength(1);
    expect(rows[0]?.count).toBe(2n);
    expect(rows[0]?.window_start.getTime()).toBe(bucket.windowStart.getTime());

    // Both relevant HTTP paths must project this denial WITHOUT Retry-After.
    const rejection = writeRejection(
      'limiter_denied',
      decision.outcome === 'denied' && decision.retryAfterSeconds !== undefined
        ? { retryAfterSeconds: decision.retryAfterSeconds }
        : undefined,
    );
    const stageBResponse = staffWriteRejectionResponse(rejection, 'test-request-id', '/test');
    expect(stageBResponse.status).toBe(429);
    expect(stageBResponse.headers.get('Retry-After')).toBeNull();

    const port: RateLimiterPort = { consume: async () => decision };
    let stageEError: unknown;
    try {
      await enforceRateLimit(port, { key: 'actor:test:question.publish' });
    } catch (error) {
      stageEError = error;
    }
    expect(stageEError).toBeInstanceOf(DomainError);
    expect((stageEError as DomainError).retryAfterSeconds).toBeUndefined();
    const stageEResponse = staffWriteErrorResponse(stageEError, 'test-request-id', '/test');
    expect(stageEResponse.status).toBe(429);
    expect(stageEResponse.headers.get('Retry-After')).toBeNull();
  }, 20_000);

  it('waits on a same-key row lock and, when the wait stays inside the window, reports truthful positive Retry-After on both paths', async () => {
    const windowMs = 5_000;
    await waitForFreshWindow(windowMs, 1_500);
    const key = `lock-within:${randomUUID()}`;
    const bucket = await currentBucket(windowMs);
    const seed = seedCounterInHeldTransaction(
      keyHashFor('staff-write-ip', key),
      windowMs,
      bucket,
      1,
      0.2,
    );
    await seed.inserted;

    const decision = await limiter({
      limit: 1,
      windowMs,
      statementTimeoutMs: 10_000,
    }).consume({ key });
    await seed.committed;

    expect(decision.outcome).toBe('denied');
    const retry = decision.outcome === 'denied' ? decision.retryAfterSeconds : undefined;
    expect(retry).toBeDefined();
    expect(Number.isSafeInteger(retry)).toBe(true);
    expect(retry).toBeGreaterThan(0);
    expect(retry).toBeLessThanOrEqual(Math.ceil(windowMs / 1000));

    const rejection = writeRejection(
      'limiter_denied',
      decision.outcome === 'denied' && decision.retryAfterSeconds !== undefined
        ? { retryAfterSeconds: decision.retryAfterSeconds }
        : undefined,
    );
    const stageBResponse = staffWriteRejectionResponse(rejection, 'test-request-id', '/test');
    expect(stageBResponse.status).toBe(429);
    expect(stageBResponse.headers.get('Retry-After')).toBe(String(retry));

    const port: RateLimiterPort = { consume: async () => decision };
    let stageEError: unknown;
    try {
      await enforceRateLimit(port, { key: 'actor:test:question.publish' });
    } catch (error) {
      stageEError = error;
    }
    expect(stageEError).toBeInstanceOf(DomainError);
    const stageEResponse = staffWriteErrorResponse(stageEError, 'test-request-id', '/test');
    expect(stageEResponse.status).toBe(429);
    expect(stageEResponse.headers.get('Retry-After')).toBe(String(retry));
  }, 20_000);

  it('charges the committed value of a delayed transaction, not a stale one', async () => {
    const windowMs = 5_000;
    await waitForFreshWindow(windowMs, 1_500);
    const key = `delayed:${randomUUID()}`;
    const bucket = await currentBucket(windowMs);
    const seed = seedCounterInHeldTransaction(
      keyHashFor('staff-write-ip', key),
      windowMs,
      bucket,
      5,
      0.25,
    );
    await seed.inserted;

    const decision = await limiter({
      limit: 10,
      windowMs,
      statementTimeoutMs: 10_000,
    }).consume({ key });
    await seed.committed;

    expect(decision).toEqual({ outcome: 'allowed' });
    const rows = await prisma.$queryRaw<Array<{ count: bigint }>>`
      SELECT count FROM rate_limit_counters WHERE key_hash = ${keyHashFor('staff-write-ip', key)}
    `;
    expect(rows[0]?.count).toBe(6n);
  }, 20_000);

  it('cleanup skips an expired row held by another transaction and does not wait', async () => {
    const expiredWindowStart = new Date(Date.now() - 20_000);
    const expiredWindowEnd = new Date(Date.now() - 10_000);
    const expiredKey = `expired:${randomUUID()}`;
    const expiredHash = keyHashFor('staff-write-ip', expiredKey);
    await prisma.$executeRaw`
      INSERT INTO rate_limit_counters (key_hash, window_ms, window_start, window_end, count)
      VALUES (${expiredHash}, 10_000, ${expiredWindowStart}, ${expiredWindowEnd}, 1)
    `;

    // Transaction A pins the expired row with a row lock and holds it open while
    // limiter B's cleanup (SKIP LOCKED) runs. B must not block, skip the locked
    // row, and the locked row must survive.
    let releaseHold!: () => void;
    let holdAcquired!: () => void;
    const holdGate = new Promise<void>((resolve) => {
      releaseHold = resolve;
    });
    const acquired = new Promise<void>((resolve) => {
      holdAcquired = resolve;
    });
    let holdTxError: unknown;
    const holdTx = prisma.$transaction(
      async (tx: Prisma.TransactionClient) => {
        try {
          await tx.$queryRawUnsafe(
            'SELECT 1 FROM rate_limit_counters WHERE key_hash = $1 FOR UPDATE',
            expiredHash,
          );
          holdAcquired();
        } catch (error) {
          holdTxError = error;
          throw error;
        }
        await holdGate;
        return 'released' as const;
      },
      { timeout: 15_000, maxWait: 5_000 },
    );
    const holdState = await Promise.race([
      acquired.then(() => 'acquired' as const),
      delay(9_000).then(() => 'hold-timeout' as const),
    ]);
    if (holdState !== 'acquired') {
      releaseHold();
      await holdTx.catch(() => undefined);
      throw new Error(
        `cleanup hold transaction did not acquire the row lock in time: ${String(
          (holdTxError as Error | undefined)?.message ?? 'no error captured',
        )}`,
      );
    }

    const race = await Promise.race([
      limiter({ cleanupBatchSize: 8, statementTimeoutMs: 10_000 }).consume({
        key: `cleanup-race:${randomUUID()}`,
      }),
      delay(5_000).then(() => 'blocked' as const),
    ]);
    releaseHold();
    await holdTx;

    expect(race).not.toBe('blocked');
    expect(race).toMatchObject({ outcome: 'allowed' });

    const remaining = await prisma.$queryRaw<Array<{ count: bigint }>>`
      SELECT count(*)::bigint AS count FROM rate_limit_counters WHERE key_hash = ${expiredHash}
    `;
    expect(remaining[0]?.count).toBe(1n);
  }, 20_000);
});
