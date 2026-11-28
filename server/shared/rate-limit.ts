/**
 * The injectable rate-limiter port (Phase 04J, P5a / P11 / P12).
 *
 * ONE contract, TWO call sites, TWO keyspaces
 * -------------------------------------------
 * The same port is consulted twice per staff write:
 *
 *   · Stage B — the transport guard, keyed on the trusted-proxy-derived client
 *     address, BEFORE the body is read and before identity exists;
 *   · Stage E — `staff-write-boundary`, keyed on the *verified* actor id plus a
 *     server-owned declared action, AFTER the single `requireActor()` call and
 *     BEFORE the domain service.
 *
 * What differs between the two is the key the CALLER composes — `ip:<address>`
 * versus `actor:<actorId>:<action-class>`. The port therefore does not compose,
 * parse, normalise or interpret keys: if it did, the two keyspaces would be one
 * policy and a request could influence how its own key is built.
 *
 * WHAT THE PORT MUST NOT BE
 * -------------------------
 *   · It is not a global mutable singleton. It is passed in as a dependency by
 *     the composition root; a request cannot select, replace or configure it.
 *   · It is not an in-memory production counter. No adapter is implemented in
 *     Phase 04J at all: P5b (the persistent PostgreSQL adapter and its counter
 *     table) is separately gated. Missing it means fail closed, never a
 *     per-process substitute that would silently reset on every deploy and
 *     differ per instance.
 *   · It does not contain thresholds. Allowance, window and burst are the
 *     adapter's policy (SW-6.1b, owner-supplied); no numeric value is invented
 *     here or at a call site.
 *
 * FAIL CLOSED
 * -----------
 * Three outcomes exist: allowed, denied (optionally with a truthful retry
 * duration), unavailable. A thrown adapter error, a malformed decision or an
 * absent port is classified as UNAVAILABLE and the request is refused with
 * `RATE_LIMIT_UNAVAILABLE` (HTTP 503). A denial is `RATE_LIMITED` (HTTP 429).
 * Neither is ever a 500, and a denial is never reported as an outage or vice
 * versa.
 *
 * Dependency-free apart from the error vocabulary, so both call sites and the
 * tests share exactly one classification.
 */

import { DomainError, normalizeRetryAfterSeconds } from '@/server/shared/errors';

/** What a caller asks the limiter to spend one unit against. */
export interface RateLimitAttempt {
  /**
   * The caller-composed key. Server-owned parts only: a trusted client address
   * at Stage B, or the verified actor id plus a declared action class at Stage
   * E. Never a header, cookie, body field, query parameter or URL segment.
   */
  readonly key: string;
}

/** The only three outcomes the application understands. */
export type RateLimitDecision =
  | { readonly outcome: 'allowed' }
  /**
   * Refused. `retryAfterSeconds` is optional: when absent or invalid the
   * response omits `Retry-After` rather than inventing a duration.
   */
  | { readonly outcome: 'denied'; readonly retryAfterSeconds?: number }
  /** The limiter could not be consulted. Always fail closed. */
  | { readonly outcome: 'unavailable' };

/**
 * The port. Implementations own their own store and threshold policy; the
 * application owns the key and the failure classification.
 */
export interface RateLimiterPort {
  consume(attempt: RateLimitAttempt): Promise<RateLimitDecision>;
}

/** Safe messages. Neither leaks a threshold, a counter value or a provider. */
const RATE_LIMITED_MESSAGE = 'Too many requests. Please wait and try again.';
const RATE_LIMIT_UNAVAILABLE_MESSAGE =
  'This endpoint is temporarily unavailable. Please try again later.';

/**
 * Classifies one decision. A malformed value (not one of the three outcomes) is
 * treated as unavailable — fail closed, never "assume allowed".
 */
function classify(decision: unknown): RateLimitDecision {
  if (typeof decision !== 'object' || decision === null) return { outcome: 'unavailable' };
  const outcome = (decision as { outcome?: unknown }).outcome;
  if (outcome === 'allowed') return { outcome: 'allowed' };
  if (outcome === 'denied') {
    // A denial is a denial. A duration that is absent or unusable simply means
    // the response carries NO `Retry-After` — the code never invents, rounds or
    // substitutes one. Only a decision that is not one of the three outcomes is
    // treated as an outage.
    const retryAfterSeconds = normalizeRetryAfterSeconds(
      (decision as { retryAfterSeconds?: unknown }).retryAfterSeconds,
    );
    return retryAfterSeconds === undefined
      ? { outcome: 'denied' }
      : { outcome: 'denied', retryAfterSeconds };
  }
  return { outcome: 'unavailable' };
}

/**
 * Consults the port and classifies the result, converting an adapter throw into
 * `unavailable`. This is the ONE place a limiter failure is classified, so the
 * two call sites cannot disagree about what an outage means.
 */
export async function consumeRateLimit(
  port: RateLimiterPort | undefined,
  attempt: RateLimitAttempt,
): Promise<RateLimitDecision> {
  if (port === undefined) return { outcome: 'unavailable' };
  if (typeof attempt.key !== 'string' || attempt.key.trim() === '') {
    // A caller that cannot name the budget it is spending is a programming
    // error; fail closed instead of inventing a shared/empty key.
    return { outcome: 'unavailable' };
  }
  try {
    return classify(await port.consume(attempt));
  } catch {
    return { outcome: 'unavailable' };
  }
}

/**
 * Enforces one limiter call, throwing the domain error the HTTP projection maps.
 *
 * `RATE_LIMITED` carries a retry duration ONLY when the limiter supplied a valid
 * one. `RATE_LIMIT_UNAVAILABLE` is the fail-closed outcome for an absent port, a
 * malformed decision or an adapter failure. Nothing about the limiter's
 * implementation (provider, threshold, remaining quota, key) is included in the
 * message or the error.
 */
export async function enforceRateLimit(
  port: RateLimiterPort | undefined,
  attempt: RateLimitAttempt,
): Promise<void> {
  const decision = await consumeRateLimit(port, attempt);

  if (decision.outcome === 'allowed') return;

  if (decision.outcome === 'denied') {
    throw new DomainError({
      code: 'RATE_LIMITED',
      message: RATE_LIMITED_MESSAGE,
      ...(decision.retryAfterSeconds === undefined
        ? {}
        : { retryAfterSeconds: decision.retryAfterSeconds }),
    });
  }

  throw new DomainError({
    code: 'RATE_LIMIT_UNAVAILABLE',
    message: RATE_LIMIT_UNAVAILABLE_MESSAGE,
  });
}

/** Safe text for either limiter failure, used by the transport projection. */
export const RATE_LIMIT_MESSAGES = Object.freeze({
  RATE_LIMITED: RATE_LIMITED_MESSAGE,
  RATE_LIMIT_UNAVAILABLE: RATE_LIMIT_UNAVAILABLE_MESSAGE,
});
