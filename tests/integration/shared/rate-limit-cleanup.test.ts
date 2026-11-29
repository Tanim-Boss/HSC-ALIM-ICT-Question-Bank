import { spawnSync } from 'node:child_process';
import { createHmac, randomUUID } from 'node:crypto';

import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';

import type { Prisma } from '@/lib/generated/prisma/client';
import { getPrisma } from '@/lib/db';
import { PERSISTENT_RATE_LIMIT_ENV } from '@/server/shared/persistent-rate-limit-config';
import { runPostgresRateLimitCleanup } from '@/server/shared/postgres-rate-limit-cleanup';
import {
  CLEANUP_EXPIRED_RATE_LIMIT_COUNTERS_SQL,
  runScheduledRateLimitCleanup,
  type RateLimitCleanupDatabaseClient,
} from '@/server/shared/rate-limit-cleanup';

const DATABASE_URL = process.env.DATABASE_URL;
const hasDatabase = typeof DATABASE_URL === 'string' && DATABASE_URL.length > 0;
const describeDb = hasDatabase ? describe : describe.skip;

if (!hasDatabase) {
  console.warn('[04R] DATABASE_URL is not set — PostgreSQL rate-limit cleanup tests were SKIPPED.');
}

const KEY_SECRET = 'integration-only-secret-not-for-production-000000000';

function keyHashFor(namespace: 'staff-write-ip' | 'staff-write-actor-action', key: string): Buffer {
  return createHmac('sha256', KEY_SECRET)
    .update(namespace)
    .update('\0')
    .update(key, 'utf8')
    .digest();
}

function delay(milliseconds: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, milliseconds));
}

function cleanupEnv(
  overrides: Record<string, string | undefined> = {},
): Record<string, string | undefined> {
  return {
    DATABASE_URL,
    [PERSISTENT_RATE_LIMIT_ENV.statementTimeoutMs]: '2000',
    [PERSISTENT_RATE_LIMIT_ENV.cleanupBatchSize]: '10',
    ...overrides,
  };
}

interface SeedRowInput {
  readonly keyHash: Buffer;
  readonly offsetEndMs: number;
  readonly windowMs?: number;
  readonly count?: bigint;
}

async function seedCounters(rows: readonly SeedRowInput[]): Promise<void> {
  if (rows.length === 0) return;
  const prisma = getPrisma();
  const nowRows = await prisma.$queryRaw<Array<{ now: Date }>>`
    SELECT clock_timestamp() AS now
  `;
  const baseNowMs = (nowRows[0]?.now ?? new Date()).getTime();

  const hexes = rows.map((row) => row.keyHash.toString('hex'));
  const windowMsList = rows.map((row) => row.windowMs ?? 1_000);
  const starts = rows.map((row, index) => {
    const endMs = baseNowMs + row.offsetEndMs;
    const duration = windowMsList[index] ?? 1_000;
    return new Date(endMs - duration).toISOString();
  });
  const ends = rows.map((row) => new Date(baseNowMs + row.offsetEndMs).toISOString());
  const counts = rows.map((row) => Number(row.count ?? 1n));

  await prisma.$executeRawUnsafe(
    `
    INSERT INTO rate_limit_counters (key_hash, window_ms, window_start, window_end, count)
    SELECT decode(h, 'hex'), wms, ws::timestamptz(3), we::timestamptz(3), cnt
    FROM UNNEST($1::text[], $2::bigint[], $3::text[], $4::text[], $5::bigint[])
      AS t(h, wms, ws, we, cnt)
    `,
    hexes,
    windowMsList,
    starts,
    ends,
    counts,
  );
}

describeDb('Phase 04R — PostgreSQL scheduled rate-limit cleanup worker', () => {
  const prisma = getPrisma();

  beforeAll(async () => {
    await prisma.$queryRaw`SELECT 1`;
  });

  beforeEach(async () => {
    // Tests run serially (fileParallelism: false); start each case with a clean table
    // so leftover counters from earlier suites do not skew bounded batch counts.
    await prisma.$executeRaw`DELETE FROM rate_limit_counters`;
  });

  afterAll(async () => {
    if (hasDatabase) {
      await prisma.$executeRaw`DELETE FROM rate_limit_counters`;
    }
  });

  it('returns no_eligible_rows with 0 deleted when table is empty or only active rows exist', async () => {
    const emptyResult = await runScheduledRateLimitCleanup({ env: cleanupEnv() });
    expect(emptyResult).toMatchObject({
      ok: true,
      outcome: 'no_eligible_rows',
      deletedCount: 0,
      batchSize: 10,
      statementTimeoutMs: 2_000,
    });

    const active1 = keyHashFor('staff-write-ip', `ip:active-only-1:${randomUUID()}`);
    const active2 = keyHashFor('staff-write-actor-action', `actor:active-only-2:${randomUUID()}`);
    await seedCounters([
      { keyHash: active1, offsetEndMs: 120_000, count: 3n },
      { keyHash: active2, offsetEndMs: 300_000, count: 7n },
    ]);

    const activeOnlyResult = await runScheduledRateLimitCleanup({ env: cleanupEnv() });
    expect(activeOnlyResult).toMatchObject({
      ok: true,
      outcome: 'no_eligible_rows',
      deletedCount: 0,
    });

    const surviving = await prisma.$queryRaw<Array<{ key_hash: Buffer; count: bigint }>>`
      SELECT key_hash, count FROM rate_limit_counters ORDER BY count ASC
    `;
    expect(surviving).toHaveLength(2);
    expect(surviving.map((r: { count: bigint }) => r.count)).toEqual([3n, 7n]);
  });

  it('deletes <= batchSize oldest expired rows per run, keeps active rows intact, and drains on a second invocation', async () => {
    const runId = randomUUID();
    const expiredHashes = Array.from({ length: 9 }, (_, i) =>
      keyHashFor('staff-write-ip', `ip:drain:${runId}:${i}`),
    );
    const activeHashes = [
      keyHashFor('staff-write-ip', `ip:drain-active:${runId}:1`),
      keyHashFor('staff-write-actor-action', `actor:drain-active:${runId}:2`),
    ];

    await seedCounters([
      // Expired oldest (-90s) to newest (-10s)
      ...expiredHashes.map((keyHash, index) => ({
        keyHash,
        offsetEndMs: -90_000 + index * 10_000,
        count: BigInt(index + 1),
      })),
      // Active future windows
      { keyHash: activeHashes[0]!, offsetEndMs: 120_000, count: 42n },
      { keyHash: activeHashes[1]!, offsetEndMs: 240_000, count: 99n },
    ]);

    const pass1 = await runScheduledRateLimitCleanup({
      env: cleanupEnv({ [PERSISTENT_RATE_LIMIT_ENV.cleanupBatchSize]: '5' }),
    });
    expect(pass1).toMatchObject({
      ok: true,
      outcome: 'deleted',
      deletedCount: 5,
      batchSize: 5,
    });

    const remainingAfterPass1 = await prisma.$queryRaw<Array<{ hex: string }>>`
      SELECT encode(key_hash, 'hex') AS hex FROM rate_limit_counters
    `;
    const remainingSet1 = new Set(remainingAfterPass1.map((row: { hex: string }) => row.hex));
    // Oldest 5 expired rows (0..4) deleted; newer 4 expired rows (5..8) + 2 active rows survive.
    expect(remainingSet1.size).toBe(6);
    for (let i = 0; i < 5; i += 1) {
      expect(remainingSet1.has(expiredHashes[i]!.toString('hex'))).toBe(false);
    }
    for (let i = 5; i < 9; i += 1) {
      expect(remainingSet1.has(expiredHashes[i]!.toString('hex'))).toBe(true);
    }

    const pass2 = await runScheduledRateLimitCleanup({
      env: cleanupEnv({ [PERSISTENT_RATE_LIMIT_ENV.cleanupBatchSize]: '5' }),
    });
    expect(pass2).toMatchObject({
      ok: true,
      outcome: 'deleted',
      deletedCount: 4,
      batchSize: 5,
    });

    const pass3 = await runScheduledRateLimitCleanup({
      env: cleanupEnv({ [PERSISTENT_RATE_LIMIT_ENV.cleanupBatchSize]: '5' }),
    });
    expect(pass3).toMatchObject({
      ok: true,
      outcome: 'no_eligible_rows',
      deletedCount: 0,
    });

    const activeSurviving = await prisma.$queryRaw<Array<{ count: bigint }>>`
      SELECT count FROM rate_limit_counters ORDER BY count ASC
    `;
    expect(activeSurviving).toEqual([{ count: 42n }, { count: 99n }]);
  });

  it('plans an index scan on ix_rate_limit_counters_window_end when sequential scan is disabled', async () => {
    const planJson = await prisma.$transaction(async (tx: Prisma.TransactionClient) => {
      await tx.$executeRaw`SET LOCAL enable_seqscan = off`;
      return tx.$queryRawUnsafe<Array<{ 'QUERY PLAN': unknown }>>(
        `EXPLAIN (FORMAT JSON) ${CLEANUP_EXPIRED_RATE_LIMIT_COUNTERS_SQL.replace('$1::integer', '10')}`,
      );
    });

    const serializedPlan = JSON.stringify(planJson);
    expect(serializedPlan).toContain('ix_rate_limit_counters_window_end');
  });

  it('skips expired rows locked FOR UPDATE without blocking (SKIP LOCKED)', async () => {
    const runId = randomUUID();
    const expiredHashes = Array.from({ length: 5 }, (_, i) =>
      keyHashFor('staff-write-ip', `ip:locked:${runId}:${i}`),
    );
    await seedCounters(
      expiredHashes.map((keyHash, index) => ({
        keyHash,
        offsetEndMs: -60_000 + index * 5_000,
      })),
    );

    let releaseHold!: () => void;
    let holdAcquired!: () => void;
    const holdGate = new Promise<void>((resolve) => {
      releaseHold = resolve;
    });
    const acquired = new Promise<void>((resolve) => {
      holdAcquired = resolve;
    });

    const holdTx = prisma.$transaction(
      async (tx: Prisma.TransactionClient) => {
        await tx.$queryRawUnsafe(
          'SELECT 1 FROM rate_limit_counters WHERE key_hash = $1 FOR UPDATE',
          expiredHashes[0],
        );
        holdAcquired();
        await holdGate;
      },
      { timeout: 15_000, maxWait: 5_000 },
    );

    try {
      const lockState = await Promise.race([
        acquired.then(() => 'acquired' as const),
        delay(8_000).then(() => 'timeout' as const),
      ]);
      expect(lockState).toBe('acquired');

      const cleanupRace = await Promise.race([
        runScheduledRateLimitCleanup({
          env: cleanupEnv({
            [PERSISTENT_RATE_LIMIT_ENV.statementTimeoutMs]: '3000',
            [PERSISTENT_RATE_LIMIT_ENV.cleanupBatchSize]: '3',
          }),
        }),
        delay(2_000).then(() => 'blocked' as const),
      ]);
      expect(cleanupRace).not.toBe('blocked');
      expect(cleanupRace).toMatchObject({
        ok: true,
        outcome: 'deleted',
        deletedCount: 3,
      });
    } finally {
      releaseHold();
      await holdTx;
    }

    const afterHold = await prisma.$queryRaw<Array<{ hex: string }>>`
      SELECT encode(key_hash, 'hex') AS hex FROM rate_limit_counters
    `;
    const surviving = new Set(afterHold.map((row: { hex: string }) => row.hex));
    // Oldest row (0) was locked -> skipped; rows 1, 2, 3 deleted; row 4 beyond batch 3.
    expect(surviving).toEqual(
      new Set([expiredHashes[0]!.toString('hex'), expiredHashes[4]!.toString('hex')]),
    );

    const drainPass = await runScheduledRateLimitCleanup({
      env: cleanupEnv({ [PERSISTENT_RATE_LIMIT_ENV.cleanupBatchSize]: '3' }),
    });
    expect(drainPass).toMatchObject({
      ok: true,
      outcome: 'deleted',
      deletedCount: 2,
    });
  }, 20_000);

  it('prevents concurrent cleanup workers from double-deleting or corrupting active rows', async () => {
    const runId = randomUUID();
    const expiredHashes = Array.from({ length: 30 }, (_, i) =>
      keyHashFor('staff-write-ip', `ip:concurrent:${runId}:${i}`),
    );
    const activeHashes = Array.from({ length: 5 }, (_, i) =>
      keyHashFor('staff-write-actor-action', `actor:concurrent-active:${runId}:${i}`),
    );

    await seedCounters([
      ...expiredHashes.map((keyHash, index) => ({
        keyHash,
        offsetEndMs: -100_000 + index * 1_000,
      })),
      ...activeHashes.map((keyHash, index) => ({
        keyHash,
        offsetEndMs: 180_000 + index * 1_000,
        count: BigInt(index + 10),
      })),
    ]);

    const workerEnv = cleanupEnv({
      [PERSISTENT_RATE_LIMIT_ENV.statementTimeoutMs]: '5000',
      [PERSISTENT_RATE_LIMIT_ENV.cleanupBatchSize]: '10',
    });

    const results = await Promise.all([
      runScheduledRateLimitCleanup({ env: workerEnv }),
      runScheduledRateLimitCleanup({ env: workerEnv }),
      runScheduledRateLimitCleanup({ env: workerEnv }),
      runScheduledRateLimitCleanup({ env: workerEnv }),
    ]);

    for (const result of results) {
      expect(result.ok).toBe(true);
      if (result.ok) {
        expect(result.deletedCount).toBeGreaterThanOrEqual(0);
        expect(result.deletedCount).toBeLessThanOrEqual(10);
      }
    }

    const totalDeleted = results.reduce(
      (sum, result) => sum + (result.ok ? result.deletedCount : 0),
      0,
    );
    expect(totalDeleted).toBe(30);

    const remainingRows = await prisma.$queryRaw<Array<{ hex: string; count: bigint }>>`
      SELECT encode(key_hash, 'hex') AS hex, count
      FROM rate_limit_counters
      ORDER BY count ASC
    `;
    expect(remainingRows).toHaveLength(5);
    expect(remainingRows.map((r: { count: bigint }) => r.count)).toEqual([10n, 11n, 12n, 13n, 14n]);
  }, 25_000);

  it('fails closed on a real PostgreSQL statement timeout without deleting expired rows', async () => {
    const runId = randomUUID();
    const expiredHashes = Array.from({ length: 3 }, (_, i) =>
      keyHashFor('staff-write-ip', `ip:timeout:${runId}:${i}`),
    );
    await seedCounters(
      expiredHashes.map((keyHash, index) => ({
        keyHash,
        offsetEndMs: -30_000 - index * 1_000,
      })),
    );

    let releaseHold!: () => void;
    let holdAcquired!: () => void;
    const holdGate = new Promise<void>((resolve) => {
      releaseHold = resolve;
    });
    const acquired = new Promise<void>((resolve) => {
      holdAcquired = resolve;
    });

    const holdTx = prisma.$transaction(
      async (tx: Prisma.TransactionClient) => {
        await tx.$executeRaw`LOCK TABLE rate_limit_counters IN EXCLUSIVE MODE`;
        holdAcquired();
        await holdGate;
      },
      { timeout: 15_000, maxWait: 5_000 },
    );

    try {
      const lockState = await Promise.race([
        acquired.then(() => 'acquired' as const),
        delay(8_000).then(() => 'timeout' as const),
      ]);
      expect(lockState).toBe('acquired');

      const timedOut = await runScheduledRateLimitCleanup({
        env: cleanupEnv({
          [PERSISTENT_RATE_LIMIT_ENV.statementTimeoutMs]: '1000',
          [PERSISTENT_RATE_LIMIT_ENV.cleanupBatchSize]: '10',
        }),
      });

      expect(timedOut.ok).toBe(false);
      expect(timedOut.outcome).toBe('failed');
      if (!timedOut.ok) {
        expect(['statement_timeout', 'transaction_timeout']).toContain(timedOut.errorCategory);
      }
    } finally {
      releaseHold();
      await holdTx;
    }

    const surviving = await prisma.$queryRaw<Array<{ count: bigint }>>`
      SELECT count(*)::bigint AS count FROM rate_limit_counters
    `;
    expect(surviving[0]?.count).toBe(3n);
  }, 20_000);

  it('preserves all expired rows when the cleanup transaction rolls back in PostgreSQL', async () => {
    const runId = randomUUID();
    const expiredHashes = Array.from({ length: 4 }, (_, i) =>
      keyHashFor('staff-write-ip', `ip:rollback:${runId}:${i}`),
    );
    await seedCounters(
      expiredHashes.map((keyHash, index) => ({
        keyHash,
        offsetEndMs: -40_000 - index * 1_000,
      })),
    );

    let deletedInsideTxBeforeRollback: unknown;
    const rollbackPrisma: RateLimitCleanupDatabaseClient = {
      async $transaction(fn, options) {
        return prisma.$transaction(async (tx: Prisma.TransactionClient) => {
          deletedInsideTxBeforeRollback = await fn(tx);
          throw new Error('simulated post-delete transaction abort');
        }, options);
      },
    };

    const result = await runScheduledRateLimitCleanup({
      env: cleanupEnv(),
      db: rollbackPrisma,
    });

    expect(deletedInsideTxBeforeRollback).toBe(4);
    expect(result).toMatchObject({
      ok: false,
      outcome: 'failed',
      errorCategory: 'unexpected_error',
    });

    const surviving = await prisma.$queryRaw<Array<{ count: bigint }>>`
      SELECT count(*)::bigint AS count FROM rate_limit_counters
    `;
    expect(surviving[0]?.count).toBe(4n);
  });

  it('fails closed on unreachable database connections and emits sanitized logs without secrets or hashes', async () => {
    const runId = randomUUID();
    const sensitiveIp = '203.0.113.99';
    const sensitiveActor = `actor:staff-999-${runId}:question.publish`;
    const ipHash = keyHashFor('staff-write-ip', `ip:${sensitiveIp}`);
    const actorHash = keyHashFor('staff-write-actor-action', sensitiveActor);

    await seedCounters([
      { keyHash: ipHash, offsetEndMs: -15_000 },
      { keyHash: actorHash, offsetEndMs: -10_000 },
    ]);

    const logSpy = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const stdoutSpy = vi.spyOn(console, 'log').mockImplementation(() => undefined);

    try {
      const okRun = await runScheduledRateLimitCleanup({
        env: cleanupEnv({
          [PERSISTENT_RATE_LIMIT_ENV.keySecret]: KEY_SECRET,
        }),
      });
      expect(okRun).toMatchObject({
        ok: true,
        outcome: 'deleted',
        deletedCount: 2,
      });

      const unreachablePortRun = await runScheduledRateLimitCleanup({
        env: cleanupEnv({
          DATABASE_URL: 'postgresql://v45app:SuperSecretDbPassword@127.0.0.1:1/v45app',
        }),
      });
      expect(unreachablePortRun).toMatchObject({
        ok: false,
        outcome: 'failed',
        errorCategory: 'database_unavailable',
      });

      const missingDbUrl = new URL(DATABASE_URL as string);
      missingDbUrl.pathname = '/nonexistent_04r_cleanup_db';
      const missingDbRun = await runScheduledRateLimitCleanup({
        env: cleanupEnv({
          DATABASE_URL: missingDbUrl.toString(),
        }),
      });
      expect(missingDbRun).toMatchObject({
        ok: false,
        outcome: 'failed',
        errorCategory: 'database_unavailable',
      });

      expect(stdoutSpy).not.toHaveBeenCalled();
      const allLoggedText = logSpy.mock.calls.map((args: unknown[]) => String(args[0])).join('\n');
      expect(allLoggedText).toContain('rate_limit_cleanup.completed');
      expect(allLoggedText).toContain('rate_limit_cleanup.failed');
      expect(allLoggedText).not.toContain(KEY_SECRET);
      expect(allLoggedText).not.toContain('SuperSecretDbPassword');
      expect(allLoggedText).not.toContain(ipHash.toString('hex'));
      expect(allLoggedText).not.toContain(actorHash.toString('hex'));
      expect(allLoggedText).not.toContain(sensitiveIp);
      expect(allLoggedText).not.toContain(sensitiveActor);
      expect(allLoggedText).not.toContain('requestId');
    } finally {
      logSpy.mockRestore();
      stdoutSpy.mockRestore();
    }
  });

  it('executes end-to-end via the standalone Node 22 CLI entry point without deferred limiter env vars', async () => {
    const runId = randomUUID();
    const expiredHashes = Array.from({ length: 4 }, (_, i) =>
      keyHashFor('staff-write-ip', `ip:cli:${runId}:${i}`),
    );
    const activeHash = keyHashFor('staff-write-actor-action', `actor:cli-active:${runId}`);

    await seedCounters([
      ...expiredHashes.map((keyHash, index) => ({
        keyHash,
        offsetEndMs: -50_000 + index * 5_000,
      })),
      { keyHash: activeHash, offsetEndMs: 120_000, count: 5n },
    ]);

    const baseCliEnv: NodeJS.ProcessEnv = {
      NODE_ENV: 'test',
      PATH: process.env.PATH ?? '',
      DATABASE_URL: DATABASE_URL as string,
      [PERSISTENT_RATE_LIMIT_ENV.statementTimeoutMs]: '2000',
      [PERSISTENT_RATE_LIMIT_ENV.cleanupBatchSize]: '2',
    };

    const pass1 = spawnSync(
      process.execPath,
      ['--disable-warning=MODULE_TYPELESS_PACKAGE_JSON', 'scripts/db/cleanup-rate-limits.ts'],
      { encoding: 'utf8', env: baseCliEnv },
    );
    expect(pass1.status).toBe(0);
    expect(pass1.stdout).toBe('');
    expect(JSON.parse(pass1.stderr.trim())).toMatchObject({
      level: 'info',
      event: 'rate_limit_cleanup.completed',
      outcome: 'deleted',
      deletedCount: 2,
      batchSize: 2,
      statementTimeoutMs: 2_000,
    });

    const pass2 = spawnSync(
      process.execPath,
      ['--disable-warning=MODULE_TYPELESS_PACKAGE_JSON', 'scripts/db/cleanup-rate-limits.ts'],
      { encoding: 'utf8', env: baseCliEnv },
    );
    expect(pass2.status).toBe(0);
    expect(JSON.parse(pass2.stderr.trim())).toMatchObject({
      level: 'info',
      event: 'rate_limit_cleanup.completed',
      outcome: 'deleted',
      deletedCount: 2,
    });

    const pass3 = spawnSync(
      process.execPath,
      ['--disable-warning=MODULE_TYPELESS_PACKAGE_JSON', 'scripts/db/cleanup-rate-limits.ts'],
      { encoding: 'utf8', env: baseCliEnv },
    );
    expect(pass3.status).toBe(0);
    expect(JSON.parse(pass3.stderr.trim())).toMatchObject({
      level: 'info',
      event: 'rate_limit_cleanup.completed',
      outcome: 'no_eligible_rows',
      deletedCount: 0,
    });

    const failingCli = spawnSync(
      process.execPath,
      ['--disable-warning=MODULE_TYPELESS_PACKAGE_JSON', 'scripts/db/cleanup-rate-limits.ts'],
      {
        encoding: 'utf8',
        env: {
          ...baseCliEnv,
          DATABASE_URL: 'postgresql://v45app:SecretPassword@127.0.0.1:1/v45app',
        },
      },
    );
    expect(failingCli.status).toBe(1);
    expect(failingCli.stderr).not.toContain('SecretPassword');
    expect(JSON.parse(failingCli.stderr.trim())).toMatchObject({
      level: 'error',
      event: 'rate_limit_cleanup.failed',
      outcome: 'failed',
      errorCategory: 'database_unavailable',
    });

    const surviving = await prisma.$queryRaw<Array<{ key_hash: Buffer; count: bigint }>>`
      SELECT key_hash, count FROM rate_limit_counters
    `;
    expect(surviving).toHaveLength(1);
    expect(surviving[0]?.count).toBe(5n);
  });

  it('supports server-only Next.js wrapper invocation via getPrisma()', async () => {
    const runId = randomUUID();
    const expired1 = keyHashFor('staff-write-ip', `ip:server-only:${runId}:1`);
    const expired2 = keyHashFor('staff-write-ip', `ip:server-only:${runId}:2`);
    const active = keyHashFor('staff-write-ip', `ip:server-only:${runId}:active`);

    await seedCounters([
      { keyHash: expired1, offsetEndMs: -25_000 },
      { keyHash: expired2, offsetEndMs: -15_000 },
      { keyHash: active, offsetEndMs: 120_000, count: 8n },
    ]);

    const result = await runPostgresRateLimitCleanup({ env: cleanupEnv() });
    expect(result).toMatchObject({
      ok: true,
      outcome: 'deleted',
      deletedCount: 2,
    });

    const surviving = await prisma.$queryRaw<Array<{ count: bigint }>>`
      SELECT count FROM rate_limit_counters
    `;
    expect(surviving).toEqual([{ count: 8n }]);
  });
});
