import 'server-only';

import { createHmac } from 'node:crypto';

import { describeError, logger } from '@/server/shared/logger';
import type {
  RateLimitAttempt,
  RateLimitDecision,
  RateLimiterPort,
} from '@/server/shared/rate-limit';

/** Separate cryptographic keyspaces without parsing the opaque port key. */
export type RateLimitNamespace = 'staff-write-ip' | 'staff-write-actor-action';

export interface AtomicRateLimitCounterInput {
  readonly keyHash: Buffer;
  readonly windowMs: number;
  readonly cleanupBatchSize: number;
  readonly statementTimeoutMs: number;
}

export interface AtomicRateLimitCounterResult {
  /** The committed counter value, from PostgreSQL's atomic upsert. */
  readonly count: bigint;
  /** Seconds until the DB-derived bucket boundary; absent if unusable. */
  readonly retryAfterSeconds?: number;
}

export interface AtomicRateLimitCounterStore {
  increment(input: AtomicRateLimitCounterInput): Promise<AtomicRateLimitCounterResult>;
}

export interface PostgresRateLimiterConfig {
  readonly namespace: RateLimitNamespace;
  readonly keySecret: string;
  readonly limit: number;
  readonly windowMs: number;
  readonly cleanupBatchSize: number;
  readonly statementTimeoutMs: number;
}

/**
 * PostgreSQL-backed `RateLimiterPort` implementation.
 *
 * The key remains opaque: this adapter never parses it to infer an IP or actor.
 * Separate instances carry separate server-side policy/namespace configuration
 * through the existing Stage B and Stage E composition slots.
 */
export class PostgresRateLimiter implements RateLimiterPort {
  constructor(
    private readonly config: PostgresRateLimiterConfig,
    private readonly store: AtomicRateLimitCounterStore,
  ) {}

  async consume(attempt: RateLimitAttempt): Promise<RateLimitDecision> {
    if (
      typeof attempt?.key !== 'string' ||
      attempt.key.trim().length === 0 ||
      attempt.key.length > 512
    ) {
      return { outcome: 'unavailable' };
    }

    const { namespace, keySecret, limit, windowMs, cleanupBatchSize, statementTimeoutMs } =
      this.config;
    if (
      !keySecret ||
      !Number.isSafeInteger(limit) ||
      limit < 1 ||
      !Number.isSafeInteger(windowMs) ||
      windowMs < 1 ||
      !Number.isSafeInteger(cleanupBatchSize) ||
      cleanupBatchSize < 1 ||
      !Number.isSafeInteger(statementTimeoutMs) ||
      statementTimeoutMs < 1
    ) {
      return { outcome: 'unavailable' };
    }

    try {
      const keyHash = createHmac('sha256', keySecret)
        .update(namespace)
        .update('\0')
        .update(attempt.key, 'utf8')
        .digest();
      const result = await this.store.increment({
        keyHash,
        windowMs,
        cleanupBatchSize,
        statementTimeoutMs,
      });

      if (typeof result.count !== 'bigint' || result.count < 1n) {
        return { outcome: 'unavailable' };
      }
      if (result.count <= BigInt(limit)) return { outcome: 'allowed' };

      const retryAfterSeconds = result.retryAfterSeconds;
      if (
        typeof retryAfterSeconds === 'number' &&
        Number.isSafeInteger(retryAfterSeconds) &&
        retryAfterSeconds > 0
      ) {
        return { outcome: 'denied', retryAfterSeconds };
      }
      return { outcome: 'denied' };
    } catch (error) {
      // Keep operations diagnosable without logging identity keys or query inputs.
      const details = describeError(error);
      logger.error('staff_write_api.rate_limiter_unavailable', {
        namespace,
        errorName: details.errorName,
        errorCode: details.errorCode,
        sqlState: details.sqlState,
      });
      // Store errors and timeouts are indistinguishable to callers and fail closed.
      return { outcome: 'unavailable' };
    }
  }
}
