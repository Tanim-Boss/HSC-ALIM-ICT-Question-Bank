/**
 * Phase 04J B1 / SW-8 — ONE authoritative request id.
 *
 * The correction under test: the transport creates the single correlation id and
 * passes it explicitly into the write boundary, which uses it verbatim for both
 * audit correlation and (via the route) the response envelope/`X-Request-Id`.
 *
 * These tests mock `@/server/shared/logger` so that EVERY id generation is
 * counted. That is what makes "one request → one id" provable rather than
 * asserted: the generator is a spy, not a source of random values, so a second
 * generation anywhere on the path is visible as a call.
 *
 * The external edges (`@/lib/auth/session`, `@/lib/db`, the domain services) are
 * mocked exactly as in the Stage D/E suite; the boundary itself is real.
 */

import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('server-only', () => ({}));

const SESSION_USER_ID = '6f1c2b8e-4a3d-4e5f-9a7b-1c2d3e4f5a6b';
const CALLER_ID = 'caller-supplied-id';

function definedOnly(fields: Record<string, unknown>): Record<string, unknown> {
  return Object.fromEntries(Object.entries(fields).filter(([, value]) => value !== undefined));
}

const h = vi.hoisted(() => {
  const state = {
    /** Every id the server generated, in order. */
    generated: [] as string[],
    /** Every log entry, so "no duplicate generation" is not proved by silence alone. */
    logged: [] as { event: string; fields: Record<string, unknown> }[],
    sessionUser: null as { id: string; email?: string | null } | null,
    profile: null as { isActive: boolean; roles: { role: string }[] } | null,
    /** How many times the boundary asked for the session (identity lookup). */
    getUserCalls: 0,
    /** Every domain service call: [name, actorId, input]. */
    serviceCalls: [] as [string, string, unknown][],
    serviceErrors: {} as Record<string, unknown>,
  };

  return { state };
});

vi.mock('@/server/shared/logger', () => ({
  newRequestId: () => {
    const id = `server-id-${h.state.generated.length + 1}`;
    h.state.generated.push(id);
    return id;
  },
  logger: {
    // Mirrors the real logger, which DROPS undefined fields before writing. That
    // matters here: a correlation field left undefined must be absent from the
    // serialized entry, not present as `requestId: undefined`.
    error: (event: string, fields: Record<string, unknown> = {}) => {
      h.state.logged.push({ event, fields: definedOnly(fields) });
    },
    warn: (event: string, fields: Record<string, unknown> = {}) => {
      h.state.logged.push({ event, fields: definedOnly(fields) });
    },
  },
  describeError: () => ({ errorName: 'Error' }),
  redact: (text: string) => text,
}));

const h2 = vi.hoisted(() => {
  const services = {
    createQuestion: vi.fn(async (actor: { userId: string }, input: unknown) => {
      h.state.serviceCalls.push(['createQuestion', actor.userId, input]);
      if (h.state.serviceErrors['createQuestion'] !== undefined) {
        throw h.state.serviceErrors['createQuestion'];
      }
      return { questionId: 'q-1', versionId: 'v-1' };
    }),
    saveDraft: vi.fn(async (actor: { userId: string }, input: unknown) => {
      h.state.serviceCalls.push(['saveDraft', actor.userId, input]);
      if (h.state.serviceErrors['saveDraft'] !== undefined) {
        throw h.state.serviceErrors['saveDraft'];
      }
      return { questionId: 'q-1', versionId: 'v-1' };
    }),
    createRevision: vi.fn(async () => ({ questionId: 'q-1', versionId: 'v-1' })),
    verifyAnswerKey: vi.fn(async () => ({ versionId: 'v-1' })),
    archiveVersion: vi.fn(async () => ({ versionId: 'v-1' })),
    archiveQuestion: vi.fn(async () => ({ questionId: 'q-1' })),
    changeQuestionType: vi.fn(async () => ({ questionId: 'q-1' })),
    publishVersion: vi.fn(async () => ({ versionId: 'v-1' })),
  };
  return { services };
});

vi.mock('@/lib/auth/session', () => ({
  getUser: () => {
    h.state.getUserCalls += 1;
    return Promise.resolve(h.state.sessionUser);
  },
  isAuthenticated: () => Promise.resolve(h.state.sessionUser !== null),
}));

vi.mock('@/lib/db', () => ({
  getPrisma: () => ({
    profile: { findUnique: () => Promise.resolve(h.state.profile) },
  }),
}));

vi.mock('@/server/questions/authoring/commands', () => ({
  createQuestion: h2.services.createQuestion,
  saveDraft: h2.services.saveDraft,
  createRevision: h2.services.createRevision,
  verifyAnswerKey: h2.services.verifyAnswerKey,
  archiveVersion: h2.services.archiveVersion,
  archiveQuestion: h2.services.archiveQuestion,
}));

vi.mock('@/server/questions/change-type', () => ({
  changeQuestionType: h2.services.changeQuestionType,
}));

vi.mock('@/server/questions/publish/gate', () => ({
  publishVersion: h2.services.publishVersion,
}));

import { staffCreateQuestion } from '@/server/questions/staff-write-boundary';
import { guardStaffWriteRequest } from '@/server/questions/write-api/guard';
import type { RateLimitAttempt, RateLimitDecision } from '@/server/shared/rate-limit';
import { staffWriteErrorResponse } from '@/server/questions/write-api/errors';
import {
  REQUEST_ID_HEADER,
  errorEnvelope,
  jsonResponse,
  responseHeaders,
} from '@/server/shared/http';

import { allowingLimiter, testConfig, writeHeaders } from './harness';

/** An actor-identity fixture that passes the real `requireActor()` + authorize(). */
function resetIdentity(): void {
  h.state.sessionUser = { id: SESSION_USER_ID, email: 'editor@ictatlas.example' };
  h.state.profile = {
    isActive: true,
    roles: [{ role: 'STUDENT' }, { role: 'EDITOR' }],
  };
}

const limiter = {
  async consume(_attempt: RateLimitAttempt): Promise<RateLimitDecision> {
    return { outcome: 'allowed' };
  },
};

function jsonBody(value: unknown): ReadableStream<Uint8Array> {
  const encoded = new TextEncoder().encode(JSON.stringify(value));
  return new ReadableStream<Uint8Array>({
    start(controller) {
      controller.enqueue(encoded);
      controller.close();
    },
  });
}

beforeEach(() => {
  h.state.generated.length = 0;
  h.state.logged.length = 0;
  h.state.serviceCalls.length = 0;
  h.state.getUserCalls = 0;
  h.state.serviceErrors = {};
  resetIdentity();
  for (const service of Object.values(h2.services)) service.mockClear();
});

describe('B1 — the transport mints exactly one id per request', () => {
  it('generates one id and returns it on success', async () => {
    const result = await guardStaffWriteRequest(
      {
        method: 'POST',
        headers: writeHeaders(),
        body: jsonBody({ title: 'x' }),
      },
      { config: testConfig(), ipLimiter: allowingLimiter().port },
    );

    expect(result.ok).toBe(true);
    expect(h.state.generated).toHaveLength(1);
    if (result.ok) expect(result.requestId).toBe(h.state.generated[0]);
  });

  it('returns the same single id alongside a refusal', async () => {
    const result = await guardStaffWriteRequest(
      {
        method: 'POST',
        headers: writeHeaders({ origin: 'https://evil.test' }),
        body: jsonBody({ title: 'x' }),
      },
      { config: testConfig(), ipLimiter: allowingLimiter().port },
    );

    expect(result.ok).toBe(false);
    expect(h.state.generated).toHaveLength(1);
    expect(result.requestId).toBe(h.state.generated[0]);
    if (!result.ok) expect(result.rejection.status).toBe(403);
  });

  it('mints a distinct id for each request — one per call, not one per process', async () => {
    const first = await guardStaffWriteRequest(
      { method: 'POST', headers: writeHeaders(), body: jsonBody({ title: 'a' }) },
      { config: testConfig(), ipLimiter: allowingLimiter().port },
    );
    const second = await guardStaffWriteRequest(
      { method: 'POST', headers: writeHeaders(), body: jsonBody({ title: 'b' }) },
      { config: testConfig(), ipLimiter: allowingLimiter().port },
    );

    expect(h.state.generated).toHaveLength(2);
    expect(first.requestId).not.toBe(second.requestId);
  });

  it('ignores a caller-supplied X-Request-Id header', async () => {
    const result = await guardStaffWriteRequest(
      {
        method: 'POST',
        headers: writeHeaders({ 'x-request-id': CALLER_ID }),
        body: jsonBody({ title: 'x' }),
      },
      { config: testConfig(), ipLimiter: allowingLimiter().port },
    );

    expect(result.requestId).not.toBe(CALLER_ID);
    expect(result.requestId).toBe(h.state.generated[0]);
    expect(h.state.generated).toHaveLength(1);
  });
});

describe('B1 — the boundary uses the supplied id and never re-generates it', () => {
  it('passes the transport id through to audit correlation (the domain input)', async () => {
    const guard = await guardStaffWriteRequest(
      { method: 'POST', headers: writeHeaders(), body: jsonBody({ title: 'x' }) },
      { config: testConfig(), ipLimiter: allowingLimiter().port },
    );
    expect(guard.ok).toBe(true);

    await staffCreateQuestion({} as never, {
      limiter,
      requestId: guard.requestId,
    });

    expect(h.state.serviceCalls).toHaveLength(1);
    const [, , input] = h.state.serviceCalls[0]!;
    expect((input as { requestId?: string }).requestId).toBe(guard.requestId);

    // The guard's single generation is the ONLY one on the whole path.
    expect(h.state.generated).toHaveLength(1);
    expect(guard.requestId).toBe(h.state.generated[0]);
  });

  it('overwrites a caller-supplied requestId inside the input DTO', async () => {
    await staffCreateQuestion({ requestId: CALLER_ID } as never, {
      limiter,
      requestId: 'server-owned-id',
    });

    const [, , input] = h.state.serviceCalls[0]!;
    expect((input as { requestId?: string }).requestId).toBe('server-owned-id');
    expect(h.state.generated).toHaveLength(0);
  });

  it('generates exactly one fallback id for a non-HTTP internal caller, and uses it', async () => {
    await staffCreateQuestion({} as never, { limiter });

    expect(h.state.generated).toHaveLength(1);
    const [, , input] = h.state.serviceCalls[0]!;
    expect((input as { requestId?: string }).requestId).toBe(h.state.generated[0]);
  });

  it.each([
    ['empty', ''],
    ['leading space', ' padded'],
    ['trailing space', 'padded '],
    ['both sides', ' padded '],
    ['tab', '\t'],
    ['newline', '\n'],
    ['oversized', 'x'.repeat(129)],
  ])(
    'fails closed on an invalid supplied id (%s) without generating a replacement',
    async (_label, invalid) => {
      const failure = await staffCreateQuestion({} as never, {
        limiter,
        requestId: invalid,
      }).catch((error: unknown) => error);

      // A composition defect, not a sanitized write failure: it is distinguishable
      // server-side from an absent id (which is resolved) and it carries NO id.
      expect(failure).toMatchObject({ name: 'StaffBoundaryCompositionError' });
      expect((failure as { reason?: string }).reason).toBe('invalid_request_id');
      // Not a DomainError: it has no domain code, so no status table entry can be
      // guessed for it — the route answers it as a generic, logged internal failure.
      expect((failure as { code?: string }).code).toBeUndefined();

      // ONE REQUEST, ONE ID: no replacement id was minted for the invalid value.
      expect(h.state.generated).toHaveLength(0);

      // The error carries no correlation id at all — neither a new one nor the
      // unusable caller value copied into a correlation field.
      expect(failure).not.toHaveProperty('requestId');

      // Nothing ran: no identity lookup, no limiter spend, no domain write.
      expect(h.state.getUserCalls).toBe(0);
      expect(h.state.serviceCalls).toHaveLength(0);

      // The server log records the event without inventing a correlation value and
      // without echoing the caller-controlled text.
      const entries = h.state.logged.filter(
        (entry) => entry.event === 'staff_write_boundary.invalid_request_id',
      );
      expect(entries).toHaveLength(1);
      expect(entries[0]!.fields).not.toHaveProperty('requestId');
      if (invalid !== '') {
        // Non-blank invalid values are caller-controlled text: never echoed.
        expect(JSON.stringify(entries[0]!.fields)).not.toContain(invalid.trim() || invalid);
      }
      expect(h.state.logged.every((entry) => entry.fields['requestId'] === undefined)).toBe(true);
    },
  );

  it('projects the composition failure with the transport id and no generated id', async () => {
    const failure = await staffCreateQuestion({} as never, {
      limiter,
      requestId: ' padded ',
    }).catch((error: unknown) => error);

    // The route owns the id: it answers with the transport's id on the envelope
    // and header, and the boundary contributed no new correlation value.
    const response = staffWriteErrorResponse(
      failure,
      'transport-id',
      'POST /api/v1/staff/questions',
    );
    expect(response.status).toBe(500);
    expect(response.headers.get(REQUEST_ID_HEADER)).toBe('transport-id');
    expect(await response.json()).toMatchObject({
      error: { code: 'INTERNAL_ERROR', requestId: 'transport-id' },
    });

    expect(h.state.generated).toHaveLength(0);
    const entry = h.state.logged.find((item) => item.event === 'staff_write_api.unexpected_error');
    expect(entry?.fields['requestId']).toBe('transport-id');
    // No fabricated id in the correlation field either.
    expect(entry?.fields).not.toHaveProperty('boundaryRequestId');
  });

  it('never mistakes an invalid supplied id for an absent one', async () => {
    // Absent → resolved with exactly one fallback and the write proceeds.
    await staffCreateQuestion({} as never, { limiter });
    expect(h.state.generated).toHaveLength(1);
    expect(h.state.serviceCalls).toHaveLength(1);

    // Invalid → fails closed with ZERO generation, even after a successful call.
    h.state.generated.length = 0;
    h.state.serviceCalls.length = 0;
    await expect(
      staffCreateQuestion({} as never, { limiter, requestId: '' }),
    ).rejects.toMatchObject({ name: 'StaffBoundaryCompositionError' });
    expect(h.state.generated).toHaveLength(0);
    expect(h.state.serviceCalls).toHaveLength(0);
  });

  it('labels a sanitized unexpected error with the supplied id', async () => {
    h.state.serviceErrors['createQuestion'] = new Error('boom');

    await expect(
      staffCreateQuestion({} as never, { limiter, requestId: 'transport-id' }),
    ).rejects.toMatchObject({ name: 'StaffBoundaryInternalError', requestId: 'transport-id' });

    expect(h.state.generated).toHaveLength(0);
  });

  it('records the authoritative id in the server-side log, not one of its own', async () => {
    h.state.serviceErrors['createQuestion'] = new Error('boom');

    await expect(
      staffCreateQuestion({} as never, { limiter, requestId: 'transport-id' }),
    ).rejects.toBeDefined();

    const entry = h.state.logged.find(
      (item) => item.event === 'staff_write_boundary.unexpected_error',
    );
    expect(entry?.fields['requestId']).toBe('transport-id');
  });
});

describe('B1 — envelope and header carry the same id as the audit row', () => {
  it('places the guard id in both the error envelope and X-Request-Id', async () => {
    const guard = await guardStaffWriteRequest(
      {
        method: 'POST',
        headers: writeHeaders({ 'content-type': 'text/plain' }),
        body: jsonBody({}),
      },
      { config: testConfig(), ipLimiter: allowingLimiter().port },
    );
    if (guard.ok) throw new Error('expected a Stage A refusal');
    const { rejection } = guard;

    const envelope = errorEnvelope(rejection.code, rejection.message, guard.requestId);
    const response = new Response(JSON.stringify(envelope), {
      status: rejection.status,
      headers: responseHeaders(guard.requestId),
    });

    expect(response.headers.get(REQUEST_ID_HEADER)).toBe(guard.requestId);
    expect(envelope.error.requestId).toBe(guard.requestId);
    expect(await response.json()).toMatchObject({
      error: { requestId: guard.requestId },
    });
  });

  it('uses the guard id for a success response too', async () => {
    const guard = await guardStaffWriteRequest(
      { method: 'POST', headers: writeHeaders(), body: jsonBody({ title: 'x' }) },
      { config: testConfig(), ipLimiter: allowingLimiter().port },
    );

    const response = jsonResponse({ questionId: 'q-1' }, 201, guard.requestId);

    expect(response.headers.get(REQUEST_ID_HEADER)).toBe(guard.requestId);
    expect(h.state.generated).toHaveLength(1);
  });
});
