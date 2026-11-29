/**
 * Phase 04K — HTTP contract for the eight staff write Route Handlers.
 *
 * Every case drives the REAL Route Handler exports with a real `Request` and
 * asserts on status, headers and the parsed JSON body. Only two edges are
 * faked:
 *
 *   · `@/server/questions/write-api/composition` — the transport policy and
 *     both limiter ports, because production composes no limiter until P5b is
 *     authorized (fail-closed 503) and tests must control the outcome;
 *   · `@/server/questions/staff-write-boundary` — the Phase 04F boundary,
 *     because identity, authorization, validation, locking and audit are
 *     already pinned by the boundary suites. The fake records every call so
 *     delegation, input assembly and request-id plumbing can be asserted.
 *
 * Everything between the handler and those edges is production code: the
 * Stage A–C guard, the bounded body reader, the DTO mappers and the error
 * projection.
 */

import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('server-only', () => ({}));

const QUESTION_ID = '0c000000-0000-4000-8000-000000000001';
const VERSION_ID = '1a000000-0000-4000-8000-000000000007';
const EDUCATION_LEVEL_ID = '1a000000-0000-4000-8000-000000000001';
const SUBJECT_ID = '1a000000-0000-4000-8000-000000000002';

const h = vi.hoisted(() => {
  const state = {
    /** What the composition returns. Tests mutate these to control limiters. */
    composition: null as
      | null
      | {
          ok: true;
          composition: {
            guard: unknown;
            actorLimiter?: unknown;
          };
        }
      | { ok: false; rejection: unknown },
    /** Every boundary call: [operation, input, dependencies]. */
    boundaryCalls: [] as [string, unknown, unknown][],
    /** What the boundary fake returns or throws, per operation. */
    boundaryResults: {} as Record<string, unknown>,
    boundaryErrors: {} as Record<string, unknown>,
  };

  function reset() {
    state.boundaryCalls.length = 0;
    state.boundaryResults = {};
    state.boundaryErrors = {};
    state.composition = null;
  }

  return { state, reset };
});

vi.mock('@/server/questions/write-api/composition', () => ({
  loadStaffWriteComposition: () => h.state.composition,
}));

vi.mock('@/server/questions/staff-write-boundary', () => {
  const make = (name: string) =>
    vi.fn(async (input: unknown, dependencies: unknown) => {
      h.state.boundaryCalls.push([name, input, dependencies]);
      if (h.state.boundaryErrors[name] !== undefined) {
        throw h.state.boundaryErrors[name];
      }
      return h.state.boundaryResults[name];
    });
  return {
    staffCreateQuestion: make('createQuestion'),
    staffSaveDraft: make('saveDraft'),
    staffCreateRevision: make('createRevision'),
    staffVerifyAnswerKey: make('verifyAnswerKey'),
    staffArchiveVersion: make('archiveVersion'),
    staffArchiveQuestion: make('archiveQuestion'),
    staffChangeQuestionType: make('changeQuestionType'),
    staffPublishVersion: make('publishVersion'),
  };
});

import {
  POST as createQuestionPOST,
  PATCH as createQuestionPATCH,
} from '@/app/api/v1/staff/questions/route';
import {
  PATCH as saveDraftPATCH,
  POST as saveDraftPOST,
} from '@/app/api/v1/staff/questions/[id]/versions/[versionId]/draft/route';
import { POST as createRevisionPOST } from '@/app/api/v1/staff/questions/[id]/revisions/route';
import { POST as verifyPOST } from '@/app/api/v1/staff/questions/[id]/versions/[versionId]/verify-answer-key/route';
import { POST as archiveVersionPOST } from '@/app/api/v1/staff/questions/[id]/versions/[versionId]/archive/route';
import { POST as archiveQuestionPOST } from '@/app/api/v1/staff/questions/[id]/archive/route';
import {
  PATCH as changeTypePATCH,
  POST as changeTypePOST,
} from '@/app/api/v1/staff/questions/[id]/type/route';
import {
  POST as publishPOST,
  PATCH as publishPATCH,
} from '@/app/api/v1/staff/questions/[id]/versions/[versionId]/publish/route';
import { DomainError } from '@/server/shared/errors';

import { testConfig, writeHeaders, TRUSTED_HOST, TRUSTED_ORIGIN } from './harness';

const REPO_ROOT = process.cwd();

function sourceOf(relativePath: string): string {
  return readFileSync(join(REPO_ROOT, relativePath), 'utf8');
}

function codeOnly(relativePath: string): string {
  return sourceOf(relativePath)
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .split('\n')
    .filter((line) => !line.trimStart().startsWith('//'))
    .join('\n');
}

/** Installs a composition with the given limiters (defaults: both allowing). */
function installComposition(
  options: {
    ipLimiter?: unknown;
    actorLimiter?: unknown;
    maxBodyBytes?: number;
    fail?: boolean;
  } = {},
) {
  const allowing = { consume: async () => ({ outcome: 'allowed' as const }) };
  if (options.fail === true) {
    h.state.composition = {
      ok: false,
      rejection: {
        code: 'SERVICE_UNAVAILABLE',
        status: 503,
        reason: 'transport_configuration_invalid',
        message: 'This endpoint is temporarily unavailable. Please try again later.',
      },
    };
    return;
  }
  h.state.composition = {
    ok: true,
    composition: {
      guard: {
        config: testConfig(
          options.maxBodyBytes === undefined
            ? { maxBodyBytes: 8192 }
            : { maxBodyBytes: options.maxBodyBytes },
        ),
        ...(options.ipLimiter === undefined
          ? { ipLimiter: allowing }
          : options.ipLimiter === null
            ? {}
            : { ipLimiter: options.ipLimiter }),
      },
      ...(options.actorLimiter === undefined
        ? { actorLimiter: allowing }
        : options.actorLimiter === null
          ? {}
          : { actorLimiter: options.actorLimiter }),
    },
  };
}

function writeRequest(
  url: string,
  method: string,
  body: unknown,
  headerOverrides: Record<string, string | null> = {},
): Request {
  const headers = writeHeaders(headerOverrides);
  // `Request` needs a URL with the trusted host for `Host` to be meaningful;
  // the guard reads headers directly, so the URL host is informational.
  const fullUrl = `http://${TRUSTED_HOST}${url}`;
  const init: RequestInit = { method, headers };
  if (body !== undefined) {
    init.body = typeof body === 'string' ? body : JSON.stringify(body);
  }
  return new Request(fullUrl, init);
}

async function parseJson(response: Response): Promise<Record<string, unknown>> {
  const text = await response.text();
  return JSON.parse(text) as Record<string, unknown>;
}

function expectNoStore(response: Response) {
  expect(response.headers.get('Cache-Control')).toBe('private, no-store');
  expect(response.headers.get('X-Request-Id')).toBeTruthy();
}

function expectEnvelope(body: Record<string, unknown>, code: string, requestId: string) {
  const error = body['error'] as Record<string, unknown>;
  expect(error['code']).toBe(code);
  expect(error['requestId']).toBe(requestId);
  expect(typeof error['message']).toBe('string');
}

const CREATED_AT = new Date('2026-11-28T10:00:00.000Z');
const CREATED_ISO = '2026-11-28T10:00:00.000Z';

beforeEach(() => {
  h.reset();
  installComposition();
  h.state.boundaryResults = {
    createQuestion: {
      questionId: QUESTION_ID,
      versionId: VERSION_ID,
      versionNumber: 1,
      versionUpdatedAt: CREATED_AT,
    },
    saveDraft: {
      versionId: VERSION_ID,
      versionUpdatedAt: CREATED_AT,
      changedFields: ['content'],
      answerKeyVerified: false,
    },
    createRevision: {
      versionId: VERSION_ID,
      versionNumber: 2,
      fromVersionId: '1a000000-0000-4000-8000-000000000006',
      versionUpdatedAt: CREATED_AT,
    },
    verifyAnswerKey: {
      versionId: VERSION_ID,
      verifiedById: '6f1c2b8e-4a3d-4e5f-9a7b-1c2d3e4f5a6b',
      verifiedAt: CREATED_AT,
    },
    archiveVersion: {
      questionId: QUESTION_ID,
      archivedVersionIds: [VERSION_ID],
      questionStatus: 'ARCHIVED',
    },
    archiveQuestion: {
      questionId: QUESTION_ID,
      archivedVersionIds: [VERSION_ID],
      questionStatus: 'ARCHIVED',
    },
    changeQuestionType: {
      questionId: QUESTION_ID,
      previousType: 'MCQ',
      type: 'CQ',
      questionStatus: 'DRAFT',
    },
    publishVersion: {
      questionId: QUESTION_ID,
      versionId: VERSION_ID,
      versionNumber: 1,
      questionStatus: 'PUBLISHED',
    },
  };
});

const CREATE_BODY = {
  type: 'MCQ',
  marks: 1,
  educationLevelId: EDUCATION_LEVEL_ID,
  subjectId: SUBJECT_ID,
  draft: { content: { blocks: [] }, options: [], answerKey: null },
};

describe('Phase 04K — successful delegation (all eight operations)', () => {
  it('POST /api/v1/staff/questions delegates to staffCreateQuestion with 201 and an ISO DTO', async () => {
    const response = await createQuestionPOST(
      writeRequest('/api/v1/staff/questions', 'POST', CREATE_BODY),
    );
    expect(response.status).toBe(201);
    const body = await parseJson(response);
    expect(body).toEqual({
      questionId: QUESTION_ID,
      versionId: VERSION_ID,
      versionNumber: 1,
      versionUpdatedAt: CREATED_ISO,
    });
    expect(h.state.boundaryCalls).toHaveLength(1);
    const [op, input, deps] = h.state.boundaryCalls[0] as [string, unknown, { requestId: string }];
    expect(op).toBe('createQuestion');
    expect(input).toEqual(CREATE_BODY);
    expect(deps.requestId).toBe(response.headers.get('X-Request-Id'));
    expectNoStore(response);
  });

  it('PATCH draft delegates to staffSaveDraft with 200, merging path ids into the input', async () => {
    const draftBody = {
      expectedUpdatedAt: '2026-11-28T09:00:00.000Z',
      draft: { content: { blocks: [] }, options: [], answerKey: null },
    };
    const response = await saveDraftPATCH(
      writeRequest(
        `/api/v1/staff/questions/${QUESTION_ID}/versions/${VERSION_ID}/draft`,
        'PATCH',
        draftBody,
      ),
      { params: Promise.resolve({ id: QUESTION_ID, versionId: VERSION_ID }) },
    );
    expect(response.status).toBe(200);
    const body = await parseJson(response);
    expect(body).toEqual({
      versionId: VERSION_ID,
      versionUpdatedAt: CREATED_ISO,
      changedFields: ['content'],
      answerKeyVerified: false,
    });
    const [op, input] = h.state.boundaryCalls[0] as unknown as [string, Record<string, unknown>];
    expect(op).toBe('saveDraft');
    expect(input['questionId']).toBe(QUESTION_ID);
    expect(input['versionId']).toBe(VERSION_ID);
    expect(input['expectedUpdatedAt']).toBe(draftBody.expectedUpdatedAt);
    expect(input['draft']).toEqual(draftBody.draft);
    expectNoStore(response);
  });

  it('POST revisions delegates to staffCreateRevision with 201', async () => {
    const response = await createRevisionPOST(
      writeRequest(`/api/v1/staff/questions/${QUESTION_ID}/revisions`, 'POST', {}),
      { params: Promise.resolve({ id: QUESTION_ID }) },
    );
    expect(response.status).toBe(201);
    const body = await parseJson(response);
    expect(body).toEqual({
      versionId: VERSION_ID,
      versionNumber: 2,
      fromVersionId: '1a000000-0000-4000-8000-000000000006',
      versionUpdatedAt: CREATED_ISO,
    });
    const [op, input] = h.state.boundaryCalls[0] as unknown as [string, Record<string, unknown>];
    expect(op).toBe('createRevision');
    expect(input['questionId']).toBe(QUESTION_ID);
    expectNoStore(response);
  });

  it('POST verify-answer-key delegates to staffVerifyAnswerKey with 200', async () => {
    const response = await verifyPOST(
      writeRequest(
        `/api/v1/staff/questions/${QUESTION_ID}/versions/${VERSION_ID}/verify-answer-key`,
        'POST',
        {},
      ),
      { params: Promise.resolve({ id: QUESTION_ID, versionId: VERSION_ID }) },
    );
    expect(response.status).toBe(200);
    const body = await parseJson(response);
    expect(body).toEqual({
      versionId: VERSION_ID,
      verifiedById: '6f1c2b8e-4a3d-4e5f-9a7b-1c2d3e4f5a6b',
      verifiedAt: CREATED_ISO,
    });
    const [op, input] = h.state.boundaryCalls[0] as unknown as [string, Record<string, unknown>];
    expect(op).toBe('verifyAnswerKey');
    expect(input['questionId']).toBe(QUESTION_ID);
    expect(input['versionId']).toBe(VERSION_ID);
    expectNoStore(response);
  });

  it('POST versions/archive delegates to staffArchiveVersion with 200', async () => {
    const response = await archiveVersionPOST(
      writeRequest(
        `/api/v1/staff/questions/${QUESTION_ID}/versions/${VERSION_ID}/archive`,
        'POST',
        {},
      ),
      { params: Promise.resolve({ id: QUESTION_ID, versionId: VERSION_ID }) },
    );
    expect(response.status).toBe(200);
    const body = await parseJson(response);
    expect(body).toEqual({
      questionId: QUESTION_ID,
      archivedVersionIds: [VERSION_ID],
      questionStatus: 'ARCHIVED',
    });
    const [op] = h.state.boundaryCalls[0] as unknown as [string];
    expect(op).toBe('archiveVersion');
    expectNoStore(response);
  });

  it('POST archive delegates to staffArchiveQuestion with 200', async () => {
    const response = await archiveQuestionPOST(
      writeRequest(`/api/v1/staff/questions/${QUESTION_ID}/archive`, 'POST', {}),
      { params: Promise.resolve({ id: QUESTION_ID }) },
    );
    expect(response.status).toBe(200);
    const body = await parseJson(response);
    expect(body).toEqual({
      questionId: QUESTION_ID,
      archivedVersionIds: [VERSION_ID],
      questionStatus: 'ARCHIVED',
    });
    const [op, input] = h.state.boundaryCalls[0] as unknown as [string, Record<string, unknown>];
    expect(op).toBe('archiveQuestion');
    expect(input['questionId']).toBe(QUESTION_ID);
    expectNoStore(response);
  });

  it('PATCH type delegates to staffChangeQuestionType with 200', async () => {
    const response = await changeTypePATCH(
      writeRequest(`/api/v1/staff/questions/${QUESTION_ID}/type`, 'PATCH', {
        nextType: 'CQ',
      }),
      { params: Promise.resolve({ id: QUESTION_ID }) },
    );
    expect(response.status).toBe(200);
    const body = await parseJson(response);
    expect(body).toEqual({
      questionId: QUESTION_ID,
      previousType: 'MCQ',
      type: 'CQ',
      questionStatus: 'DRAFT',
    });
    const [op, input] = h.state.boundaryCalls[0] as unknown as [string, Record<string, unknown>];
    expect(op).toBe('changeQuestionType');
    expect(input['questionId']).toBe(QUESTION_ID);
    expect(input['nextType']).toBe('CQ');
    expectNoStore(response);
  });

  it('POST publish delegates to staffPublishVersion with 200', async () => {
    const response = await publishPOST(
      writeRequest(
        `/api/v1/staff/questions/${QUESTION_ID}/versions/${VERSION_ID}/publish`,
        'POST',
        {},
      ),
      { params: Promise.resolve({ id: QUESTION_ID, versionId: VERSION_ID }) },
    );
    expect(response.status).toBe(200);
    const body = await parseJson(response);
    expect(body).toEqual({
      questionId: QUESTION_ID,
      versionId: VERSION_ID,
      versionNumber: 1,
      questionStatus: 'PUBLISHED',
    });
    const [op, input] = h.state.boundaryCalls[0] as unknown as [string, Record<string, unknown>];
    expect(op).toBe('publishVersion');
    expect(input['questionId']).toBe(QUESTION_ID);
    expect(input['versionId']).toBe(VERSION_ID);
    expectNoStore(response);
  });

  it('request id is identical in the response header and the boundary dependencies', async () => {
    const response = await createQuestionPOST(
      writeRequest('/api/v1/staff/questions', 'POST', CREATE_BODY),
    );
    const headerId = response.headers.get('X-Request-Id');
    const [, , deps] = h.state.boundaryCalls[0] as [string, unknown, { requestId: string }];
    expect(headerId).toBeTruthy();
    expect(deps.requestId).toBe(headerId);
  });

  it('a caller-supplied X-Request-Id is ignored; the transport id wins', async () => {
    const headers = writeHeaders();
    headers.set('x-request-id', 'attacker-chosen-id');
    const response = await createQuestionPOST(
      new Request(`http://${TRUSTED_HOST}/api/v1/staff/questions`, {
        method: 'POST',
        headers,
        body: JSON.stringify(CREATE_BODY),
      }),
    );
    expect(response.status).toBe(201);
    expect(response.headers.get('X-Request-Id')).not.toBe('attacker-chosen-id');
    const [, , deps] = h.state.boundaryCalls[0] as [string, unknown, { requestId: string }];
    expect(deps.requestId).toBe(response.headers.get('X-Request-Id'));
  });

  it('a caller-supplied requestId in the body never reaches the audit correlation', async () => {
    const response = await createQuestionPOST(
      writeRequest('/api/v1/staff/questions', 'POST', {
        ...CREATE_BODY,
        requestId: 'attacker-chosen-id',
      }),
    );
    expect(response.status).toBe(201);
    // The handler passes the body through; the boundary overwrites `requestId`
    // with the transport id. The fake boundary records the input as received,
    // so the transport id must be in deps (the audit correlation source).
    const [, , deps] = h.state.boundaryCalls[0] as [string, unknown, { requestId: string }];
    expect(deps.requestId).toBe(response.headers.get('X-Request-Id'));
    expect(deps.requestId).not.toBe('attacker-chosen-id');
  });
});

describe('Phase 04K — method policy', () => {
  it('PATCH on the create route is 405 with Allow: POST and the boundary is not entered', async () => {
    const response = await createQuestionPATCH(
      writeRequest('/api/v1/staff/questions', 'PATCH', CREATE_BODY),
    );
    expect(response.status).toBe(405);
    expect(response.headers.get('Allow')).toBe('POST');
    const body = await parseJson(response);
    expectEnvelope(body, 'METHOD_NOT_ALLOWED', response.headers.get('X-Request-Id') as string);
    expect(h.state.boundaryCalls).toHaveLength(0);
    expectNoStore(response);
  });

  it('POST on the draft route is 405 with Allow: PATCH and the boundary is not entered', async () => {
    const response = await saveDraftPOST(
      writeRequest(
        `/api/v1/staff/questions/${QUESTION_ID}/versions/${VERSION_ID}/draft`,
        'POST',
        {},
      ),
      { params: Promise.resolve({ id: QUESTION_ID, versionId: VERSION_ID }) },
    );
    expect(response.status).toBe(405);
    expect(response.headers.get('Allow')).toBe('PATCH');
    expect(h.state.boundaryCalls).toHaveLength(0);
  });

  it('POST on the type route is 405 with Allow: PATCH', async () => {
    const response = await changeTypePOST(
      writeRequest(`/api/v1/staff/questions/${QUESTION_ID}/type`, 'POST', {
        nextType: 'CQ',
      }),
      { params: Promise.resolve({ id: QUESTION_ID }) },
    );
    expect(response.status).toBe(405);
    expect(response.headers.get('Allow')).toBe('PATCH');
    expect(h.state.boundaryCalls).toHaveLength(0);
  });

  it('PATCH on the publish route is 405 with Allow: POST', async () => {
    const response = await publishPATCH(
      writeRequest(
        `/api/v1/staff/questions/${QUESTION_ID}/versions/${VERSION_ID}/publish`,
        'PATCH',
        {},
      ),
      { params: Promise.resolve({ id: QUESTION_ID, versionId: VERSION_ID }) },
    );
    expect(response.status).toBe(405);
    expect(response.headers.get('Allow')).toBe('POST');
    expect(h.state.boundaryCalls).toHaveLength(0);
  });
});

describe('Phase 04K — guard refusals never reach the boundary', () => {
  it('malformed JSON is 400 INVALID_REQUEST and the boundary is not entered', async () => {
    const response = await createQuestionPOST(
      writeRequest('/api/v1/staff/questions', 'POST', '{"type":'),
    );
    expect(response.status).toBe(400);
    const body = await parseJson(response);
    expectEnvelope(body, 'INVALID_REQUEST', response.headers.get('X-Request-Id') as string);
    expect(h.state.boundaryCalls).toHaveLength(0);
    expectNoStore(response);
  });

  it('an untrusted Origin is 403 FORBIDDEN and the boundary is not entered', async () => {
    const response = await createQuestionPOST(
      writeRequest('/api/v1/staff/questions', 'POST', CREATE_BODY, {
        origin: 'https://evil.test',
      }),
    );
    expect(response.status).toBe(403);
    const body = await parseJson(response);
    expectEnvelope(body, 'FORBIDDEN', response.headers.get('X-Request-Id') as string);
    expect(h.state.boundaryCalls).toHaveLength(0);
    expectNoStore(response);
  });

  it('a missing Origin is 403 FORBIDDEN', async () => {
    const response = await createQuestionPOST(
      writeRequest('/api/v1/staff/questions', 'POST', CREATE_BODY, { origin: null }),
    );
    expect(response.status).toBe(403);
    expect(h.state.boundaryCalls).toHaveLength(0);
  });

  it('an untrusted Host is 403 FORBIDDEN', async () => {
    const response = await createQuestionPOST(
      writeRequest('/api/v1/staff/questions', 'POST', CREATE_BODY, { host: 'evil.test' }),
    );
    expect(response.status).toBe(403);
    expect(h.state.boundaryCalls).toHaveLength(0);
  });

  it('a missing Sec-Fetch-Site is 403 FORBIDDEN', async () => {
    const response = await createQuestionPOST(
      writeRequest('/api/v1/staff/questions', 'POST', CREATE_BODY, {
        'sec-fetch-site': null,
      }),
    );
    expect(response.status).toBe(403);
    expect(h.state.boundaryCalls).toHaveLength(0);
  });

  it('a cross-site Sec-Fetch-Site is 403 FORBIDDEN', async () => {
    const response = await createQuestionPOST(
      writeRequest('/api/v1/staff/questions', 'POST', CREATE_BODY, {
        'sec-fetch-site': 'cross-site',
      }),
    );
    expect(response.status).toBe(403);
    expect(h.state.boundaryCalls).toHaveLength(0);
  });

  it('a non-JSON Content-Type is 415 INVALID_CONTENT_TYPE', async () => {
    const response = await createQuestionPOST(
      writeRequest('/api/v1/staff/questions', 'POST', CREATE_BODY, {
        'content-type': 'text/plain',
      }),
    );
    expect(response.status).toBe(415);
    const body = await parseJson(response);
    expectEnvelope(body, 'INVALID_CONTENT_TYPE', response.headers.get('X-Request-Id') as string);
    expect(h.state.boundaryCalls).toHaveLength(0);
  });

  it('a compressed Content-Encoding is 415 UNSUPPORTED_CONTENT_ENCODING', async () => {
    const response = await createQuestionPOST(
      writeRequest('/api/v1/staff/questions', 'POST', CREATE_BODY, {
        'content-encoding': 'gzip',
      }),
    );
    expect(response.status).toBe(415);
    const body = await parseJson(response);
    expectEnvelope(
      body,
      'UNSUPPORTED_CONTENT_ENCODING',
      response.headers.get('X-Request-Id') as string,
    );
    expect(h.state.boundaryCalls).toHaveLength(0);
  });

  it('an oversized body is 413 PAYLOAD_TOO_LARGE and the boundary is not entered', async () => {
    installComposition({ maxBodyBytes: 32 });
    const response = await createQuestionPOST(
      writeRequest('/api/v1/staff/questions', 'POST', CREATE_BODY),
    );
    expect(response.status).toBe(413);
    const body = await parseJson(response);
    expectEnvelope(body, 'PAYLOAD_TOO_LARGE', response.headers.get('X-Request-Id') as string);
    expect(h.state.boundaryCalls).toHaveLength(0);
    expectNoStore(response);
  });

  it('an unusable transport configuration is 503 SERVICE_UNAVAILABLE', async () => {
    installComposition({ fail: true });
    const response = await createQuestionPOST(
      writeRequest('/api/v1/staff/questions', 'POST', CREATE_BODY),
    );
    expect(response.status).toBe(503);
    const body = await parseJson(response);
    expectEnvelope(body, 'SERVICE_UNAVAILABLE', response.headers.get('X-Request-Id') as string);
    expect(h.state.boundaryCalls).toHaveLength(0);
    expectNoStore(response);
  });
});

describe('Phase 04K — IP limiter (Stage B)', () => {
  it('a denied IP limiter is 429 RATE_LIMITED with Retry-After and the boundary is not entered', async () => {
    installComposition({
      ipLimiter: { consume: async () => ({ outcome: 'denied' as const, retryAfterSeconds: 30 }) },
    });
    const response = await createQuestionPOST(
      writeRequest('/api/v1/staff/questions', 'POST', CREATE_BODY),
    );
    expect(response.status).toBe(429);
    expect(response.headers.get('Retry-After')).toBe('30');
    const body = await parseJson(response);
    expectEnvelope(body, 'RATE_LIMITED', response.headers.get('X-Request-Id') as string);
    expect(h.state.boundaryCalls).toHaveLength(0);
    expectNoStore(response);
  });

  it('an unavailable IP limiter is 503 RATE_LIMIT_UNAVAILABLE and the boundary is not entered', async () => {
    installComposition({ ipLimiter: null });
    const response = await createQuestionPOST(
      writeRequest('/api/v1/staff/questions', 'POST', CREATE_BODY),
    );
    expect(response.status).toBe(503);
    const body = await parseJson(response);
    expectEnvelope(body, 'RATE_LIMIT_UNAVAILABLE', response.headers.get('X-Request-Id') as string);
    expect(h.state.boundaryCalls).toHaveLength(0);
  });

  it('a throwing IP limiter is 503 RATE_LIMIT_UNAVAILABLE', async () => {
    installComposition({
      ipLimiter: {
        consume: async () => {
          throw new Error('limiter store unreachable');
        },
      },
    });
    const response = await createQuestionPOST(
      writeRequest('/api/v1/staff/questions', 'POST', CREATE_BODY),
    );
    expect(response.status).toBe(503);
    expect(h.state.boundaryCalls).toHaveLength(0);
  });
});

describe('Phase 04K — actor limiter (Stage E, via the boundary)', () => {
  it('an actor denial surfaces as 429 RATE_LIMITED with Retry-After', async () => {
    h.state.boundaryErrors['createQuestion'] = new DomainError({
      code: 'RATE_LIMITED',
      message: 'Too many requests. Please wait and try again.',
      retryAfterSeconds: 45,
    });
    const response = await createQuestionPOST(
      writeRequest('/api/v1/staff/questions', 'POST', CREATE_BODY),
    );
    expect(response.status).toBe(429);
    expect(response.headers.get('Retry-After')).toBe('45');
    const body = await parseJson(response);
    expectEnvelope(body, 'RATE_LIMITED', response.headers.get('X-Request-Id') as string);
    expectNoStore(response);
  });

  it('an actor outage surfaces as 503 RATE_LIMIT_UNAVAILABLE', async () => {
    h.state.boundaryErrors['createQuestion'] = new DomainError({
      code: 'RATE_LIMIT_UNAVAILABLE',
      message: 'This endpoint is temporarily unavailable. Please try again later.',
    });
    const response = await createQuestionPOST(
      writeRequest('/api/v1/staff/questions', 'POST', CREATE_BODY),
    );
    expect(response.status).toBe(503);
    const body = await parseJson(response);
    expectEnvelope(body, 'RATE_LIMIT_UNAVAILABLE', response.headers.get('X-Request-Id') as string);
  });

  it('the actor limiter from the composition reaches the boundary dependencies', async () => {
    const actorLimiter = { consume: async () => ({ outcome: 'allowed' as const }) };
    installComposition({ actorLimiter });
    await createQuestionPOST(writeRequest('/api/v1/staff/questions', 'POST', CREATE_BODY));
    const [, , deps] = h.state.boundaryCalls[0] as [string, unknown, { limiter?: unknown }];
    expect(deps.limiter).toBe(actorLimiter);
  });
});

describe('Phase 04K — no transport semantic validation (Phase 04I §4.6)', () => {
  // Semantic validation (UUID/enum) lives in the domain service AFTER
  // authorization. The transport must pass invalid values through to the
  // boundary untouched, so an unauthorized caller learns nothing about the
  // input shape. These tests prove `buildInput` does not validate: the
  // boundary receives the raw, unvalidated value, and the domain's
  // VALIDATION_FAILED (thrown by the fake here to simulate the real domain
  // check after auth) projects as 422.

  it('an invalid nextType reaches the boundary unvalidated', async () => {
    h.state.boundaryErrors['changeQuestionType'] = new DomainError({
      code: 'VALIDATION_FAILED',
      message: 'nextType: Invalid input',
      field: 'nextType',
    });
    const response = await changeTypePATCH(
      writeRequest(`/api/v1/staff/questions/${QUESTION_ID}/type`, 'PATCH', {
        nextType: 'NOT_A_TYPE',
      }),
      { params: Promise.resolve({ id: QUESTION_ID }) },
    );
    // The boundary WAS entered (the transport did not reject), and it received
    // the raw, unvalidated value.
    expect(h.state.boundaryCalls).toHaveLength(1);
    const [op, input] = h.state.boundaryCalls[0] as unknown as [string, Record<string, unknown>];
    expect(op).toBe('changeQuestionType');
    expect(input).toMatchObject({ questionId: QUESTION_ID, nextType: 'NOT_A_TYPE' });
    expect(response.status).toBe(422);
    const body = await parseJson(response);
    expectEnvelope(body, 'VALIDATION_FAILED', response.headers.get('X-Request-Id') as string);
    expectNoStore(response);
  });

  it('an invalid questionId in the path reaches the boundary unvalidated', async () => {
    h.state.boundaryErrors['publishVersion'] = new DomainError({
      code: 'VALIDATION_FAILED',
      message: 'questionId: Invalid input',
      field: 'questionId',
    });
    const response = await publishPOST(
      writeRequest(`/api/v1/staff/questions/not-a-uuid/versions/${VERSION_ID}/publish`, 'POST', {}),
      { params: Promise.resolve({ id: 'not-a-uuid', versionId: VERSION_ID }) },
    );
    expect(h.state.boundaryCalls).toHaveLength(1);
    const [op, input] = h.state.boundaryCalls[0] as unknown as [string, Record<string, unknown>];
    expect(op).toBe('publishVersion');
    expect(input).toMatchObject({ questionId: 'not-a-uuid', versionId: VERSION_ID });
    expect(response.status).toBe(422);
    const body = await parseJson(response);
    expectEnvelope(body, 'VALIDATION_FAILED', response.headers.get('X-Request-Id') as string);
  });
});

describe('Phase 04K — boundary errors project through the shared envelope', () => {
  it('UNAUTHENTICATED is 401', async () => {
    h.state.boundaryErrors['createQuestion'] = new DomainError({
      code: 'UNAUTHENTICATED',
      message: 'You must be signed in.',
    });
    const response = await createQuestionPOST(
      writeRequest('/api/v1/staff/questions', 'POST', CREATE_BODY),
    );
    expect(response.status).toBe(401);
    const body = await parseJson(response);
    expectEnvelope(body, 'UNAUTHENTICATED', response.headers.get('X-Request-Id') as string);
    expectNoStore(response);
  });

  it('FORBIDDEN is 403', async () => {
    h.state.boundaryErrors['createQuestion'] = new DomainError({
      code: 'FORBIDDEN',
      message: 'You do not have permission to do that.',
    });
    const response = await createQuestionPOST(
      writeRequest('/api/v1/staff/questions', 'POST', CREATE_BODY),
    );
    expect(response.status).toBe(403);
    const body = await parseJson(response);
    expectEnvelope(body, 'FORBIDDEN', response.headers.get('X-Request-Id') as string);
  });

  it('VALIDATION_FAILED is 422', async () => {
    h.state.boundaryErrors['createQuestion'] = new DomainError({
      code: 'VALIDATION_FAILED',
      message: 'marks: must be at least 1',
      field: 'marks',
    });
    const response = await createQuestionPOST(
      writeRequest('/api/v1/staff/questions', 'POST', CREATE_BODY),
    );
    expect(response.status).toBe(422);
    const body = await parseJson(response);
    expectEnvelope(body, 'VALIDATION_FAILED', response.headers.get('X-Request-Id') as string);
  });

  it('CONFLICT is 409', async () => {
    h.state.boundaryErrors['saveDraft'] = new DomainError({
      code: 'CONFLICT',
      message: 'Someone else saved this draft after you opened it.',
      field: 'expectedUpdatedAt',
    });
    const response = await saveDraftPATCH(
      writeRequest(`/api/v1/staff/questions/${QUESTION_ID}/versions/${VERSION_ID}/draft`, 'PATCH', {
        expectedUpdatedAt: '2026-11-28T09:00:00.000Z',
        draft: { content: {}, options: [], answerKey: null },
      }),
      { params: Promise.resolve({ id: QUESTION_ID, versionId: VERSION_ID }) },
    );
    expect(response.status).toBe(409);
    const body = await parseJson(response);
    expectEnvelope(body, 'CONFLICT', response.headers.get('X-Request-Id') as string);
  });

  it('an unexpected error is a generic 500 with no internal detail', async () => {
    h.state.boundaryErrors['createQuestion'] = new Error(
      'connect postgresql://user:secret@db.internal:5432/app failed',
    );
    const response = await createQuestionPOST(
      writeRequest('/api/v1/staff/questions', 'POST', CREATE_BODY),
    );
    expect(response.status).toBe(500);
    const body = await parseJson(response);
    expectEnvelope(body, 'INTERNAL_ERROR', response.headers.get('X-Request-Id') as string);
    const text = JSON.stringify(body);
    expect(text).not.toContain('postgresql');
    expect(text).not.toContain('secret');
    expectNoStore(response);
  });
});

describe('Phase 04K — structural guarantees', () => {
  const ROUTE_FILES = [
    'app/api/v1/staff/questions/route.ts',
    'app/api/v1/staff/questions/[id]/versions/[versionId]/draft/route.ts',
    'app/api/v1/staff/questions/[id]/revisions/route.ts',
    'app/api/v1/staff/questions/[id]/versions/[versionId]/verify-answer-key/route.ts',
    'app/api/v1/staff/questions/[id]/versions/[versionId]/archive/route.ts',
    'app/api/v1/staff/questions/[id]/archive/route.ts',
    'app/api/v1/staff/questions/[id]/type/route.ts',
    'app/api/v1/staff/questions/[id]/versions/[versionId]/publish/route.ts',
  ];

  it.each(ROUTE_FILES)('%s imports no Prisma, domain service or requireActor', (file) => {
    const code = codeOnly(file);
    expect(code).not.toContain('getPrisma');
    expect(code).not.toContain('requireActor');
    expect(code).not.toContain('authorize(');
    expect(code).not.toContain("from '@/lib/db'");
    expect(code).not.toContain('authoring/commands');
    expect(code).not.toContain('change-type');
    expect(code).not.toContain('publish/gate');
  });

  it.each(ROUTE_FILES)('%s performs no semantic validation before the boundary', (file) => {
    // Phase 04I §4.6: no Zod schema, no safeParse and no wire-input helper may
    // run in `buildInput`. Validation (UUID/enum/required fields) lives in the
    // domain service, after authorization. `buildInput` only combines path
    // identifiers with the already-parsed JSON value.
    const code = codeOnly(file);
    expect(code).not.toContain('zod');
    expect(code).not.toContain('safeParse');
    expect(code).not.toContain('parseWireInput');
    expect(code).not.toContain('WireSchema');
    expect(code).not.toContain('write-api/input');
  });

  it('the shared handler imports no requireActor, Prisma or domain service', () => {
    const code = codeOnly('server/questions/write-api/handler.ts');
    expect(code).not.toContain('requireActor');
    expect(code).not.toContain('getPrisma');
    expect(code).not.toContain('authorize(');
    expect(code).not.toContain('authoring/commands');
  });

  it('each route delegates to exactly one boundary function', () => {
    const expectations: [string, string][] = [
      ['app/api/v1/staff/questions/route.ts', 'staffCreateQuestion'],
      ['app/api/v1/staff/questions/[id]/versions/[versionId]/draft/route.ts', 'staffSaveDraft'],
      ['app/api/v1/staff/questions/[id]/revisions/route.ts', 'staffCreateRevision'],
      [
        'app/api/v1/staff/questions/[id]/versions/[versionId]/verify-answer-key/route.ts',
        'staffVerifyAnswerKey',
      ],
      [
        'app/api/v1/staff/questions/[id]/versions/[versionId]/archive/route.ts',
        'staffArchiveVersion',
      ],
      ['app/api/v1/staff/questions/[id]/archive/route.ts', 'staffArchiveQuestion'],
      ['app/api/v1/staff/questions/[id]/type/route.ts', 'staffChangeQuestionType'],
      [
        'app/api/v1/staff/questions/[id]/versions/[versionId]/publish/route.ts',
        'staffPublishVersion',
      ],
    ];
    for (const [file, fn] of expectations) {
      const code = codeOnly(file);
      expect(code, file).toContain(fn);
    }
  });

  it('the trusted origin fixture is never a production default', () => {
    expect(TRUSTED_ORIGIN).toBe('https://atlas.test');
    expect(codeOnly('server/questions/write-api/composition.ts')).not.toContain('atlas.test');
  });
});
