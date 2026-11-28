/**
 * URL query-string state for the staff question bank.
 *
 * The URL is the single source of truth for search, filters and cursor, so
 * browser back/forward, shared links and a hard reload all restore the exact
 * view — and the detail page can hand the list its state back untouched.
 *
 * Parsing is forgiving in one direction and strict in the other:
 *
 *   · parameters the API does not understand are DROPPED here, never sent on
 *     (the server would refuse them with a 400, and a shared link should not
 *     be a way to generate errors);
 *   · values that fail the client's own shape check are dropped the same
 *     way; the server remains the validating authority for everything that
 *     does reach it — the client never widens what it accepts silently into
 *     a 422;
 *   · `q` is trimmed and capped at the API's own 120-character bound;
 *   · `limit` must be a whole number in 1…50 or it falls back to the default;
 *   · `cursor` passes through verbatim — the server owns its format.
 *
 * Pure: no React, no `next/*`, safe to bundle anywhere.
 */

export const QUESTION_TYPES = ['MCQ', 'CQ'] as const;
export const QUESTION_STATUSES = ['DRAFT', 'PUBLISHED', 'ARCHIVED'] as const;
export const QUESTION_DIFFICULTIES = ['EASY', 'MEDIUM', 'HARD'] as const;

export const SEARCH_QUERY_MAX = 120;
export const PAGE_SIZE_DEFAULT = 20;
export const PAGE_SIZE_MAX = 50;
export const PAGE_SIZE_OPTIONS = [10, 20, 50] as const;

export interface QuestionBankQueryState {
  readonly q?: string;
  readonly type?: (typeof QUESTION_TYPES)[number];
  readonly status?: (typeof QUESTION_STATUSES)[number];
  readonly difficulty?: (typeof QUESTION_DIFFICULTIES)[number];
  readonly educationLevelId?: string;
  readonly subjectId?: string;
  readonly chapterId?: string;
  readonly topicId?: string;
  readonly boardId?: string;
  readonly collegeId?: string;
  readonly academicYearId?: string;
  readonly tagId?: string;
  readonly limit: number;
  readonly cursor?: string;
}

/** The parameters that count as "filters" for clear-all and active chips. */
export const FILTER_PARAM_KEYS = [
  'q',
  'type',
  'status',
  'difficulty',
  'educationLevelId',
  'subjectId',
  'chapterId',
  'topicId',
  'boardId',
  'collegeId',
  'academicYearId',
  'tagId',
] as const;

export type FilterParamKey = (typeof FILTER_PARAM_KEYS)[number];

const ID_PATTERN = /^[0-9a-fA-F-]{1,64}$/;

function cleanId(value: string | null): string | undefined {
  if (value === null) return undefined;
  const trimmed = value.trim();
  if (trimmed === '' || !ID_PATTERN.test(trimmed)) return undefined;
  return trimmed;
}

function cleanEnum<T extends string>(value: string | null, allowed: readonly T[]): T | undefined {
  if (value === null) return undefined;
  const trimmed = value.trim().toUpperCase();
  return (allowed as readonly string[]).includes(trimmed) ? (trimmed as T) : undefined;
}

function cleanQuery(value: string | null): string | undefined {
  if (value === null) return undefined;
  const trimmed = value.trim();
  if (trimmed === '') return undefined;
  return trimmed.slice(0, SEARCH_QUERY_MAX);
}

function cleanLimit(value: string | null): number {
  if (value === null) return PAGE_SIZE_DEFAULT;
  if (!/^\d+$/.test(value)) return PAGE_SIZE_DEFAULT;
  const parsed = Number.parseInt(value, 10);
  if (!Number.isFinite(parsed) || parsed < 1 || parsed > PAGE_SIZE_MAX) return PAGE_SIZE_DEFAULT;
  return parsed;
}

function cleanCursor(value: string | null): string | undefined {
  if (value === null) return undefined;
  const trimmed = value.trim();
  if (trimmed === '' || trimmed.length > 200) return undefined;
  return trimmed;
}

/** Parses raw search params into state, dropping anything the API cannot use. */
export function parseQuestionBankQuery(
  params: Pick<URLSearchParams, 'get'>,
): QuestionBankQueryState {
  const state: QuestionBankQueryState = {
    q: cleanQuery(params.get('q')),
    type: cleanEnum(params.get('type'), QUESTION_TYPES),
    status: cleanEnum(params.get('status'), QUESTION_STATUSES),
    difficulty: cleanEnum(params.get('difficulty'), QUESTION_DIFFICULTIES),
    educationLevelId: cleanId(params.get('educationLevelId')),
    subjectId: cleanId(params.get('subjectId')),
    chapterId: cleanId(params.get('chapterId')),
    topicId: cleanId(params.get('topicId')),
    boardId: cleanId(params.get('boardId')),
    collegeId: cleanId(params.get('collegeId')),
    academicYearId: cleanId(params.get('academicYearId')),
    tagId: cleanId(params.get('tagId')),
    limit: cleanLimit(params.get('limit')),
    cursor: cleanCursor(params.get('cursor')),
  };
  return stripUndefined(state);
}

function stripUndefined<T extends object>(object: T): T {
  const output = { ...object };
  for (const key of Object.keys(output) as (keyof T)[]) {
    if (output[key] === undefined) delete output[key];
  }
  return output;
}

/** Canonicalizes (drops) undefined fields, preserving key order. */
function clean(state: QuestionBankQueryState): QuestionBankQueryState {
  return stripUndefined({ ...state });
}

/**
 * Serializes state back to search params. Default-valued and empty fields are
 * omitted so URLs stay short and shareable. Parameter order is stable.
 */
export function serializeQuestionBankQuery(state: QuestionBankQueryState): string {
  const params = new URLSearchParams();
  const put = (name: string, value: string | number | undefined) => {
    if (value === undefined || value === '') return;
    params.set(name, String(value));
  };
  put('q', state.q);
  put('type', state.type);
  put('status', state.status);
  put('difficulty', state.difficulty);
  put('educationLevelId', state.educationLevelId);
  put('subjectId', state.subjectId);
  put('chapterId', state.chapterId);
  put('topicId', state.topicId);
  put('boardId', state.boardId);
  put('collegeId', state.collegeId);
  put('academicYearId', state.academicYearId);
  put('tagId', state.tagId);
  if (state.limit !== PAGE_SIZE_DEFAULT) put('limit', state.limit);
  put('cursor', state.cursor);
  return params.toString();
}

/**
 * A stable identity for cursor history: the filter selection **and the
 * effective page size**. Page size does not change which questions match, but
 * it changes the page boundaries — a cursor handed out under a 20-per-page
 * walk must never walk a 10-per-page view. The cursor itself is excluded.
 * Cursor stack entries are only valid for the identity that minted them, so
 * switching page size — even back to a previously used one — starts from an
 * empty history instead of resurrecting an incompatible pagination path.
 * (Prefixed so it can never collide with a serialized query string.)
 */
export function filterFingerprint(state: QuestionBankQueryState): string {
  const { cursor: _cursor, ...rest } = stripUndefined({ ...state });
  const serialized = serializeQuestionBankQuery(rest);
  return `limit=${String(state.limit)}${serialized === '' ? '' : `&${serialized}`}`;
}

/** Active filter keys (anything set in the URL except limit). */
export function activeFilterKeys(state: QuestionBankQueryState): FilterParamKey[] {
  return FILTER_PARAM_KEYS.filter((key) => state[key] !== undefined);
}

export function hasActiveFilters(state: QuestionBankQueryState): boolean {
  return activeFilterKeys(state).length > 0;
}

/** Drops every search/filter and the cursor; keeps the chosen page size. */
export function clearSearchAndFilters(state: QuestionBankQueryState): QuestionBankQueryState {
  return { limit: state.limit };
}

/**
 * Sets one filter (or clears it with undefined) and resets pagination.
 *
 * Hierarchical taxonomy filters are kept consistent here, so every caller —
 * dropdowns, chips, clear-all — emits a coherent selection: changing Subject
 * clears Chapter and Topic; changing Chapter clears Topic; Topic keeps its
 * parents. Chapter belongs to exactly one subject and topic belongs to
 * exactly one chapter, so a changed (or removed) parent always invalidates
 * them. A no-op (value identical to the current one) clears nothing.
 * Unrelated filters are untouched. Per the API contract a cursor is bound
 * to its filter selection, so any change returns to the first page.
 */
export function withFilter<K extends FilterParamKey>(
  state: QuestionBankQueryState,
  key: K,
  value: QuestionBankQueryState[K] | undefined,
): QuestionBankQueryState {
  const changed = state[key] !== value;
  const chapterInvalid = changed && key === 'subjectId';
  const topicInvalid = changed && (key === 'subjectId' || key === 'chapterId');
  // Reset invalid children first, then apply the change itself — two passes
  // so the computed key wins over the spread regardless of hierarchy level.
  const reset = clean({
    ...state,
    chapterId: chapterInvalid ? undefined : state.chapterId,
    topicId: topicInvalid ? undefined : state.topicId,
    cursor: undefined,
  });
  return clean({ ...reset, [key]: value });
}

/** Sets the search text and resets pagination. */
export function withSearch(
  state: QuestionBankQueryState,
  q: string | undefined,
): QuestionBankQueryState {
  const trimmed = q?.trim();
  const next =
    trimmed === '' || trimmed === undefined ? undefined : trimmed.slice(0, SEARCH_QUERY_MAX);
  return clean({ ...state, q: next, cursor: undefined });
}

/** Sets the page size and resets pagination. */
export function withLimit(state: QuestionBankQueryState, limit: number): QuestionBankQueryState {
  const clamped =
    Number.isFinite(limit) && limit >= 1 && limit <= PAGE_SIZE_MAX
      ? Math.trunc(limit)
      : PAGE_SIZE_DEFAULT;
  return { ...state, limit: clamped, cursor: undefined };
}
