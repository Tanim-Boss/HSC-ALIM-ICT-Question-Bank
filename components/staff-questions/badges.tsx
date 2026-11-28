/**
 * Status / difficulty / type badges for the staff question bank.
 *
 * Every badge pairs a non-color cue (icon + text label) with its tint, per
 * the design system's "never color alone" rule. Presentational only — no
 * authorization or correctness decisions happen here.
 */

import type { ReactNode } from 'react';

import type {
  StaffQuestionDifficulty,
  StaffQuestionStatus,
  StaffQuestionType,
  StaffVersionStatus,
} from '@/lib/staff-questions/api';
import {
  ArchiveIcon,
  CircleDotIcon,
  CreativeQuestionIcon,
  DraftIcon,
  PublishedIcon,
} from './icons';

const pill =
  'inline-flex items-center gap-1.5 rounded-micro border px-2 py-0.5 text-micro font-medium uppercase tracking-wide';

const STATUS_STYLE: Record<
  StaffQuestionStatus,
  { label: string; className: string; icon: ReactNode }
> = {
  PUBLISHED: {
    label: 'Published',
    className: 'border-success-border bg-success-bg text-success',
    icon: <PublishedIcon className="h-3.5 w-3.5" />,
  },
  DRAFT: {
    label: 'Draft',
    className: 'border-border-control bg-surface text-muted-strong',
    icon: <DraftIcon className="h-3.5 w-3.5" />,
  },
  ARCHIVED: {
    label: 'Archived',
    className: 'border-border bg-canvas text-muted-strong',
    icon: <ArchiveIcon className="h-3.5 w-3.5" />,
  },
};

export function QuestionStatusBadge({ status }: { readonly status: StaffQuestionStatus }) {
  const style = STATUS_STYLE[status];
  return (
    <span className={`${pill} ${style.className}`}>
      {style.icon}
      {style.label}
    </span>
  );
}

export function VersionStatusBadge({ status }: { readonly status: StaffVersionStatus }) {
  return <QuestionStatusBadge status={status} />;
}

const DIFFICULTY_LABEL: Record<StaffQuestionDifficulty, string> = {
  EASY: 'Easy',
  MEDIUM: 'Medium',
  HARD: 'Hard',
};

export function DifficultyBadge({ difficulty }: { readonly difficulty: StaffQuestionDifficulty }) {
  return (
    <span
      className={`${pill} border-border bg-surface text-muted-strong`}
      title={`Difficulty: ${DIFFICULTY_LABEL[difficulty]}`}
    >
      {DIFFICULTY_LABEL[difficulty]}
    </span>
  );
}

const TYPE_STYLE: Record<
  StaffQuestionType,
  { label: string; long: string; className: string; icon: ReactNode }
> = {
  MCQ: {
    label: 'MCQ',
    long: 'Multiple choice',
    className: 'border-border-selected bg-state-selected-bg text-state-selected',
    icon: <CircleDotIcon className="h-3.5 w-3.5" />,
  },
  CQ: {
    label: 'CQ',
    long: 'Creative question',
    className: 'border-border-control bg-surface text-ink',
    icon: <CreativeQuestionIcon className="h-3.5 w-3.5" />,
  },
};

export function QuestionTypeBadge({ type }: { readonly type: StaffQuestionType }) {
  const style = TYPE_STYLE[type];
  return (
    <span className={`${pill} ${style.className}`} title={style.long}>
      {style.icon}
      {style.label}
    </span>
  );
}
