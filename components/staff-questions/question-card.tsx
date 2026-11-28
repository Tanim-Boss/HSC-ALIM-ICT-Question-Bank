/**
 * One question in the staff bank list.
 *
 * The list API is deliberately content-free and key-free, so a card can only
 * identify a question by its taxonomy, classification and bookkeeping — never
 * by stem text. That is the API contract doing its job, not a gap to paper
 * over. Everything shown here comes straight from the list DTO; nothing is
 * fetched per card.
 */

import Link from 'next/link';

import type { StaffQuestionListItemDto } from '@/lib/staff-questions/api';
import { formatDate, shortId } from '@/lib/staff-questions/format';
import type { TaxonomyIndex } from '@/lib/staff-questions/taxonomy';
import { labelOrId } from '@/lib/staff-questions/taxonomy';
import { DifficultyBadge, QuestionStatusBadge, QuestionTypeBadge } from './badges';
import { ArrowRightIcon } from './icons';

function taxonomyTrail(item: StaffQuestionListItemDto, taxonomy: TaxonomyIndex): string {
  const pieces = [
    labelOrId(taxonomy.levels, item.educationLevelId),
    labelOrId(taxonomy.subjects, item.subjectId),
    labelOrId(taxonomy.chapters, item.chapterId),
    labelOrId(taxonomy.topics, item.topicId),
  ].filter((piece): piece is string => piece !== null && piece !== '');
  return pieces.join(' · ');
}

export function QuestionCard({
  item,
  taxonomy,
}: {
  readonly item: StaffQuestionListItemDto;
  readonly taxonomy: TaxonomyIndex;
}) {
  const trail = taxonomyTrail(item, taxonomy);
  const href = `/staff/questions/${item.id}`;
  const latestVersion = item.versions[0];
  const openLabel = `Open question ${shortId(item.id)} details`;

  return (
    <li className="group relative rounded-card border border-border bg-surface transition-colors duration-120 hover:border-teal">
      <div className="flex flex-col gap-3 p-4 sm:p-5 lg:flex-row lg:items-center lg:gap-6">
        {/* Identity + badges */}
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href={href}
              aria-label={openLabel}
              className="rounded-micro font-mono text-button text-ink underline-offset-4 hover:text-teal hover:underline"
              title={item.id}
            >
              Q-{shortId(item.id)}
            </Link>
            <QuestionTypeBadge type={item.type} />
            <QuestionStatusBadge status={item.status} />
            <DifficultyBadge difficulty={item.difficulty} />
            <span className="font-mono text-caption tabular-nums text-muted-strong">
              {item.marks} {item.marks === 1 ? 'mark' : 'marks'}
            </span>
          </div>

          {trail !== '' && (
            <p className="mt-2 truncate text-body text-ink" title={trail}>
              {trail}
            </p>
          )}

          <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-caption text-muted-strong">
            <span>
              Added {formatDate(item.createdAt)}
              <span aria-hidden="true"> · </span>
              Updated {formatDate(item.updatedAt)}
            </span>
            {latestVersion !== undefined && (
              <span>
                v{latestVersion.versionNumber} · {item.versions.length}{' '}
                {item.versions.length === 1 ? 'version' : 'versions'}
              </span>
            )}
            {item.tagIds.length > 0 && (
              <span>
                {item.tagIds.length} {item.tagIds.length === 1 ? 'tag' : 'tags'}
              </span>
            )}
          </div>
        </div>

        {/* Action */}
        <div className="flex shrink-0 items-center lg:justify-end">
          <Link
            href={href}
            aria-label={openLabel}
            className="inline-flex h-field-md min-h-touch items-center gap-2 rounded-control border border-border-control bg-surface px-4 text-button text-ink transition-colors duration-120 hover:border-teal hover:text-teal"
          >
            Open
            <ArrowRightIcon className="h-4 w-4 transition-transform duration-120 group-hover:translate-x-0.5" />
          </Link>
        </div>
      </div>
    </li>
  );
}
