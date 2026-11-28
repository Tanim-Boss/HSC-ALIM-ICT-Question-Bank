/**
 * Stage G — the staff write response projection (Phase 04J).
 *
 * ONE envelope, ONE status policy
 * -------------------------------
 * Success and failure bodies use the OD-17 §9 envelope that the Phase 04G read
 * API already publishes, `{ error: { code, message, requestId } }`, built by the
 * SAME shared primitives (`server/shared/http.ts`). Phase 04J adds exactly two
 * optional things, both bounded and both justified:
 *
 *   · `details` — at most `MAX_VALIDATION_DETAILS` `{ code, field }` entries,
 *     projected from a multi-violation domain failure. The raw internal
 *     `violations[]` objects, their messages, invariants and constraint names
 *     are never serialized.
 *   · `Retry-After` — a response header, not a body field, and only when the
 *     limiter supplied a valid whole-second duration. No duration is invented,
 *     rounded or defaulted.
 *
 * TRANSPORT CODES
 * ---------------
 * Stage A–C rejections happen before identity, so they cannot be domain errors.
 * They get their own small, stable vocabulary (below). Their messages are
 * deliberately generic: a caller learns that the endpoint refused the request,
 * not which of Host / Origin / `Sec-Fetch-Site` failed, because that distinction
 * is a probing oracle and the approved disclosure table allows only the former.
 * The specific `reason` is kept for server-side diagnosis and tests and is NEVER
 * serialized.
 *
 * `RATE_LIMITED` (429) is a DOMAIN code (P12) and is never a 500; the actor
 * limiter throws it from inside `staff-write-boundary`, so it must survive
 * `withBoundarySafety` (which preserves every `DomainError`).
 *
 * Pure apart from console logging for unexpected failures; no `server-only`, so
 * the projection can be unit-tested in any environment. It never reads a request
 * and never trusts a caller-supplied request id: the id it signs responses with
 * is the one the handler generated.
 */

import { DomainError, type DomainErrorCode } from '@/server/shared/errors';
import {
  INTERNAL_ERROR_MESSAGE,
  errorEnvelope,
  jsonResponse,
  projectValidationDetails,
  retryAfterHeaderFor,
  statusForDomainCode,
  violationsOf,
  type ApiErrorEnvelopeBase,
  type ValidationDetail,
} from '@/server/shared/http';
import { describeError, logger } from '@/server/shared/logger';
import { RATE_LIMIT_MESSAGES } from '@/server/shared/rate-limit';

/**
 * Transport-only codes; no `DomainError` counterpart exists for any of them.
 *
 * CSRF / trusted-origin metadata refusals deliberately reuse the EXISTING domain
 * code `FORBIDDEN` rather than inventing a transport code (Phase 04J B4 / SW-1):
 * a caller must not be able to distinguish "your Origin was rejected" from "you
 * are not permitted" by the response code, the status or the message.
 */
export type WriteTransportCode =
  | 'INVALID_REQUEST' // 400 — unreadable / malformed body
  | 'METHOD_NOT_ALLOWED' // 405 — not POST/PATCH
  | 'INVALID_CONTENT_TYPE' // 415 — not exactly application/json
  | 'UNSUPPORTED_CONTENT_ENCODING' // 415 — Content-Encoding other than identity
  | 'PAYLOAD_TOO_LARGE' // 413 — body over the configured ceiling
  | 'SERVICE_UNAVAILABLE'; // 503 — unusable server-side configuration (body ceiling)

/** Everything the write projection can emit. */
export type StaffWriteErrorCode = DomainErrorCode | WriteTransportCode;

/** The write error envelope: the existing three keys, plus optional bounded details. */
export type StaffWriteErrorEnvelope = ApiErrorEnvelopeBase<StaffWriteErrorCode>;

/**
 * Internal rejection reasons. Not serialized — the wire sees only the code.
 * Enumerated so a stage cannot invent an unclassified outcome.
 */
export type WriteRejectionReason =
  // Stage A — method
  | 'method_not_allowed'
  // Stage A — Host
  | 'host_missing'
  | 'host_duplicate'
  | 'host_malformed'
  | 'host_untrusted'
  // Stage A — Origin
  | 'origin_missing'
  | 'origin_null'
  | 'origin_duplicate'
  | 'origin_malformed'
  | 'origin_untrusted'
  // Stage A — Sec-Fetch-Site
  | 'sec_fetch_site_missing'
  | 'sec_fetch_site_duplicate'
  | 'sec_fetch_site_unsupported'
  // Stage A — Content-Type
  | 'content_type_missing'
  | 'content_type_duplicate'
  | 'content_type_malformed'
  | 'content_type_media_type'
  | 'content_type_parameter'
  // Stage A — Content-Encoding (no decompression is authorized)
  | 'content_encoding_duplicate'
  | 'content_encoding_unsupported'
  // Stage B — trusted client address
  | 'proxy_unconfigured'
  | 'client_ip_missing'
  | 'client_ip_chain_too_short'
  | 'client_ip_invalid'
  // Stage B — limiter
  | 'limiter_denied'
  | 'limiter_unavailable'
  // Composition — server-side transport configuration could not be loaded
  | 'transport_configuration_invalid'
  // Stage C — bounded body read
  | 'body_ceiling_unavailable'
  | 'body_too_large'
  | 'body_unreadable'
  // Stage C — JSON
  | 'body_empty'
  | 'body_encoding'
  | 'body_malformed_json';

/** A refusal produced before the domain layer. Safe to project; `reason` stays internal. */
export interface WriteRejection {
  readonly code: StaffWriteErrorCode;
  readonly status: number;
  /** Server-side diagnosis and test assertion. Never serialized. */
  readonly reason: WriteRejectionReason;
  /** Safe to show a caller. */
  readonly message: string;
  /** `Allow` for a 405. */
  readonly allow?: string;
  /** Truthful `Retry-After`, when a limiter supplied one. */
  readonly retryAfterSeconds?: number;
}

/** The methods a staff write handler may accept. Everything else is 405. */
export const STAFF_WRITE_METHODS = Object.freeze(['POST', 'PATCH'] as const);

export type StaffWriteMethod = (typeof STAFF_WRITE_METHODS)[number];

/**
 * The generic 403 message, identical to the one `authorize()` raises for a denied
 * action (`server/auth/authorize.ts`). A CSRF / trusted-origin refusal is
 * externally indistinguishable from an authorization refusal — by design.
 */
const FORBIDDEN_MESSAGE = 'You do not have permission to do that.';
const INVALID_CONTENT_TYPE_MESSAGE = 'Write requests must use Content-Type: application/json.';
const UNSUPPORTED_CONTENT_ENCODING_MESSAGE = 'Compressed request bodies are not accepted.';
const METHOD_NOT_ALLOWED_MESSAGE = 'This endpoint does not accept that HTTP method.';
const PAYLOAD_TOO_LARGE_MESSAGE = 'The request body is too large.';
const INVALID_REQUEST_MESSAGE = 'The request body could not be read as JSON.';
const SERVICE_UNAVAILABLE_MESSAGE =
  'This endpoint is temporarily unavailable. Please try again later.';

/** Builds a transport/code refusal from an internal reason. */
export function writeRejection(
  reason: WriteRejectionReason,
  extras?: { readonly retryAfterSeconds?: number },
): WriteRejection {
  switch (reason) {
    case 'method_not_allowed':
      return {
        code: 'METHOD_NOT_ALLOWED',
        status: 405,
        reason,
        message: METHOD_NOT_ALLOWED_MESSAGE,
        allow: STAFF_WRITE_METHODS.join(', '),
      };
    case 'host_missing':
    case 'host_duplicate':
    case 'host_malformed':
    case 'host_untrusted':
    case 'origin_missing':
    case 'origin_null':
    case 'origin_duplicate':
    case 'origin_malformed':
    case 'origin_untrusted':
    case 'sec_fetch_site_missing':
    case 'sec_fetch_site_duplicate':
    case 'sec_fetch_site_unsupported':
      // B4 / SW-1: the approved generic 403. The specific header that failed is
      // kept in `reason` for server-side diagnosis and is never serialized.
      return {
        code: 'FORBIDDEN',
        status: 403,
        reason,
        message: FORBIDDEN_MESSAGE,
      };
    case 'content_type_missing':
    case 'content_type_duplicate':
    case 'content_type_malformed':
    case 'content_type_media_type':
    case 'content_type_parameter':
      return {
        code: 'INVALID_CONTENT_TYPE',
        status: 415,
        reason,
        message: INVALID_CONTENT_TYPE_MESSAGE,
      };
    case 'content_encoding_duplicate':
    case 'content_encoding_unsupported':
      return {
        code: 'UNSUPPORTED_CONTENT_ENCODING',
        status: 415,
        reason,
        message: UNSUPPORTED_CONTENT_ENCODING_MESSAGE,
      };
    case 'proxy_unconfigured':
    case 'client_ip_missing':
    case 'client_ip_chain_too_short':
    case 'client_ip_invalid':
    case 'limiter_unavailable':
      return {
        code: 'RATE_LIMIT_UNAVAILABLE',
        status: 503,
        reason,
        message: RATE_LIMIT_MESSAGES.RATE_LIMIT_UNAVAILABLE,
      };
    case 'limiter_denied':
      return {
        code: 'RATE_LIMITED',
        status: 429,
        reason,
        message: RATE_LIMIT_MESSAGES.RATE_LIMITED,
        ...(extras?.retryAfterSeconds === undefined
          ? {}
          : { retryAfterSeconds: extras.retryAfterSeconds }),
      };
    case 'transport_configuration_invalid':
    case 'body_ceiling_unavailable':
      return {
        code: 'SERVICE_UNAVAILABLE',
        status: 503,
        reason,
        message: SERVICE_UNAVAILABLE_MESSAGE,
      };
    case 'body_too_large':
      return { code: 'PAYLOAD_TOO_LARGE', status: 413, reason, message: PAYLOAD_TOO_LARGE_MESSAGE };
    case 'body_unreadable':
    case 'body_empty':
    case 'body_encoding':
    case 'body_malformed_json':
      return { code: 'INVALID_REQUEST', status: 400, reason, message: INVALID_REQUEST_MESSAGE };
  }
}

/** Extra response headers a rejection requires. Never derived from the request. */
function rejectionHeaders(rejection: WriteRejection): Record<string, string> | undefined {
  const headers: Record<string, string> = {};
  if (rejection.allow !== undefined) headers['Allow'] = rejection.allow;
  if (rejection.code === 'RATE_LIMITED') {
    const seconds = rejection.retryAfterSeconds;
    if (typeof seconds === 'number' && Number.isSafeInteger(seconds) && seconds > 0) {
      headers['Retry-After'] = String(seconds);
    }
  }
  return Object.keys(headers).length === 0 ? undefined : headers;
}

/** A JSON success response with the mandatory no-store headers. */
export function staffWriteJsonResponse(body: unknown, status: number, requestId: string): Response {
  return jsonResponse(body, status, requestId);
}

/** Projects a pre-domain refusal. */
export function staffWriteRejectionResponse(
  rejection: WriteRejection,
  requestId: string,
  route: string,
): Response {
  if (rejection.code === 'RATE_LIMITED' || rejection.code === 'RATE_LIMIT_UNAVAILABLE') {
    // A limiter outcome is expected, not a failure: count it, do not log a
    // stack, and never include the key, counter or provider.
    logger.warn('staff_write_api.limiter_outcome', { requestId, route, code: rejection.code });
  }
  return jsonResponse(
    errorEnvelope(rejection.code, rejection.message, requestId),
    rejection.status,
    requestId,
    rejectionHeaders(rejection),
  );
}

/**
 * Correlates a sanitized boundary error with the log entry that carries the
 * original failure. Read structurally so this module does not import the
 * boundary class.
 */
function boundaryRequestIdOf(error: unknown): string | undefined {
  const value = (error as { requestId?: unknown } | null)?.requestId;
  return typeof value === 'string' ? value : undefined;
}

/**
 * Projects anything thrown by a write path into the shared envelope.
 *
 * `route` is a fixed literal supplied by the handler, never caller input. An
 * unmapped domain code is answered with a generic 500 (OD-17 §9: do not guess a
 * status); an unexpected exception is logged (redacted) and answered with the
 * same generic body, so a limiter outage is never mistaken for a bug and a bug
 * is never reported as a limiter refusal.
 */
export function staffWriteErrorResponse(
  error: unknown,
  requestId: string,
  route: string,
): Response {
  if (error instanceof DomainError) {
    const status = statusForDomainCode(error.code);

    if (status === undefined) {
      logger.error('staff_write_api.unmapped_domain_error', {
        requestId,
        route,
        domainCode: error.code,
      });
      return jsonResponse(
        errorEnvelope('INTERNAL_ERROR', INTERNAL_ERROR_MESSAGE, requestId),
        500,
        requestId,
      );
    }

    // Bounded, safe projection of a multi-violation failure. Nothing else from
    // `violations[]` — messages, invariants, constraint names — is copied.
    const details: readonly ValidationDetail[] = projectValidationDetails(violationsOf(error));

    const retryAfter = retryAfterHeaderFor(error);

    return jsonResponse(
      errorEnvelope(error.code, error.message, requestId, details),
      status,
      requestId,
      retryAfter === undefined ? undefined : { 'Retry-After': retryAfter },
    );
  }

  logger.error('staff_write_api.unexpected_error', {
    requestId,
    route,
    boundaryRequestId: boundaryRequestIdOf(error),
    ...describeError(error),
  });
  return jsonResponse(
    errorEnvelope('INTERNAL_ERROR', INTERNAL_ERROR_MESSAGE, requestId),
    500,
    requestId,
  );
}
