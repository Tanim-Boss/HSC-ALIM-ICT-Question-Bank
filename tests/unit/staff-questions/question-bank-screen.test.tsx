/**
 * Staff question bank — list screen.
 *
 * The router is mocked at the `next/navigation` boundary (params are a plain
 * URLSearchParams) and `fetch` is stubbed, so every test exercises the real
 * component: URL-driven state, debounced search, stale-response discarding,
 * cursor pagination, error classification and the empty state.
 */

import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import type { ReactElement } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { StaffQuestionTaxonomy } from '@/lib/staff-questions/taxonomy';
import { StaffQuestionBankScreen } from '@/components/staff-questions/question-bank-screen';

const nav = vi.hoisted(() => {
  type Listener = () => void;
  const listeners = new Set<Listener>();
  return {
    params: new URLSearchParams(),
    replaced: [] as string[],
    subscribe(listener: Listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    notify() {
      for (const listener of [...listeners]) listener();
    },
    reset(params: string) {
      this.params = new URLSearchParams(params);
      this.replaced = [];
      this.notify();
    },
  };
});

vi.mock('next/navigation', async () => {
  const React = await vi.importActual<typeof import('react')>('react');
  return {
    useSearchParams: () =>
      React.useSyncExternalStore(
        (listener) => nav.subscribe(listener),
        () => nav.params,
        () => nav.params,
      ),
    usePathname: () => '/staff/questions',
    useRouter: () => ({
      replace: (url: string) => {
        nav.replaced.push(url);
        const index = url.indexOf('?');
        nav.params = new URLSearchParams(index === -1 ? '' : url.slice(index + 1));
        nav.notify();
      },
      push: () => undefined,
      back: () => undefined,
      refresh: () => undefined,
      prefetch: () => undefined,
    }),
  };
});

vi.mock('next/link', () => ({
  default: ({
    children,
    href,
    ...rest
  }: {
    children: React.ReactNode;
    href: string;
  }): ReactElement => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
}));

const taxonomy: StaffQuestionTaxonomy = {
  available: true,
  levels: [{ id: 'aa100001', label: 'HSC', hint: 'এইচএসসি' }],
  subjects: [{ id: 'bb100001', label: 'ICT', hint: 'তথ্য ও যোগাযোগ প্রযুক্তি' }],
  chapters: [
    {
      id: 'cc100001',
      subjectId: 'bb100001',
      chapterNumber: 3,
      label: '3. Networking',
      hint: 'নেটওয়ার্কিং',
    },
  ],
  topics: [{ id: 'dd100001', chapterId: 'cc100001', label: 'Topology', hint: null }],
  subtopics: [],
  boards: [{ id: 'ee100001', label: 'Dhaka Board', hint: 'ঢাকা বোর্ড' }],
  colleges: [{ id: 'ff100001', label: 'Notre Dame College', hint: 'NDC' }],
  years: [{ id: 'a2000001', label: '2023', hint: '2023' }],
  tags: [{ id: 'b2000001', label: 'Important', hint: 'important' }],
};

function listItem(id: string, overrides: Record<string, unknown> = {}) {
  return {
    id,
    type: 'MCQ',
    status: 'PUBLISHED',
    difficulty: 'MEDIUM',
    marks: 1,
    educationLevelId: 'aa100001',
    subjectId: 'bb100001',
    chapterId: 'cc100001',
    topicId: null,
    subtopicId: null,
    tagIds: [],
    versions: [
      {
        id: `${id}-version-1`,
        versionNumber: 1,
        status: 'PUBLISHED',
        updatedAt: '2026-11-20T10:00:00.000Z',
      },
    ],
    createdAt: '2026-11-01T10:00:00.000Z',
    updatedAt: '2026-11-20T10:00:00.000Z',
    ...overrides,
  };
}

function apiList(items: unknown[], nextCursor: string | null = null): Response {
  return new Response(JSON.stringify({ items, nextCursor, hasMore: nextCursor !== null }), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  });
}

function apiError(status: number, code: string, message: string, requestId = 'req-test'): Response {
  return new Response(JSON.stringify({ error: { code, message, requestId } }), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

const ITEM_1 = listItem('aaaaaaaa-1111-4111-8111-aaaaaaaaaaaa');
const ITEM_2 = listItem('bbbbbbbb-2222-4222-8222-bbbbbbbbbbbb', { type: 'CQ', marks: 10 });
const ITEM_3 = listItem('cccccccc-3333-4333-8333-cccccccccccc');

const fetchMock = vi.fn();

function mockFetchSequence(...responses: Response[]) {
  for (const response of responses) fetchMock.mockResolvedValueOnce(response);
}

function renderScreen() {
  return render(<StaffQuestionBankScreen taxonomy={taxonomy} />);
}

function lastFetchUrl(): string {
  const call = fetchMock.mock.calls[fetchMock.mock.calls.length - 1];
  return String(call?.[0]);
}

beforeEach(() => {
  nav.params = new URLSearchParams();
  nav.replaced = [];
  fetchMock.mockReset();
  vi.stubGlobal('fetch', fetchMock);
  window.sessionStorage.clear();
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

describe('rendering and loading', () => {
  it('requests the first page from the staff API and renders cards', async () => {
    mockFetchSequence(apiList([ITEM_1, ITEM_2]));
    renderScreen();

    // Loading skeleton first, then the real list.
    expect(screen.getByRole('status', { hidden: true })).toBeInTheDocument();
    expect(await screen.findByText('Q-aaaaaaaa')).toBeInTheDocument();

    expect(lastFetchUrl()).toBe('/api/v1/staff/questions');
    // MCQ and CQ are visually and textually distinguished.
    expect(screen.getByText('MCQ')).toBeInTheDocument();
    expect(screen.getByText('CQ')).toBeInTheDocument();
    expect(screen.getByText('1 mark')).toBeInTheDocument();
    expect(screen.getByText('10 marks')).toBeInTheDocument();
    // Resolved taxonomy trail (level · subject · chapter) on each card.
    expect(screen.getAllByText('HSC · ICT · 3. Networking').length).toBeGreaterThan(0);
    // Cards link into the detail route.
    expect(screen.getAllByRole('link', { name: /open question .* details/i })[0]).toHaveAttribute(
      'href',
      '/staff/questions/aaaaaaaa-1111-4111-8111-aaaaaaaaaaaa',
    );
  });

  it('announces the result count politely', async () => {
    mockFetchSequence(apiList([ITEM_1, ITEM_2]));
    renderScreen();
    await waitFor(() =>
      expect(screen.getByRole('status', { hidden: true }).textContent).toContain(
        '2 questions shown',
      ),
    );
  });

  it('drops query parameters the API does not support', async () => {
    nav.params = new URLSearchParams('bogus=1&q=router&type=NOPE');
    mockFetchSequence(apiList([]));
    renderScreen();
    await waitFor(() => expect(lastFetchUrl()).toBe('/api/v1/staff/questions?q=router'));
  });
});

describe('error states', () => {
  it('shows a network error and retries successfully', async () => {
    fetchMock.mockRejectedValueOnce(new TypeError('Failed to fetch'));
    renderScreen();

    expect(await screen.findByText('Could not reach the server')).toBeInTheDocument();

    mockFetchSequence(apiList([ITEM_1]));
    fireEvent.click(screen.getByRole('button', { name: /try again/i }));
    expect(await screen.findByText('Q-aaaaaaaa')).toBeInTheDocument();
  });

  it('shows the staff sign-in panel on 401', async () => {
    mockFetchSequence(apiError(401, 'UNAUTHENTICATED', 'Sign in required.'));
    renderScreen();
    expect(await screen.findByText('Staff sign-in required')).toBeInTheDocument();
  });

  it('shows the permission panel on 403', async () => {
    mockFetchSequence(apiError(403, 'FORBIDDEN', 'No permission.'));
    renderScreen();
    expect(await screen.findByText('No question-bank permission')).toBeInTheDocument();
  });

  it('surfaces the request id on unexpected failures', async () => {
    mockFetchSequence(
      apiError(500, 'INTERNAL_ERROR', 'The request could not be completed.', 'req-abc123'),
    );
    renderScreen();
    expect(await screen.findByText(/req-abc123/)).toBeInTheDocument();
  });

  it('recovers automatically when the cursor is rejected (422)', async () => {
    nav.params = new URLSearchParams('cursor=stale-cursor');
    mockFetchSequence(
      apiError(
        422,
        'VALIDATION_FAILED',
        'cursor: this cursor belongs to a different filter selection',
      ),
      apiList([ITEM_1]),
    );
    renderScreen();

    expect(await screen.findByText('Q-aaaaaaaa')).toBeInTheDocument();
    // The rejected cursor was stripped and the bank restarted from page one.
    expect(nav.replaced[0]).toBe('/staff/questions');
  });
});

describe('search', () => {
  it('debounces input and issues one request with the trimmed query', async () => {
    vi.useFakeTimers();
    mockFetchSequence(apiList([]), apiList([]));
    renderScreen();

    expect(fetchMock).toHaveBeenCalledTimes(1);

    fireEvent.change(screen.getByRole('searchbox', { name: /search questions/i }), {
      target: { value: 'network' },
    });
    // Nothing yet — the debounce has not settled.
    expect(fetchMock).toHaveBeenCalledTimes(1);

    await act(async () => {
      await vi.advanceTimersByTimeAsync(300);
    });

    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(lastFetchUrl()).toBe('/api/v1/staff/questions?q=network');
    expect(nav.replaced[nav.replaced.length - 1]).toBe('/staff/questions?q=network');
  });

  it('resets pagination when the search changes', async () => {
    nav.params = new URLSearchParams('cursor=page-2-cursor');
    mockFetchSequence(apiList([]), apiList([]));
    vi.useFakeTimers();
    renderScreen();

    fireEvent.change(screen.getByRole('searchbox', { name: /search questions/i }), {
      target: { value: 'switch' },
    });
    await act(async () => {
      await vi.advanceTimersByTimeAsync(300);
    });

    expect(lastFetchUrl()).toBe('/api/v1/staff/questions?q=switch');
  });

  it('clears the query with Escape', async () => {
    mockFetchSequence(apiList([]), apiList([]));
    renderScreen();
    const input = screen.getByRole('searchbox', { name: /search questions/i });
    fireEvent.change(input, { target: { value: 'router' } });
    await waitFor(() => expect(lastFetchUrl()).toBe('/api/v1/staff/questions?q=router'));
    fireEvent.keyDown(input, { key: 'Escape' });
    await waitFor(() => expect(lastFetchUrl()).toBe('/api/v1/staff/questions'));
  });
});

describe('filters', () => {
  it('combines board and college as independent dimensions', async () => {
    nav.params = new URLSearchParams('boardId=ee100001');
    mockFetchSequence(apiList([]), apiList([]));
    renderScreen();
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));

    fireEvent.change(screen.getByLabelText(/college \/ institution/i), {
      target: { value: 'ff100001' },
    });

    expect(nav.replaced[nav.replaced.length - 1]).toBe(
      '/staff/questions?boardId=ee100001&collegeId=ff100001',
    );
    expect(lastFetchUrl()).toContain('boardId=ee100001');
    expect(lastFetchUrl()).toContain('collegeId=ff100001');
  });

  it('shows active filters as removable chips and clears them individually', async () => {
    nav.params = new URLSearchParams('type=MCQ&boardId=ee100001');
    mockFetchSequence(apiList([]), apiList([]));
    renderScreen();

    const boardChipRemove = await screen.findByRole('button', { name: /remove board filter/i });
    fireEvent.click(boardChipRemove);

    expect(nav.replaced[nav.replaced.length - 1]).toBe('/staff/questions?type=MCQ');
  });

  it('clear-all removes every filter but keeps the page size', async () => {
    nav.params = new URLSearchParams('type=MCQ&q=router&boardId=ee100001&limit=50');
    mockFetchSequence(apiList([]), apiList([]));
    renderScreen();

    fireEvent.click(await screen.findByRole('button', { name: /clear all filters/i }));
    expect(nav.replaced[nav.replaced.length - 1]).toBe('/staff/questions?limit=50');
  });

  it('disables taxonomy filters when reference data is unavailable', async () => {
    mockFetchSequence(apiList([]));
    render(<StaffQuestionBankScreen taxonomy={{ ...taxonomy, available: false }} />);
    expect(await screen.findByLabelText(/board/i)).toBeDisabled();
    expect(screen.getByLabelText(/college \/ institution/i)).toBeDisabled();
    // Enum filters remain functional.
    expect(screen.getByLabelText(/^type$/i)).toBeEnabled();
  });
});

describe('pagination', () => {
  it('follows the wire cursor forward and back via the cursor stack', async () => {
    mockFetchSequence(
      apiList([ITEM_1], 'cursor-page-2'),
      apiList([ITEM_2], null),
      apiList([ITEM_1], 'cursor-page-2'),
    );
    renderScreen();

    expect(await screen.findByText('Q-aaaaaaaa')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /previous/i })).toBeDisabled();

    fireEvent.click(screen.getByRole('button', { name: /next/i }));
    expect(nav.replaced[nav.replaced.length - 1]).toBe('/staff/questions?cursor=cursor-page-2');
    expect(await screen.findByText('Q-bbbbbbbb')).toBeInTheDocument();

    // Forward-only wire cursor exhausted → Next disabled on the last page.
    expect(screen.getByRole('button', { name: /next/i })).toBeDisabled();

    fireEvent.click(screen.getByRole('button', { name: /previous/i }));
    expect(nav.replaced[nav.replaced.length - 1]).toBe('/staff/questions');
    expect(await screen.findByText('Q-aaaaaaaa')).toBeInTheDocument();
  });

  it('disables Previous on a deep-linked cursor (history unavailable)', async () => {
    nav.params = new URLSearchParams('cursor=shared-link-cursor');
    mockFetchSequence(apiList([ITEM_3], null));
    renderScreen();

    expect(await screen.findByText('Q-cccccccc')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /previous/i })).toBeDisabled();
    expect(screen.getByText('Saved position')).toBeInTheDocument();
  });

  it('changes the page size and resets the cursor', async () => {
    nav.params = new URLSearchParams('limit=10&cursor=page-2-cursor');
    mockFetchSequence(apiList([ITEM_1], 'cursor-page-3'), apiList([ITEM_1], null));
    renderScreen();
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));

    fireEvent.change(screen.getByLabelText(/per page/i), { target: { value: '50' } });
    expect(nav.replaced[nav.replaced.length - 1]).toBe('/staff/questions?limit=50');
  });
});

describe('stale requests', () => {
  it('never lets a superseded response replace newer results', async () => {
    // First request: left pending on purpose.
    let resolveFirst: ((response: Response) => void) | null = null;
    fetchMock.mockImplementationOnce(
      () =>
        new Promise<Response>((resolve) => {
          resolveFirst = resolve;
        }),
    );
    renderScreen();
    expect(fetchMock).toHaveBeenCalledTimes(1);

    // User changes a filter → second request resolves FIRST with page B.
    mockFetchSequence(apiList([ITEM_2], null));
    fireEvent.change(screen.getByLabelText(/^type$/i), { target: { value: 'CQ' } });
    expect(await screen.findByText('Q-bbbbbbbb')).toBeInTheDocument();

    // The superseded first response arrives late — it must be discarded.
    await act(async () => {
      resolveFirst?.(apiList([ITEM_1], null));
    });
    expect(screen.queryByText('Q-aaaaaaaa')).not.toBeInTheDocument();
    expect(screen.getByText('Q-bbbbbbbb')).toBeInTheDocument();
  });
});

describe('empty state', () => {
  it('offers clear-all when filters produced nothing', async () => {
    nav.params = new URLSearchParams('type=CQ&boardId=ee100001');
    mockFetchSequence(apiList([]), apiList([]));
    renderScreen();

    expect(await screen.findByText('No questions match these filters')).toBeInTheDocument();
    const clearButtons = screen.getAllByRole('button', { name: /clear all filters/i });
    fireEvent.click(clearButtons[clearButtons.length - 1]!); // the empty-state CTA
    expect(nav.replaced[nav.replaced.length - 1]).toBe('/staff/questions');
  });

  it('reports an empty bank honestly when no filters are active', async () => {
    mockFetchSequence(apiList([]));
    renderScreen();
    expect(await screen.findByText('The question bank is empty')).toBeInTheDocument();
  });
});
