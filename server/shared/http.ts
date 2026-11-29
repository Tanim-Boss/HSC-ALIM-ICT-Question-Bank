/**
 * Shared HTTP projection primitives for the staff APIs.
 *
 * WHY THIS MODULE EXISTS (Phase 04J)
 * ----------------------------------
 * Two API slices now share one wire contract: the Phase 04G read routes
 * (`server/questions/read-api/errors.ts`) and the Phase 04J staff write
 * transport guard (`server/questions/write-api/errors.ts`). Duplicating the
 * envelope, the no-store headers, the request-id header and the
 * domain-code-to-status table in both places is how the two drift apart — and a
 * status that differs between two endpoints is a security policy that differs
 * between two endpoints.
 *
 * So the invariant pieces live here, once:
 *
 *   · the OD-17 §9 envelope shape `{ error: { code, message, requestId } }`;
 *   · `Cache-Control: private, no-store` on every staff response;
 *   · the server-generated `X-Request-Id` header;
 *   · the approved domain-code → HTTP status map;
 *   · the bounded validation-detail projection (never raw `violations[]`);
 *   · `Retry-After`, emitted only from a validated duration.
 *
 * WHAT IT IS NOT
 * --------------
 * It is not an error taxonomy: the codes belong to `server/shared/errors.ts`
 * (domain) and to each transport module (its own transport-only codes). It does
 * not log, and it does not decide policy — a caller supplies the request id it
 * generated, never one the client sent.
 *
 * Dependency-free apart from the error vocabulary, so it is unit-testable in
 * any environment and importable from a pure module.
 */

import {
  DomainError,
  normalizeRetryAfterSeconds,
  type DomainErrorCode,
} from '@/server/shared/errors';
import { newRequestId } from '@/server/shared/logger';

export { newRequestId };

/** Stack traces, SQL and connection text never reach a client. */
export const MAX_ERROR_MESSAGE_LENGTH = 500;

/** What a caller sees when nothing safe can be said. */
export const INTERNAL_ERROR_MESSAGE = 'The request could not be completed.';

/**
 * How many validation entries a response may carry.
 *
 * This is a PROJECTION bound, not a rate-limit or business threshold: it caps
 * how much of a multi-violation failure is echoed back, so a deliberately
 * invalid document cannot turn an error response into an amplifier. Entries are
 * projected to `{ code, field }` only — never the raw `DomainError` objects,
 * their messages, invariants or constraint names.
 */
export const MAX_VALIDATION_DETAILS = 20;

/** The longest field path a validation detail may echo. */
export const MAX_VALIDATION_FIELD_LENGTH = 200;

/**
 * The status table approved by OD-17 §9, restricted to the codes that have an
 * approved mapping. Deliberately NOT a total map: OD-17 §9 warns that other
 * invariant and `*_CONFLICT` codes need an explicit decision, so an unmapped
 * code is treated as an unexpected failure (logged, generic 500) rather than
 * guessed into a status a caller might act on.
 *
 * `RATE_LIMITED` → 429 and `RATE_LIMIT_UNAVAILABLE` → 503 are Phase 04J (P12
 * and the fail-closed limiter contract). A limiter refusal is never a 500: it
 * is an expected outcome, and an outage is distinguishable from a refusal.
 */
export const STATUS_BY_DOMAIN_CODE: Partial<Record<DomainErrorCode, number>> = {
  UNAUTHENTICATED: 401,
  INACTIVE: 403,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  VALIDATION_FAILED: 422,
  CONTENT_PROFILE_INVALID: 422,
  RATE_LIMITED: 429,
  RATE_LIMIT_UNAVAILABLE: 503,
};

/** The status for a domain code, or `undefined` when no status is approved. */
export function statusForDomainCode(code: DomainErrorCode): number | undefined {
  return STATUS_BY_DOMAIN_CODE[code];
}

/**
 * One bounded validation entry. Exactly two keys, both safe:
 * `code` is a domain error code (never a message or SQL), `field` is the field
 * path the caller can fix.
 */
export interface ValidationDetail {
  readonly code: string;
  readonly field?: string;
}

/** A domain code is `UPPER_SNAKE_CASE`; anything else is not projected. */
const VALIDATION_CODE = /^[A-Z][A-Z0-9_]{0,63}$/;

function stringFieldOf(value: object, key: string): string | undefined {
  const field = (value as Record<string, unknown>)[key];
  return typeof field === 'string' ? field : undefined;
}

/**
 * Projects a multi-violation failure into bounded `{ code, field }` entries.
 *
 * The input is intentionally typed `unknown`: callers hand it whatever the
 * domain error carries (e.g. `PublishRejectedError.violations`) and this
 * function decides what may be echoed. Anything that is not an object with a
 * well-formed code is dropped; messages, invariants, constraint names and any
 * other internal field are never copied. The result is capped at
 * `MAX_VALIDATION_DETAILS`, so the projection is bounded by construction.
 *
 * Duplicates (same code + field) are collapsed, because a repeated entry carries
 * no additional information and would only consume the bound.
 */
export function projectValidationDetails(violations: readonly unknown[]): ValidationDetail[] {
  const details: ValidationDetail[] = [];
  const seen = new Set<string>();

  for (const violation of violations) {
    if (details.length >= MAX_VALIDATION_DETAILS) break;
    if (typeof violation !== 'object' || violation === null) continue;

    const code = stringFieldOf(violation, 'code');
    if (code === undefined || !VALIDATION_CODE.test(code)) continue;

    const rawField = stringFieldOf(violation, 'field');
    const field =
      rawField === undefined || rawField.trim() === ''
        ? undefined
        : rawField.slice(0, MAX_VALIDATION_FIELD_LENGTH);

    const key = `${code}\u0000${field ?? ''}`;
    if (seen.has(key)) continue;
    seen.add(key);

    details.push(field === undefined ? { code } : { code, field });
  }

  return details;
}

/**
 * Reads the violations a domain error carries, if any, without assuming a
 * class: `PublishRejectedError` is a `DomainError` subclass whose extra
 * `violations` array must never be serialized wholesale.
 */
export function violationsOf(error: unknown): readonly unknown[] {
  if (typeof error !== 'object' || error === null) return [];
  const violations = (error as { violations?: unknown }).violations;
  return Array.isArray(violations) ? violations : [];
}

/** Truncates a message so an error body stays bounded. */
export function truncateMessage(message: string): string {
  return message.length > MAX_ERROR_MESSAGE_LENGTH
    ? `${message.slice(0, MAX_ERROR_MESSAGE_LENGTH)}…`
    : message;
}

/**
 * `Retry-After` for an error, or `undefined` when no truthful duration exists.
 *
 * Only a `RATE_LIMITED` domain error can carry one, and only when
 * `normalizeRetryAfterSeconds` accepts the limiter-supplied value. An absent or
 * invalid duration means NO header — the code never guesses, rounds or defaults
 * a wait time.
 */
export function retryAfterHeaderFor(error: unknown): string | undefined {
  if (!(error instanceof DomainError) || error.code !== 'RATE_LIMITED') return undefined;
  const seconds = normalizeRetryAfterSeconds(error.retryAfterSeconds);
  return seconds === undefined ? undefined : String(seconds);
}

/** Every staff response — success or failure — forbids shared/public caching. */
export const NO_STORE_CACHE_CONTROL = 'private, no-store';

/** Header carrying the per-request correlation id. */
export const REQUEST_ID_HEADER = 'X-Request-Id';

/** The headers every staff response carries, plus any extra response policy. */
export function responseHeaders(requestId: string, extra?: Record<string, string>): Headers {
  return new Headers({
    'Cache-Control': NO_STORE_CACHE_CONTROL,
    [REQUEST_ID_HEADER]: requestId,
    ...extra,
  });
}

/** A JSON success response with the mandatory private/no-store headers. */
export function jsonResponse(
  body: unknown,
  status: number,
  requestId: string,
  extraHeaders?: Record<string, string>,
): Response {
  return Response.json(body, { status, headers: responseHeaders(requestId, extraHeaders) });
}

/** The minimum shape every staff error body satisfies. Exactly these three keys. */
export interface ApiErrorEnvelopeBase<Code extends string> {
  readonly error: {
    readonly code: Code;
    readonly message: string;
    readonly requestId: string;
    /**
     * Optional, bounded and safe. Present only when the failure carries
     * multiple validation entries; a single `field` stays in the domain message
     * as before, so the existing envelope is unchanged for every existing code.
     */
    readonly details?: readonly ValidationDetail[];
  };
}

/** Builds the OD-17 §9 error body. `requestId` must be server-generated. */
export function errorEnvelope<Code extends string>(
  code: Code,
  message: string,
  requestId: string,
  details?: readonly ValidationDetail[],
): ApiErrorEnvelopeBase<Code> {
  return {
    error: {
      code,
      message: truncateMessage(message),
      requestId,
      ...(details === undefined || details.length === 0 ? {} : { details }),
    },
  };
}
