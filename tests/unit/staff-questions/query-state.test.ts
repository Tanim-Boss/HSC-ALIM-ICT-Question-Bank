import { describe, expect, it } from 'vitest';

import {
  activeFilterKeys,
  clearSearchAndFilters,
  filterFingerprint,
  hasActiveFilters,
  parseQuestionBankQuery,
  serializeQuestionBankQuery,
  withFilter,
  withLimit,
  withSearch,
  PAGE_SIZE_DEFAULT,
} from '@/lib/staff-questions/query-state';

function params(serialized: string): URLSearchParams {
  return new URLSearchParams(serialized);
}

describe('parseQuestionBankQuery', () => {
  it('returns defaults for an empty query string', () => {
    const state = parseQuestionBankQuery(params(''));
    expect(state).toEqual({ limit: PAGE_SIZE_DEFAULT });
    expect(hasActiveFilters(state)).toBe(false);
  });

  it('parses every supported parameter', () => {
    const state = parseQuestionBankQuery(
      params(
        'q=network&type=MCQ&status=PUBLISHED&difficulty=HARD&educationLevelId=aa&subjectId=bb&chapterId=cc&topicId=dd&boardId=ee&collegeId=ff&academicYearId=a0&tagId=b1&limit=50&cursor=xyz',
      ),
    );
    expect(state).toEqual({
      q: 'network',
      type: 'MCQ',
      status: 'PUBLISHED',
      difficulty: 'HARD',
      educationLevelId: 'aa',
      subjectId: 'bb',
      chapterId: 'cc',
      topicId: 'dd',
      boardId: 'ee',
      collegeId: 'ff',
      academicYearId: 'a0',
      tagId: 'b1',
      limit: 50,
      cursor: 'xyz',
    });
    expect(hasActiveFilters(state)).toBe(true);
    expect(activeFilterKeys(state)).toContain('boardId');
    expect(activeFilterKeys(state)).toContain('collegeId');
  });

  it('drops parameters the API does not support', () => {
    const state = parseQuestionBankQuery(params('madeUpFilter=1&q=x&bogus=true'));
    expect(state).toEqual({ q: 'x', limit: PAGE_SIZE_DEFAULT });
  });

  it('drops invalid enum values instead of forwarding them to a 422', () => {
    const state = parseQuestionBankQuery(params('type=ESSAY&status=LIVE&difficulty=BRUTAL'));
    expect(state.type).toBeUndefined();
    expect(state.status).toBeUndefined();
    expect(state.difficulty).toBeUndefined();
  });

  it('falls back to the default page size for invalid limit values', () => {
    expect(parseQuestionBankQuery(params('limit=0')).limit).toBe(PAGE_SIZE_DEFAULT);
    expect(parseQuestionBankQuery(params('limit=51')).limit).toBe(PAGE_SIZE_DEFAULT);
    expect(parseQuestionBankQuery(params('limit=abc')).limit).toBe(PAGE_SIZE_DEFAULT);
    expect(parseQuestionBankQuery(params('limit=2.5')).limit).toBe(PAGE_SIZE_DEFAULT);
  });

  it('trims and caps the search text at 120 characters', () => {
    expect(parseQuestionBankQuery(params('q=%20%20network%20%20')).q).toBe('network');
    const long = 'a'.repeat(500);
    expect(parseQuestionBankQuery(params(`q=${long}`)).q).toHaveLength(120);
  });

  it('uppercases enums so shared links are forgiving', () => {
    expect(parseQuestionBankQuery(params('type=mcq')).type).toBe('MCQ');
  });
});

describe('serializeQuestionBankQuery', () => {
  it('omits the default limit and empty values', () => {
    expect(serializeQuestionBankQuery({ limit: PAGE_SIZE_DEFAULT })).toBe('');
    expect(serializeQuestionBankQuery({ limit: 10, q: 'x' })).toBe('q=x&limit=10');
  });

  it('round-trips a full state', () => {
    const original = parseQuestionBankQuery(
      params('q=router&type=CQ&boardId=b&collegeId=c&limit=10&cursor=cur'),
    );
    const serialized = serializeQuestionBankQuery(original);
    const restored = parseQuestionBankQuery(params(serialized));
    expect(restored).toEqual(original);
  });

  it('produces a stable parameter order', () => {
    expect(serializeQuestionBankQuery({ limit: 20, cursor: 'c', type: 'MCQ', q: 'x' })).toBe(
      'q=x&type=MCQ&cursor=c',
    );
  });
});

describe('filterFingerprint', () => {
  it('ignores the cursor — pagination identity is the filters + page size', () => {
    const a = parseQuestionBankQuery(params('q=x&cursor=one&limit=10'));
    const b = parseQuestionBankQuery(params('q=x&cursor=two&limit=10'));
    expect(filterFingerprint(a)).toBe(filterFingerprint(b));
  });

  it('is bound to the effective page size — cross-size history is never valid', () => {
    const at10 = parseQuestionBankQuery(params('q=x&limit=10'));
    const at20 = parseQuestionBankQuery(params('q=x&limit=20'));
    const at50 = parseQuestionBankQuery(params('q=x&limit=50'));
    expect(filterFingerprint(at10)).not.toBe(filterFingerprint(at20));
    expect(filterFingerprint(at50)).not.toBe(filterFingerprint(at20));
    expect(filterFingerprint(at10)).not.toBe(filterFingerprint(at50));
    // …including the implicit default (omitted from the URL).
    expect(filterFingerprint(parseQuestionBankQuery(params('q=x')))).toBe(filterFingerprint(at20));
  });

  it('changes when a filter changes', () => {
    const a = parseQuestionBankQuery(params('q=x'));
    const b = parseQuestionBankQuery(params('q=y'));
    expect(filterFingerprint(a)).not.toBe(filterFingerprint(b));
  });

  it('remains bound to the page size after round-tripping back to the default', () => {
    // 20 (default) → 10 → 20 must re-mint the ORIGINAL default identity so
    // stale default-size history written in between cannot silently match.
    const a = parseQuestionBankQuery(params(''));
    const b = parseQuestionBankQuery(params('limit=10'));
    const c = parseQuestionBankQuery(params(''));
    expect(filterFingerprint(a)).toBe(filterFingerprint(c));
    expect(filterFingerprint(a)).not.toBe(filterFingerprint(b));
  });
});

describe('withFilter / withSearch / withLimit / clearSearchAndFilters', () => {
  const base = parseQuestionBankQuery(params('q=old&type=MCQ&cursor=cur&limit=50'));

  it('resets the cursor when a filter changes', () => {
    const next = withFilter(base, 'status', 'DRAFT');
    expect(next.cursor).toBeUndefined();
    expect(next.status).toBe('DRAFT');
    expect(next.limit).toBe(50); // page size preserved across filters
  });

  it('clears a filter when given undefined', () => {
    const next = withFilter(base, 'type', undefined);
    expect(next.type).toBeUndefined();
    expect(next.q).toBe('old');
  });

  it('resets the cursor on search and clears on empty string', () => {
    const next = withSearch(base, 'new query');
    expect(next.q).toBe('new query');
    expect(next.cursor).toBeUndefined();
    expect(withSearch(base, '   ').q).toBeUndefined();
  });

  it('resets the cursor on page-size change and clamps out-of-range values', () => {
    expect(withLimit(base, 10).cursor).toBeUndefined();
    expect(withLimit(base, 10).limit).toBe(10);
    expect(withLimit(base, 500).limit).toBe(PAGE_SIZE_DEFAULT);
  });

  it('clears search and every filter but keeps page size', () => {
    const cleared = clearSearchAndFilters(base);
    expect(cleared).toEqual({ limit: 50 });
  });
});

describe('withFilter — dependent taxonomy invalidation', () => {
  const full = parseQuestionBankQuery(
    params(
      'subjectId=bb100001&chapterId=cc100001&topicId=dd100001&boardId=ee100001&cursor=cur&limit=50',
    ),
  );

  it('clears chapter and topic when the subject changes', () => {
    const next = withFilter(full, 'subjectId', 'a1000001');
    expect(next.subjectId).toBe('a1000001');
    expect(next.chapterId).toBeUndefined();
    expect(next.topicId).toBeUndefined();
    expect(next.cursor).toBeUndefined();
    expect(next.limit).toBe(50);
  });

  it('clears chapter and topic when the subject is removed', () => {
    const next = withFilter(full, 'subjectId', undefined);
    expect(next.subjectId).toBeUndefined();
    expect(next.chapterId).toBeUndefined();
    expect(next.topicId).toBeUndefined();
  });

  it('clears the topic when the chapter changes, keeping the subject', () => {
    const next = withFilter(full, 'chapterId', 'c1c10001');
    expect(next.chapterId).toBe('c1c10001');
    expect(next.topicId).toBeUndefined();
    expect(next.subjectId).toBe('bb100001');
    expect(next.boardId).toBe('ee100001');
  });

  it('clears the topic when the chapter is removed, keeping the subject', () => {
    const next = withFilter(full, 'chapterId', undefined);
    expect(next.chapterId).toBeUndefined();
    expect(next.topicId).toBeUndefined();
    expect(next.subjectId).toBe('bb100001');
  });

  it('never resets valid parents when the topic changes or is removed', () => {
    const changed = withFilter(full, 'topicId', 'd1d10001');
    expect(changed.topicId).toBe('d1d10001');
    expect(changed.subjectId).toBe('bb100001');
    expect(changed.chapterId).toBe('cc100001');

    const removed = withFilter(full, 'topicId', undefined);
    expect(removed.topicId).toBeUndefined();
    expect(removed.subjectId).toBe('bb100001');
    expect(removed.chapterId).toBe('cc100001');
  });

  it('leaves unrelated filters untouched when a parent is reset', () => {
    const next = withFilter(
      parseQuestionBankQuery(
        params(
          'subjectId=bb100001&chapterId=cc100001&topicId=dd100001&q=network&type=CQ&boardId=ee100001&collegeId=ff100001',
        ),
      ),
      'subjectId',
      undefined,
    );
    expect(next.q).toBe('network');
    expect(next.type).toBe('CQ');
    expect(next.boardId).toBe('ee100001');
    expect(next.collegeId).toBe('ff100001');
    expect(next.chapterId).toBeUndefined();
    expect(next.topicId).toBeUndefined();
  });

  it('a no-op parent set clears nothing', () => {
    const next = withFilter(full, 'subjectId', 'bb100001');
    expect(next.chapterId).toBe('cc100001');
    expect(next.topicId).toBe('dd100001');
  });
});
