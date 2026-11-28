'use client';

/**
 * Cursor-based pagination controls.
 *
 * The wire cursor is forward-only, so "Previous" is powered by the
 * filter-bound stack kept in sessionStorage (see lib/staff-questions/
 * cursor-stack.ts). When there is nothing to go back to the control is a
 * real, perceivable disabled state — never a hidden or dead button.
 */

import { PAGE_SIZE_OPTIONS } from '@/lib/staff-questions/query-state';
import { ChevronLeftIcon, ChevronRightIcon } from './icons';

export interface QuestionPaginationProps {
  /** 1-based page as derived from the cursor stack; null when the position is unknown (fresh load on a cursor URL). */
  readonly pageNumber: number | null;
  readonly canGoBack: boolean;
  readonly hasMore: boolean;
  readonly isLoading: boolean;
  readonly pageSize: number;
  readonly onPrevious: () => void;
  readonly onNext: () => void;
  readonly onPageSizeChange: (size: number) => void;
}

const navButton =
  'inline-flex h-field-md min-h-touch items-center gap-1.5 rounded-control border border-border-control bg-surface px-3 text-button text-ink transition-colors duration-120 hover:border-teal hover:text-teal disabled:cursor-not-allowed disabled:border-border disabled:text-muted';

export function QuestionPagination({
  pageNumber,
  canGoBack,
  hasMore,
  isLoading,
  pageSize,
  onPrevious,
  onNext,
  onPageSizeChange,
}: QuestionPaginationProps) {
  return (
    <nav
      aria-label="Pagination"
      className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4"
    >
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onPrevious}
          disabled={!canGoBack || isLoading}
          className={navButton}
        >
          <ChevronLeftIcon className="h-4 w-4" />
          Previous
        </button>
        <p className="min-w-24 text-center font-mono text-small tabular-nums text-muted-strong">
          {pageNumber === null ? 'Saved position' : `Page ${String(pageNumber)}`}
        </p>
        <button
          type="button"
          onClick={onNext}
          disabled={!hasMore || isLoading}
          className={navButton}
        >
          Next
          <ChevronRightIcon className="h-4 w-4" />
        </button>
      </div>

      <div className="flex items-center gap-2 text-small text-muted-strong">
        <label htmlFor="page-size" className="whitespace-nowrap">
          Per page
        </label>
        <select
          id="page-size"
          value={pageSize}
          onChange={(event) => onPageSizeChange(Number(event.target.value))}
          className="h-field-sm min-h-touch rounded-control border border-border-control bg-surface px-2 text-body text-ink hover:border-teal"
        >
          {PAGE_SIZE_OPTIONS.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      </div>
    </nav>
  );
}
