'use client';

/**
 * Debounced question search.
 *
 * The URL is the source of truth: this input is a controlled echo of the
 * `q` search param, so browser navigation and shared links stay consistent
 * with what the server is asked. Keystrokes land locally first and are
 * flushed to the URL (and therefore the network) after 250 ms of quiet,
 * capped by the API's 120-character bound. Escape clears the query and
 * refocuses; `/` focuses the input from anywhere on the page.
 */

import { useEffect, useId, useRef, useState } from 'react';

import { SEARCH_QUERY_MAX } from '@/lib/staff-questions/query-state';
import { CloseIcon, SearchIcon } from './icons';

export const SEARCH_DEBOUNCE_MS = 250;

export function QuestionSearch({
  value,
  onDebouncedChange,
}: {
  readonly value: string;
  /** Called with the trimmed query (or '' to clear) after the debounce settles. */
  readonly onDebouncedChange: (next: string) => void;
}) {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [draft, setDraft] = useState(value);

  // Keep the draft in sync when the URL changes elsewhere (back button,
  // shared link, clear-all). Local keystrokes are newer than the URL until
  // the debounce fires, so only adopt outside values that differ from the
  // last flushed value.
  const lastFlushed = useRef(value);
  useEffect(() => {
    if (value !== lastFlushed.current) {
      lastFlushed.current = value;
      setDraft(value);
    }
  }, [value]);

  useEffect(() => {
    const trimmed = draft.trim().slice(0, SEARCH_QUERY_MAX);
    if (trimmed === lastFlushed.current) return;
    const timer = window.setTimeout(() => {
      lastFlushed.current = trimmed;
      onDebouncedChange(trimmed);
    }, SEARCH_DEBOUNCE_MS);
    return () => window.clearTimeout(timer);
  }, [draft, onDebouncedChange]);

  // Global shortcuts: '/' focuses, and Escape inside the input clears.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const inField =
        target !== null &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);
      if (event.key === '/' && !inField) {
        event.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <div role="search" className="relative min-w-0 flex-1">
      <label htmlFor={inputId} className="sr-only">
        Search questions <span lang="bn">(প্রশ্ন খুঁজুন)</span>
      </label>
      <SearchIcon className="pointer-events-none absolute top-1/2 ms-4 h-5 w-5 -translate-y-1/2 text-muted-strong" />
      <input
        ref={inputRef}
        id={inputId}
        type="search"
        inputMode="search"
        autoComplete="off"
        spellCheck={false}
        enterKeyHint="search"
        title="Press / to search"
        maxLength={SEARCH_QUERY_MAX}
        value={draft}
        placeholder="Search questions…"
        onChange={(event) => setDraft(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === 'Escape') {
            event.stopPropagation();
            setDraft('');
            lastFlushed.current = '';
            onDebouncedChange('');
          }
        }}
        className="h-field-md min-h-touch w-full rounded-control border border-border-control bg-surface pe-12 ps-12 text-base text-ink placeholder:text-muted-strong hover:border-teal sm:text-body [&::-webkit-search-cancel-button]:hidden"
      />
      {draft !== '' && (
        <button
          type="button"
          onClick={() => {
            setDraft('');
            lastFlushed.current = '';
            onDebouncedChange('');
            inputRef.current?.focus();
          }}
          aria-label="Clear search"
          className="absolute top-1/2 flex h-touch w-11 -translate-y-1/2 items-center justify-center rounded-control text-muted-strong transition-colors duration-120 hover:text-ink"
        >
          <CloseIcon className="h-5 w-5" />
        </button>
      )}
    </div>
  );
}
