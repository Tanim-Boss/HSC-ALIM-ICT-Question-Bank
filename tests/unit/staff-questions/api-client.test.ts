import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
  buildStaffQuestionListUrl,
  decodeStaffQuestionDetailDto,
  decodeStaffQuestionListDto,
  fetchStaffQuestionDetail,
  fetchStaffQuestionList,
  StaffApiError,
} from '@/lib/staff-questions/api';

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

const listItemRow = {
  id: '11111111-1111-4111-8111-111111111111',
  type: 'MCQ',
  status: 'PUBLISHED',
  difficulty: 'MEDIUM',
  marks: 1,
  educationLevelId: '22222222-2222-4222-8222-222222222222',
  subjectId: '33333333-3333-4333-8333-333333333333',
  chapterId: '44444444-4444-4444-8444-444444444444',
  topicId: null,
  subtopicId: null,
  tagIds: [],
  versions: [
    {
      id: '55555555-5555-4555-8555-555555555555',
      versionNumber: 1,
      status: 'PUBLISHED',
      updatedAt: '2026-11-20T10:00:00.000Z',
    },
  ],
  createdAt: '2026-11-01T10:00:00.000Z',
  updatedAt: '2026-11-20T10:00:00.000Z',
};

describe('buildStaffQuestionListUrl', () => {
  it('omits defaults and serializes present filters', () => {
    expect(buildStaffQuestionListUrl({})).toBe('/api/v1/staff/questions');
    expect(buildStaffQuestionListUrl({ type: 'CQ', q: 'network', limit: 50, cursor: 'abc' })).toBe(
      '/api/v1/staff/questions?q=network&type=CQ&limit=50&cursor=abc',
    );
  });

  it('encodes special characters in q', () => {
    expect(buildStaffQuestionListUrl({ q: 'a & b = c' })).toBe(
      '/api/v1/staff/questions?q=a+%26+b+%3D+c',
    );
  });

  it('omits limit when set to the default 20 boundary explicitly passed', () => {
    expect(buildStaffQuestionListUrl({ limit: 10 })).toBe('/api/v1/staff/questions?limit=10');
  });
});

describe('decodeStaffQuestionListDto', () => {
  it('decodes a well-formed page', () => {
    const dto = decodeStaffQuestionListDto({
      items: [listItemRow],
      nextCursor: 'next-cursor',
      hasMore: true,
    });
    expect(dto.items).toHaveLength(1);
    expect(dto.items[0]?.id).toBe(listItemRow.id);
    expect(dto.nextCursor).toBe('next-cursor');
    expect(dto.hasMore).toBe(true);
  });

  it('treats a missing cursor as the last page', () => {
    const dto = decodeStaffQuestionListDto({ items: [], nextCursor: null, hasMore: false });
    expect(dto.hasMore).toBe(false);
  });

  it('strips unknown keys — an answer key smuggled into a list item is dropped', () => {
    const dto = decodeStaffQuestionListDto({
      items: [{ ...listItemRow, answerKey: { mcqCorrectOptionKey: 'A' }, stem: 'leak' }],
      nextCursor: null,
      hasMore: false,
    });
    expect(dto.items[0]).not.toHaveProperty('answerKey');
    expect(dto.items[0]).not.toHaveProperty('stem');
  });

  it('rejects a malformed item instead of rendering it', () => {
    expect(() =>
      decodeStaffQuestionListDto({ items: [{ type: 'MCQ' }], nextCursor: null, hasMore: false }),
    ).toThrow(StaffApiError);
  });

  it('rejects an unknown enum value', () => {
    expect(() =>
      decodeStaffQuestionListDto({
        items: [{ ...listItemRow, status: 'LIVE' }],
        nextCursor: null,
        hasMore: false,
      }),
    ).toThrow(StaffApiError);
  });
});

describe('decodeStaffQuestionDetailDto', () => {
  const detailRow = {
    id: listItemRow.id,
    type: 'CQ',
    status: 'PUBLISHED',
    difficulty: 'HARD',
    createdVia: 'MANUAL',
    marks: 10,
    educationLevelId: listItemRow.educationLevelId,
    subjectId: listItemRow.subjectId,
    chapterId: listItemRow.chapterId,
    topicId: null,
    subtopicId: null,
    tagIds: ['66666666-6666-4666-8666-666666666666'],
    sources: [
      {
        id: '77777777-7777-4777-8777-777777777777',
        sourceType: 'BOARD',
        boardId: '88888888-8888-4888-8888-888888888888',
        collegeId: null,
        academicYearId: '99999999-9999-4999-8999-999999999999',
        sourceName: null,
      },
    ],
    versions: [
      {
        id: '55555555-5555-4555-8555-555555555555',
        versionNumber: 1,
        status: 'PUBLISHED',
        content: { format: 'rich_blocks', version: 1, blocks: [] },
        createdById: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
        updatedById: null,
        publishedById: null,
        publishedAt: '2026-11-20T10:00:00.000Z',
        createdAt: '2026-11-01T10:00:00.000Z',
        updatedAt: '2026-11-20T10:00:00.000Z',
        options: [],
        answerKey: {
          mcqCorrectOptionKey: null,
          cqRubric: { format: 'cq_rubric', version: 1, totalMaxMarks: 10, parts: [] },
          isVerified: true,
          verifiedById: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',
          verifiedAt: '2026-11-21T10:00:00.000Z',
        },
        assetIds: [{ assetId: 'cccccccc-cccc-4ccc-8ccc-cccccccccccc', blockRef: 'blocks[0]' }],
      },
    ],
    createdAt: '2026-11-01T10:00:00.000Z',
    updatedAt: '2026-11-20T10:00:00.000Z',
  };

  it('decodes a well-formed detail', () => {
    const dto = decodeStaffQuestionDetailDto(detailRow);
    expect(dto.type).toBe('CQ');
    expect(dto.versions).toHaveLength(1);
    expect(dto.versions[0]?.answerKey?.isVerified).toBe(true);
    expect(dto.sources[0]?.sourceType).toBe('BOARD');
    expect(dto.versions[0]?.assetIds[0]?.blockRef).toBe('blocks[0]');
  });

  it('preserves a null answer key instead of inventing one', () => {
    const dto = decodeStaffQuestionDetailDto({
      ...detailRow,
      versions: [{ ...detailRow.versions[0], answerKey: null }],
    });
    expect(dto.versions[0]?.answerKey).toBeNull();
  });

  it('drops sources and options that fail shape checks rather than crashing', () => {
    const dto = decodeStaffQuestionDetailDto({
      ...detailRow,
      sources: [{ garbage: true }],
      versions: [{ ...detailRow.versions[0], options: [{ noKey: true }] }],
    });
    expect(dto.sources).toHaveLength(0);
    expect(dto.versions[0]?.options).toHaveLength(0);
  });
});

describe('fetch client', () => {
  const fetchMock = vi.fn();

  beforeEach(() => {
    vi.stubGlobal('fetch', fetchMock);
  });

  afterEach(() => {
    fetchMock.mockReset();
    vi.unstubAllGlobals();
  });

  it('sends same-origin credentials and parses the OD-17 envelope on errors', async () => {
    fetchMock.mockResolvedValueOnce(
      jsonResponse({ error: { code: 'FORBIDDEN', message: 'Nope.', requestId: 'req-1' } }, 403),
    );
    const error = await fetchStaffQuestionList({}).catch((caught: unknown) => caught);
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/v1/staff/questions',
      expect.objectContaining({ method: 'GET', credentials: 'same-origin' }),
    );
    expect(error).toBeInstanceOf(StaffApiError);
    expect((error as StaffApiError).status).toBe(403);
    expect((error as StaffApiError).code).toBe('FORBIDDEN');
    expect((error as StaffApiError).requestId).toBe('req-1');
  });

  it('maps 401 UNAUTHENTICATED', async () => {
    fetchMock.mockResolvedValueOnce(
      jsonResponse(
        { error: { code: 'UNAUTHENTICATED', message: 'Sign in required.', requestId: 'req-2' } },
        401,
      ),
    );
    const error = await fetchStaffQuestionList({}).catch((caught: unknown) => caught);
    expect((error as StaffApiError).status).toBe(401);
    expect((error as StaffApiError).code).toBe('UNAUTHENTICATED');
  });

  it('maps 404 NOT_FOUND for the detail route', async () => {
    fetchMock.mockResolvedValueOnce(
      jsonResponse({ error: { code: 'NOT_FOUND', message: 'Nope.', requestId: 'req-3' } }, 404),
    );
    const error = await fetchStaffQuestionDetail('abc').catch((caught: unknown) => caught);
    expect((error as StaffApiError).status).toBe(404);
    expect((error as StaffApiError).code).toBe('NOT_FOUND');
  });

  it('maps 422 VALIDATION_FAILED for stale cursors', async () => {
    fetchMock.mockResolvedValueOnce(
      jsonResponse(
        {
          error: {
            code: 'VALIDATION_FAILED',
            message: 'cursor: this cursor belongs to a different filter selection',
            requestId: 'req-4',
          },
        },
        422,
      ),
    );
    const error = await fetchStaffQuestionList({ cursor: 'stale' }).catch(
      (caught: unknown) => caught,
    );
    expect((error as StaffApiError).status).toBe(422);
    expect((error as StaffApiError).code).toBe('VALIDATION_FAILED');
  });

  it('falls back to INTERNAL_ERROR on a non-JSON error body', async () => {
    fetchMock.mockResolvedValueOnce(new Response('gateway exploded', { status: 502 }));
    const error = await fetchStaffQuestionList({}).catch((caught: unknown) => caught);
    expect((error as StaffApiError).code).toBe('INTERNAL_ERROR');
  });

  it('throws INVALID_RESPONSE when a success body is malformed', async () => {
    fetchMock.mockResolvedValueOnce(new Response('not json', { status: 200 }));
    const error = await fetchStaffQuestionList({}).catch((caught: unknown) => caught);
    expect((error as StaffApiError).code).toBe('INVALID_RESPONSE');
  });

  it('throws NETWORK_ERROR when fetch rejects with a TypeError', async () => {
    fetchMock.mockRejectedValueOnce(new TypeError('Failed to fetch'));
    const error = await fetchStaffQuestionList({}).catch((caught: unknown) => caught);
    expect((error as StaffApiError).code).toBe('NETWORK_ERROR');
    expect((error as StaffApiError).status).toBe(0);
  });

  it('throws ABORTED when the signal is aborted', async () => {
    fetchMock.mockRejectedValueOnce(new DOMException('The operation was aborted.', 'AbortError'));
    const error = await fetchStaffQuestionList({}).catch((caught: unknown) => caught);
    expect((error as StaffApiError).code).toBe('ABORTED');
  });
});
