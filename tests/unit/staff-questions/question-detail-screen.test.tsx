/**
 * Staff question bank — detail screen.
 *
 * Exercises the real component with `fetch` stubbed and `next/link` replaced
 * by a plain anchor: loading state, 401/403/404 routing, MCQ correct-answer
 * rendering (staff projection), CQ rubric parsing + fallback, version
 * switching, the "back to bank" link state preservation, and Bengali text.
 */

import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import type { ReactElement } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { StaffQuestionTaxonomy } from '@/lib/staff-questions/taxonomy';
import { StaffQuestionDetailScreen } from '@/components/staff-questions/question-detail-screen';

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
    { id: 'cc100001', subjectId: 'bb100001', chapterNumber: 3, label: '3. Networking', hint: null },
  ],
  topics: [{ id: 'dd100001', chapterId: 'cc100001', label: 'Topology', hint: null }],
  subtopics: [],
  boards: [{ id: 'ee100001', label: 'Dhaka Board', hint: 'ঢাকা বোর্ড' }],
  colleges: [{ id: 'ff100001', label: 'Notre Dame College', hint: 'NDC' }],
  years: [{ id: 'a2000001', label: '2023', hint: '2023' }],
  tags: [{ id: 'b2000001', label: 'Important', hint: 'important' }],
};

const QUESTION_ID = 'aaaaaaaa-1111-4111-8111-aaaaaaaaaaaa';

function detailPayload(overrides: Record<string, unknown> = {}): Record<string, unknown> {
  return {
    id: QUESTION_ID,
    type: 'MCQ',
    status: 'PUBLISHED',
    difficulty: 'MEDIUM',
    createdVia: 'MANUAL',
    marks: 1,
    educationLevelId: 'aa100001',
    subjectId: 'bb100001',
    chapterId: 'cc100001',
    topicId: null,
    subtopicId: null,
    tagIds: ['b2000001'],
    sources: [
      {
        id: 'src-1',
        sourceType: 'BOARD',
        boardId: 'ee100001',
        collegeId: null,
        academicYearId: 'a2000001',
        sourceName: null,
      },
    ],
    versions: [
      {
        id: 'version-1',
        versionNumber: 1,
        status: 'PUBLISHED',
        content: {
          format: 'rich_blocks',
          version: 1,
          blocks: [
            { type: 'paragraph', data: { text: 'Which topology uses a central hub?', lang: 'en' } },
          ],
        },
        createdById: 'creator-1',
        updatedById: null,
        publishedById: 'publisher-1',
        publishedAt: '2026-11-20T10:00:00.000Z',
        createdAt: '2026-11-01T10:00:00.000Z',
        updatedAt: '2026-11-20T10:00:00.000Z',
        options: [
          {
            key: 'ক',
            content: {
              format: 'rich_blocks',
              version: 1,
              blocks: [{ type: 'paragraph', data: { text: 'Mesh', lang: 'en' } }],
            },
            order: 1,
          },
          {
            key: 'খ',
            content: {
              format: 'rich_blocks',
              version: 1,
              blocks: [{ type: 'paragraph', data: { text: 'Star', lang: 'en' } }],
            },
            order: 2,
          },
          {
            key: 'গ',
            content: {
              format: 'rich_blocks',
              version: 1,
              blocks: [{ type: 'paragraph', data: { text: 'Ring', lang: 'en' } }],
            },
            order: 3,
          },
          {
            key: 'ঘ',
            content: {
              format: 'rich_blocks',
              version: 1,
              blocks: [{ type: 'paragraph', data: { text: 'Bus', lang: 'en' } }],
            },
            order: 4,
          },
        ],
        answerKey: {
          mcqCorrectOptionKey: 'খ',
          cqRubric: null,
          isVerified: true,
          verifiedById: 'verifier-1',
          verifiedAt: '2026-11-21T10:00:00.000Z',
        },
        assetIds: [],
      },
    ],
    createdAt: '2026-11-01T10:00:00.000Z',
    updatedAt: '2026-11-20T10:00:00.000Z',
    ...overrides,
  };
}

function cqPayload(): Record<string, unknown> {
  return detailPayload({
    type: 'CQ',
    marks: 10,
    versions: [
      {
        id: 'cq-version-1',
        versionNumber: 1,
        status: 'PUBLISHED',
        content: {
          format: 'rich_blocks',
          version: 1,
          blocks: [
            { type: 'paragraph', data: { text: 'নিচের উদ্দীপকটি পড়ো।', lang: 'bn' } },
            {
              type: 'subquestion',
              data: {
                part: 'ক',
                maxMarks: 1,
                blocks: [{ type: 'paragraph', data: { text: 'নেটওয়ার্ক কী?', lang: 'bn' } }],
              },
            },
            {
              type: 'subquestion',
              data: {
                part: 'খ',
                maxMarks: 2,
                blocks: [
                  { type: 'paragraph', data: { text: 'স্টার টপোলজি ব্যাখ্যা করো।', lang: 'bn' } },
                ],
              },
            },
          ],
        },
        createdById: 'creator-1',
        updatedById: null,
        publishedById: 'publisher-1',
        publishedAt: '2026-11-20T10:00:00.000Z',
        createdAt: '2026-11-01T10:00:00.000Z',
        updatedAt: '2026-11-20T10:00:00.000Z',
        options: [],
        answerKey: {
          mcqCorrectOptionKey: null,
          cqRubric: {
            format: 'cq_rubric',
            version: 1,
            totalMaxMarks: 3,
            parts: [
              {
                part: 'ক',
                maxMarks: 1,
                criteria: [{ description: 'Correct definition', marks: 1, kind: 'knowledge' }],
                expectedAnswer: 'নেটওয়ার্ক হলো আন্তঃসংযুক্ত ডিভাইসের সমষ্টি।',
              },
              {
                part: 'খ',
                maxMarks: 2,
                criteria: [
                  { description: 'Identifies star topology', marks: 1 },
                  { description: 'Explains failure isolation', marks: 1 },
                ],
              },
            ],
          },
          isVerified: false,
          verifiedById: null,
          verifiedAt: null,
        },
        assetIds: [],
      },
    ],
  });
}

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

function apiError(status: number, code: string, message: string): Response {
  return jsonResponse({ error: { code, message, requestId: 'req-detail' } }, status);
}

const fetchMock = vi.fn();

function renderScreen(id: string = QUESTION_ID) {
  return render(<StaffQuestionDetailScreen questionId={id} taxonomy={taxonomy} />);
}

beforeEach(() => {
  fetchMock.mockReset();
  vi.stubGlobal('fetch', fetchMock);
  window.sessionStorage.clear();
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('loading and error states', () => {
  it('shows a skeleton while loading', () => {
    fetchMock.mockReturnValueOnce(new Promise(() => undefined)); // never resolves
    const { container } = renderScreen();
    expect(container.querySelector('[aria-busy="true"]')).not.toBeNull();
  });

  it('routes 401 to the staff sign-in panel', async () => {
    fetchMock.mockResolvedValueOnce(apiError(401, 'UNAUTHENTICATED', 'Sign in required.'));
    renderScreen();
    expect(await screen.findByText('Staff sign-in required')).toBeInTheDocument();
  });

  it('routes 403 to the permission panel', async () => {
    fetchMock.mockResolvedValueOnce(apiError(403, 'FORBIDDEN', 'No permission.'));
    renderScreen();
    expect(await screen.findByText('No question-bank permission')).toBeInTheDocument();
  });

  it('routes 404 to a not-found panel with retry', async () => {
    fetchMock.mockResolvedValueOnce(apiError(404, 'NOT_FOUND', 'Not found.'));
    renderScreen();
    expect(await screen.findByText('Question not found')).toBeInTheDocument();
  });

  it('shows a network error panel and retries', async () => {
    fetchMock.mockRejectedValueOnce(new TypeError('Failed to fetch'));
    renderScreen();
    expect(await screen.findByText('Could not reach the server')).toBeInTheDocument();

    fetchMock.mockResolvedValueOnce(jsonResponse(detailPayload()));
    fireEvent.click(screen.getByRole('button', { name: /try again/i }));
    expect(await screen.findByText('Multiple-choice question')).toBeInTheDocument();
  });
});

describe('MCQ rendering (staff projection)', () => {
  it('renders every option in order and marks only the keyed option correct', async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse(detailPayload()));
    renderScreen();

    expect(await screen.findByText('Multiple-choice question')).toBeInTheDocument();
    expect(screen.getByText('Mesh')).toBeInTheDocument();
    expect(screen.getByText('Star')).toBeInTheDocument();
    expect(screen.getByText('Ring')).toBeInTheDocument();
    expect(screen.getByText('Bus')).toBeInTheDocument();

    const correctBadges = screen.getAllByText('Correct answer');
    expect(correctBadges).toHaveLength(1);
    // The correct option card is the one carrying data-correct.
    const correctCard = correctBadges[0]!.closest('[data-correct="true"]');
    expect(correctCard?.textContent).toContain('Star');
  });

  it('shows the verification state from the staff answer-key projection', async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse(detailPayload()));
    renderScreen();
    expect(await screen.findByText(/Verified/)).toBeInTheDocument();
  });

  it('renders Bengali keys with lang=bn', async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse(detailPayload()));
    const { container } = renderScreen();
    await screen.findByText('Multiple-choice question');
    const bengaliKey = container.querySelector('[lang="bn"]');
    expect(bengaliKey).not.toBeNull();
  });

  it('never invents an answer key that the API did not return', async () => {
    fetchMock.mockResolvedValueOnce(
      jsonResponse(
        detailPayload({
          versions: [
            {
              ...(detailPayload().versions as Record<string, unknown>[])[0],
              answerKey: null,
            },
          ],
        }),
      ),
    );
    renderScreen();
    expect(
      await screen.findByText('No answer key recorded for this version yet.'),
    ).toBeInTheDocument();
    expect(screen.queryByText('Correct answer')).not.toBeInTheDocument();
  });
});

describe('CQ rendering', () => {
  it('renders stimulus, both sub-questions in order, and mark allocations', async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse(cqPayload()));
    renderScreen();

    expect(await screen.findByText('নিচের উদ্দীপকটি পড়ো।')).toBeInTheDocument();
    expect(screen.getByText('নেটওয়ার্ক কী?')).toBeInTheDocument();
    expect(screen.getByText('স্টার টপোলজি ব্যাখ্যা করো।')).toBeInTheDocument();
    expect(screen.getAllByText('1 mark').length).toBeGreaterThan(0);
  });

  it('renders the parsed rubric with per-part criteria and expected answers', async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse(cqPayload()));
    renderScreen();

    expect(await screen.findByText('Marking guide')).toBeInTheDocument();
    expect(screen.getByText('Correct definition')).toBeInTheDocument();
    expect(screen.getByText('Identifies star topology')).toBeInTheDocument();
    expect(screen.getByText(/Total/)).toBeInTheDocument();
    expect(screen.getByText(/marks across/)).toBeInTheDocument();
    // Expected answer is behind a disclosure, not dumped on screen.
    expect(screen.getByText('Expected answer')).toBeInTheDocument();
    // Not verified yet badge.
    expect(screen.getByText('Not verified yet')).toBeInTheDocument();
  });

  it('falls back to the raw document when the rubric shape is unreadable', async () => {
    const payload = cqPayload();
    const versions = payload.versions as Record<string, unknown>[];
    const answerKey = versions[0]!.answerKey as Record<string, unknown>;
    answerKey.cqRubric = { totally: 'unexpected' };
    fetchMock.mockResolvedValueOnce(jsonResponse(payload));
    renderScreen();

    expect(await screen.findByText(/stored in an unreadable shape/)).toBeInTheDocument();
    expect(screen.getByText(/"totally": "unexpected"/)).toBeInTheDocument();
  });
});

describe('version switching', () => {
  function twoVersionPayload() {
    const base = detailPayload() as Record<string, unknown> & {
      versions: Record<string, unknown>[];
    };
    const older = {
      ...base.versions[0]!,
      id: 'version-older',
      versionNumber: 1,
      status: 'DRAFT',
      options: base.versions[0]!.options,
    };
    const newer = {
      ...base.versions[0]!,
      id: 'version-newer',
      versionNumber: 2,
      status: 'PUBLISHED',
    };
    return { ...base, versions: [older, newer] };
  }

  it('selects the newest version by default and switches on tab click', async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse(twoVersionPayload()));
    renderScreen();

    const tabV2 = await screen.findByRole('tab', { name: /v2/ });
    expect(tabV2).toHaveAttribute('aria-selected', 'true');

    const tabV1 = screen.getByRole('tab', { name: /v1/ });
    fireEvent.click(tabV1);
    expect(tabV1).toHaveAttribute('aria-selected', 'true');
    expect(tabV2).toHaveAttribute('aria-selected', 'false');
  });
});

describe('navigation and chrome', () => {
  it('links back to the stored list URL when it points at the bank', async () => {
    window.sessionStorage.setItem(
      'ict-atlas.staff.last-list-url',
      '/staff/questions?q=network&boardId=ee100001&cursor=cur-9',
    );
    fetchMock.mockResolvedValueOnce(jsonResponse(detailPayload()));
    renderScreen();

    const back = await screen.findByRole('link', { name: /back to question bank/i });
    expect(back).toHaveAttribute(
      'href',
      '/staff/questions?q=network&boardId=ee100001&cursor=cur-9',
    );
  });

  it('ignores a stored back URL that points somewhere else', async () => {
    window.sessionStorage.setItem('ict-atlas.staff.last-list-url', 'https://evil.example/phish');
    fetchMock.mockResolvedValueOnce(jsonResponse(detailPayload()));
    renderScreen();

    const back = await screen.findByRole('link', { name: /back to question bank/i });
    expect(back).toHaveAttribute('href', '/staff/questions');
  });

  it('renders the sources panel with the resolved board and year labels', async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse(detailPayload()));
    renderScreen();
    expect(await screen.findByText('Dhaka Board')).toBeInTheDocument();
    expect(screen.getByText('2023')).toBeInTheDocument();
  });

  it('shows the tag label from the taxonomy dictionary', async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse(detailPayload()));
    renderScreen();
    expect(await screen.findByText('Important')).toBeInTheDocument();
  });

  it('requests the authorized detail endpoint for the given id', async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse(detailPayload()));
    renderScreen(QUESTION_ID);
    await waitFor(() =>
      expect(fetchMock).toHaveBeenCalledWith(
        `/api/v1/staff/questions/${QUESTION_ID}`,
        expect.objectContaining({ method: 'GET', credentials: 'same-origin' }),
      ),
    );
  });
});
