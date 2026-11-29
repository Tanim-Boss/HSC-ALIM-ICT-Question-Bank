/**
 * Phase 04J — Stage G, the safe response projection (P12 and SW-8/SW-9).
 *
 * Pinned here:
 *   · `RATE_LIMITED` is HTTP 429 — never a 500 — and `Retry-After` appears only
 *     when a valid whole-second duration was supplied;
 *   · the OD-17 error envelope keeps its three keys;
 *   · multi-violation failures are projected to a BOUNDED `{code, field}` list,
 *     and raw `violations[]` internals are never serialized;
 *   · the correlation id is the server's, not a caller header;
 *   · transport refusals carry their own status and, for 405, an `Allow` header.
 */

import { describe, expect, it, vi } from 'vitest';

import {
  staffWriteErrorResponse,
  staffWriteJsonResponse,
  staffWriteRejectionResponse,
  writeRejection,
} from '@/server/questions/write-api/errors';
import { DomainError, type DomainErrorInit } from '@/server/shared/errors';
import { MAX_VALIDATION_DETAILS } from '@/server/shared/http';

const REQUEST_ID = 'server-generated-request-id';
const ROUTE = 'POST /api/v1/staff/questions';
const SECRET = 'postgresql://postgres:super-secret@db.internal:5432/ict';

async function bodyOf(response: Response): Promise<Record<string, unknown>> {
  return (await response.json()) as Record<string, unknown>;
}

function errorOf(body: Record<string, unknown>): Record<string, unknown> {
  return body['error'] as Record<string, unknown>;
}

/** A DomainError carrying an internal `violations[]`, like `PublishRejectedError`. */
function withViolations(error: DomainError, violations: readonly unknown[]): DomainError {
  Object.defineProperty(error, 'violations', { value: violations, enumerable: true });
  return error;
}

function domainError(init: DomainErrorInit): DomainError {
  return new DomainError(init);
}

describe('Phase 04J — RATE_LIMITED projection', () => {
  it('maps RATE_LIMITED to 429 with a truthful Retry-After', async () => {
    const response = staffWriteErrorResponse(
      domainError({ code: 'RATE_LIMITED', message: 'Too many requests.', retryAfterSeconds: 30 }),
      REQUEST_ID,
      ROUTE,
    );

    expect(response.status).toBe(429);
    expect(response.status).not.toBe(500);
    expect(response.headers.get('Retry-After')).toBe('30');
    expect(response.headers.get('X-Request-Id')).toBe(REQUEST_ID);
    expect(response.headers.get('Cache-Control')).toBe('private, no-store');

    const error = errorOf(await bodyOf(response));
    expect(error).toEqual({
      code: 'RATE_LIMITED',
      message: 'Too many requests.',
      requestId: REQUEST_ID,
    });
  });

  it.each([undefined, 0, -1, 1.5, Number.NaN, Number.POSITIVE_INFINITY])(
    'omits Retry-After when the duration is %j — no value is invented',
    async (retryAfterSeconds) => {
      const response = staffWriteErrorResponse(
        domainError({
          code: 'RATE_LIMITED',
          message: 'Too many requests.',
          ...(retryAfterSeconds === undefined ? {} : { retryAfterSeconds }),
        }),
        REQUEST_ID,
        ROUTE,
      );
      expect(response.status).toBe(429);
      expect(response.headers.get('Retry-After')).toBeNull();
    },
  );

  it('maps RATE_LIMIT_UNAVAILABLE to 503 with no Retry-After', async () => {
    const response = staffWriteErrorResponse(
      domainError({ code: 'RATE_LIMIT_UNAVAILABLE', message: 'Unavailable.' }),
      REQUEST_ID,
      ROUTE,
    );
    expect(response.status).toBe(503);
    expect(response.headers.get('Retry-After')).toBeNull();
  });

  it('never leaks limiter implementation detail through the message it was given', async () => {
    const response = staffWriteErrorResponse(
      domainError({ code: 'RATE_LIMITED', message: 'Too many requests.', retryAfterSeconds: 5 }),
      REQUEST_ID,
      ROUTE,
    );
    const raw = await response.text();
    expect(raw).not.toMatch(/redis|upstash|quota|remaining|threshold|window|bucket/i);
  });
});

describe('Phase 04J — the existing envelope is preserved', () => {
  it('has exactly code, message and requestId for a single-field validation failure', async () => {
    const response = staffWriteErrorResponse(
      domainError({ code: 'VALIDATION_FAILED', message: 'content: invalid', field: 'content' }),
      REQUEST_ID,
      ROUTE,
    );

    expect(response.status).toBe(422);
    const body = await bodyOf(response);
    expect(Object.keys(body)).toEqual(['error']);
    expect(Object.keys(errorOf(body))).toEqual(['code', 'message', 'requestId']);
  });

  it('uses the server request id in the body and header, ignoring any caller value', async () => {
    const response = staffWriteErrorResponse(
      domainError({ code: 'FORBIDDEN', message: 'You do not have permission to do that.' }),
      REQUEST_ID,
      ROUTE,
    );

    const body = await bodyOf(response);
    expect(errorOf(body)['requestId']).toBe(REQUEST_ID);
    expect(response.headers.get('X-Request-Id')).toBe(REQUEST_ID);
  });

  it('signs a success response with the same server headers', () => {
    const response = staffWriteJsonResponse({ questionId: 'q' }, 201, REQUEST_ID);
    expect(response.status).toBe(201);
    expect(response.headers.get('Cache-Control')).toBe('private, no-store');
    expect(response.headers.get('X-Request-Id')).toBe(REQUEST_ID);
  });
});

describe('Phase 04J — bounded validation details', () => {
  it('projects violations to bounded {code, field} entries', async () => {
    const violations = Array.from({ length: MAX_VALIDATION_DETAILS + 10 }, (_, index) =>
      domainError({
        code: 'VALIDATION_FAILED',
        message: `internal detail ${index} ${SECRET}`,
        field: `field${index}`,
        invariant: 'I-4',
        constraintNames: ['uq_secret_index'],
      }),
    );

    const error = withViolations(
      domainError({ code: 'VALIDATION_FAILED', message: 'Some options are invalid.' }),
      violations,
    );

    const response = staffWriteErrorResponse(error, REQUEST_ID, ROUTE);
    const body = await bodyOf(response);
    const details = errorOf(body)['details'] as { code: string; field?: string }[];

    expect(details).toHaveLength(MAX_VALIDATION_DETAILS);
    for (const detail of details) {
      expect(Object.keys(detail)).toEqual(['code', 'field']);
      expect(detail.code).toBe('VALIDATION_FAILED');
    }
    expect(details[0]?.field).toBe('field0');
  });

  it('never serializes raw violation internals', async () => {
    const internal = domainError({
      code: 'CQ_RUBRIC_INVALID',
      message: `rubric row: ${SECRET} and mcq_correct_option_key="A"`,
      invariant: 'I-7',
      constraintNames: ['ck_question_versions_status'],
    });

    const error = withViolations(
      domainError({ code: 'CQ_RUBRIC_INVALID', message: 'The rubric is invalid.' }),
      [internal],
    );

    const raw = await (await staffWriteErrorResponse(error, REQUEST_ID, ROUTE)).text();

    expect(raw).not.toContain('violations');
    expect(raw).not.toContain('invariant');
    expect(raw).not.toContain('constraintNames');
    expect(raw).not.toContain('ck_question_versions_status');
    expect(raw).not.toContain('mcq_correct_option_key');
    expect(raw).not.toContain('super-secret');
    expect(raw).not.toContain(SECRET);
  });

  it('drops entries without a well-formed code, collapses duplicates and truncates fields', async () => {
    const longField = 'f'.repeat(500);
    const error = withViolations(domainError({ code: 'VALIDATION_FAILED', message: 'Invalid.' }), [
      { code: 'VALIDATION_FAILED', field: longField, message: SECRET },
      { code: 'VALIDATION_FAILED', field: longField },
      { code: 'not-a-code', field: 'x' },
      { code: 'lower_case', field: 'x' },
      { field: 'no-code' },
      null,
      42,
      'string',
      { code: 'CONTENT_PROFILE_INVALID', field: 'content' },
    ]);

    const body = await bodyOf(staffWriteErrorResponse(error, REQUEST_ID, ROUTE));
    const details = errorOf(body)['details'] as { code: string; field?: string }[];

    expect(details).toEqual([
      { code: 'VALIDATION_FAILED', field: 'f'.repeat(200) },
      { code: 'CONTENT_PROFILE_INVALID', field: 'content' },
    ]);
  });

  it('omits details entirely when there are no violations', async () => {
    const body = await bodyOf(
      staffWriteErrorResponse(
        domainError({ code: 'CONFLICT', message: 'Stale.' }),
        REQUEST_ID,
        ROUTE,
      ),
    );
    expect(errorOf(body)).not.toHaveProperty('details');
  });
});

describe('Phase 04J — transport refusals project safely', () => {
  it.each([
    ['method_not_allowed', 405, 'METHOD_NOT_ALLOWED'],
    ['origin_untrusted', 403, 'FORBIDDEN'],
    ['host_untrusted', 403, 'FORBIDDEN'],
    ['sec_fetch_site_missing', 403, 'FORBIDDEN'],
    ['content_encoding_unsupported', 415, 'UNSUPPORTED_CONTENT_ENCODING'],
    ['content_encoding_duplicate', 415, 'UNSUPPORTED_CONTENT_ENCODING'],
    ['content_type_media_type', 415, 'INVALID_CONTENT_TYPE'],
    ['body_too_large', 413, 'PAYLOAD_TOO_LARGE'],
    ['body_malformed_json', 400, 'INVALID_REQUEST'],
    ['limiter_unavailable', 503, 'RATE_LIMIT_UNAVAILABLE'],
    ['proxy_unconfigured', 503, 'RATE_LIMIT_UNAVAILABLE'],
    ['body_ceiling_unavailable', 503, 'SERVICE_UNAVAILABLE'],
    ['transport_configuration_invalid', 503, 'SERVICE_UNAVAILABLE'],
  ] as const)('maps %s to %i / %s', async (reason, status, code) => {
    const response = staffWriteRejectionResponse(writeRejection(reason), REQUEST_ID, ROUTE);
    expect(response.status).toBe(status);
    expect(errorOf(await bodyOf(response))['code']).toBe(code);
  });

  it('sets Allow on 405 and does not reveal which header failed on a 403', async () => {
    const method = staffWriteRejectionResponse(
      writeRejection('method_not_allowed'),
      REQUEST_ID,
      ROUTE,
    );
    expect(method.headers.get('Allow')).toBe('POST, PATCH');

    const untrusted = staffWriteRejectionResponse(
      writeRejection('origin_untrusted'),
      REQUEST_ID,
      ROUTE,
    );
    const error = errorOf(await bodyOf(untrusted));
    expect(error['message']).not.toMatch(/origin|host|sec-fetch/i);
    // The internal reason is never serialized.
    expect(JSON.stringify(error)).not.toContain('origin_untrusted');
  });

  it('emits Retry-After on a limiter denial only when the rejection carries one', () => {
    const withRetry = staffWriteRejectionResponse(
      writeRejection('limiter_denied', { retryAfterSeconds: 12 }),
      REQUEST_ID,
      ROUTE,
    );
    expect(withRetry.status).toBe(429);
    expect(withRetry.headers.get('Retry-After')).toBe('12');

    const without = staffWriteRejectionResponse(
      writeRejection('limiter_denied'),
      REQUEST_ID,
      ROUTE,
    );
    expect(without.headers.get('Retry-After')).toBeNull();
  });
});

describe('Phase 04J — unexpected failures', () => {
  it('answers an unexpected exception with a generic 500 and no internals', async () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    try {
      const response = staffWriteErrorResponse(new Error(`boom ${SECRET}`), REQUEST_ID, ROUTE);
      expect(response.status).toBe(500);

      const raw = await response.text();
      expect(raw).toContain('INTERNAL_ERROR');
      expect(raw).not.toContain('super-secret');
      expect(raw).not.toContain('db.internal');
      expect(raw).not.toContain('boom');

      // Logged once, redacted, correlated with the server request id.
      expect(spy).toHaveBeenCalledTimes(1);
      const entry = JSON.parse(String(spy.mock.calls[0]?.[0])) as Record<string, unknown>;
      expect(entry['level']).toBe('error');
      expect(entry['event']).toBe('staff_write_api.unexpected_error');
      expect(entry['requestId']).toBe(REQUEST_ID);
      expect(String(entry['errorMessage'])).toContain('[REDACTED]');
    } finally {
      spy.mockRestore();
    }
  });

  it('does not guess a status for an unmapped domain code', async () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    try {
      const response = staffWriteErrorResponse(
        domainError({ code: 'QUESTION_STATUS_ROLLUP_MISMATCH', message: 'internal detail' }),
        REQUEST_ID,
        ROUTE,
      );
      expect(response.status).toBe(500);
      const raw = await response.text();
      expect(raw).not.toContain('internal detail');
      expect(raw).toContain('INTERNAL_ERROR');

      const entry = JSON.parse(String(spy.mock.calls[0]?.[0])) as Record<string, unknown>;
      expect(entry['event']).toBe('staff_write_api.unmapped_domain_error');
      expect(entry['domainCode']).toBe('QUESTION_STATUS_ROLLUP_MISMATCH');
    } finally {
      spy.mockRestore();
    }
  });
});

/**
 * Phase 04J B4 / SW-1 — CSRF metadata refusals project as a generic FORBIDDEN.
 *
 * The correction under test: a Host / Origin / `Sec-Fetch-Site` refusal is
 * externally INDISTINGUISHABLE from an authorization refusal. Same status (403),
 * same code (`FORBIDDEN`), same message as `authorize()` raises. The specific
 * header that failed survives only in the server-side `reason`, and no
 * header-level disclosure (name, expected value, allowlist) reaches the wire.
 */
describe('Phase 04J B4 — CSRF projection is generic', () => {
  const METADATA_REASONS = [
    'host_missing',
    'host_duplicate',
    'host_malformed',
    'host_untrusted',
    'origin_missing',
    'origin_null',
    'origin_duplicate',
    'origin_malformed',
    'origin_untrusted',
    'sec_fetch_site_missing',
    'sec_fetch_site_duplicate',
    'sec_fetch_site_unsupported',
  ] as const;

  it('gives every metadata refusal the same status, code and message', async () => {
    const projections = await Promise.all(
      METADATA_REASONS.map(async (reason) => {
        const rejection = writeRejection(reason);
        const response = staffWriteRejectionResponse(rejection, REQUEST_ID, ROUTE);
        const body = await bodyOf(response);
        return {
          reason,
          status: response.status,
          code: errorOf(body)['code'],
          message: errorOf(body)['message'],
          body: JSON.stringify(body),
          headerNames: [...response.headers.keys()].sort(),
        };
      }),
    );

    for (const projection of projections) {
      expect(projection.status).toBe(403);
      expect(projection.code).toBe('FORBIDDEN');
      expect(projection.message).toBe('You do not have permission to do that.');
      // No Allow, no Retry-After, no extra diagnostic header for any case.
      expect(projection.headerNames).toEqual(['cache-control', 'content-type', 'x-request-id']);
    }

    // The serialized bodies are byte-identical: nothing about WHICH check failed
    // is observable, so the responses cannot be used to probe the policy.
    const bodies = new Set(projections.map((projection) => projection.body));
    expect(bodies.size).toBe(1);
  });

  it('never serializes the header-level reason', async () => {
    for (const reason of METADATA_REASONS) {
      const body = await bodyOf(
        staffWriteRejectionResponse(writeRejection(reason), REQUEST_ID, ROUTE),
      );
      const serialized = JSON.stringify(body).toLowerCase();
      expect(serialized).not.toContain(reason);
      for (const header of ['host', 'origin', 'sec-fetch-site', 'referer', 'allowlist']) {
        expect(serialized).not.toContain(header);
      }
    }
  });

  it('uses no transport-specific CSRF code — the wire vocabulary is unchanged', () => {
    for (const reason of METADATA_REASONS) {
      expect(writeRejection(reason).code).toBe('FORBIDDEN');
    }
    // The retired code is not part of the projection at all.
    const source = String(writeRejection);
    expect(source).not.toContain('UNTRUSTED_REQUEST');
  });

  it('matches the authorization refusal a caller would get from authorize()', async () => {
    const apiResponse = staffWriteRejectionResponse(
      writeRejection('origin_untrusted'),
      REQUEST_ID,
      ROUTE,
    );
    const domainResponse = staffWriteErrorResponse(
      domainError({ code: 'FORBIDDEN', message: 'You do not have permission to do that.' }),
      REQUEST_ID,
      ROUTE,
    );

    expect(apiResponse.status).toBe(domainResponse.status);
    const apiError = errorOf(await bodyOf(apiResponse));
    const domainErrorBody = errorOf(await bodyOf(domainResponse));
    expect(apiError['code']).toBe(domainErrorBody['code']);
    expect(apiError['message']).toBe(domainErrorBody['message']);
  });

  it('keeps the internal reason available server-side, distinct per header', () => {
    expect(writeRejection('origin_untrusted').reason).toBe('origin_untrusted');
    expect(writeRejection('host_untrusted').reason).toBe('host_untrusted');
    expect(writeRejection('sec_fetch_site_missing').reason).toBe('sec_fetch_site_missing');
  });
});
