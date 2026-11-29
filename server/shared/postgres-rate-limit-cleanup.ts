import 'server-only';

import { getPrisma } from '@/lib/db';

import {
  cleanupExpiredRateLimitCounters,
  runScheduledRateLimitCleanup,
  type RateLimitCleanupDatabaseClient,
  type RateLimitCleanupResult,
} from './rate-limit-cleanup';
import type { PersistentRateLimitCleanupConfig } from './persistent-rate-limit-config';

/**
 * Server-only Next.js/runtime wrapper for rate-limit cleanup using the shared
 * application Prisma singleton (`@/lib/db`). Standalone CLI invocations use
 * `scripts/db/cleanup-rate-limits.ts` so they can manage their own client
 * lifecycle and run under plain Node 22.
 */
export async function cleanupExpiredRateLimitCountersWithPrisma(
  config: PersistentRateLimitCleanupConfig,
): Promise<{ readonly deletedCount: number }> {
  return cleanupExpiredRateLimitCounters(
    getPrisma() as unknown as RateLimitCleanupDatabaseClient,
    config,
  );
}

export async function runPostgresRateLimitCleanup(options?: {
  readonly env?: Record<string, string | undefined>;
}): Promise<RateLimitCleanupResult> {
  return runScheduledRateLimitCleanup({
    ...(options?.env === undefined ? {} : { env: options.env }),
    createDb: async () => ({
      db: getPrisma() as unknown as RateLimitCleanupDatabaseClient,
      close: async () => undefined,
    }),
  });
}
