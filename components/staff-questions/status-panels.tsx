'use client';

/**
 * Shared status/error panels for the staff question bank surfaces.
 * One visual language for empty, unauthenticated, forbidden, validation and
 * unexpected failures — always with text, never color alone.
 */

import type { StaffApiError } from '@/lib/staff-questions/api';
import { AlertIcon, InboxIcon, LockIcon, ShieldLockIcon } from './icons';

function StatusPanel({
  icon,
  title,
  body,
  action,
  reference,
}: {
  readonly icon: React.ReactNode;
  readonly title: string;
  readonly body: string;
  readonly action?: React.ReactNode;
  readonly reference?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-card border border-border bg-surface px-6 py-12 text-center">
      <div aria-hidden="true">{icon}</div>
      <h2 className="text-h4 text-ink">{title}</h2>
      <p className="max-w-md text-body text-muted-strong">{body}</p>
      {action !== undefined && <div className="mt-1">{action}</div>}
      {reference}
    </div>
  );
}

const actionButton =
  'inline-flex h-field-md min-h-touch items-center gap-2 rounded-control border border-border-control bg-surface px-4 text-button text-ink transition-colors duration-120 hover:border-teal hover:text-teal';

export function StaffErrorPanel({
  error,
  onRetry,
  onClearFilters,
  notFoundTitle = 'Question not found',
  notFoundBody = 'It may have been removed, or the link is incorrect.',
}: {
  readonly error: StaffApiError;
  readonly onRetry?: () => void;
  readonly onClearFilters?: () => void;
  readonly notFoundTitle?: string;
  readonly notFoundBody?: string;
}) {
  const reference =
    error.requestId !== null && error.requestId !== undefined ? (
      <p className="mt-3 font-mono text-micro text-muted-strong">Reference: {error.requestId}</p>
    ) : undefined;

  if (error.status === 401 || error.code === 'UNAUTHENTICATED' || error.code === 'INACTIVE') {
    return (
      <StatusPanel
        icon={<LockIcon className="h-8 w-8 text-muted-strong" />}
        title="Staff sign-in required"
        body="The question bank is available to authenticated, active staff accounts only. Sign in with your staff account and try again — if you believe you should have access, ask an administrator."
        reference={reference}
      />
    );
  }

  if (error.status === 403 || error.code === 'FORBIDDEN') {
    return (
      <StatusPanel
        icon={<ShieldLockIcon className="h-8 w-8 text-muted-strong" />}
        title="No question-bank permission"
        body="Your account does not hold the staff question-bank read permission. Ask an administrator to review your role assignments."
        reference={reference}
      />
    );
  }

  if (error.status === 404 || error.code === 'NOT_FOUND') {
    return (
      <StatusPanel
        icon={<InboxIcon className="h-8 w-8 text-muted-strong" />}
        title={notFoundTitle}
        body={notFoundBody}
        reference={reference}
      />
    );
  }

  if (error.code === 'VALIDATION_FAILED' || error.code === 'INVALID_REQUEST') {
    return (
      <StatusPanel
        icon={<AlertIcon className="h-8 w-8 text-amber" />}
        title="The request was not accepted"
        body={error.message}
        reference={reference}
        action={
          onClearFilters !== undefined ? (
            <button type="button" onClick={onClearFilters} className={actionButton}>
              Clear all filters
            </button>
          ) : undefined
        }
      />
    );
  }

  const unreachable = error.code === 'NETWORK_ERROR';
  return (
    <StatusPanel
      icon={<AlertIcon className="h-8 w-8 text-red" />}
      title={unreachable ? 'Could not reach the server' : 'The request failed'}
      body={unreachable ? 'Check your internet connection, then try again.' : error.message}
      reference={reference}
      action={
        onRetry !== undefined ? (
          <button type="button" onClick={onRetry} className={actionButton}>
            Try again
          </button>
        ) : undefined
      }
    />
  );
}

export function StaffEmptyState({
  hasFilters,
  onClearFilters,
}: {
  readonly hasFilters: boolean;
  readonly onClearFilters?: () => void;
}) {
  return (
    <StatusPanel
      icon={<InboxIcon className="h-8 w-8 text-muted-strong" />}
      title={hasFilters ? 'No questions match these filters' : 'The question bank is empty'}
      body={
        hasFilters
          ? 'Try removing a filter or broadening the search. Nothing was changed or deleted.'
          : 'No questions have been added yet. Once questions are published, they will appear here.'
      }
      action={
        hasFilters && onClearFilters !== undefined ? (
          <button type="button" onClick={onClearFilters} className={actionButton}>
            Clear all filters
          </button>
        ) : undefined
      }
    />
  );
}
