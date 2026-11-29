/**
 * Phase 04R — standalone scheduled cleanup CLI worker for `rate_limit_counters`.
 *
 *   DATABASE_URL=… \
 *   STAFF_WRITE_RATE_LIMIT_STATEMENT_TIMEOUT_MS=2000 \
 *   STAFF_WRITE_RATE_LIMIT_CLEANUP_BATCH_SIZE=50 \
 *   npm run db:cleanup-rate-limits
 *
 * Runs one bounded cleanup batch per invocation using the approved T3 bounds
 * (`statementTimeoutMs` 1,000–5,000 ms, `cleanupBatchSize` 1–50). Deferred IP/actor
 * quotas and `STAFF_WRITE_RATE_LIMIT_KEY_SECRET` are NOT required.
 *
 * Runs under plain Node 22 (built-in TypeScript type stripping), so every local
 * import in its graph uses relative `.ts` paths and avoids `server-only` /
 * browser APIs.
 */

import { realpathSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { describeError, logger } from '../../server/shared/logger.ts';
import {
  runScheduledRateLimitCleanup,
  type RateLimitCleanupResult,
  type RunRateLimitCleanupOptions,
} from '../../server/shared/rate-limit-cleanup.ts';

export interface CleanupCliRun {
  readonly exitCode: number;
  readonly result: RateLimitCleanupResult;
}

export async function runCleanupCli(
  argv: readonly string[] = [],
  options: RunRateLimitCleanupOptions = {},
): Promise<CleanupCliRun> {
  const args = argv.filter((arg) => arg !== '--');
  if (args.length > 0) {
    logger.error('rate_limit_cleanup.failed', {
      outcome: 'failed',
      errorCategory: 'configuration_invalid',
      durationMs: 0,
      invalidConfigCount: 1,
      issues: 'CLI arguments are not accepted; supply configuration via environment variables',
    });
    return {
      exitCode: 2,
      result: {
        ok: false,
        outcome: 'failed',
        errorCategory: 'configuration_invalid',
        durationMs: 0,
      },
    };
  }

  const result = await runScheduledRateLimitCleanup(options);
  return {
    exitCode: result.ok ? 0 : 1,
    result,
  };
}

function isMainEntrypoint(): boolean {
  const entry = process.argv[1];
  if (!entry) return false;
  try {
    return realpathSync(resolve(entry)) === realpathSync(fileURLToPath(import.meta.url));
  } catch {
    return false;
  }
}

if (isMainEntrypoint()) {
  runCleanupCli(process.argv.slice(2)).then(
    ({ exitCode }) => {
      process.exit(exitCode);
    },
    (error: unknown) => {
      const details = describeError(error);
      logger.error('rate_limit_cleanup.failed', {
        outcome: 'failed',
        errorCategory: 'unexpected_error',
        durationMs: 0,
        errorName: details.errorName,
        errorCode: details.errorCode,
        sqlState: details.sqlState,
      });
      process.exit(1);
    },
  );
}
