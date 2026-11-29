/**
 * Configuration for the PostgreSQL-backed fixed-window rate limiter.
 *
 * No allowance, window, timeout, batch size, or secret has a default. An
 * absent, malformed, or out-of-bounds value means the production composition
 * does not construct a limiter; the existing request guard then fails closed
 * with 503.
 *
 * The numeric ranges below are approved Phase 04Q (D-T3-1 through D-T3-3)
 * operational safety bounds, not production traffic-derived quota selections
 * (D-T3-4 remains deferred).
 */

export const PERSISTENT_RATE_LIMIT_ENV = Object.freeze({
  keySecret: 'STAFF_WRITE_RATE_LIMIT_KEY_SECRET',
  ipLimit: 'STAFF_WRITE_IP_LIMIT',
  ipWindowMs: 'STAFF_WRITE_IP_WINDOW_MS',
  actorLimit: 'STAFF_WRITE_ACTOR_LIMIT',
  actorWindowMs: 'STAFF_WRITE_ACTOR_WINDOW_MS',
  statementTimeoutMs: 'STAFF_WRITE_RATE_LIMIT_STATEMENT_TIMEOUT_MS',
  cleanupBatchSize: 'STAFF_WRITE_RATE_LIMIT_CLEANUP_BATCH_SIZE',
});

export interface RateLimitNumericBounds {
  readonly min: number;
  readonly max: number;
}

/**
 * Approved code-enforced safety envelopes (D-T3-1 through D-T3-3).
 *
 * These are engineering safety bounds, not production release quotas.
 */
export const PERSISTENT_RATE_LIMIT_BOUNDS = Object.freeze({
  ipLimit: Object.freeze<RateLimitNumericBounds>({ min: 1, max: 1_000 }),
  ipWindowMs: Object.freeze<RateLimitNumericBounds>({ min: 1_000, max: 86_400_000 }),
  actorLimit: Object.freeze<RateLimitNumericBounds>({ min: 1, max: 1_000 }),
  actorWindowMs: Object.freeze<RateLimitNumericBounds>({ min: 1_000, max: 86_400_000 }),
  statementTimeoutMs: Object.freeze<RateLimitNumericBounds>({ min: 1_000, max: 5_000 }),
  cleanupBatchSize: Object.freeze<RateLimitNumericBounds>({ min: 1, max: 50 }),
});

export interface RateLimitPolicyConfig {
  readonly limit: number;
  readonly windowMs: number;
}

export interface PersistentRateLimitConfig {
  /** HMAC key; raw IPs and actor/action keys are never stored. */
  readonly keySecret: string;
  readonly statementTimeoutMs: number;
  readonly cleanupBatchSize: number;
  readonly ip: RateLimitPolicyConfig;
  readonly actor: RateLimitPolicyConfig;
}

export type PersistentRateLimitConfigResult =
  | { readonly ok: true; readonly config: PersistentRateLimitConfig }
  | { readonly ok: false; readonly issues: readonly string[] };

/** Canonical positive decimal integer string (no leading zeros, signs, spaces, or exponents). */
const CANONICAL_POSITIVE_INTEGER_PATTERN = /^[1-9][0-9]*$/;

function positiveInteger(value: string | undefined): number | undefined {
  if (typeof value !== 'string' || !CANONICAL_POSITIVE_INTEGER_PATTERN.test(value)) {
    return undefined;
  }
  const parsed = Number(value);
  return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : undefined;
}

function boundedPositiveInteger(
  value: string | undefined,
  bounds: RateLimitNumericBounds,
): number | undefined {
  const parsed = positiveInteger(value);
  if (parsed === undefined) return undefined;
  return parsed >= bounds.min && parsed <= bounds.max ? parsed : undefined;
}

function rangeIssue(name: string, bounds: RateLimitNumericBounds): string {
  return `${name}: required canonical positive whole number between ${bounds.min} and ${bounds.max}`;
}

/** Parse server-only, release-supplied values without silently supplying policy. */
export function parsePersistentRateLimitConfig(
  env: Record<string, string | undefined>,
): PersistentRateLimitConfigResult {
  const issues: string[] = [];
  if (!env.DATABASE_URL?.trim()) {
    issues.push('DATABASE_URL: required for the PostgreSQL rate-limit store');
  }

  const rawSecret = env[PERSISTENT_RATE_LIMIT_ENV.keySecret];
  const keySecret = rawSecret?.trim();

  if (!keySecret) {
    issues.push(`${PERSISTENT_RATE_LIMIT_ENV.keySecret}: required`);
  } else if (Buffer.byteLength(keySecret, 'utf8') < 32) {
    issues.push(`${PERSISTENT_RATE_LIMIT_ENV.keySecret}: must contain at least 32 UTF-8 bytes`);
  }

  const ipLimit = boundedPositiveInteger(
    env[PERSISTENT_RATE_LIMIT_ENV.ipLimit],
    PERSISTENT_RATE_LIMIT_BOUNDS.ipLimit,
  );
  if (ipLimit === undefined) {
    issues.push(
      rangeIssue(PERSISTENT_RATE_LIMIT_ENV.ipLimit, PERSISTENT_RATE_LIMIT_BOUNDS.ipLimit),
    );
  }

  const ipWindowMs = boundedPositiveInteger(
    env[PERSISTENT_RATE_LIMIT_ENV.ipWindowMs],
    PERSISTENT_RATE_LIMIT_BOUNDS.ipWindowMs,
  );
  if (ipWindowMs === undefined) {
    issues.push(
      rangeIssue(PERSISTENT_RATE_LIMIT_ENV.ipWindowMs, PERSISTENT_RATE_LIMIT_BOUNDS.ipWindowMs),
    );
  }

  const actorLimit = boundedPositiveInteger(
    env[PERSISTENT_RATE_LIMIT_ENV.actorLimit],
    PERSISTENT_RATE_LIMIT_BOUNDS.actorLimit,
  );
  if (actorLimit === undefined) {
    issues.push(
      rangeIssue(PERSISTENT_RATE_LIMIT_ENV.actorLimit, PERSISTENT_RATE_LIMIT_BOUNDS.actorLimit),
    );
  }

  const actorWindowMs = boundedPositiveInteger(
    env[PERSISTENT_RATE_LIMIT_ENV.actorWindowMs],
    PERSISTENT_RATE_LIMIT_BOUNDS.actorWindowMs,
  );
  if (actorWindowMs === undefined) {
    issues.push(
      rangeIssue(
        PERSISTENT_RATE_LIMIT_ENV.actorWindowMs,
        PERSISTENT_RATE_LIMIT_BOUNDS.actorWindowMs,
      ),
    );
  }

  const statementTimeoutMs = boundedPositiveInteger(
    env[PERSISTENT_RATE_LIMIT_ENV.statementTimeoutMs],
    PERSISTENT_RATE_LIMIT_BOUNDS.statementTimeoutMs,
  );
  if (statementTimeoutMs === undefined) {
    issues.push(
      rangeIssue(
        PERSISTENT_RATE_LIMIT_ENV.statementTimeoutMs,
        PERSISTENT_RATE_LIMIT_BOUNDS.statementTimeoutMs,
      ),
    );
  }

  const cleanupBatchSize = boundedPositiveInteger(
    env[PERSISTENT_RATE_LIMIT_ENV.cleanupBatchSize],
    PERSISTENT_RATE_LIMIT_BOUNDS.cleanupBatchSize,
  );
  if (cleanupBatchSize === undefined) {
    issues.push(
      rangeIssue(
        PERSISTENT_RATE_LIMIT_ENV.cleanupBatchSize,
        PERSISTENT_RATE_LIMIT_BOUNDS.cleanupBatchSize,
      ),
    );
  }

  if (
    issues.length > 0 ||
    keySecret === undefined ||
    ipLimit === undefined ||
    ipWindowMs === undefined ||
    actorLimit === undefined ||
    actorWindowMs === undefined ||
    statementTimeoutMs === undefined ||
    cleanupBatchSize === undefined
  ) {
    return { ok: false, issues: Object.freeze(issues) };
  }

  return {
    ok: true,
    config: Object.freeze({
      keySecret,
      statementTimeoutMs,
      cleanupBatchSize,
      ip: Object.freeze({ limit: ipLimit, windowMs: ipWindowMs }),
      actor: Object.freeze({ limit: actorLimit, windowMs: actorWindowMs }),
    }),
  };
}
