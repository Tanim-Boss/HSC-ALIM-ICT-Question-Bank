'use client';

/**
 * Filter panel for the staff question bank.
 *
 * Every control maps 1:1 to a filter the Phase 04G API implements — nothing
 * is offered that the server cannot honour. Board and college are independent
 * provenance dimensions and both stay selectable at once. Chapter/topic
 * options narrow as a convenience (their filter values are still validated
 * server-side). Source dropdowns are disabled — with a visible reason — when
 * the reference dictionary could not be loaded, and the enum filters keep
 * working regardless.
 */

import { useId, useState } from 'react';

import type { QuestionBankQueryState, FilterParamKey } from '@/lib/staff-questions/query-state';
import { activeFilterKeys } from '@/lib/staff-questions/query-state';
import type { StaffQuestionTaxonomy } from '@/lib/staff-questions/taxonomy';
import { ChevronDownIcon, CloseIcon } from './icons';

export interface QuestionFiltersProps {
  readonly taxonomy: StaffQuestionTaxonomy;
  readonly state: QuestionBankQueryState;
  readonly onFilterChange: <K extends FilterParamKey>(
    key: K,
    value: QuestionBankQueryState[K] | undefined,
  ) => void;
  readonly onClearAll: () => void;
}

interface SelectFieldProps {
  readonly id: string;
  readonly label: string;
  readonly value: string | undefined;
  readonly disabled?: boolean;
  readonly disabledReason?: string;
  readonly children: React.ReactNode;
  readonly onChange: (value: string | undefined) => void;
}

function SelectField({
  id,
  label,
  value,
  disabled,
  disabledReason,
  children,
  onChange,
}: SelectFieldProps) {
  return (
    <div className="min-w-0">
      <label
        htmlFor={id}
        className="mb-1.5 block text-label uppercase tracking-wide text-muted-strong"
      >
        {label}
      </label>
      <select
        id={id}
        value={value ?? ''}
        disabled={disabled}
        title={disabled ? disabledReason : undefined}
        onChange={(event) => onChange(event.target.value === '' ? undefined : event.target.value)}
        className="h-field-sm w-full min-w-0 rounded-control border border-border-control bg-surface px-3 text-base text-ink hover:border-teal disabled:cursor-not-allowed disabled:border-border disabled:text-muted-strong sm:text-body"
      >
        <option value="">All</option>
        {children}
      </select>
      {disabled && disabledReason !== undefined && (
        <p className="mt-1 text-micro text-muted-strong">{disabledReason}</p>
      )}
    </div>
  );
}

function idOptionLabel(option: { label: string; hint: string | null }): string {
  return option.hint !== null && option.hint !== option.label
    ? `${option.label} — ${option.hint}`
    : option.label;
}

export function QuestionFilters({
  taxonomy,
  state,
  onFilterChange,
  onClearAll,
}: QuestionFiltersProps) {
  const panelId = useId();
  const [open, setOpen] = useState(false);

  const activeCount = activeFilterKeys(state).filter((key) => key !== 'q').length;
  const dictionaryDisabled = !taxonomy.available;
  const dictionaryReason = 'Reference data unavailable — connect the database';

  const topicOptions =
    state.chapterId === undefined
      ? taxonomy.topics
      : taxonomy.topics.filter((topic) => topic.chapterId === state.chapterId);
  const chapterOptions =
    state.subjectId === undefined
      ? taxonomy.chapters
      : taxonomy.chapters.filter((chapter) => chapter.subjectId === state.subjectId);

  const grid = (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {/* ── Enum filters: always available (validated server-side) ── */}
      <SelectField
        id="filter-type"
        label="Type"
        value={state.type}
        onChange={(value) => onFilterChange('type', value as QuestionBankQueryState['type'])}
      >
        <option value="MCQ">MCQ — multiple choice</option>
        <option value="CQ">CQ — creative question</option>
      </SelectField>

      <SelectField
        id="filter-difficulty"
        label="Difficulty"
        value={state.difficulty}
        onChange={(value) =>
          onFilterChange('difficulty', value as QuestionBankQueryState['difficulty'])
        }
      >
        <option value="EASY">Easy</option>
        <option value="MEDIUM">Medium</option>
        <option value="HARD">Hard</option>
      </SelectField>

      <SelectField
        id="filter-status"
        label="Status"
        value={state.status}
        onChange={(value) => onFilterChange('status', value as QuestionBankQueryState['status'])}
      >
        <option value="DRAFT">Draft</option>
        <option value="PUBLISHED">Published</option>
        <option value="ARCHIVED">Archived</option>
      </SelectField>

      {/* ── Taxonomy filters: need the reference dictionary ── */}
      <SelectField
        id="filter-level"
        label="Education level"
        value={state.educationLevelId}
        disabled={dictionaryDisabled}
        disabledReason={dictionaryReason}
        onChange={(value) => onFilterChange('educationLevelId', value)}
      >
        {taxonomy.levels.map((level) => (
          <option key={level.id} value={level.id}>
            {idOptionLabel(level)}
          </option>
        ))}
      </SelectField>

      <SelectField
        id="filter-subject"
        label="Subject"
        value={state.subjectId}
        disabled={dictionaryDisabled}
        disabledReason={dictionaryReason}
        onChange={(value) => onFilterChange('subjectId', value)}
      >
        {taxonomy.subjects.map((subject) => (
          <option key={subject.id} value={subject.id}>
            {idOptionLabel(subject)}
          </option>
        ))}
      </SelectField>

      <SelectField
        id="filter-chapter"
        label="Chapter"
        value={state.chapterId}
        disabled={dictionaryDisabled}
        disabledReason={dictionaryReason}
        onChange={(value) => onFilterChange('chapterId', value)}
      >
        {chapterOptions.map((chapter) => (
          <option key={chapter.id} value={chapter.id}>
            {idOptionLabel(chapter)}
          </option>
        ))}
      </SelectField>

      <SelectField
        id="filter-topic"
        label="Topic"
        value={state.topicId}
        disabled={dictionaryDisabled}
        disabledReason={dictionaryReason}
        onChange={(value) => onFilterChange('topicId', value)}
      >
        {topicOptions.map((topic) => (
          <option key={topic.id} value={topic.id}>
            {idOptionLabel(topic)}
          </option>
        ))}
      </SelectField>

      <SelectField
        id="filter-board"
        label="Board"
        value={state.boardId}
        disabled={dictionaryDisabled}
        disabledReason={dictionaryReason}
        onChange={(value) => onFilterChange('boardId', value)}
      >
        {taxonomy.boards.map((board) => (
          <option key={board.id} value={board.id}>
            {idOptionLabel(board)}
          </option>
        ))}
      </SelectField>

      <SelectField
        id="filter-college"
        label="College / institution"
        value={state.collegeId}
        disabled={dictionaryDisabled}
        disabledReason={dictionaryReason}
        onChange={(value) => onFilterChange('collegeId', value)}
      >
        {taxonomy.colleges.map((college) => (
          <option key={college.id} value={college.id}>
            {idOptionLabel(college)}
          </option>
        ))}
      </SelectField>

      <SelectField
        id="filter-year"
        label="Examination year"
        value={state.academicYearId}
        disabled={dictionaryDisabled}
        disabledReason={dictionaryReason}
        onChange={(value) => onFilterChange('academicYearId', value)}
      >
        {taxonomy.years.map((year) => (
          <option key={year.id} value={year.id}>
            {year.label}
          </option>
        ))}
      </SelectField>

      <SelectField
        id="filter-tag"
        label="Tag"
        value={state.tagId}
        disabled={dictionaryDisabled}
        disabledReason={dictionaryReason}
        onChange={(value) => onFilterChange('tagId', value)}
      >
        {taxonomy.tags.map((tag) => (
          <option key={tag.id} value={tag.id}>
            {idOptionLabel(tag)}
          </option>
        ))}
      </SelectField>
    </div>
  );

  return (
    <section aria-label="Question filters">
      {/* Mobile disclosure — always-open grid on lg and up. */}
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((previous) => !previous)}
        className="flex h-field-md w-full items-center justify-between gap-3 rounded-control border border-border-control bg-surface px-4 text-button text-ink transition-colors duration-120 hover:border-teal lg:hidden"
      >
        <span className="flex items-center gap-2">
          Filters
          {activeCount > 0 && (
            <span className="rounded-micro bg-state-selected-bg px-2 py-0.5 font-mono text-micro tabular-nums text-state-selected">
              {activeCount} active
            </span>
          )}
        </span>
        <ChevronDownIcon
          className={`h-5 w-5 text-muted-strong transition-transform duration-180 ${open ? 'rotate-180' : ''}`}
        />
      </button>

      <div id={panelId} className={`${open ? 'mt-3 block' : 'hidden'} lg:mt-0 lg:block`}>
        <div className="rounded-card border border-border bg-surface p-4 sm:p-5">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <p className="text-label uppercase tracking-wide text-muted-strong">
              Filter questions
              <span lang="bn" className="ms-2 normal-case text-muted">
                ফিল্টার
              </span>
            </p>
            {activeCount > 0 && (
              <button
                type="button"
                onClick={onClearAll}
                className="inline-flex h-touch items-center gap-2 rounded-control border border-border-control bg-surface px-3 text-small font-medium text-ink transition-colors duration-120 hover:border-red hover:text-red"
              >
                <CloseIcon className="h-4 w-4" />
                Clear all filters ({activeCount})
              </button>
            )}
          </div>
          {grid}
        </div>
      </div>
    </section>
  );
}
