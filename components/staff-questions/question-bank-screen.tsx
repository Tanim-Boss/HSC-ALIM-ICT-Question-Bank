'use client';

/**
 * Staff question bank — list screen.
 *
 * Data flow: the URL owns search/filter/cursor state; the server owns the
 * result set. Every change navigates with `router.replace(...,
 * { scroll: false })`, which re-renders with new search params and this
 * component refetches — with an AbortController so superseded requests can
 * never land on screen after a newer one (stale-response guard, backed by a
 * monotonic sequence number). Browser back/forward, reloads and shared links
 * all work because nothing meaningful lives in memory.
 *
 * Pagination is keyset-based: "Next" follows the API's wire cursor; "Previous"
 * pops the pagination-identity-bound cursor stack kept in sessionStorage (the
 * wire cursor cannot walk backwards). That identity includes the effective
 * page size, so history minted at one page size is never reused at another —
 * and every stack operation starts from the URL-reconciled stack, never raw
 * storage, so a stale entry can disable Previous but can never misnumber a
 * page. Any filter/search/page-size change resets to the first page, as the
 * cursor is bound to its filter selection.
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';

import {
  fetchStaffQuestionList,
  isStaffApiError,
  StaffApiError,
  type StaffQuestionListDto,
  type StaffQuestionListItemDto,
} from '@/lib/staff-questions/api';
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
  type FilterParamKey,
  type QuestionBankQueryState,
} from '@/lib/staff-questions/query-state';
import {
  readCursorStack,
  reconcileCursorStack,
  writeCursorStack,
} from '@/lib/staff-questions/cursor-stack';
import { buildTaxonomyIndex, type StaffQuestionTaxonomy } from '@/lib/staff-questions/taxonomy';
import { QuestionCard } from './question-card';
import { QuestionFilters } from './question-filters';
import { QuestionPagination } from './question-pagination';
import { QuestionSearch } from './question-search';
import { QuestionListSkeleton } from './skeletons';
import { StaffEmptyState, StaffErrorPanel } from './status-panels';
import { CloseIcon } from './icons';

type FetchState =
  | { readonly status: 'loading'; readonly previous: StaffQuestionListDto | null }
  | { readonly status: 'success'; readonly data: StaffQuestionListDto }
  | { readonly status: 'error'; readonly error: StaffApiError };

const LIST_URL_KEY = 'ict-atlas.staff.last-list-url';

const SERVER_DEFAULT_PAGE_SIZE = 20; // matches the read API's default page size

function toApiQuery(state: QuestionBankQueryState) {
  const { limit, ...rest } = state;
  // Omit the server default so the wire stays minimal; explicit sizes 10/50 are sent.
  return limit === SERVER_DEFAULT_PAGE_SIZE ? rest : { ...rest, limit };
}

function taxonomyLabelFor(
  index: ReturnType<typeof buildTaxonomyIndex>,
  key: FilterParamKey,
  value: string,
): string {
  const map =
    key === 'educationLevelId'
      ? index.levels
      : key === 'subjectId'
        ? index.subjects
        : key === 'chapterId'
          ? index.chapters
          : key === 'topicId'
            ? index.topics
            : key === 'boardId'
              ? index.boards
              : key === 'collegeId'
                ? index.colleges
                : key === 'academicYearId'
                  ? index.years
                  : key === 'tagId'
                    ? index.tags
                    : null;
  return map?.get(value)?.label ?? value;
}

const ENUM_LABEL: Record<string, string> = {
  MCQ: 'MCQ',
  CQ: 'CQ',
  DRAFT: 'Draft',
  PUBLISHED: 'Published',
  ARCHIVED: 'Archived',
  EASY: 'Easy',
  MEDIUM: 'Medium',
  HARD: 'Hard',
};

const FILTER_LABEL: Record<FilterParamKey, string> = {
  q: 'Search',
  type: 'Type',
  status: 'Status',
  difficulty: 'Difficulty',
  educationLevelId: 'Level',
  subjectId: 'Subject',
  chapterId: 'Chapter',
  topicId: 'Topic',
  boardId: 'Board',
  collegeId: 'College',
  academicYearId: 'Year',
  tagId: 'Tag',
};

export function StaffQuestionBankScreen({
  taxonomy,
}: {
  readonly taxonomy: StaffQuestionTaxonomy;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const state = useMemo(() => parseQuestionBankQuery(searchParams), [searchParams]);
  const queryKey = useMemo(() => serializeQuestionBankQuery(state), [state]);
  const fingerprint = useMemo(() => filterFingerprint(state), [state]);
  const taxonomyIndex = useMemo(() => buildTaxonomyIndex(taxonomy), [taxonomy]);

  const [fetchState, setFetchState] = useState<FetchState>({ status: 'loading', previous: null });
  const lastDataRef = useRef<StaffQuestionListDto | null>(null);
  const sequenceRef = useRef(0);
  const [retryNonce, setRetryNonce] = useState(0);

  // The Previous-page stack lives in sessionStorage (the wire cursor cannot
  // walk backwards). It is derived, not stored in state: every navigation
  // re-reads storage and reconciles against what the URL now says. The
  // fingerprint includes the effective page size, so history minted under
  // one page size is invisible to another — including after a round trip
  // back to a previously used size.
  const stack = useMemo(
    () => reconcileCursorStack(fingerprint, state.cursor, readCursorStack(fingerprint)),
    [fingerprint, state.cursor],
  );

  const navigate = useCallback(
    (next: QuestionBankQueryState) => {
      const serialized = serializeQuestionBankQuery(next);
      router.replace(serialized === '' ? pathname : `${pathname}?${serialized}`, {
        scroll: false,
      });
    },
    [pathname, router],
  );

  /* Remember the last list URL so the detail view's back link keeps state. */
  useEffect(() => {
    try {
      window.sessionStorage.setItem(
        LIST_URL_KEY,
        queryKey === '' ? pathname : `${pathname}?${queryKey}`,
      );
    } catch {
      /* sessionStorage unavailable — back link simply falls back to the bare bank */
    }
  }, [pathname, queryKey]);

  /* Fetch (and re-fetch) whenever the serialized query changes. */
  useEffect(() => {
    const sequence = ++sequenceRef.current;
    const controller = new AbortController();
    setFetchState({ status: 'loading', previous: lastDataRef.current });

    fetchStaffQuestionList(toApiQuery(state), controller.signal)
      .then((data) => {
        if (sequence !== sequenceRef.current) return; // stale response — discard
        lastDataRef.current = data;
        setFetchState({ status: 'success', data });
      })
      .catch((error: unknown) => {
        if (sequence !== sequenceRef.current) return; // superseded — discard
        if (isStaffApiError(error) && error.code === 'ABORTED') return;
        const apiError = isStaffApiError(error)
          ? error
          : // Defensive: a non-API exception must not render raw internals.
            new StaffApiError({
              status: 0,
              code: 'INTERNAL_ERROR',
              message: 'The request could not be completed.',
            });
        // A rejected cursor means the URL is ahead of the server's world;
        // return to the first page once instead of stranding the user.
        if (apiError.code === 'VALIDATION_FAILED' && state.cursor !== undefined) {
          navigate({ ...state, cursor: undefined });
          return;
        }
        setFetchState({ status: 'error', error: apiError });
      });

    return () => controller.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- state identity tracks searchParams 1:1
  }, [queryKey, retryNonce]);

  const retry = useCallback(() => setRetryNonce((count) => count + 1), []);

  const handleFilterChange = useCallback(
    <K extends FilterParamKey>(key: K, value: QuestionBankQueryState[K] | undefined) => {
      navigate(withFilter(state, key, value));
    },
    [navigate, state],
  );

  const handleSearch = useCallback(
    (q: string) => navigate(withSearch(state, q === '' ? undefined : q)),
    [navigate, state],
  );

  const handleClearAll = useCallback(
    () => navigate(clearSearchAndFilters(state)),
    [navigate, state],
  );

  const handleLimitChange = useCallback(
    (limit: number) => navigate(withLimit(state, limit)),
    [navigate, state],
  );

  const handleNext = useCallback(() => {
    if (fetchState.status !== 'success') return;
    const nextCursor = fetchState.data.nextCursor;
    if (nextCursor === null) return;
    // Append to the URL-reconciled stack — never raw storage — so history
    // can only extend from a position the URL actually describes.
    const current = stack;
    writeCursorStack(fingerprint, [...current, nextCursor].slice(-100));
    navigate({ ...state, cursor: nextCursor });
  }, [fetchState, fingerprint, navigate, stack, state]);

  const handlePrevious = useCallback(() => {
    if (stack.length === 0) return;
    const target = stack.length >= 2 ? stack[stack.length - 2] : undefined;
    const next = stack.length >= 2 ? stack.slice(0, -1) : [];
    writeCursorStack(fingerprint, next);
    navigate({ ...state, cursor: target });
  }, [fingerprint, navigate, stack, state]);

  const activeFilters = activeFilterKeys(state);
  const pageNumber =
    state.cursor === undefined
      ? 1
      : stack.length > 0 && stack[stack.length - 1] === state.cursor
        ? stack.length + 1
        : null;

  const visibleData: StaffQuestionListDto | null =
    fetchState.status === 'success'
      ? fetchState.data
      : fetchState.status === 'loading'
        ? fetchState.previous
        : null;

  const isRefreshing = fetchState.status === 'loading' && fetchState.previous !== null;

  const announcement =
    fetchState.status === 'loading'
      ? 'Loading questions…'
      : fetchState.status === 'success'
        ? `${String(fetchState.data.items.length)} question${fetchState.data.items.length === 1 ? '' : 's'} shown${fetchState.data.hasMore ? ', more available' : ''}`
        : 'The question list could not be loaded.';

  return (
    <div className="space-y-5">
      {/* Screen header */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-label uppercase tracking-wide text-muted-strong">
            Staff workspace <span lang="bn">· স্টাফ</span>
          </p>
          <h1 className="mt-1 text-h2 text-ink">
            Question Bank{' '}
            <span lang="bn" className="text-muted-strong">
              প্রশ্ন ব্যাংক
            </span>
          </h1>
          <p className="mt-1 max-w-2xl text-body text-muted-strong">
            Search, filter and review MCQ and CQ questions. Results come from the server, newest
            first.
          </p>
        </div>
      </div>

      {/* Toolbar: search */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <QuestionSearch value={state.q ?? ''} onDebouncedChange={handleSearch} />
      </div>

      {/* Filters */}
      <QuestionFilters
        taxonomy={taxonomy}
        state={state}
        onFilterChange={handleFilterChange}
        onClearAll={handleClearAll}
      />

      {/* Active filter chips */}
      {activeFilters.length > 0 && (
        <ul aria-label="Active filters" className="flex flex-wrap items-center gap-2">
          {activeFilters.map((key) => {
            const value = state[key];
            if (value === undefined) return null;
            const raw = String(value);
            const label =
              key === 'q'
                ? `“${raw}”`
                : (ENUM_LABEL[raw] ?? taxonomyLabelFor(taxonomyIndex, key, raw));
            return (
              <li key={key}>
                <span className="inline-flex h-touch items-center gap-2 rounded-micro border border-border-selected bg-state-selected-bg pe-1 ps-3 text-small text-ink">
                  <span className="font-medium text-muted-strong">{FILTER_LABEL[key]}:</span>
                  <span className="max-w-48 truncate">{label}</span>
                  <button
                    type="button"
                    onClick={() => navigate(withFilter(state, key, undefined))}
                    aria-label={`Remove ${FILTER_LABEL[key]} filter`}
                    className="flex h-9 w-9 items-center justify-center rounded-micro text-muted-strong transition-colors duration-120 hover:bg-surface-hover hover:text-ink"
                  >
                    <CloseIcon className="h-4 w-4" />
                  </button>
                </span>
              </li>
            );
          })}
          {activeFilters.length > 1 && (
            <li>
              <button
                type="button"
                onClick={handleClearAll}
                className="h-touch rounded-micro px-2 text-small font-medium text-teal underline-offset-2 hover:underline"
              >
                Clear all
              </button>
            </li>
          )}
        </ul>
      )}

      {/* Screen-reader announcement of result status */}
      <p aria-live="polite" role="status" className="sr-only">
        {announcement}
      </p>

      {/* List region */}
      <section aria-label="Questions" aria-busy={fetchState.status === 'loading'}>
        {fetchState.status === 'error' ? (
          <StaffErrorPanel
            error={fetchState.error}
            onRetry={retry}
            onClearFilters={handleClearAll}
          />
        ) : visibleData === null ? (
          <QuestionListSkeleton count={5} />
        ) : visibleData.items.length === 0 ? (
          <StaffEmptyState hasFilters={hasActiveFilters(state)} onClearFilters={handleClearAll} />
        ) : (
          <>
            {isRefreshing && (
              <div
                aria-hidden="true"
                className="mb-3 h-0.5 w-full overflow-hidden rounded-full bg-canvas"
              >
                <div className="h-full w-1/3 animate-pulse rounded-full bg-teal" />
              </div>
            )}
            <ul
              className={`space-y-3 transition-opacity duration-180 ${
                isRefreshing ? 'opacity-60' : 'opacity-100'
              }`}
            >
              {visibleData.items.map((item: StaffQuestionListItemDto) => (
                <QuestionCard key={item.id} item={item} taxonomy={taxonomyIndex} />
              ))}
            </ul>
            <QuestionPagination
              pageNumber={pageNumber}
              canGoBack={state.cursor !== undefined && stack.length > 0}
              hasMore={visibleData.hasMore}
              isLoading={fetchState.status === 'loading'}
              pageSize={state.limit}
              onPrevious={handlePrevious}
              onNext={handleNext}
              onPageSizeChange={handleLimitChange}
            />
          </>
        )}
      </section>

      <p className="text-micro text-muted-strong">
        Answer keys and marking guides never appear in this list. They are shown only inside a
        question, and only to authorized staff.
      </p>
    </div>
  );
}
