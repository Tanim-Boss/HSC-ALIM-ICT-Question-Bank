/**
 * Phase 04R — standalone scheduled cleanup worker for expired persistent rate-limit rows.
 *
 * Runs one bounded cleanup transaction per invocation (`<= cleanupBatchSize`
 * rows, max 50) against `rate_limit_counters` using `ix_rate_limit_counters_window_end`
 * and `FOR UPDATE SKIP LOCKED`, without touching active windows, logging secrets/hashes,
 * or depending on HTTP request state, staff sessions, or browser APIs.
 *
 * Relative `.ts` imports and no `server-only`, on purpose: the standalone CLI
 * entry point (`scripts/db/cleanup-rate-limits.ts`) runs under plain Node 22
 * built-in type stripping, which resolves neither `@/` aliases nor the
 * `react-server` export condition. Next.js server callers should import from
 * `./postgres-rate-limit-cleanup.ts` (`import 'server-only'`).
 */

import type { PrismaClient as GeneratedPrismaClient } from '../../lib/generated/prisma/client.ts';

import { describeError, logger } from './logger.ts';
import {
  PERSISTENT_RATE_LIMIT_BOUNDS,
  parsePersistentRateLimitCleanupConfig,
  type PersistentRateLimitCleanupConfig,
} from './persistent-rate-limit-config.ts';

/**
 * Deletes a single bounded batch of expired counters ordered by expiry
 * (`window_end`) using PostgreSQL's current clock (`clock_timestamp()`),
 * `ix_rate_limit_counters_window_end`, and `FOR UPDATE SKIP LOCKED`.
 *
 * Only `RETURNING 1` / `COUNT(*)` is projected; `key_hash` and other row fields
 * are never selected or returned to application memory.
 */
export const CLEANUP_EXPIRED_RATE_LIMIT_COUNTERS_SQL = `
WITH db_clock AS MATERIALIZED (
  SELECT clock_timestamp() AS now
), expired_rows AS (
  DELETE FROM rate_limit_counters
  WHERE ctid IN (
    SELECT ctid
    FROM rate_limit_counters
    WHERE window_end <= (SELECT now FROM db_clock)
    ORDER BY window_end
    LIMIT $1::integer
    FOR UPDATE SKIP LOCKED
  )
  RETURNING 1
)
SELECT COUNT(*)::integer AS deleted_count
FROM expired_rows
`;

export interface RateLimitCleanupTransactionClient {
  $queryRawUnsafe<T = unknown>(query: string, ...values: unknown[]): PromiseLike<T>;
}

export interface RateLimitCleanupDatabaseClient {
  $transaction<T>(
    fn: (tx: RateLimitCleanupTransactionClient) => Promise<T>,
    options?: { maxWait?: number; timeout?: number },
  ): Promise<T>;
}

export interface RateLimitCleanupDatabaseHandle {
  readonly db: RateLimitCleanupDatabaseClient;
  readonly close: () => Promise<void>;
}

export type RateLimitCleanupOutcome = 'deleted' | 'no_eligible_rows' | 'failed';

export type RateLimitCleanupErrorCategory =
  | 'configuration_invalid'
  | 'database_unavailable'
  | 'statement_timeout'
  | 'transaction_timeout'
  | 'query_failed'
  | 'unexpected_error';

export type RateLimitCleanupResult =
  | {
      readonly ok: true;
      readonly outcome: 'deleted';
      readonly deletedCount: number;
      readonly batchSize: number;
      readonly statementTimeoutMs: number;
      readonly durationMs: number;
    }
  | {
      readonly ok: true;
      readonly outcome: 'no_eligible_rows';
      readonly deletedCount: 0;
      readonly batchSize: number;
      readonly statementTimeoutMs: number;
      readonly durationMs: number;
    }
  | {
      readonly ok: false;
      readonly outcome: 'failed';
      readonly errorCategory: RateLimitCleanupErrorCategory;
      readonly durationMs: number;
    };

export interface RunRateLimitCleanupOptions {
  readonly env?: Record<string, string | undefined>;
  readonly db?: RateLimitCleanupDatabaseClient;
  readonly createDb?: (
    env: Record<string, string | undefined>,
  ) => Promise<RateLimitCleanupDatabaseHandle>;
}

interface CleanupCountRow {
  readonly deleted_count: number | bigint | string;
}

class RateLimitCleanupQueryError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'RateLimitCleanupQueryError';
  }
}

function parseDeletedCount(row: CleanupCountRow | undefined, maxBatchSize: number): number {
  const raw = row?.deleted_count;
  let parsed: number;
  if (typeof raw === 'number') {
    parsed = raw;
  } else if (typeof raw === 'bigint') {
    parsed = Number(raw);
  } else if (typeof raw === 'string' && /^(?:0|[1-9][0-9]*)$/.test(raw)) {
    parsed = Number(raw);
  } else {
    throw new RateLimitCleanupQueryError('Rate-limit cleanup returned a non-numeric count');
  }

  if (!Number.isSafeInteger(parsed) || parsed < 0 || parsed > maxBatchSize) {
    throw new RateLimitCleanupQueryError(
      'Rate-limit cleanup returned a count outside the configured batch bound',
    );
  }

  return parsed;
}

function assertBoundedCleanupConfig(config: PersistentRateLimitCleanupConfig): void {
  const { statementTimeoutMs: timeoutBounds, cleanupBatchSize: batchBounds } =
    PERSISTENT_RATE_LIMIT_BOUNDS;
  if (
    !Number.isSafeInteger(config.statementTimeoutMs) ||
    config.statementTimeoutMs < timeoutBounds.min ||
    config.statementTimeoutMs > timeoutBounds.max
  ) {
    throw new RateLimitCleanupQueryError(
      'Rate-limit cleanup statementTimeoutMs is outside approved safety bounds',
    );
  }
  if (
    !Number.isSafeInteger(config.cleanupBatchSize) ||
    config.cleanupBatchSize < batchBounds.min ||
    config.cleanupBatchSize > batchBounds.max
  ) {
    throw new RateLimitCleanupQueryError(
      'Rate-limit cleanup cleanupBatchSize is outside approved safety bounds',
    );
  }
}

/**
 * Executes a single bounded cleanup transaction against `rate_limit_counters`.
 *
 * Uses transaction-local `statement_timeout` and unmultiplied Prisma
 * `maxWait` / `timeout` matching `PrismaPostgresRateLimitCounterStore`.
 */
export async function cleanupExpiredRateLimitCounters(
  db: RateLimitCleanupDatabaseClient,
  config: PersistentRateLimitCleanupConfig,
): Promise<{ readonly deletedCount: number }> {
  assertBoundedCleanupConfig(config);

  const deletedCount = await db.$transaction(
    async (transaction) => {
      // Transaction-local setting; it cannot leak onto a pooled connection.
      await transaction.$queryRawUnsafe(
        'SELECT set_config($1, $2, true)',
        'statement_timeout',
        `${config.statementTimeoutMs}ms`,
      );

      const rows = await transaction.$queryRawUnsafe<CleanupCountRow[]>(
        CLEANUP_EXPIRED_RATE_LIMIT_COUNTERS_SQL,
        config.cleanupBatchSize,
      );

      if (!Array.isArray(rows) || rows.length !== 1) {
        throw new RateLimitCleanupQueryError(
          'Rate-limit cleanup query returned an unexpected row count',
        );
      }

      return parseDeletedCount(rows[0], config.cleanupBatchSize);
    },
    {
      maxWait: config.statementTimeoutMs,
      // Unmultiplied to prevent Node 32-bit timer overflow and keep bounds exact.
      timeout: config.statementTimeoutMs,
    },
  );

  return { deletedCount };
}

function readNestedMetaCode(error: unknown): string | undefined {
  if (typeof error !== 'object' || error === null) return undefined;
  const meta = (error as { meta?: unknown }).meta;
  if (typeof meta !== 'object' || meta === null) return undefined;
  const code = (meta as { code?: unknown }).code;
  return typeof code === 'string' ? code : undefined;
}

function readDriverAdapterKind(error: unknown): string | undefined {
  if (typeof error !== 'object' || error === null) return undefined;
  const directCause = (error as { cause?: unknown }).cause;
  if (typeof directCause === 'object' && directCause !== null) {
    const kind = (directCause as { kind?: unknown }).kind;
    if (typeof kind === 'string') return kind;
  }
  const meta = (error as { meta?: unknown }).meta;
  if (typeof meta === 'object' && meta !== null) {
    const adapter = (meta as { driverAdapterError?: unknown }).driverAdapterError;
    if (typeof adapter === 'object' && adapter !== null) {
      const adapterCause = (adapter as { cause?: unknown }).cause;
      if (typeof adapterCause === 'object' && adapterCause !== null) {
        const kind = (adapterCause as { kind?: unknown }).kind;
        if (typeof kind === 'string') return kind;
      }
    }
  }
  return undefined;
}

const CONNECTION_ERROR_CODES = new Set([
  'ECONNREFUSED',
  'ECONNRESET',
  'ENOTFOUND',
  'ETIMEDOUT',
  'EHOSTUNREACH',
  'EPIPE',
  'EAI_AGAIN',
  'P2037',
]);

const UNAVAILABLE_ADAPTER_KINDS = new Set([
  'DatabaseNotReachable',
  'DatabaseDoesNotExist',
  'AuthenticationFailed',
  'DatabaseAccessDenied',
  'TooManyConnections',
  'ConnectionClosed',
  'SocketTimeout',
  'TlsConnectionError',
]);

/** Safe failure classification without inspecting or emitting raw secrets. */
export function classifyRateLimitCleanupError(error: unknown): RateLimitCleanupErrorCategory {
  const details = describeError(error);
  const errorName = typeof details.errorName === 'string' ? details.errorName : '';
  const errorCode = typeof details.errorCode === 'string' ? details.errorCode : '';
  const sqlState = typeof details.sqlState === 'string' ? details.sqlState : '';
  const metaCode = readNestedMetaCode(error) ?? '';
  const adapterKind = readDriverAdapterKind(error) ?? '';

  if (errorName === 'EnvValidationError' || errorName === 'ZodError') {
    return 'configuration_invalid';
  }

  if (
    sqlState === '57014' ||
    errorCode === '57014' ||
    metaCode === '57014' ||
    (error instanceof Error && /statement timeout/i.test(error.message))
  ) {
    return 'statement_timeout';
  }

  if (errorCode === 'P2028') {
    return 'transaction_timeout';
  }

  if (
    errorName === 'PrismaClientInitializationError' ||
    errorCode.startsWith('P1') ||
    CONNECTION_ERROR_CODES.has(errorCode) ||
    UNAVAILABLE_ADAPTER_KINDS.has(adapterKind) ||
    sqlState.startsWith('08') ||
    sqlState.startsWith('57P') ||
    sqlState.startsWith('28') ||
    sqlState === '3D000'
  ) {
    return 'database_unavailable';
  }

  if (
    errorName === 'RateLimitCleanupQueryError' ||
    errorName === 'PrismaClientKnownRequestError' ||
    errorName === 'PrismaClientValidationError' ||
    errorCode.startsWith('P2') ||
    sqlState.length > 0
  ) {
    return 'query_failed';
  }

  return 'unexpected_error';
}

type PrismaClientConstructor = new (options: {
  adapter: unknown;
  log?: Array<'warn' | 'error'>;
}) => GeneratedPrismaClient;

async function createDefaultPrismaCleanupClient(
  env: Record<string, string | undefined>,
): Promise<RateLimitCleanupDatabaseHandle> {
  // Resolved dynamically via URL so unit test environments without a locally
  // generated Prisma client can still load and test this module cleanly.
  const prismaModuleUrl = new URL('../../lib/generated/prisma/client.ts', import.meta.url).href;
  const [{ PrismaPg }, { requireDatabaseUrl }, prismaModule] = await Promise.all([
    import('@prisma/adapter-pg'),
    import('../../lib/env.ts'),
    import(/* @vite-ignore */ prismaModuleUrl) as Promise<{
      PrismaClient: PrismaClientConstructor;
    }>,
  ]);

  const connectionString = requireDatabaseUrl(env);
  const adapter = new PrismaPg({ connectionString });
  const prisma = new prismaModule.PrismaClient({
    adapter,
    log: env.NODE_ENV === 'development' ? ['warn', 'error'] : ['error'],
  });

  return {
    db: prisma as unknown as RateLimitCleanupDatabaseClient,
    close: () => prisma.$disconnect(),
  };
}

function measureDurationMs(startedAt: bigint): number {
  const elapsedNs = process.hrtime.bigint() - startedAt;
  return Math.max(0, Math.round(Number(elapsedNs) / 1_000_000));
}

/**
 * Runs one bounded scheduled cleanup pass and emits sanitized telemetry.
 *
 * Fails closed on any configuration, connection, timeout, query, or
 * transaction error, never returning success unless the transaction committed.
 */
export async function runScheduledRateLimitCleanup(
  options: RunRateLimitCleanupOptions = {},
): Promise<RateLimitCleanupResult> {
  const startedAt = process.hrtime.bigint();
  const env = options.env ?? process.env;
  const parsed = parsePersistentRateLimitCleanupConfig(env);

  if (!parsed.ok) {
    const durationMs = measureDurationMs(startedAt);
    logger.error('rate_limit_cleanup.failed', {
      outcome: 'failed',
      errorCategory: 'configuration_invalid',
      durationMs,
      invalidConfigCount: parsed.issues.length,
      issues: parsed.issues.join('; '),
    });
    return {
      ok: false,
      outcome: 'failed',
      errorCategory: 'configuration_invalid',
      durationMs,
    };
  }

  let handle: RateLimitCleanupDatabaseHandle | undefined;
  try {
    let db = options.db;
    if (db === undefined) {
      const factory = options.createDb ?? createDefaultPrismaCleanupClient;
      handle = await factory(env);
      db = handle.db;
    }

    const { deletedCount } = await cleanupExpiredRateLimitCounters(db, parsed.config);
    const durationMs = measureDurationMs(startedAt);

    if (deletedCount === 0) {
      logger.info('rate_limit_cleanup.completed', {
        outcome: 'no_eligible_rows',
        deletedCount: 0,
        batchSize: parsed.config.cleanupBatchSize,
        statementTimeoutMs: parsed.config.statementTimeoutMs,
        durationMs,
      });
      return {
        ok: true,
        outcome: 'no_eligible_rows',
        deletedCount: 0,
        batchSize: parsed.config.cleanupBatchSize,
        statementTimeoutMs: parsed.config.statementTimeoutMs,
        durationMs,
      };
    }

    logger.info('rate_limit_cleanup.completed', {
      outcome: 'deleted',
      deletedCount,
      batchSize: parsed.config.cleanupBatchSize,
      statementTimeoutMs: parsed.config.statementTimeoutMs,
      durationMs,
    });
    return {
      ok: true,
      outcome: 'deleted',
      deletedCount,
      batchSize: parsed.config.cleanupBatchSize,
      statementTimeoutMs: parsed.config.statementTimeoutMs,
      durationMs,
    };
  } catch (error) {
    const durationMs = measureDurationMs(startedAt);
    const errorCategory = classifyRateLimitCleanupError(error);
    const details = describeError(error);

    // Emit only safe classification and SQLSTATE/code scalars; never errorMessage/stack,
    // raw SQL params, connection strings, request IDs, hashes, IPs, or actor IDs.
    logger.error('rate_limit_cleanup.failed', {
      outcome: 'failed',
      errorCategory,
      durationMs,
      errorName: details.errorName,
      errorCode: details.errorCode,
      sqlState: details.sqlState,
    });
    return {
      ok: false,
      outcome: 'failed',
      errorCategory,
      durationMs,
    };
  } finally {
    if (handle !== undefined) {
      try {
        await handle.close();
      } catch (closeError) {
        const details = describeError(closeError);
        logger.warn('rate_limit_cleanup.disconnect_failed', {
          errorName: details.errorName,
          errorCode: details.errorCode,
          sqlState: details.sqlState,
        });
      }
    }
  }
}
