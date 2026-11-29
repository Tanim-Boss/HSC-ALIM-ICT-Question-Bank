import 'server-only';

/**
 * Composition root for the Phase 04K staff write Route Handlers.
 *
 * WHY THIS MODULE EXISTS
 * ----------------------
 * A Route Handler needs two things that are fixed before any request exists:
 *
 *   1. the Stage A–C guard dependencies (transport policy + IP limiter), and
 *   2. the Stage E actor limiter for the staff write boundary.
 *
 * Both come from the same composition root (Phase 04I §4.5.1): server-side
 * injection at composition time, never from request input. This module is the
 * single place that assembles them, so production wiring is knowable from one
 * file instead of scattered across eight handlers.
 *
 * FAIL CLOSED
 * ------------
 * Production composition creates two stateless instances of the same
 * PostgreSQL adapter, one for each existing injection point. Both use the
 * shared database counter table, but have independent server-supplied policy
 * and HMAC namespaces. Missing/invalid policy or database configuration leaves
 * the corresponding port absent; the current guard/boundary then refuse with
 * 503. Database errors also become unavailable in the adapter. There is no
 * in-memory fallback or request-controlled selection.
 *
 * TEST SEAM
 * ---------
 * Explicitly injected limiter ports remain available for deterministic unit
 * tests. If either is injected, composition does not silently fill the other
 * with a production adapter.
 */

import { logger } from '@/server/shared/logger';
import type { RateLimiterPort } from '@/server/shared/rate-limit';
import { parsePersistentRateLimitConfig } from '@/server/shared/persistent-rate-limit-config';
import { PostgresRateLimiter } from '@/server/shared/postgres-rate-limiter';
import { PrismaPostgresRateLimitCounterStore } from '@/server/shared/postgres-rate-limit-store';

import {
  loadStaffWriteGuardDependencies,
  type ComposedStaffWriteGuardDependencies,
} from './dependencies';
import type { WriteRejection } from './errors';

/** Everything a write Route Handler needs, already validated. */
export interface StaffWriteComposition {
  readonly guard: ComposedStaffWriteGuardDependencies;
  /** The Stage E actor/action limiter; absent configuration fails closed. */
  readonly actorLimiter?: RateLimiterPort;
}

export type StaffWriteCompositionResult =
  | { readonly ok: true; readonly composition: StaffWriteComposition }
  | { readonly ok: false; readonly rejection: WriteRejection };

export interface ComposeStaffWriteOptions {
  /** Defaults to `process.env`; injectable so tests never mutate the process. */
  readonly env?: Record<string, string | undefined>;
  /** Stage B IP limiter override, used by tests; absent means production composition. */
  readonly ipLimiter?: RateLimiterPort;
  /** Stage E actor limiter override, used by tests; absent means production composition. */
  readonly actorLimiter?: RateLimiterPort;
}

/**
 * Loads the transport configuration and assembles both limiter ports.
 *
 * Returns a fail-closed 503 rejection instead of throwing when the transport
 * configuration is unusable. The caller (Route Handler) answers 503 and no
 * write is attempted.
 */
export function loadStaffWriteComposition(
  options: ComposeStaffWriteOptions = {},
): StaffWriteCompositionResult {
  const env = options.env ?? process.env;
  let ipLimiter = options.ipLimiter;
  let actorLimiter = options.actorLimiter;

  // Fakes and explicitly supplied ports are never mixed with production
  // adapters. Production uses two configured instances of the same adapter so
  // the opaque key contract remains unchanged while IP and actor policies stay
  // independently owner-configurable.
  if (ipLimiter === undefined && actorLimiter === undefined) {
    const parsed = parsePersistentRateLimitConfig(env);
    if (parsed.ok) {
      const store = new PrismaPostgresRateLimitCounterStore();
      ipLimiter = new PostgresRateLimiter(
        {
          namespace: 'staff-write-ip',
          keySecret: parsed.config.keySecret,
          ...parsed.config.ip,
          cleanupBatchSize: parsed.config.cleanupBatchSize,
          statementTimeoutMs: parsed.config.statementTimeoutMs,
        },
        store,
      );
      actorLimiter = new PostgresRateLimiter(
        {
          namespace: 'staff-write-actor-action',
          keySecret: parsed.config.keySecret,
          ...parsed.config.actor,
          cleanupBatchSize: parsed.config.cleanupBatchSize,
          statementTimeoutMs: parsed.config.statementTimeoutMs,
        },
        store,
      );
    } else {
      logger.error('staff_write_api.rate_limiter_configuration_invalid', {
        issues: parsed.issues.join('; '),
      });
    }
  }

  const guardResult = loadStaffWriteGuardDependencies({
    env,
    ...(ipLimiter === undefined ? {} : { ipLimiter }),
  });

  if (!guardResult.ok) {
    return { ok: false, rejection: guardResult.rejection };
  }

  const composition: StaffWriteComposition = Object.freeze({
    guard: guardResult.dependencies,
    ...(actorLimiter === undefined ? {} : { actorLimiter }),
  });

  return { ok: true, composition };
}
