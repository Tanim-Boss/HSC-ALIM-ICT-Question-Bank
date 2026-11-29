/**
 * Configuration for the PostgreSQL-backed fixed-window rate limiter.
 *
 * No allowance, window, timeout, batch size, or secret has a default. An absent
 * or malformed value means the production composition does not construct a
 * limiter; the existing request guard then fails closed with 503.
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

function positiveInteger(value: string | undefined): number | undefined {
  if (value === undefined || !/^\d+$/.test(value)) return undefined;
  const parsed = Number(value);
  return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : undefined;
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

  const ipLimit = positiveInteger(env[PERSISTENT_RATE_LIMIT_ENV.ipLimit]);
  if (ipLimit === undefined) {
    issues.push(`${PERSISTENT_RATE_LIMIT_ENV.ipLimit}: required positive whole number`);
  }
  const ipWindowMs = positiveInteger(env[PERSISTENT_RATE_LIMIT_ENV.ipWindowMs]);
  if (ipWindowMs === undefined) {
    issues.push(`${PERSISTENT_RATE_LIMIT_ENV.ipWindowMs}: required positive whole number`);
  }
  const actorLimit = positiveInteger(env[PERSISTENT_RATE_LIMIT_ENV.actorLimit]);
  if (actorLimit === undefined) {
    issues.push(`${PERSISTENT_RATE_LIMIT_ENV.actorLimit}: required positive whole number`);
  }
  const actorWindowMs = positiveInteger(env[PERSISTENT_RATE_LIMIT_ENV.actorWindowMs]);
  if (actorWindowMs === undefined) {
    issues.push(`${PERSISTENT_RATE_LIMIT_ENV.actorWindowMs}: required positive whole number`);
  }

  const statementTimeoutMs = positiveInteger(env[PERSISTENT_RATE_LIMIT_ENV.statementTimeoutMs]);
  // PostgreSQL's statement_timeout is an int32 millisecond setting.
  if (statementTimeoutMs === undefined || statementTimeoutMs > 2_147_483_647) {
    issues.push(
      `${PERSISTENT_RATE_LIMIT_ENV.statementTimeoutMs}: required positive whole number within PostgreSQL's int32 millisecond range`,
    );
  }

  const cleanupBatchSize = positiveInteger(env[PERSISTENT_RATE_LIMIT_ENV.cleanupBatchSize]);
  // The SQL LIMIT is an integer. The bound makes each cleanup pass finite.
  if (cleanupBatchSize === undefined || cleanupBatchSize > 2_147_483_647) {
    issues.push(
      `${PERSISTENT_RATE_LIMIT_ENV.cleanupBatchSize}: required positive whole number within PostgreSQL's int32 range`,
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
