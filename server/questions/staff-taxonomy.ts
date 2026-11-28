import 'server-only';

/**
 * Reference-data dictionary loader for the staff question bank UI.
 *
 * WHY THIS EXISTS
 * ---------------
 * The Phase 04G staff read API projects taxonomy dimensions as bare IDs by
 * design (explicit DTOs, no joins). The staff UI still needs to render
 * "Board · Dhaka" instead of a UUID, so the Server Components load these
 * small, non-sensitive reference tables directly — read-only — and hand the
 * result to the client as plain records.
 *
 * WHAT THIS IS NOT
 * ----------------
 *   · Not an API. It is called only from Server Components; there is no route,
 *     no handler and no client-visible import (`server-only` enforces that).
 *   · Not an authorization boundary. Reference names (boards, topics, years…)
 *     are not sensitive; the staff API remains the only door to question data,
 *     and it decides who may see the questions themselves.
 *   · Not resilient by magic. If the database is not configured or cannot be
 *     reached, the page must still render — so every failure resolves to
 *     `{ available: false, ...empty }` and the UI degrades to disabled or
 *     hidden label lookups instead of an error page.
 *
 * Row caps keep the payload bounded as the catalogue grows; the cap is applied
 * after ordering, so the truncation is deterministic.
 */

import { getPrisma } from '@/lib/db';
import { describeError, logger } from '@/server/shared/logger';
import {
  EMPTY_TAXONOMY,
  type ChapterOption,
  type StaffQuestionTaxonomy,
  type SubtopicOption,
  type TaxonomyOption,
  type TopicOption,
} from '@/lib/staff-questions/taxonomy';

const REFERENCE_LIMIT = 1000;

function text(
  en: string | null | undefined,
  bn: string | null | undefined,
): TaxonomyOption['label'] {
  const trimmedEn = en?.trim() ?? '';
  const trimmedBn = bn?.trim() ?? '';
  return trimmedEn !== '' ? trimmedEn : trimmedBn;
}

export async function loadStaffQuestionTaxonomy(): Promise<StaffQuestionTaxonomy> {
  try {
    const prisma = getPrisma();
    const [levels, subjects, chapters, topics, subtopics, boards, colleges, years, tags] =
      await Promise.all([
        prisma.educationLevel.findMany({
          where: { isActive: true },
          select: { id: true, nameEn: true, nameBn: true, code: true },
          orderBy: { code: 'asc' },
          take: REFERENCE_LIMIT,
        }),
        prisma.subject.findMany({
          where: { isActive: true },
          select: { id: true, nameEn: true, nameBn: true, code: true },
          orderBy: { code: 'asc' },
          take: REFERENCE_LIMIT,
        }),
        prisma.chapter.findMany({
          where: { isActive: true },
          select: {
            id: true,
            subjectId: true,
            chapterNumber: true,
            titleEn: true,
            titleBn: true,
          },
          orderBy: [{ subjectId: 'asc' }, { chapterNumber: 'asc' }],
          take: REFERENCE_LIMIT,
        }),
        prisma.topic.findMany({
          where: { isActive: true },
          select: { id: true, chapterId: true, nameEn: true, nameBn: true, orderIndex: true },
          orderBy: [{ chapterId: 'asc' }, { orderIndex: 'asc' }],
          take: REFERENCE_LIMIT,
        }),
        prisma.subtopic.findMany({
          where: { isActive: true },
          select: { id: true, topicId: true, nameEn: true, nameBn: true },
          orderBy: [{ topicId: 'asc' }, { nameEn: 'asc' }],
          take: REFERENCE_LIMIT,
        }),
        prisma.board.findMany({
          where: { isActive: true },
          select: { id: true, nameEn: true, nameBn: true, code: true },
          orderBy: { code: 'asc' },
          take: REFERENCE_LIMIT,
        }),
        prisma.college.findMany({
          where: { isActive: true },
          select: { id: true, name: true, code: true },
          orderBy: { name: 'asc' },
          take: REFERENCE_LIMIT,
        }),
        prisma.academicYear.findMany({
          where: { isActive: true },
          select: { id: true, label: true, year: true },
          orderBy: { label: 'desc' },
          take: REFERENCE_LIMIT,
        }),
        prisma.tag.findMany({
          select: { id: true, name: true, slug: true },
          orderBy: { slug: 'asc' },
          take: REFERENCE_LIMIT,
        }),
      ]);

    const levelOptions: TaxonomyOption[] = levels.map((level) => ({
      id: level.id,
      label: text(level.nameEn, level.nameBn),
      hint: level.nameBn?.trim() || level.code,
    }));
    const subjectOptions: TaxonomyOption[] = subjects.map((subject) => ({
      id: subject.id,
      label: text(subject.nameEn, subject.nameBn),
      hint: subject.nameBn?.trim() || subject.code,
    }));
    const chapterOptions: ChapterOption[] = chapters.map((chapter) => ({
      id: chapter.id,
      subjectId: chapter.subjectId,
      chapterNumber: chapter.chapterNumber,
      label: `${String(chapter.chapterNumber)}. ${text(chapter.titleEn, chapter.titleBn)}`,
      hint: chapter.titleBn?.trim() || null,
    }));
    const topicOptions: TopicOption[] = topics.map((topic) => ({
      id: topic.id,
      chapterId: topic.chapterId,
      label: text(topic.nameEn, topic.nameBn),
      hint: topic.nameBn?.trim() || null,
    }));
    const subtopicOptions: SubtopicOption[] = subtopics.map((subtopic) => ({
      id: subtopic.id,
      topicId: subtopic.topicId,
      label: text(subtopic.nameEn, subtopic.nameBn),
      hint: subtopic.nameBn?.trim() || null,
    }));
    const boardOptions: TaxonomyOption[] = boards.map((board) => ({
      id: board.id,
      label: text(board.nameEn, board.nameBn),
      hint: board.nameBn?.trim() || board.code,
    }));
    const collegeOptions: TaxonomyOption[] = colleges.map((college) => ({
      id: college.id,
      label: college.name,
      hint: college.code,
    }));
    const yearOptions: TaxonomyOption[] = years.map((year) => ({
      id: year.id,
      label: year.label,
      hint: year.year === null ? null : String(year.year),
    }));
    const tagOptions: TaxonomyOption[] = tags.map((tag) => ({
      id: tag.id,
      label: tag.name,
      hint: tag.slug,
    }));

    return {
      available: true,
      levels: levelOptions,
      subjects: subjectOptions,
      chapters: chapterOptions,
      topics: topicOptions,
      subtopics: subtopicOptions,
      boards: boardOptions,
      colleges: collegeOptions,
      years: yearOptions,
      tags: tagOptions,
    };
  } catch (error) {
    logger.warn('staff_taxonomy.unavailable', describeError(error));
    return { ...EMPTY_TAXONOMY, available: false };
  }
}
