/**
 * Small shared formatting helpers for the staff question bank.
 * Locale-pinned so server and client never disagree, and forgiving on bad
 * input so a malformed timestamp degrades to raw text instead of a crash.
 */

const DATE_FORMAT = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
});

const DATE_TIME_FORMAT = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
});

function parseIso(iso: string): Date | null {
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function formatDate(iso: string): string {
  const date = parseIso(iso);
  return date === null ? iso : DATE_FORMAT.format(date);
}

export function formatDateTime(iso: string): string {
  const date = parseIso(iso);
  return date === null ? iso : DATE_TIME_FORMAT.format(date);
}

/** First segment of a UUID, for compact mono identifiers. */
export function shortId(id: string): string {
  const head = id.split('-')[0];
  return head === undefined || head.length === 0 ? id : head;
}
