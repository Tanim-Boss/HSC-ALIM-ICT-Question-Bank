/**
 * HTTP error mapping, response headers and the error envelope for the Phase
 * 04G staff question read API (`GET /api/v1/staff/questions`,
 * `GET /api/v1/staff/questions/[id]`).
 *
 * OD-17 (`docs/api/od-17-api-wire-contract-decision-brief.md`) §9 fixes one
 * stable JSON error envelope and a status mapping for the existing domain
 * vocabulary. Since Phase 04J the envelope, the no-store headers and the status
 * table are defined once in `server/shared/http.ts` and shared with the staff
 * write transport guard, so the read and write slices cannot drift apart. This
 * module remains the read routes' single translation site and re-exports the
 * primitives those routes import.
 *
 * What this module deliberately does NOT do
 * -----------------------------------------
 *   · It does not invent domain errors. `DomainError` codes are the domain's
 *     vocabulary (`server/shared/errors.ts`); the only codes added here are
 *     `INVALID_REQUEST` and `INTERNAL_ERROR`, which OD-17 classifies as
 *     TRANSPORT codes with no `DomainError` counterpart.
 *   · It does not change any domain semantic. An error keeps its code and its
 *     user-safe message; only the HTTP status is attached.
 *   · It does not guess a status for an unmapped domain code. OD-17 §9
 *     explicitly warns that "other named `*_CONFLICT` and invariant codes
 *     require an explicit status table; do not assume every domain code has
 *     this mapping", so an unmapped code is treated as an unexpected failure —
 *     logged and answered with a generic 500 — rather than guessed.
 *   · It does not emit `Retry-After` unless the error carries a truthful,
 *     validated retry duration (`retryAfterHeaderFor`). No wait is invented.
 *
 * Leak rules (OD-17 §9, §11): the response body never carries SQL, driver text,
 * constraint names, stack traces, internal paths, secrets or authorization
 * detail. Domain messages are user-safe by construction (`DomainErrorInit`),
 * and everything else is replaced by a fixed sentence.
 */

import { DomainError, type DomainErrorCode } from '@/server/shared/errors';
import {
  MAX_ERROR_MESSAGE_LENGTH,
  NO_STORE_CACHE_CONTROL,
  REQUEST_ID_HEADER,
  errorEnvelope,
  jsonResponse,
  newRequestId,
  responseHeaders,
  retryAfterHeaderFor,
  statusForDomainCode,
  truncateMessage,
  type ApiErrorEnvelopeBase,
} from '@/server/shared/http';
import { describeError, logger } from '@/server/shared/logger';

/**
 * Re-exported so the read routes keep one import site. The primitives
 * themselves live in `server/shared/http.ts` because the Phase 04J write
 * transport projects the same envelope and the same no-store headers; a second
 * copy would be a second policy.
 */
export { newRequestId };
export { NO_STORE_CACHE_CONTROL, REQUEST_ID_HEADER, responseHeaders, jsonResponse };

/** What a caller sees when nothing safe can be said. */
const INTERNAL_ERROR_MESSAGE = 'The request could not be completed.';

/**
 * A malformed HTTP request: an unparseable URL, an unsupported query parameter,
 * or an ambiguous repeated parameter. OD-17 §9 classifies this as a transport
 * concern (`INVALID_REQUEST`, 400) with no `DomainError` counterpart, which is
 * why it is a distinct class rather than a fabricated domain code.
 *
 * `message` is a fixed, safe sentence — never a value echoed back from the
 * request beyond the parameter NAME the caller already sent.
 */
export class TransportError extends Error {
  readonly code = 'INVALID_REQUEST' as const;
  readonly status = 400;

  constructor(message: string) {
    super(message);
    this.name = 'TransportError';
  }
}

/** The OD-17 §9 error envelope. Exactly these three keys, plus optional details. */
export type ApiErrorEnvelope = ApiErrorEnvelopeBase<
  DomainErrorCode | 'INVALID_REQUEST' | 'INTERNAL_ERROR'
>;

/** Kept for callers that referenced the old constant; the value is shared. */
export const MAX_MESSAGE_LENGTH = MAX_ERROR_MESSAGE_LENGTH;

function envelope(
  code: DomainErrorCode | 'INVALID_REQUEST' | 'INTERNAL_ERROR',
  message: string,
  requestId: string,
): ApiErrorEnvelope {
  return errorEnvelope(code, truncateMessage(message), requestId);
}

/**
 * Correlates a sanitized `StaffBoundaryInternalError` with the boundary log
 * entry that carries the original failure. Read structurally: the class lives
 * in the boundary module and must not be imported here just to read a field.
 */
function boundaryRequestIdOf(error: unknown): string | undefined {
  const value = (error as { requestId?: unknown } | null)?.requestId;
  return typeof value === 'string' ? value : undefined;
}

/**
 * Translates anything thrown by a read path into the OD-17 error envelope.
 *
 * `route` is a fixed literal supplied by the handler (e.g.
 * `'GET /api/v1/staff/questions'`) — never caller input — so log lines stay
 * safe and greppable. The domain-code → status table now lives in
 * `server/shared/http.ts` and includes `RATE_LIMITED` (429) and
 * `RATE_LIMIT_UNAVAILABLE` (503) for the Phase 04J write transport; the read
 * path itself never emits either.
 */
export function errorResponse(error: unknown, requestId: string, route: string): Response {
  if (error instanceof TransportError) {
    return jsonResponse(envelope(error.code, error.message, requestId), error.status, requestId);
  }

  if (error instanceof DomainError) {
    const status = statusForDomainCode(error.code);
    if (status !== undefined) {
      // The domain message is user-safe by contract (no SQL, no index names,
      // no driver text) — see `DomainErrorInit` in server/shared/errors.ts.
      const retryAfter = retryAfterHeaderFor(error);
      return jsonResponse(
        envelope(error.code, error.message, requestId),
        status,
        requestId,
        retryAfter === undefined ? undefined : { 'Retry-After': retryAfter },
      );
    }
    // A domain code with no approved HTTP status. OD-17 §9: do not guess.
    logger.error('staff_read_api.unmapped_domain_error', {
      requestId,
      route,
      domainCode: error.code,
    });
    return jsonResponse(
      envelope('INTERNAL_ERROR', INTERNAL_ERROR_MESSAGE, requestId),
      500,
      requestId,
    );
  }

  // Everything else — including the boundary's sanitized internal error — is
  // unexpected here. Log the redacted original first (server/shared/logger.ts),
  // then return a body that reveals nothing.
  logger.error('staff_read_api.unexpected_error', {
    requestId,
    route,
    boundaryRequestId: boundaryRequestIdOf(error),
    ...describeError(error),
  });
  return jsonResponse(
    envelope('INTERNAL_ERROR', INTERNAL_ERROR_MESSAGE, requestId),
    500,
    requestId,
  );
}
