import 'server-only';

import type { Prisma } from '@/lib/generated/prisma/client';
import { getPrisma } from '@/lib/db';

import type {
  AtomicRateLimitCounterInput,
  AtomicRateLimitCounterResult,
  AtomicRateLimitCounterStore,
} from './postgres-rate-limiter';

/**
 * One request performs a single atomic upsert. The unique key serializes writers
 * for the same hashed identity and bucket; the counter update and returned
 * decision are one PostgreSQL statement inside a bounded transaction.
 *
 * `db_clock` is sampled once up front and selects the fixed window the
 * counter is charged to. A same-key upsert can then wait on another
 * transaction's row lock; the wait is unbounded by that sample. The bucket
 * assignment deliberately follows the sampled database time (the documented
 * linearization point for fixed windows), but the returned retry hint is
 * NOT taken from the sample: it is computed from a fresh `clock_timestamp()`
 * evaluated after the row lock — and therefore after any wait — has been
 * resolved. A wait that crosses the sampled bucket boundary therefore yields
 * `retry_after_seconds = 0` (rendered as no `Retry-After` header) instead of
 * a positive duration whose window has already passed, and a wait within the
 * window yields the duration remaining from the response time, not from the
 * sample. The counter decision itself never depends on that hint.
 *
 * A small, caller-configured batch of expired rows is removed on each operation.
 * The `window_end` index bounds cleanup selection; SKIP LOCKED avoids cleanup
 * workers contending on the same expired row.
 */
const INCREMENT_COUNTER_SQL = `
WITH db_clock AS MATERIALIZED (
  SELECT clock_timestamp() AS now
), expired_rows AS (
  DELETE FROM rate_limit_counters
  WHERE ctid IN (
    SELECT ctid
    FROM rate_limit_counters
    WHERE window_end <= (SELECT now FROM db_clock)
    ORDER BY window_end
    LIMIT $3::integer
    FOR UPDATE SKIP LOCKED
  )
  RETURNING 1
), bucket AS MATERIALIZED (
  SELECT
    to_timestamp(
      floor(extract(epoch FROM db_clock.now) * 1000 / $2::numeric)
      * $2::numeric / 1000
    ) AS window_start,
    $2::bigint AS window_ms,
    db_clock.now
  FROM db_clock
), counter_update AS (
  INSERT INTO rate_limit_counters AS current_counter
    (key_hash, window_ms, window_start, window_end, count)
  SELECT
    $1::bytea,
    bucket.window_ms,
    bucket.window_start,
    bucket.window_start + ($2::double precision * interval '1 millisecond'),
    1
  FROM bucket
  ON CONFLICT (key_hash, window_ms, window_start)
  DO UPDATE SET
    count = current_counter.count + 1,
    window_end = EXCLUDED.window_end
  RETURNING current_counter.count::text AS count, current_counter.window_end
)
-- The retry hint is measured against a FRESH clock reading taken after any
-- same-key row lock has been released: the wait may push the response past
-- the sampled window boundary, in which case the remaining time is zero
-- (the client may retry immediately into a new bucket) rather than the
-- stale remainder computed from the earlier sample.
SELECT
  counter_update.count,
  GREATEST(
    0,
    CEIL(EXTRACT(EPOCH FROM (counter_update.window_end - clock_timestamp())))
  )::bigint AS retry_after_seconds
FROM counter_update
`;

interface CounterRow {
  readonly count: string | bigint;
  readonly retry_after_seconds: number | bigint | null;
}

function counterResult(row: CounterRow): AtomicRateLimitCounterResult {
  const count = BigInt(row.count);
  const retry =
    typeof row.retry_after_seconds === 'bigint'
      ? Number(row.retry_after_seconds)
      : row.retry_after_seconds;

  return {
    count,
    ...(typeof retry === 'number' && Number.isSafeInteger(retry) && retry > 0
      ? { retryAfterSeconds: retry }
      : {}),
  };
}

/** Runtime PostgreSQL store, reached only from the server-side composition. */
export class PrismaPostgresRateLimitCounterStore implements AtomicRateLimitCounterStore {
  async increment(input: AtomicRateLimitCounterInput): Promise<AtomicRateLimitCounterResult> {
    const prisma = getPrisma();
    const result = await prisma.$transaction(
      async (transaction: Prisma.TransactionClient) => {
        // Transaction-local setting; it cannot leak onto a pooled connection.
        await transaction.$queryRawUnsafe(
          'SELECT set_config($1, $2, true)',
          'statement_timeout',
          `${input.statementTimeoutMs}ms`,
        );
        const rows = await transaction.$queryRawUnsafe<CounterRow[]>(
          INCREMENT_COUNTER_SQL,
          input.keyHash,
          input.windowMs,
          input.cleanupBatchSize,
        );
        if (!Array.isArray(rows) || rows.length !== 1) {
          throw new Error('Rate-limit counter upsert returned an unexpected row count');
        }
        return counterResult(rows[0] as CounterRow);
      },
      {
        maxWait: input.statementTimeoutMs,
        // The Prisma transaction timeout bounds the transaction itself and is
        // armed when the transaction begins — before the counter statement
        // and its own PostgreSQL statement_timeout start. It therefore uses
        // the configured statement timeout directly; it must never be
        // derived by multiplying it, because any multiple greater than one
        // can exceed Node's 32-bit signed setTimeout ceiling
        // (2,147,483,647 ms), and an overflowing value is clamped by Node to
        // a 1 ms timer, which would close a transaction almost immediately.
        // The value passes through unchanged, so a configuration accepted by
        // the parser always yields a representable timer.
        timeout: input.statementTimeoutMs,
      },
    );

    return result;
  }
}
