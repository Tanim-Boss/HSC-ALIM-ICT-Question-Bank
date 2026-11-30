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
 * Runtime contract: requires Node.js `22.18.0+` (within 22.x) or `>=24.0.0`
 * for unflagged built-in TypeScript type stripping and `@prisma/client@7.10.1`
 * support (`^20.19 || ^22.12 || >=24.0`; all Node `23.x` versions are rejected,
 * while `package.json#engines` stays `>=20.9.0` for the Next.js app).
 * `npm run db:cleanup-rate-limits` invokes `scripts/db/cleanup-rate-limits-cli.mjs`
 * so unsupported Node runtimes fail closed before TypeScript loading; direct `.ts`
 * invocation also checks the same runtime contract prior to DB initialization.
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
import { checkCleanupNodeRuntime } from './cleanup-rate-limits-cli.mjs';

export interface CleanupCliOptions extends RunRateLimitCleanupOptions {
  readonly nodeVersion?: string;
}

export interface CleanupCliRun {
  readonly exitCode: number;
  readonly result: RateLimitCleanupResult;
}

export async function runCleanupCli(
  argv: readonly string[] = [],
  options: CleanupCliOptions = {},
): Promise<CleanupCliRun> {
  const runtime = checkCleanupNodeRuntime(options.nodeVersion ?? process.versions.node);
  if (!runtime.ok) {
    logger.error('rate_limit_cleanup.failed', {
      outcome: 'failed',
      errorCategory: 'configuration_invalid',
      durationMs: 0,
      errorName: 'UnsupportedNodeRuntimeError',
      requiredNode: runtime.requiredNode,
      actualNode: runtime.actualNode,
      invalidConfigCount: 1,
      issues: runtime.issues,
    });
    return {
      exitCode: 1,
      result: {
        ok: false,
        outcome: 'failed',
        errorCategory: 'configuration_invalid',
        durationMs: 0,
      },
    };
  }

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
