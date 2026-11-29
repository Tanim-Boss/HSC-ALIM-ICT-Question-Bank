/**
 * Phase 04K security-ordering correction — authorization precedes validation.
 *
 * Phase 04I §4.6 requires semantic input validation (UUID format, enum
 * membership, required fields) to run AFTER identity resolution and domain
 * authorization. The original Phase 04K implementation validated in the
 * transport (`buildInput`) before the boundary, which disclosed input-shape
 * information to unauthorized callers and violated the contract.
 *
 * These tests prove the corrected order by EXECUTION, not by final status:
 * they drive the REAL boundary and the REAL domain services (only the session
 * and database edges are faked) and assert which code ran and which did not,
 * using the recorded database calls as the witness.
 *
 *   A. Unauthenticated + invalid input  → UNAUTHENTICATED, domain never entered.
 *   B. Authenticated but unauthorized + invalid input → FORBIDDEN, no validation,
 *      no transaction.
 *   C. Authorized + invalid input → VALIDATION_FAILED, no transaction opened
 *      (validation runs after authorization but before any lock/write).
 *   D. Authorized + valid input → the domain proceeds (write recorded for
 *      change-type; transaction opened for publish).
 *
 * The witness is the fake client's call log: `begin` is recorded only when a
 * transaction opens. An empty log proves the domain's database work — and
 * therefore its validation, which precedes the transaction — never ran.
 */

import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('server-only', () => ({}));

const SESSION_USER_ID = '6f1c2b8e-4a3d-4e5f-9a7b-1c2d3e4f5a6b';
const QUESTION_ID = '0c000000-0000-4000-8000-000000000001';
const VERSION_ID = '1a000000-0000-4000-8000-000000000007';
const OTHER_USER_ID = '9a000000-0000-4000-8000-000000000009';

type MockUser = {
  id: string;
  email?: string | null;
  user_metadata?: Record<string, unknown>;
} | null;
type MockProfile = { isActive: boolean; roles: { role: string }[] } | null;

const h = vi.hoisted(() => {
  const calls: string[] = [];
  const state = {
    sessionUser: null as MockUser,
    profile: null as MockProfile,
    row: null as unknown,
  };

  const tx = {
    $queryRaw: () => {
      calls.push('lock');
      return Promise.resolve([]);
    },
    question: {
      findUnique: () => {
        calls.push('read');
        return Promise.resolve(state.row);
      },
      update: () => {
        calls.push('write');
        return Promise.resolve({});
      },
    },
    questionVersion: {
      findUniqueOrThrow: () => {
        calls.push('authorship');
        return Promise.resolve({ createdById: OTHER_USER_ID, updatedById: OTHER_USER_ID });
      },
      update: () => {
        calls.push('write');
        return Promise.resolve({});
      },
    },
    levelSubject: {
      findUnique: () => Promise.resolve({ levelId: 'lvl' }),
    },
    auditEvent: {
      create: () => {
        calls.push('audit');
        return Promise.resolve({});
      },
    },
  };

  const db = {
    profile: {
      findUnique: () => Promise.resolve(state.profile),
    },
    $transaction: (cb: (t: unknown) => Promise<unknown>) => {
      calls.push('begin');
      return cb(tx);
    },
  };

  function reset(row: unknown) {
    calls.length = 0;
    state.row = row;
    state.sessionUser = {
      id: SESSION_USER_ID,
      email: 'staff@ictatlas.example',
      user_metadata: { full_name: 'Staff Member' },
    };
    state.profile = { isActive: true, roles: [{ role: 'EDITOR' }] };
  }

  return { calls, state, db, reset };
});

vi.mock('@/lib/auth/session', () => ({
  getUser: () => Promise.resolve(h.state.sessionUser),
}));

vi.mock('@/lib/db', () => ({
  getPrisma: () => h.db,
}));

// Real boundary + real domain services. Only the session and database edges
// above are faked.
const boundary = await import('@/server/questions/staff-write-boundary');
const { AppRole } = await import('@/lib/generated/prisma/enums');

/** An allowing actor limiter, so Stage E passes and the domain is reached. */
const deps = {
  limiter: { consume: async () => ({ outcome: 'allowed' as const }) },
};

/** A snapshot row of the shape `loadQuestionSnapshot` selects and maps. */
function questionRow(type: string, statuses: readonly string[]) {
  return {
    id: QUESTION_ID,
    type,
    status: statuses[0] ?? 'DRAFT',
    marks: 1,
    educationLevelId: 'lvl',
    subjectId: 'sub',
    chapterId: null,
    topicId: null,
    subtopicId: null,
    educationLevel: { id: 'lvl', isActive: true },
    subject: { id: 'sub', isActive: true },
    chapter: null,
    topic: null,
    subtopic: null,
    versions: statuses.map((status, index) => ({
      id: VERSION_ID,
      versionNumber: index + 1,
      status,
      content: {},
      options: [],
      answerKey: null,
      assets: [],
    })),
  };
}

describe('Phase 04K correction — authorization precedes semantic validation', () => {
  beforeEach(() => h.reset(questionRow('MCQ', ['DRAFT'])));

  describe('A. unauthenticated + invalid input → authentication failure, domain not entered', () => {
    it('change-type: no session + bad UUID/enum is UNAUTHENTICATED, no transaction', async () => {
      h.state.sessionUser = null;
      await expect(
        boundary.staffChangeQuestionType(
          { questionId: 'not-a-uuid', nextType: 'BOGUS' as never },
          deps,
        ),
      ).rejects.toMatchObject({ code: 'UNAUTHENTICATED' });
      // requireActor (Stage D) ran before the domain; the domain — and its
      // validation — never executed.
      expect(h.calls).toEqual([]);
    });

    it('publish: no session + bad UUIDs is UNAUTHENTICATED, no transaction', async () => {
      h.state.sessionUser = null;
      await expect(
        boundary.staffPublishVersion({ questionId: 'not-a-uuid', versionId: 'also-bad' }, deps),
      ).rejects.toMatchObject({ code: 'UNAUTHENTICATED' });
      expect(h.calls).toEqual([]);
    });
  });

  describe('B. authenticated but unauthorized + invalid input → FORBIDDEN, no validation', () => {
    it('change-type: STUDENT + bad UUID/enum is FORBIDDEN, no transaction', async () => {
      h.state.profile = { isActive: true, roles: [{ role: AppRole.STUDENT }] };
      await expect(
        boundary.staffChangeQuestionType(
          { questionId: 'not-a-uuid', nextType: 'BOGUS' as never },
          deps,
        ),
      ).rejects.toMatchObject({ code: 'FORBIDDEN' });
      // authorize() ran before parseInput(): the invalid shape was never
      // examined, and no transaction opened.
      expect(h.calls).toEqual([]);
    });

    it('publish: STUDENT + bad UUIDs is FORBIDDEN, no transaction', async () => {
      h.state.profile = { isActive: true, roles: [{ role: AppRole.STUDENT }] };
      await expect(
        boundary.staffPublishVersion({ questionId: 'not-a-uuid', versionId: 'also-bad' }, deps),
      ).rejects.toMatchObject({ code: 'FORBIDDEN' });
      expect(h.calls).toEqual([]);
    });
  });

  describe('C. authorized + invalid input → VALIDATION_FAILED, no transaction', () => {
    it('change-type: EDITOR + bad UUID is VALIDATION_FAILED, no transaction', async () => {
      await expect(
        boundary.staffChangeQuestionType({ questionId: 'not-a-uuid', nextType: 'CQ' }, deps),
      ).rejects.toMatchObject({ code: 'VALIDATION_FAILED' });
      // Authorization passed, then validation rejected — before any lock/write.
      expect(h.calls).toEqual([]);
    });

    it('change-type: EDITOR + bad enum is VALIDATION_FAILED, no transaction', async () => {
      await expect(
        boundary.staffChangeQuestionType(
          { questionId: QUESTION_ID, nextType: 'BOGUS' as never },
          deps,
        ),
      ).rejects.toMatchObject({ code: 'VALIDATION_FAILED' });
      expect(h.calls).toEqual([]);
    });

    it('publish: MODERATOR + bad versionId is VALIDATION_FAILED, no transaction', async () => {
      h.state.profile = { isActive: true, roles: [{ role: AppRole.MODERATOR }] };
      await expect(
        boundary.staffPublishVersion({ questionId: QUESTION_ID, versionId: 'not-a-uuid' }, deps),
      ).rejects.toMatchObject({ code: 'VALIDATION_FAILED' });
      expect(h.calls).toEqual([]);
    });
  });

  describe('D. authorized + valid input → the domain proceeds', () => {
    it('change-type: EDITOR + valid input writes and returns the new type', async () => {
      await expect(
        boundary.staffChangeQuestionType({ questionId: QUESTION_ID, nextType: 'CQ' }, deps),
      ).resolves.toMatchObject({ questionId: QUESTION_ID, previousType: 'MCQ', type: 'CQ' });
      expect(h.calls).toEqual(['begin', 'lock', 'read', 'write', 'audit']);
    });

    it('publish: MODERATOR + valid UUIDs opens the transaction (validation passed)', async () => {
      h.state.profile = { isActive: true, roles: [{ role: AppRole.MODERATOR }] };
      // The draft is incomplete, so the publish gate refuses — but crucially
      // NOT with VALIDATION_FAILED. Reaching the gate proves validation passed
      // and the domain executed. (Full publish success is proven against real
      // PostgreSQL in the integration suite.)
      const error = await boundary
        .staffPublishVersion({ questionId: QUESTION_ID, versionId: VERSION_ID }, deps)
        .catch((e: unknown) => e);
      expect(error).toBeInstanceOf(Error);
      expect((error as { code?: string }).code).not.toBe('VALIDATION_FAILED');
      expect(h.calls).toContain('begin');
    });
  });
});
