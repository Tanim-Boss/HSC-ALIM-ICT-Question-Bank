import 'server-only';

/**
 * Composition root for the staff write transport guard (Phase 04J, §4.5.1).
 *
 * WHY A COMPOSITION ROOT
 * ----------------------
 * The guard's configuration and the two limiter ports are fixed BEFORE any
 * request exists. Nothing in a request — no header, cookie, query parameter,
 * body field, claim or URL segment — may choose, replace or configure them. This
 * module is the only place that reads `process.env` for the transport policy, so
 * the production wiring is knowable from one file instead of scattered across
 * call sites.
 *
 * NO FALLBACK, NO SINGLETON
 * -------------------------
 *   · A missing or invalid configuration produces a typed failure; the caller
 *     answers 503 and no write is attempted. There is no `http://localhost`
 *     default and no "permit all" mode.
 *   · No limiter adapter is composed here, because none is authorized: P5b (the
 *     persistent PostgreSQL adapter) is separately gated. `ipLimiter` is left
 *     undefined and the guard fails closed at Stage B (503) rather than using an
 *     in-memory counter that would reset on deploy and differ per instance.
 *   · Nothing is stored in a module-level mutable binding. The returned object is
 *     a frozen value passed down by the caller.
 *
 * A future deployment composes the real adapter at exactly this seam —
 * `loadStaffWriteGuardDependencies`. Neither the guard nor the boundary changes.
 */

import { logger } from '@/server/shared/logger';
import type { RateLimiterPort } from '@/server/shared/rate-limit';

import { writeRejection, type WriteRejection } from './errors';
import { parseStaffWriteTransportConfig, type StaffWriteTransportConfig } from './transport-config';

/** Everything the Stage A–C guard needs, already validated. */
export interface ComposedStaffWriteGuardDependencies {
  readonly config: StaffWriteTransportConfig;
  readonly ipLimiter?: RateLimiterPort;
}

export type StaffWriteGuardCompositionResult =
  | { readonly ok: true; readonly dependencies: ComposedStaffWriteGuardDependencies }
  | { readonly ok: false; readonly rejection: WriteRejection };

export interface ComposeStaffWriteGuardOptions {
  /** Defaults to `process.env`; injectable so tests never mutate the process. */
  readonly env?: Record<string, string | undefined>;
  /**
   * The Stage B limiter, supplied by whoever composes the application. Absent
   * until P5b is authorized — absence is a fail-closed state, not an error.
   */
  readonly ipLimiter?: RateLimiterPort;
}

/**
 * Loads and validates the transport configuration, returning a fail-closed 503
 * rejection instead of throwing when it is unusable.
 *
 * The issues are logged server-side (variable names and rules; never a secret)
 * so a misconfiguration is diagnosable from the log rather than only from a
 * caller-visible 503.
 */
export function loadStaffWriteGuardDependencies(
  options: ComposeStaffWriteGuardOptions = {},
): StaffWriteGuardCompositionResult {
  const parsed = parseStaffWriteTransportConfig(options.env ?? process.env);

  if (!parsed.ok) {
    logger.error('staff_write_api.transport_configuration_invalid', {
      issues: parsed.issues.join('; '),
    });
    return { ok: false, rejection: writeRejection('transport_configuration_invalid') };
  }

  const dependencies: ComposedStaffWriteGuardDependencies = Object.freeze({
    config: parsed.config,
    ...(options.ipLimiter === undefined ? {} : { ipLimiter: options.ipLimiter }),
  });

  return { ok: true, dependencies };
}
