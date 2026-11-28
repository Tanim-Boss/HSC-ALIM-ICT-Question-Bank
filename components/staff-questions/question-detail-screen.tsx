'use client';

/**
 * Staff question detail.
 *
 * Shows ONE question exactly as the staff API projects it — every version,
 * its options, and (only because the caller already passed
 * `question.read_staff`) the answer key / rubric. The list keeps keys out;
 * this screen is where (and the only place where) authorized staff see them.
 * A caller without authorization gets 401/403 from the API and an empty state
 * here — never a partial record.
 *
 * Versions are shown oldest-to-newest; the newest is selected by default.
 * Nothing is editable: this phase is strictly read-only.
 */

import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from 'react';
import Link from 'next/link';

import {
  fetchStaffQuestionDetail,
  isStaffApiError,
  StaffApiError,
  type StaffQuestionDetailDto,
  type StaffQuestionVersionDto,
  type StaffSourceType,
} from '@/lib/staff-questions/api';
import { formatDate, formatDateTime, shortId } from '@/lib/staff-questions/format';
import {
  buildTaxonomyIndex,
  labelOrId,
  type StaffQuestionTaxonomy,
} from '@/lib/staff-questions/taxonomy';
import { RichBlocks } from '@/components/question/content-renderer';
import {
  DifficultyBadge,
  QuestionStatusBadge,
  QuestionTypeBadge,
  VersionStatusBadge,
} from './badges';
import { QuestionDetailSkeleton } from './skeletons';
import { StaffErrorPanel } from './status-panels';
import {
  BuildingIcon,
  CheckIcon,
  ChevronLeftIcon,
  CopyIcon,
  ScrollIcon,
  TagIcon,
  VerifiedIcon,
} from './icons';

const LIST_URL_KEY = 'ict-atlas.staff.last-list-url';

function subscribeToNothing(): () => void {
  return () => undefined;
}

function readStoredListUrl(): string {
  try {
    const stored = window.sessionStorage.getItem(LIST_URL_KEY);
    return stored !== null && stored.startsWith('/staff/questions') ? stored : '/staff/questions';
  } catch {
    return '/staff/questions';
  }
}

const SOURCE_TYPE_LABEL: Record<StaffSourceType, string> = {
  BOARD: 'Board exam',
  COLLEGE: 'College',
  MODEL_TEST: 'Model test',
  TEST_EXAM: 'Test exam',
  INSTITUTION: 'Institution',
  ORIGINAL: 'Original',
};

const ORIGIN_LABEL = {
  MANUAL: 'Manual entry',
  BULK_IMPORT: 'Bulk import',
  AI_PARSER: 'AI parser draft',
} as const;

/**
 * Every fetch is bound to the `${questionId}#${retryNonce}` key that started
 * it. If the key drifts (retrying, or the route moves to another question),
 * the UI falls back to the skeleton instead of flashing the previous
 * question's content while the new request is in flight.
 */
type FetchState =
  | { readonly status: 'success'; readonly key: string; readonly data: StaffQuestionDetailDto }
  | { readonly status: 'error'; readonly key: string; readonly error: StaffApiError };

export function StaffQuestionDetailScreen({
  questionId,
  taxonomy,
}: {
  readonly questionId: string;
  readonly taxonomy: StaffQuestionTaxonomy;
}) {
  const taxonomyIndex = useMemo(() => buildTaxonomyIndex(taxonomy), [taxonomy]);
  const [fetchState, setFetchState] = useState<FetchState | null>(null);
  const [retryNonce, setRetryNonce] = useState(0);
  const requestKey = `${questionId}#${String(retryNonce)}`;
  const [selectedVersionId, setSelectedVersionId] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  /* Restore the list URL the user came from (filters, search, page position).
     Subscribed via useSyncExternalStore: the server snapshot is the bare bank
     (no hydration mismatch); the client snapshot reads sessionStorage once. */
  const backHref = useSyncExternalStore(
    subscribeToNothing,
    readStoredListUrl,
    () => '/staff/questions',
  );

  useEffect(() => {
    const controller = new AbortController();
    const key = `${questionId}#${String(retryNonce)}`;

    fetchStaffQuestionDetail(questionId, controller.signal)
      .then((data) => {
        if (controller.signal.aborted) return;
        setFetchState({ status: 'success', key, data });
        setSelectedVersionId((current) =>
          current !== null && data.versions.some((version) => version.id === current)
            ? current
            : (data.versions[data.versions.length - 1]?.id ?? null),
        );
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        setFetchState({
          status: 'error',
          key,
          error: isStaffApiError(error)
            ? error
            : new StaffApiError({
                status: 0,
                code: 'INTERNAL_ERROR',
                message: 'The request could not be completed.',
              }),
        });
      });

    return () => controller.abort();
  }, [questionId, retryNonce]);

  const retry = useCallback(() => setRetryNonce((count) => count + 1), []);
  const current = fetchState !== null && fetchState.key === requestKey ? fetchState : null;
  const isLoading = current === null;

  const copyId = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(questionId);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }, [questionId]);

  return (
    <div className="mx-auto max-w-5xl">
      {/* Back navigation — preserves the list's search/filter/page state. */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href={backHref}
          className="inline-flex h-touch items-center gap-2 rounded-control px-2 text-button text-muted-strong transition-colors duration-120 hover:text-teal"
        >
          <ChevronLeftIcon className="h-5 w-5" />
          Back to question bank
        </Link>
        <button
          type="button"
          onClick={copyId}
          className="inline-flex h-touch items-center gap-2 rounded-control border border-border px-3 font-mono text-small text-muted-strong transition-colors duration-120 hover:border-teal hover:text-teal"
          title={questionId}
          aria-label={copied ? 'Question ID copied' : 'Copy question ID'}
        >
          {copied ? <CheckIcon className="h-4 w-4 text-teal" /> : <CopyIcon className="h-4 w-4" />}
          <span aria-live="polite">{copied ? 'Copied' : `Q-${shortId(questionId)}`}</span>
        </button>
      </div>

      {isLoading && (
        <div className="mt-6">
          <QuestionDetailSkeleton />
        </div>
      )}

      {current?.status === 'error' && (
        <div className="mt-6">
          <StaffErrorPanel
            error={current.error}
            onRetry={retry}
            notFoundTitle="Question not found"
            notFoundBody="This question does not exist, or it may have been removed. Check the link or return to the bank."
          />
        </div>
      )}

      {current?.status === 'success' && (
        <DetailBody
          data={current.data}
          taxonomy={taxonomyIndex}
          selectedVersionId={selectedVersionId}
          onSelectVersion={setSelectedVersionId}
        />
      )}
    </div>
  );
}

/* ------------------------------------------------------------------------- */

function DetailBody({
  data,
  taxonomy,
  selectedVersionId,
  onSelectVersion,
}: {
  readonly data: StaffQuestionDetailDto;
  readonly taxonomy: ReturnType<typeof buildTaxonomyIndex>;
  readonly selectedVersionId: string | null;
  readonly onSelectVersion: (versionId: string) => void;
}) {
  const selectedVersion =
    data.versions.find((version) => version.id === selectedVersionId) ??
    data.versions[data.versions.length - 1] ??
    null;

  const level = labelOrId(taxonomy.levels, data.educationLevelId);
  const subject = labelOrId(taxonomy.subjects, data.subjectId);
  const chapter = labelOrId(taxonomy.chapters, data.chapterId);
  const topic = labelOrId(taxonomy.topics, data.topicId);
  const subtopic = labelOrId(taxonomy.subtopics, data.subtopicId);
  const trail = [level, subject, chapter, topic, subtopic]
    .filter((piece): piece is string => piece !== null && piece !== '')
    .join(' · ');

  return (
    <article className="mt-6">
      {/* Header */}
      <header>
        <div className="flex flex-wrap items-center gap-2">
          <QuestionTypeBadge type={data.type} />
          <QuestionStatusBadge status={data.status} />
          <DifficultyBadge difficulty={data.difficulty} />
          <span className="font-mono text-caption tabular-nums text-muted-strong">
            {data.marks} {data.marks === 1 ? 'mark' : 'marks'}
          </span>
        </div>
        <h1 className="mt-2 text-h2 text-ink">
          {data.type === 'MCQ' ? 'Multiple-choice question' : 'Creative question'}{' '}
          <span className="font-mono text-h3 text-muted-strong">Q-{shortId(data.id)}</span>
        </h1>
        <p lang="bn" className="mt-1 text-body text-muted-strong">
          {data.type === 'MCQ' ? 'বহুনির্বাচনি প্রশ্ন' : 'সৃজনশীল প্রশ্ন'}
        </p>
        {trail !== '' && <p className="mt-2 max-w-3xl text-body text-ink">{trail}</p>}
        <p className="mt-1 text-caption text-muted-strong">
          Added {formatDateTime(data.createdAt)} · Updated {formatDate(data.updatedAt)} ·{' '}
          {ORIGIN_LABEL[data.createdVia]}
        </p>
      </header>

      <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* ── Main column: versions + content ─────────────────────────── */}
        <div className="space-y-6 xl:col-span-8">
          {/* Version switcher (only when there is something to switch) */}
          {data.versions.length > 1 && (
            <div role="tablist" aria-label="Versions" className="flex flex-wrap items-center gap-2">
              <span className="text-label uppercase tracking-wide text-muted-strong">Versions</span>
              {data.versions.map((version) => {
                const selected = version.id === selectedVersion?.id;
                return (
                  <button
                    key={version.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => onSelectVersion(version.id)}
                    className={`inline-flex h-touch items-center gap-2 rounded-control border px-3 font-mono text-small transition-colors duration-120 ${
                      selected
                        ? 'border-border-selected bg-state-selected-bg text-state-selected'
                        : 'border-border-control bg-surface text-muted-strong hover:border-teal hover:text-teal'
                    }`}
                  >
                    v{version.versionNumber}
                    <span
                      aria-hidden="true"
                      className={`h-1.5 w-1.5 rounded-full ${
                        version.status === 'PUBLISHED'
                          ? 'bg-teal'
                          : version.status === 'DRAFT'
                            ? 'bg-muted'
                            : 'bg-border'
                      }`}
                    />
                  </button>
                );
              })}
            </div>
          )}

          {selectedVersion !== null && (
            <VersionPanel version={selectedVersion} type={data.type} marks={data.marks} />
          )}
        </div>

        {/* ── Aside: sources, tags, bookkeeping ───────────────────────── */}
        <aside className="space-y-4 xl:col-span-4">
          <SourcesPanel sources={data.sources} taxonomy={taxonomy} />
          <TagsPanel tagIds={data.tagIds} taxonomy={taxonomy} />
          {selectedVersion !== null && <VersionMetaPanel version={selectedVersion} />}
        </aside>
      </div>
    </article>
  );
}

/* ------------------------------------------------------------------------- */

function VersionPanel({
  version,
  type,
  marks,
}: {
  readonly version: StaffQuestionVersionDto;
  readonly type: StaffQuestionDetailDto['type'];
  readonly marks: number;
}) {
  return (
    <section
      aria-label={`Version ${String(version.versionNumber)} content`}
      className="rounded-card-lg border border-border bg-surface p-5 sm:p-6"
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
        <p className="text-label uppercase tracking-wide text-muted-strong">
          Question content · v{version.versionNumber}
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <VersionStatusBadge status={version.status} />
          <span className="font-mono text-micro tabular-nums text-muted-strong">
            {marks} {marks === 1 ? 'mark' : 'marks'}
          </span>
        </div>
      </div>

      {type === 'MCQ' ? <McqContent version={version} /> : <CqContent version={version} />}

      {/* Answer key / rubric — authorized staff projection only */}
      <AnswerKeySection version={version} type={type} />
    </section>
  );
}

function McqContent({ version }: { readonly version: StaffQuestionVersionDto }) {
  const correctKey = version.answerKey?.mcqCorrectOptionKey ?? null;
  const orderedOptions = [...version.options].sort((a, b) => a.order - b.order);

  return (
    <div>
      <RichBlocks document={version.content} />

      {orderedOptions.length > 0 && (
        <fieldset className="mt-6">
          <legend className="text-label uppercase tracking-wide text-muted-strong">Options</legend>
          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {orderedOptions.map((option) => {
              const isCorrect = correctKey !== null && option.key === correctKey;
              const keyIsBn = /[ক-ঘ]/.test(option.key);
              return (
                <div
                  key={option.key}
                  data-correct={isCorrect || undefined}
                  className={`flex items-start gap-3 rounded-control border p-3 ${
                    isCorrect
                      ? 'border-border-selected bg-state-selected-bg'
                      : 'border-border bg-surface'
                  }`}
                >
                  <span
                    lang={keyIsBn ? 'bn' : undefined}
                    aria-hidden={isCorrect ? undefined : true}
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-micro border font-mono text-body ${
                      isCorrect
                        ? 'border-border-selected bg-surface font-strong text-teal'
                        : 'border-border-control bg-canvas text-ink'
                    }`}
                  >
                    {option.key}
                  </span>
                  <div className="min-w-0 flex-1 text-reading text-ink">
                    <RichBlocks document={option.content} />
                    {isCorrect && (
                      <p className="mt-2 inline-flex items-center gap-1.5 text-small font-strong text-teal">
                        <CheckIcon className="h-4 w-4" />
                        Correct answer{' '}
                        <span className="font-regular text-muted-strong">(staff view)</span>
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </fieldset>
      )}
    </div>
  );
}

function CqContent({ version }: { readonly version: StaffQuestionVersionDto }) {
  return (
    <div>
      <RichBlocks document={version.content} />
    </div>
  );
}

function AnswerKeySection({
  version,
  type,
}: {
  readonly version: StaffQuestionVersionDto;
  readonly type: StaffQuestionDetailDto['type'];
}) {
  const answerKey = version.answerKey;

  return (
    <section
      aria-label="Answer key (staff only)"
      className="mt-6 rounded-card border border-border bg-canvas p-4 sm:p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 text-h5 text-ink">
          <ScrollIcon className="h-5 w-5 text-muted-strong" />
          {type === 'MCQ' ? 'Answer key' : 'Marking guide'}
          <span className="rounded-micro border border-border bg-surface px-1.5 py-0.5 text-micro font-medium uppercase tracking-wide text-muted-strong">
            Staff only
          </span>
        </h2>
        {answerKey !== null && (
          <VerificationBadge verified={answerKey.isVerified} verifiedAt={answerKey.verifiedAt} />
        )}
      </div>

      <div className="mt-3">
        {answerKey === null ? (
          <p className="text-body text-muted-strong">
            No answer key recorded for this version yet.
          </p>
        ) : type === 'MCQ' ? (
          answerKey.mcqCorrectOptionKey !== null ? (
            <p className="text-reading text-ink">
              Correct option:{' '}
              <span
                lang={/[ক-ঘ]/.test(answerKey.mcqCorrectOptionKey) ? 'bn' : undefined}
                className="font-mono font-strong text-teal"
              >
                {answerKey.mcqCorrectOptionKey}
              </span>
            </p>
          ) : (
            <p className="text-body text-muted-strong">No correct option recorded yet.</p>
          )
        ) : (
          <CqRubric rubric={answerKey.cqRubric} />
        )}
      </div>
    </section>
  );
}

function VerificationBadge({
  verified,
  verifiedAt,
}: {
  readonly verified: boolean;
  readonly verifiedAt: string | null;
}) {
  if (verified) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-micro border border-success-border bg-success-bg px-2 py-1 text-micro font-medium uppercase tracking-wide text-success">
        <VerifiedIcon className="h-4 w-4" />
        Verified{verifiedAt !== null ? ` · ${formatDate(verifiedAt)}` : ''}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 rounded-micro border border-warning-border bg-warning-bg px-2 py-1 text-micro font-medium uppercase tracking-wide text-warning">
      Not verified yet
    </span>
  );
}

/* ------------------------------------------------------------------------- */
/* CQ rubric — strict, part-indexed marking guide                             */
/* ------------------------------------------------------------------------- */

interface RubricCriterion {
  readonly description: string;
  readonly marks: number;
  readonly kind: string | null;
}

interface RubricPart {
  readonly part: string;
  readonly maxMarks: number;
  readonly criteria: readonly RubricCriterion[];
  readonly expectedAnswer: string | null;
  readonly notes: string | null;
}

interface ParsedRubric {
  readonly totalMaxMarks: number | null;
  readonly parts: readonly RubricPart[];
}

function parseRubric(value: unknown): ParsedRubric | null {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return null;
  const record = value as Record<string, unknown>;
  if (!Array.isArray(record.parts)) return null;

  const parts: RubricPart[] = [];
  for (const part of record.parts) {
    if (typeof part !== 'object' || part === null) return null;
    const p = part as Record<string, unknown>;
    if (typeof p.part !== 'string' || typeof p.maxMarks !== 'number') return null;
    if (!Array.isArray(p.criteria) || p.criteria.length === 0) return null;
    const criteria: RubricCriterion[] = [];
    for (const criterion of p.criteria) {
      if (typeof criterion !== 'object' || criterion === null) return null;
      const c = criterion as Record<string, unknown>;
      if (typeof c.description !== 'string' || typeof c.marks !== 'number') return null;
      criteria.push({
        description: c.description,
        marks: c.marks,
        kind: typeof c.kind === 'string' ? c.kind : null,
      });
    }
    parts.push({
      part: p.part,
      maxMarks: p.maxMarks,
      criteria,
      expectedAnswer: typeof p.expectedAnswer === 'string' ? p.expectedAnswer : null,
      notes: typeof p.notes === 'string' ? p.notes : null,
    });
  }
  const totalMaxMarks = typeof record.totalMaxMarks === 'number' ? record.totalMaxMarks : null;
  return { totalMaxMarks, parts };
}

function CqRubric({ rubric }: { readonly rubric: unknown }) {
  const parsed = parseRubric(rubric);

  if (parsed === null) {
    return (
      <div>
        <p className="text-body text-muted-strong">
          The marking guide is stored in an unreadable shape. Raw document:
        </p>
        <pre className="code-surface mt-2 max-h-80 overflow-auto p-4 text-code">
          {JSON.stringify(rubric, null, 2)}
        </pre>
      </div>
    );
  }

  return (
    <div>
      {parsed.totalMaxMarks !== null && (
        <p className="text-caption text-muted-strong">
          Total <span className="font-mono tabular-nums">{parsed.totalMaxMarks}</span> marks across{' '}
          {parsed.parts.length} parts
        </p>
      )}
      <ol className="mt-2 space-y-3">
        {parsed.parts.map((part) => (
          <li key={part.part} className="rounded-control border border-border bg-surface p-3">
            <div className="flex items-center justify-between gap-2">
              <p className="text-h5 text-ink">
                Part <span lang="bn">{part.part}</span>
              </p>
              <span className="font-mono text-small tabular-nums text-muted-strong">
                {part.maxMarks} {part.maxMarks === 1 ? 'mark' : 'marks'}
              </span>
            </div>
            <ul className="mt-2 list-disc space-y-1 ps-5">
              {part.criteria.map((criterion, index) => (
                <li key={index} className="text-body text-ink">
                  {criterion.description}{' '}
                  <span className="font-mono text-caption tabular-nums text-muted-strong">
                    ({criterion.marks})
                  </span>
                </li>
              ))}
            </ul>
            {part.expectedAnswer !== null && (
              <details className="mt-2">
                <summary className="cursor-pointer text-small font-medium text-teal underline-offset-2 hover:underline">
                  Expected answer
                </summary>
                <p className="mt-1 whitespace-pre-wrap text-body text-muted-strong">
                  {part.expectedAnswer}
                </p>
              </details>
            )}
            {part.notes !== null && (
              <p className="mt-2 text-small text-muted-strong">
                <span className="font-medium">Notes:</span> {part.notes}
              </p>
            )}
          </li>
        ))}
      </ol>
    </div>
  );
}

/* ------------------------------------------------------------------------- */
/* Aside panels                                                                */
/* ------------------------------------------------------------------------- */

function SourcesPanel({
  sources,
  taxonomy,
}: {
  readonly sources: StaffQuestionDetailDto['sources'];
  readonly taxonomy: ReturnType<typeof buildTaxonomyIndex>;
}) {
  return (
    <section
      aria-label="Sources"
      className="rounded-card border border-border bg-surface p-4 sm:p-5"
    >
      <h2 className="flex items-center gap-2 text-h5 text-ink">
        <BuildingIcon className="h-5 w-5 text-muted-strong" />
        Sources
      </h2>
      {sources.length === 0 ? (
        <p className="mt-2 text-body text-muted-strong">No source recorded for this question.</p>
      ) : (
        <ul className="mt-3 divide-y divide-border">
          {sources.map((source) => {
            const typeLabel = SOURCE_TYPE_LABEL[source.sourceType];
            const board = labelOrId(taxonomy.boards, source.boardId);
            const college = labelOrId(taxonomy.colleges, source.collegeId);
            const year = labelOrId(taxonomy.years, source.academicYearId);
            const attribution = board ?? college ?? source.sourceName ?? 'Unattributed';
            const detail = [
              year,
              source.sourceName !== null && (board !== null || college !== null)
                ? source.sourceName
                : null,
            ]
              .filter((piece): piece is string => piece !== null && piece !== undefined)
              .join(' · ');
            return (
              <li key={source.id} className="py-2.5 first:pt-0 last:pb-0">
                <p className="text-body font-medium text-ink">{typeLabel}</p>
                <p className="text-body text-muted-strong">{attribution}</p>
                {detail !== '' && <p className="text-caption text-muted-strong">{detail}</p>}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

function TagsPanel({
  tagIds,
  taxonomy,
}: {
  readonly tagIds: readonly string[];
  readonly taxonomy: ReturnType<typeof buildTaxonomyIndex>;
}) {
  return (
    <section aria-label="Tags" className="rounded-card border border-border bg-surface p-4 sm:p-5">
      <h2 className="flex items-center gap-2 text-h5 text-ink">
        <TagIcon className="h-5 w-5 text-muted-strong" />
        Tags
      </h2>
      {tagIds.length === 0 ? (
        <p className="mt-2 text-body text-muted-strong">No tags.</p>
      ) : (
        <ul className="mt-3 flex flex-wrap gap-2">
          {tagIds.map((tagId) => (
            <li
              key={tagId}
              className="rounded-micro border border-border bg-canvas px-2 py-1 font-mono text-caption text-ink"
              title={tagId}
            >
              {labelOrId(taxonomy.tags, tagId) ?? shortId(tagId)}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function VersionMetaPanel({ version }: { readonly version: StaffQuestionVersionDto }) {
  return (
    <section
      aria-label="Version bookkeeping"
      className="rounded-card border border-border bg-surface p-4 sm:p-5"
    >
      <h2 className="text-h5 text-ink">Version bookkeeping</h2>
      <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-3 text-body">
        <div>
          <dt className="text-label uppercase tracking-wide text-muted-strong">Version</dt>
          <dd className="mt-0.5 font-mono tabular-nums text-ink">v{version.versionNumber}</dd>
        </div>
        <div>
          <dt className="text-label uppercase tracking-wide text-muted-strong">Status</dt>
          <dd className="mt-0.5 text-ink">{version.status}</dd>
        </div>
        <div>
          <dt className="text-label uppercase tracking-wide text-muted-strong">Created</dt>
          <dd className="mt-0.5 text-ink">{formatDate(version.createdAt)}</dd>
        </div>
        <div>
          <dt className="text-label uppercase tracking-wide text-muted-strong">Updated</dt>
          <dd className="mt-0.5 text-ink">{formatDate(version.updatedAt)}</dd>
        </div>
        {version.publishedAt !== null && (
          <div>
            <dt className="text-label uppercase tracking-wide text-muted-strong">Published</dt>
            <dd className="mt-0.5 text-ink">{formatDate(version.publishedAt)}</dd>
          </div>
        )}
        {version.createdById !== null && (
          <div>
            <dt className="text-label uppercase tracking-wide text-muted-strong">Created by</dt>
            <dd className="mt-0.5 font-mono text-caption text-ink" title={version.createdById}>
              {shortId(version.createdById)}…
            </dd>
          </div>
        )}
      </dl>
      {version.assetIds.length > 0 && (
        <div className="mt-3 border-t border-border pt-3">
          <p className="text-label uppercase tracking-wide text-muted-strong">
            Pinned assets ({version.assetIds.length})
          </p>
          <ul className="mt-1.5 space-y-1">
            {version.assetIds.map((asset) => (
              <li key={asset.blockRef} className="font-mono text-micro text-muted-strong">
                {asset.blockRef}
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
