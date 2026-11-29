import { createHmac, randomUUID } from 'node:crypto';

import { beforeAll, describe, expect, it } from 'vitest';

import type { Prisma } from '@/lib/generated/prisma/client';
import { getPrisma } from '@/lib/db';
import { DomainError } from '@/server/shared/errors';
import {
  enforceRateLimit,
  type RateLimitDecision,
  type RateLimiterPort,
} from '@/server/shared/rate-limit';
import { PostgresRateLimiter } from '@/server/shared/postgres-rate-limiter';
import { PrismaPostgresRateLimitCounterStore } from '@/server/shared/postgres-rate-limit-store';
import {
  staffWriteErrorResponse,
  staffWriteRejectionResponse,
  writeRejection,
} from '@/server/questions/write-api/errors';
import { loadStaffWriteComposition } from '@/server/questions/write-api/composition';
import { guardStaffWriteRequest } from '@/server/questions/write-api/guard';
import { STAFF_WRITE_ENV } from '@/server/questions/write-api/transport-config';
import { PERSISTENT_RATE_LIMIT_ENV } from '@/server/shared/persistent-rate-limit-config';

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

  it('consumes the maximum approved 24-hour window and bounds denied Retry-After within the window duration', async () => {
    const windowMs = 86_400_000;
    const maxRetrySeconds = windowMs / 1_000;
    await waitForFreshWindow(windowMs, 5_000);

    const key = `ip:max-window:${randomUUID()}`;
    const keyHash = keyHashFor('staff-write-ip', key);
    const fixedWindow = limiter({
      limit: 1,
      windowMs,
      statementTimeoutMs: 5_000,
      cleanupBatchSize: 50,
    });

    try {
      expect(await fixedWindow.consume({ key })).toEqual({ outcome: 'allowed' });

      const rows = await prisma.$queryRaw<
        Array<{ window_ms: bigint; window_start: Date; window_end: Date; count: bigint }>
      >`
        SELECT window_ms, window_start, window_end, count
        FROM rate_limit_counters
        WHERE key_hash = ${keyHash}
      `;
      expect(rows).toHaveLength(1);
      const row = rows[0];
      expect(row).toBeDefined();
      if (!row) return;
      expect(row.window_ms).toBe(86_400_000n);
      expect(row.count).toBe(1n);
      expect(row.window_end.getTime() - row.window_start.getTime()).toBe(windowMs);

      const denied = await fixedWindow.consume({ key });
      expect(denied.outcome).toBe('denied');
      const retry = denied.outcome === 'denied' ? denied.retryAfterSeconds : undefined;
      expect(retry).toBeDefined();
      if (retry === undefined) return;
      expect(Number.isSafeInteger(retry)).toBe(true);
      expect(retry).toBeGreaterThan(0);
      expect(retry).toBeLessThanOrEqual(maxRetrySeconds);

      const stageBResponse = staffWriteRejectionResponse(
        writeRejection('limiter_denied', { retryAfterSeconds: retry }),
        'test-request-id',
        '/test',
      );
      expect(stageBResponse.status).toBe(429);
      const stageBRetry = Number(stageBResponse.headers.get('Retry-After'));
      expect(stageBRetry).toBe(retry);
      expect(stageBRetry).toBeLessThanOrEqual(maxRetrySeconds);

      const port: RateLimiterPort = { consume: async () => denied };
      let stageEError: unknown;
      try {
        await enforceRateLimit(port, { key: 'actor:test:question.publish' });
      } catch (error) {
        stageEError = error;
      }
      expect(stageEError).toBeInstanceOf(DomainError);
      const stageEResponse = staffWriteErrorResponse(stageEError, 'test-request-id', '/test');
      expect(stageEResponse.status).toBe(429);
      const stageERetry = Number(stageEResponse.headers.get('Retry-After'));
      expect(stageERetry).toBe(retry);
      expect(stageERetry).toBeLessThanOrEqual(maxRetrySeconds);
    } finally {
      await prisma.$executeRaw`DELETE FROM rate_limit_counters WHERE key_hash = ${keyHash}`;
    }
  }, 20_000);

  it('enforces the minimum approved 1-second window accurately across its boundary', async () => {
    const windowMs = 1_000;
    await waitForFreshWindow(windowMs, 800);

    const key = `ip:min-window:${randomUUID()}`;
    const keyHash = keyHashFor('staff-write-ip', key);
    const fixedWindow = limiter({
      limit: 1,
      windowMs,
      statementTimeoutMs: 2_000,
      cleanupBatchSize: 50,
    });

    try {
      expect(await fixedWindow.consume({ key })).toEqual({ outcome: 'allowed' });

      const denied = await fixedWindow.consume({ key });
      expect(denied).toEqual({ outcome: 'denied', retryAfterSeconds: 1 });

      const firstRows = await prisma.$queryRaw<
        Array<{ window_ms: bigint; window_start: Date; window_end: Date; count: bigint }>
      >`
        SELECT window_ms, window_start, window_end, count
        FROM rate_limit_counters
        WHERE key_hash = ${keyHash}
      `;
      expect(firstRows).toHaveLength(1);
      const firstRow = firstRows[0];
      expect(firstRow).toBeDefined();
      if (!firstRow) return;
      expect(firstRow.window_ms).toBe(1_000n);
      expect(firstRow.count).toBe(2n);
      expect(firstRow.window_end.getTime() - firstRow.window_start.getTime()).toBe(windowMs);

      for (;;) {
        const clockRows = await prisma.$queryRaw<Array<{ past: boolean }>>`
          SELECT clock_timestamp() > (${firstRow.window_end.toISOString()}::timestamptz(3) + interval '25 milliseconds') AS past
        `;
        if (clockRows[0]?.past) break;
        await delay(25);
      }

      expect(await fixedWindow.consume({ key })).toEqual({ outcome: 'allowed' });

      const nextRows = await prisma.$queryRaw<Array<{ window_start: Date; count: bigint }>>`
        SELECT window_start, count
        FROM rate_limit_counters
        WHERE key_hash = ${keyHash}
        ORDER BY window_start
      `;
      expect(nextRows).toHaveLength(1);
      expect(nextRows[0]?.count).toBe(1n);
      expect(nextRows[0]?.window_start.getTime()).toBeGreaterThan(firstRow.window_start.getTime());
    } finally {
      await prisma.$executeRaw`DELETE FROM rate_limit_counters WHERE key_hash = ${keyHash}`;
    }
  }, 15_000);

  it('handles the maximum approved cleanup batch of 50 while remaining bounded and skipping locked rows', async () => {
    const runId = randomUUID();
    const baseEpochMs = Date.UTC(2000, 0, 1, 0, 0, 0);
    const expiredHashes = Array.from({ length: 65 }, (_, index) =>
      keyHashFor('staff-write-ip', `batch50:${runId}:expired:${index}`),
    );
    const expiredHexes = expiredHashes.map((hash) => hash.toString('hex'));
    const windowStarts = expiredHashes.map((_, index) =>
      new Date(baseEpochMs + index * 1_000).toISOString(),
    );
    const windowEnds = expiredHashes.map((_, index) =>
      new Date(baseEpochMs + (index + 1) * 1_000).toISOString(),
    );
    const activeKey = `batch50:${runId}:active`;
    const activeHash = keyHashFor('staff-write-ip', activeKey);
    const allHexes = [...expiredHexes, activeHash.toString('hex')];

    const batchLimiter = limiter({
      limit: 5,
      windowMs: 60_000,
      statementTimeoutMs: 5_000,
      cleanupBatchSize: 50,
    });

    try {
      await prisma.$executeRawUnsafe(
        `
        INSERT INTO rate_limit_counters (key_hash, window_ms, window_start, window_end, count)
        SELECT decode(h, 'hex'), 1000, ws::timestamptz(3), we::timestamptz(3), 1
        FROM UNNEST($1::text[], $2::text[], $3::text[]) AS t(h, ws, we)
        `,
        expiredHexes,
        windowStarts,
        windowEnds,
      );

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
              expiredHashes[0],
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

      try {
        const holdState = await Promise.race([
          acquired.then(() => 'acquired' as const),
          delay(9_000).then(() => 'hold-timeout' as const),
        ]);
        if (holdState !== 'acquired') {
          throw new Error(
            `batch-50 hold transaction did not acquire the row lock in time: ${String(
              (holdTxError as Error | undefined)?.message ?? 'no error captured',
            )}`,
          );
        }

        const pass1 = await Promise.race([
          batchLimiter.consume({ key: activeKey }),
          delay(4_500).then(() => 'blocked' as const),
        ]);
        expect(pass1).toEqual({ outcome: 'allowed' });
      } finally {
        releaseHold();
        await holdTx;
      }

      const afterPass1 = await prisma.$queryRawUnsafe<Array<{ hex: string }>>(
        `SELECT encode(key_hash, 'hex') AS hex FROM rate_limit_counters WHERE encode(key_hash, 'hex') = ANY($1::text[])`,
        expiredHexes,
      );
      const survivingSet1 = new Set(afterPass1.map((row: { hex: string }) => row.hex));
      // Locked index 0 (skipped by SKIP LOCKED) + indices 51..64 (outside LIMIT 50) = 15 rows.
      expect(survivingSet1.size).toBe(15);
      expect(survivingSet1.has(expiredHexes[0] ?? '')).toBe(true);
      for (let index = 1; index <= 50; index += 1) {
        expect(survivingSet1.has(expiredHexes[index] ?? '')).toBe(false);
      }
      for (let index = 51; index < 65; index += 1) {
        expect(survivingSet1.has(expiredHexes[index] ?? '')).toBe(true);
      }

      const activeRows = await prisma.$queryRaw<Array<{ count: bigint }>>`
        SELECT count FROM rate_limit_counters WHERE key_hash = ${activeHash}
      `;
      expect(activeRows).toHaveLength(1);
      expect(activeRows[0]?.count).toBe(1n);

      expect(await batchLimiter.consume({ key: activeKey })).toEqual({ outcome: 'allowed' });
      const afterPass2 = await prisma.$queryRawUnsafe<Array<{ count: bigint }>>(
        `SELECT count(*)::bigint AS count FROM rate_limit_counters WHERE encode(key_hash, 'hex') = ANY($1::text[])`,
        expiredHexes,
      );
      expect(afterPass2[0]?.count).toBe(0n);
    } finally {
      await prisma.$executeRawUnsafe(
        `DELETE FROM rate_limit_counters WHERE encode(key_hash, 'hex') = ANY($1::text[])`,
        allHexes,
      );
    }
  }, 25_000);

  it('fails closed on a cleanup statement timeout/transaction abort without deleting expired rows or allowing writes', async () => {
    const runId = randomUUID();
    const expiredKey = `cleanup-abort:expired:${runId}`;
    const expiredHash = keyHashFor('staff-write-ip', expiredKey);
    const writeKey = `cleanup-abort:write:${runId}`;
    const writeHash = keyHashFor('staff-write-ip', writeKey);
    const expiredStart = new Date(Date.UTC(2000, 0, 1, 0, 0, 0));
    const expiredEnd = new Date(Date.UTC(2000, 0, 1, 0, 0, 1));

    try {
      await prisma.$executeRaw`
        INSERT INTO rate_limit_counters (key_hash, window_ms, window_start, window_end, count)
        VALUES (${expiredHash}, 1000, ${expiredStart}, ${expiredEnd}, 1)
      `;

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
            await tx.$executeRaw`LOCK TABLE rate_limit_counters IN EXCLUSIVE MODE`;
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

      let decision: RateLimitDecision | undefined;
      try {
        const holdState = await Promise.race([
          acquired.then(() => 'acquired' as const),
          delay(9_000).then(() => 'hold-timeout' as const),
        ]);
        if (holdState !== 'acquired') {
          throw new Error(
            `lock hold transaction did not acquire EXCLUSIVE lock in time: ${String(
              (holdTxError as Error | undefined)?.message ?? 'no error captured',
            )}`,
          );
        }

        decision = await limiter({
          limit: 10,
          windowMs: 60_000,
          statementTimeoutMs: 1_000,
          cleanupBatchSize: 50,
        }).consume({ key: writeKey });
      } finally {
        releaseHold();
        await holdTx;
      }

      expect(decision).toEqual({ outcome: 'unavailable' });
      if (decision === undefined) return;
      const lockedDecision = decision;

      const stageBResponse = staffWriteRejectionResponse(
        writeRejection('limiter_unavailable'),
        'test-request-id',
        '/test',
      );
      expect(stageBResponse.status).toBe(503);

      let stageEError: unknown;
      try {
        await enforceRateLimit(
          { consume: async () => lockedDecision },
          { key: 'actor:test:question.publish' },
        );
      } catch (error) {
        stageEError = error;
      }
      expect(stageEError).toBeInstanceOf(DomainError);
      expect((stageEError as DomainError).code).toBe('RATE_LIMIT_UNAVAILABLE');
      const stageEResponse = staffWriteErrorResponse(stageEError, 'test-request-id', '/test');
      expect(stageEResponse.status).toBe(503);

      const expiredRemaining = await prisma.$queryRaw<Array<{ count: bigint }>>`
        SELECT count(*)::bigint AS count FROM rate_limit_counters WHERE key_hash = ${expiredHash}
      `;
      expect(expiredRemaining[0]?.count).toBe(1n);

      const writeRows = await prisma.$queryRaw<Array<{ count: bigint }>>`
        SELECT count(*)::bigint AS count FROM rate_limit_counters WHERE key_hash = ${writeHash}
      `;
      expect(writeRows[0]?.count).toBe(0n);
    } finally {
      await prisma.$executeRaw`
        DELETE FROM rate_limit_counters WHERE key_hash IN (${expiredHash}, ${writeHash})
      `;
    }
  }, 20_000);

  it('composes real Stage B and Stage E PostgreSQL limiters at approved T3 bounds and fails closed when out of bounds', async () => {
    const suffix1 = randomUUID().slice(0, 3);
    const suffix2 = randomUUID().slice(0, 3);
    const clientIp = `2001:db8:1${suffix1}:1${suffix2}::1`;
    const actorKey = `actor:${randomUUID()}:question.publish`;
    const ipHash = keyHashFor('staff-write-ip', `ip:${clientIp}`);
    const actorHash = keyHashFor('staff-write-actor-action', actorKey);

    const baseEnv: Record<string, string> = {
      DATABASE_URL: DATABASE_URL as string,
      [STAFF_WRITE_ENV.trustedOrigins]: 'https://atlas.test',
      [STAFF_WRITE_ENV.trustedHosts]: 'atlas.test',
      [STAFF_WRITE_ENV.maxBodyBytes]: '4096',
      [STAFF_WRITE_ENV.trustedProxyHops]: '1',
      [PERSISTENT_RATE_LIMIT_ENV.keySecret]: KEY_SECRET,
      [PERSISTENT_RATE_LIMIT_ENV.ipLimit]: '1',
      [PERSISTENT_RATE_LIMIT_ENV.ipWindowMs]: '86400000',
      [PERSISTENT_RATE_LIMIT_ENV.actorLimit]: '1',
      [PERSISTENT_RATE_LIMIT_ENV.actorWindowMs]: '1000',
      [PERSISTENT_RATE_LIMIT_ENV.statementTimeoutMs]: '5000',
      [PERSISTENT_RATE_LIMIT_ENV.cleanupBatchSize]: '50',
    };

    const makeStageRequest = () =>
      new Request('https://atlas.test/api/v1/staff/questions', {
        method: 'POST',
        headers: {
          host: 'atlas.test',
          origin: 'https://atlas.test',
          'sec-fetch-site': 'same-origin',
          'content-type': 'application/json',
          'x-forwarded-for': clientIp,
        },
        body: '{"ok":true}',
      });

    try {
      const composed = loadStaffWriteComposition({ env: baseEnv });
      expect(composed.ok).toBe(true);
      if (!composed.ok) return;
      expect(composed.composition.guard.ipLimiter).toBeInstanceOf(PostgresRateLimiter);
      expect(composed.composition.actorLimiter).toBeInstanceOf(PostgresRateLimiter);

      await waitForFreshWindow(86_400_000, 5_000);
      const stageBAllow = await guardStaffWriteRequest(
        makeStageRequest(),
        composed.composition.guard,
      );
      expect(stageBAllow.ok).toBe(true);

      const stageBDeny = await guardStaffWriteRequest(
        makeStageRequest(),
        composed.composition.guard,
      );
      expect(stageBDeny.ok).toBe(false);
      if (!stageBDeny.ok) {
        expect(stageBDeny.rejection.code).toBe('RATE_LIMITED');
        expect(stageBDeny.rejection.status).toBe(429);
        expect(stageBDeny.rejection.retryAfterSeconds).toBeGreaterThan(0);
        expect(stageBDeny.rejection.retryAfterSeconds).toBeLessThanOrEqual(86_400);
        const res = staffWriteRejectionResponse(
          stageBDeny.rejection,
          stageBDeny.requestId,
          '/api/v1/staff/questions',
        );
        expect(res.status).toBe(429);
        expect(Number(res.headers.get('Retry-After'))).toBeLessThanOrEqual(86_400);
      }

      await waitForFreshWindow(1_000, 800);
      await expect(
        enforceRateLimit(composed.composition.actorLimiter, { key: actorKey }),
      ).resolves.toBeUndefined();

      let actorDenyError: unknown;
      try {
        await enforceRateLimit(composed.composition.actorLimiter, { key: actorKey });
      } catch (error) {
        actorDenyError = error;
      }
      expect(actorDenyError).toBeInstanceOf(DomainError);
      expect((actorDenyError as DomainError).code).toBe('RATE_LIMITED');
      expect((actorDenyError as DomainError).retryAfterSeconds).toBe(1);
      const stageERes = staffWriteErrorResponse(
        actorDenyError,
        'test-request-id',
        '/api/v1/staff/questions',
      );
      expect(stageERes.status).toBe(429);
      expect(stageERes.headers.get('Retry-After')).toBe('1');

      // Out-of-bounds T3 values invalidate composition so both Stage B and Stage E fail closed (503).
      for (const [badKey, badVal] of [
        [PERSISTENT_RATE_LIMIT_ENV.ipLimit, '1001'],
        [PERSISTENT_RATE_LIMIT_ENV.ipWindowMs, '86400001'],
        [PERSISTENT_RATE_LIMIT_ENV.statementTimeoutMs, '5001'],
        [PERSISTENT_RATE_LIMIT_ENV.cleanupBatchSize, '51'],
      ] as const) {
        const invalidComposed = loadStaffWriteComposition({
          env: { ...baseEnv, [badKey]: badVal },
        });
        expect(invalidComposed.ok).toBe(true);
        if (!invalidComposed.ok) continue;
        expect(invalidComposed.composition.guard.ipLimiter).toBeUndefined();
        expect(invalidComposed.composition.actorLimiter).toBeUndefined();

        const stageBFailClosed = await guardStaffWriteRequest(
          makeStageRequest(),
          invalidComposed.composition.guard,
        );
        expect(stageBFailClosed.ok).toBe(false);
        if (!stageBFailClosed.ok) {
          expect(stageBFailClosed.rejection.code).toBe('RATE_LIMIT_UNAVAILABLE');
          expect(stageBFailClosed.rejection.status).toBe(503);
        }

        await expect(
          enforceRateLimit(invalidComposed.composition.actorLimiter, { key: actorKey }),
        ).rejects.toMatchObject({ code: 'RATE_LIMIT_UNAVAILABLE' });
      }
    } finally {
      await prisma.$executeRaw`
        DELETE FROM rate_limit_counters WHERE key_hash IN (${ipHash}, ${actorHash})
      `;
    }
  }, 25_000);
});
