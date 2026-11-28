/**
 * Reference-data (taxonomy) dictionaries for the staff question bank.
 *
 * The staff read API deliberately projects bare IDs for taxonomy dimensions
 * (education level, subject, chapter, …) — no names. To render human-usable
 * metadata the pages load these small dictionaries server-side and hand them
 * to the client as plain, serializable records. This module owns the shapes
 * and the label-resolution helpers used on both sides of that boundary.
 *
 * Dictionaries are reference data only. They authorize nothing and reveal
 * nothing beyond what the staff API itself returns.
 */

export interface TaxonomyOption {
  /** Stable id (UUID) used by the API filters and relations. */
  readonly id: string;
  /** Primary display label (English-first, falling back to Bengali). */
  readonly label: string;
  /** Optional Bengali/secondary hint shown where space allows. */
  readonly hint: string | null;
}

export interface ChapterOption extends TaxonomyOption {
  readonly subjectId: string;
  readonly chapterNumber: number;
}

export interface TopicOption extends TaxonomyOption {
  readonly chapterId: string;
}

export interface SubtopicOption extends TaxonomyOption {
  readonly topicId: string;
}

export interface StaffQuestionTaxonomy {
  /** False when the dictionary could not be loaded (database unavailable). */
  readonly available: boolean;
  readonly levels: readonly TaxonomyOption[];
  readonly subjects: readonly TaxonomyOption[];
  readonly chapters: readonly ChapterOption[];
  readonly topics: readonly TopicOption[];
  readonly subtopics: readonly SubtopicOption[];
  readonly boards: readonly TaxonomyOption[];
  readonly colleges: readonly TaxonomyOption[];
  readonly years: readonly TaxonomyOption[];
  readonly tags: readonly TaxonomyOption[];
}

export const EMPTY_TAXONOMY: StaffQuestionTaxonomy = {
  available: false,
  levels: [],
  subjects: [],
  chapters: [],
  topics: [],
  subtopics: [],
  boards: [],
  colleges: [],
  years: [],
  tags: [],
};

function indexById<T extends TaxonomyOption>(options: readonly T[]): ReadonlyMap<string, T> {
  return new Map(options.map((option) => [option.id, option]));
}

export interface TaxonomyIndex {
  readonly available: boolean;
  readonly levels: ReadonlyMap<string, TaxonomyOption>;
  readonly subjects: ReadonlyMap<string, TaxonomyOption>;
  readonly chapters: ReadonlyMap<string, ChapterOption>;
  readonly topics: ReadonlyMap<string, TopicOption>;
  readonly subtopics: ReadonlyMap<string, SubtopicOption>;
  readonly boards: ReadonlyMap<string, TaxonomyOption>;
  readonly colleges: ReadonlyMap<string, TaxonomyOption>;
  readonly years: ReadonlyMap<string, TaxonomyOption>;
  readonly tags: ReadonlyMap<string, TaxonomyOption>;
}

export function buildTaxonomyIndex(taxonomy: StaffQuestionTaxonomy): TaxonomyIndex {
  return {
    available: taxonomy.available,
    levels: indexById(taxonomy.levels),
    subjects: indexById(taxonomy.subjects),
    chapters: indexById(taxonomy.chapters),
    topics: indexById(taxonomy.topics),
    subtopics: indexById(taxonomy.subtopics),
    boards: indexById(taxonomy.boards),
    colleges: indexById(taxonomy.colleges),
    years: indexById(taxonomy.years),
    tags: indexById(taxonomy.tags),
  };
}

/** Label for an id, or a stable mono fallback when the dictionary is missing it. */
export function labelOf(
  map: ReadonlyMap<string, TaxonomyOption>,
  id: string | null | undefined,
): string | null {
  if (id == null) return null;
  return map.get(id)?.label ?? null;
}

/** Like {@link labelOf} but renders a short mono id when unknown. */
export function labelOrId(
  map: ReadonlyMap<string, TaxonomyOption>,
  id: string | null | undefined,
): string | null {
  if (id == null) return null;
  const hit = map.get(id);
  if (hit) return hit.label;
  return id.length > 13 ? `${id.slice(0, 8)}…` : id;
}
