/**
 * Cursor history for the staff question bank's "Previous page" control.
 *
 * The wire cursor is a forward-only keyset position — it cannot walk backwards
 * by itself. So the browser keeps the cursors of the pages it visited, bound
 * to the pagination identity (filter selection + page size) that produced
 * them: a stack minted under one identity is never used under another.
 *
 * The stack lives in sessionStorage (per tab, cleared on close) so navigating
 * to a question and back restores working Previous/Next controls. It is a
 * convenience, not state: losing it only disables "Previous" — page contents
 * always come exclusively from the server.
 *
 * Pure except for the explicitly injected storage; no React.
 */

const STORAGE_KEY = 'ict-atlas.staff-questions.cursor-stack';
const MAX_STACK = 100;

export interface CursorStackPayload {
  readonly fingerprint: string;
  readonly stack: readonly string[];
}

type SessionStorageLike = Pick<Storage, 'getItem' | 'setItem'> | null;

function defaultStorage(): SessionStorageLike {
  if (typeof window === 'undefined') return null;
  try {
    return window.sessionStorage;
  } catch {
    return null;
  }
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((entry) => typeof entry === 'string');
}

/** Reads the stack for `fingerprint`; any mismatch or corruption yields []. */
export function readCursorStack(
  fingerprint: string,
  storage: SessionStorageLike = defaultStorage(),
): string[] {
  if (storage === null) return [];
  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (raw === null) return [];
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null) return [];
    const record = parsed as Record<string, unknown>;
    if (record.fingerprint !== fingerprint) return [];
    if (!isStringArray(record.stack)) return [];
    return record.stack.slice(-MAX_STACK);
  } catch {
    return [];
  }
}

/** Persists the stack for `fingerprint`. Storage failures are non-fatal. */
export function writeCursorStack(
  fingerprint: string,
  stack: readonly string[],
  storage: SessionStorageLike = defaultStorage(),
): void {
  if (storage === null) return;
  try {
    const payload: CursorStackPayload = {
      fingerprint,
      stack: stack.slice(-MAX_STACK),
    };
    storage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Quota or privacy-mode failures must never break pagination.
  }
}

/**
 * Invariant for render: the stack's last entry must equal the cursor in the
 * URL (or the stack must be empty when the URL has no cursor). A stale or
 * tampered entry can only make Previous unavailable, never land on a wrong
 * page — the server decides what the cursor means.
 */
export function reconcileCursorStack(
  fingerprint: string,
  cursor: string | undefined,
  stack: readonly string[],
): string[] {
  if (cursor === undefined) return [];
  // Trim anything after the cursor position; the URL cursor is authoritative.
  const index = stack.lastIndexOf(cursor);
  if (index === -1) return [];
  return stack.slice(0, index + 1);
}
