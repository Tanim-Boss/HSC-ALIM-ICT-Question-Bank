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
 * FAIL CLOSED (P5b NOT AUTHORIZED)
 * --------------------------------
 * No limiter adapter is composed here, because none is authorized: P5b (the
 * persistent PostgreSQL adapter) is separately gated. Both limiters are left
 * undefined and every write fails closed:
 *
 *   · the guard refuses at Stage B with 503 (`RATE_LIMIT_UNAVAILABLE`) before
 *     the body is read and before identity is resolved;
 *   · the boundary would refuse at Stage E with 503 if it were ever reached.
 *
 * There is no in-memory production fallback and no permissive default. A
 * future deployment composes the real adapter at exactly this seam — neither
 * the guard, the boundary nor the handlers change.
 *
 * TEST SEAM
 * ---------
 * `loadStaffWriteComposition` accepts injectable limiters so tests can compose
 * deterministic fakes. Production calls it with no limiters. The code path is
 * identical in both cases; only the composition differs.
 */

import type { RateLimiterPort } from '@/server/shared/rate-limit';

import {
  loadStaffWriteGuardDependencies,
  type ComposedStaffWriteGuardDependencies,
} from './dependencies';
import type { WriteRejection } from './errors';

/** Everything a write Route Handler needs, already validated. */
export interface StaffWriteComposition {
  readonly guard: ComposedStaffWriteGuardDependencies;
  /**
   * The Stage E actor limiter. `undefined` until P5b is authorized — the
   * boundary then refuses every write with 503 rather than substituting an
   * in-memory counter.
   */
  readonly actorLimiter?: RateLimiterPort;
}

export type StaffWriteCompositionResult =
  | { readonly ok: true; readonly composition: StaffWriteComposition }
  | { readonly ok: false; readonly rejection: WriteRejection };

export interface ComposeStaffWriteOptions {
  /** Defaults to `process.env`; injectable so tests never mutate the process. */
  readonly env?: Record<string, string | undefined>;
  /** Stage B IP limiter. Absent until P5b — absence is fail-closed, not an error. */
  readonly ipLimiter?: RateLimiterPort;
  /** Stage E actor limiter. Absent until P5b — absence is fail-closed, not an error. */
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
  const guardResult = loadStaffWriteGuardDependencies({
    env: options.env ?? process.env,
    ...(options.ipLimiter === undefined ? {} : { ipLimiter: options.ipLimiter }),
  });

  if (!guardResult.ok) {
    return { ok: false, rejection: guardResult.rejection };
  }

  const composition: StaffWriteComposition = Object.freeze({
    guard: guardResult.dependencies,
    ...(options.actorLimiter === undefined ? {} : { actorLimiter: options.actorLimiter }),
  });

  return { ok: true, composition };
}
