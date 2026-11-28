import 'server-only';

/**
 * The staff write transport guard — Stages A, B and C (Phase 04J).
 *
 * EXECUTION ORDER, ENFORCED BY THE CODE'S SHAPE
 * ---------------------------------------------
 *   A. `validateStaffWriteMetadata` — pure metadata checks, no body, no identity.
 *   B. trusted client address → injected IP limiter — no body, no identity.
 *   C. bounded body read → JSON parse — consumes at most the configured ceiling.
 *
 * Every stage that fails returns immediately. The body stream is therefore not
 * pulled on a Stage A or Stage B refusal, and no identity resolution exists in
 * this module at all (a test can prove it by refusing to provide one).
 *
 * WHAT THIS MODULE IS NOT
 * -----------------------
 *   · It is not the enforcement point for authorization. It never imports
 *     `requireActor`, `authorize` or Prisma, so it cannot resolve an actor, and
 *     it decides nothing about whether a caller may perform an operation.
 *   · It is not the actor limiter's owner. Stage E lives inside
 *     `staff-write-boundary` because its key (`actorId`) only exists after
 *     identity, which the boundary — not the guard — resolves.
 *   · It is not a place to configure the limiter. The port and the policy arrive
 *     as dependencies from the composition root; nothing in the request can
 *     select, replace or configure either.
 *
 * FAIL CLOSED
 * -----------
 *   · no trusted-proxy configuration, no usable client address → 503 (refused
 *     before the limiter is even consulted);
 *   · limiter absent, malformed decision or thrown adapter error → 503;
 *   · limiter denial → 429 with a truthful `Retry-After` only when the limiter
 *     supplied one;
 *   · ceiling missing/invalid → 503; over the ceiling → 413;
 *   · unreadable / empty / non-UTF-8 / malformed JSON → 400.
 *
 * No branch is permissive, and no failure is answered with a 500: a limiter
 * outage must not look like a bug, and a caller's bad request must not look like
 * an outage.
 */

import { DomainError, normalizeRetryAfterSeconds } from '@/server/shared/errors';
import { enforceRateLimit, type RateLimiterPort } from '@/server/shared/rate-limit';

import { ipRateLimitKey } from './action-class';
import {
  isUsableBodyCeiling,
  readAndParseJsonBody,
  type BoundedBodyFailure,
  type BoundedJsonFailure,
} from './bounded-body';
import { resolveTrustedClientIp } from './client-ip';
import { writeRejection, type StaffWriteMethod, type WriteRejection } from './errors';
import { validateStaffWriteMetadata, type HeaderSource } from './metadata';
import type { StaffWriteTransportConfig } from './transport-config';

/** The minimum of a request this guard needs. `Request` satisfies it. */
export interface StaffWriteRequest {
  readonly method: string;
  readonly headers: HeaderSource;
  readonly body: ReadableStream<Uint8Array> | null;
}

/** Composed once by the composition root; never by a request. */
export interface StaffWriteGuardDependencies {
  readonly config: StaffWriteTransportConfig;
  /**
   * The Stage B limiter. `undefined` is the honest production state until P5b
   * (the persistent adapter) is separately authorized: the guard then refuses
   * every write instead of substituting an in-memory counter.
   */
  readonly ipLimiter?: RateLimiterPort;
}

export interface StaffWriteGuardSuccess {
  readonly ok: true;
  readonly method: StaffWriteMethod;
  /**
   * The normalised address the limiter was keyed on. The composed limiter KEY is
   * deliberately not returned: it is limiter input, not a value anything
   * downstream needs, and keeping it out of the result means it cannot be
   * serialized into a response by accident.
   */
  readonly clientIp: string;
  /** The parsed JSON value. NOT schema-validated — that is Stage F. */
  readonly json: unknown;
}

export interface StaffWriteGuardFailure {
  readonly ok: false;
  readonly rejection: WriteRejection;
}

export type StaffWriteGuardResult = StaffWriteGuardSuccess | StaffWriteGuardFailure;

function fail(rejection: WriteRejection): StaffWriteGuardFailure {
  return { ok: false, rejection };
}

/**
 * Stage B refusals are already expressed as `DomainError` by the shared limiter
 * contract, so they are translated — not re-decided — here. A `RATE_LIMITED`
 * keeps its truthful retry duration; anything else is an outage.
 */
function rejectionFromLimiterFailure(error: unknown): WriteRejection {
  if (error instanceof DomainError && error.code === 'RATE_LIMITED') {
    const retryAfterSeconds = normalizeRetryAfterSeconds(error.retryAfterSeconds);
    return writeRejection(
      'limiter_denied',
      retryAfterSeconds === undefined ? undefined : { retryAfterSeconds },
    );
  }
  return writeRejection('limiter_unavailable');
}

const BODY_FAILURE_REASONS: Record<BoundedBodyFailure, WriteRejection> = {
  ceiling_unavailable: writeRejection('body_ceiling_unavailable'),
  too_large: writeRejection('body_too_large'),
  unreadable: writeRejection('body_unreadable'),
};

const JSON_FAILURE_REASONS: Record<BoundedJsonFailure, WriteRejection> = {
  empty: writeRejection('body_empty'),
  encoding: writeRejection('body_encoding'),
  malformed: writeRejection('body_malformed_json'),
};

/**
 * Runs Stages A → B → C and returns either the parsed write payload or a
 * pre-domain refusal. It never reads the body before Stage C and never resolves
 * identity.
 */
export async function guardStaffWriteRequest(
  request: StaffWriteRequest,
  dependencies: StaffWriteGuardDependencies,
): Promise<StaffWriteGuardResult> {
  const { config } = dependencies;

  // ── Stage A — pure metadata. No body, no identity, no counters. ──────────
  const metadata = validateStaffWriteMetadata(
    { method: request.method, headers: request.headers },
    config,
  );
  if (!metadata.ok) return fail(metadata.rejection);

  // ── Stage B — trusted client address, then the injected IP limiter. ──────
  const client = resolveTrustedClientIp(request.headers, config.trustedProxyHops);
  if (!client.ok) return fail(writeRejection(client.reason));

  const clientRateLimitKey = ipRateLimitKey(client.ip);
  try {
    await enforceRateLimit(dependencies.ipLimiter, { key: clientRateLimitKey });
  } catch (error) {
    return fail(rejectionFromLimiterFailure(error));
  }

  // ── Stage C — bounded read, then JSON parse. ─────────────────────────────
  // The ceiling is validated BEFORE the body is touched: an unusable
  // configuration must not cause a single byte to be read.
  if (!isUsableBodyCeiling(config.maxBodyBytes)) {
    return fail(writeRejection('body_ceiling_unavailable'));
  }

  const body = await readAndParseJsonBody(request.body, config.maxBodyBytes);
  if (!body.ok) {
    return fail(
      body.reason === 'empty' || body.reason === 'encoding' || body.reason === 'malformed'
        ? JSON_FAILURE_REASONS[body.reason]
        : BODY_FAILURE_REASONS[body.reason],
    );
  }

  return { ok: true, method: metadata.method, clientIp: client.ip, json: body.value };
}

/** Re-exported for route-level typing without a second import site. */
export type { StaffWriteMethod };
