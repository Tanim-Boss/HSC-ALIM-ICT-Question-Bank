/**
 * `loadStaffQuestionTaxonomy` — the fail-soft reference-data loader behind the
 * staff question bank pages.
 *
 * Pinned behaviors:
 *   · returns fully mapped dictionaries (labels, hints, ordering) on success;
 *   · resolves to `{ available: false }` with empty lists when the database
 *     is not configured or a query fails — the page must still render;
 *   · English labels win, Bengali is the fallback;
 *   · chapter labels carry the chapter number.
 */

import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('server-only', () => ({}));

const h = vi.hoisted(() => ({
  failConstruction: false,
  queries: {
    educationLevel: { findMany: vi.fn() },
    subject: { findMany: vi.fn() },
    chapter: { findMany: vi.fn() },
    topic: { findMany: vi.fn() },
    subtopic: { findMany: vi.fn() },
    board: { findMany: vi.fn() },
    college: { findMany: vi.fn() },
    academicYear: { findMany: vi.fn() },
    tag: { findMany: vi.fn() },
  },
}));

vi.mock('@/lib/db', () => ({
  getPrisma: () => {
    if (h.failConstruction) {
      throw new Error('DATABASE_URL: required for database access but is not set');
    }
    return h.queries;
  },
}));

import { loadStaffQuestionTaxonomy } from '@/server/questions/staff-taxonomy';

const db = h.queries;

describe('loadStaffQuestionTaxonomy', () => {
  beforeEach(() => {
    h.failConstruction = false;
    for (const model of Object.values(db)) {
      model.findMany.mockReset();
      model.findMany.mockResolvedValue([]);
    }
  });

  it('maps rows to label records', async () => {
    db.educationLevel.findMany.mockResolvedValue([
      { id: 'lvl-1', nameEn: 'HSC', nameBn: 'এইচএসসি', code: 'HSC' },
    ]);
    db.subject.findMany.mockResolvedValue([
      { id: 'sub-1', nameEn: 'ICT', nameBn: 'তথ্য ও যোগাযোগ প্রযুক্তি', code: 'ICT' },
    ]);
    db.chapter.findMany.mockResolvedValue([
      {
        id: 'ch-1',
        subjectId: 'sub-1',
        chapterNumber: 3,
        titleEn: 'Networking',
        titleBn: 'নেটওয়ার্কিং',
      },
    ]);
    db.topic.findMany.mockResolvedValue([
      { id: 'tp-1', chapterId: 'ch-1', nameEn: 'Topology', nameBn: 'টপোলজি', orderIndex: 1 },
    ]);
    db.board.findMany.mockResolvedValue([
      { id: 'bd-1', nameEn: 'Dhaka Board', nameBn: 'ঢাকা বোর্ড', code: 'DHA' },
    ]);
    db.college.findMany.mockResolvedValue([
      { id: 'col-1', name: 'Notre Dame College', code: 'NDC' },
    ]);
    db.academicYear.findMany.mockResolvedValue([{ id: 'yr-1', label: '2023', year: 2023 }]);
    db.tag.findMany.mockResolvedValue([{ id: 'tag-1', name: 'Important', slug: 'important' }]);

    const taxonomy = await loadStaffQuestionTaxonomy();

    expect(taxonomy.available).toBe(true);
    expect(taxonomy.levels[0]).toEqual({ id: 'lvl-1', label: 'HSC', hint: 'এইচএসসি' });
    expect(taxonomy.subjects[0]?.label).toBe('ICT');
    expect(taxonomy.chapters[0]?.label).toBe('3. Networking');
    expect(taxonomy.topics[0]?.chapterId).toBe('ch-1');
    expect(taxonomy.boards[0]?.label).toBe('Dhaka Board');
    expect(taxonomy.colleges[0]?.label).toBe('Notre Dame College');
    expect(taxonomy.years[0]?.label).toBe('2023');
    expect(taxonomy.tags[0]?.hint).toBe('important');
  });

  it('falls back to Bengali labels when the English name is blank', async () => {
    db.subject.findMany.mockResolvedValue([
      { id: 'sub-2', nameEn: '  ', nameBn: 'তথ্য ও যোগাযোগ প্রযুক্তি', code: 'ICT' },
    ]);
    const taxonomy = await loadStaffQuestionTaxonomy();
    expect(taxonomy.subjects[0]?.label).toBe('তথ্য ও যোগাযোগ প্রযুক্তি');
  });

  it('resolves to an unavailable dictionary when a query fails', async () => {
    db.board.findMany.mockRejectedValue(new Error('connection reset'));
    const taxonomy = await loadStaffQuestionTaxonomy();
    expect(taxonomy.available).toBe(false);
    expect(taxonomy.levels).toEqual([]);
    expect(taxonomy.boards).toEqual([]);
  });

  it('resolves to an unavailable dictionary when the client cannot be built', async () => {
    h.failConstruction = true;
    const taxonomy = await loadStaffQuestionTaxonomy();
    expect(taxonomy.available).toBe(false);
    expect(taxonomy.subjects).toEqual([]);
  });
});
