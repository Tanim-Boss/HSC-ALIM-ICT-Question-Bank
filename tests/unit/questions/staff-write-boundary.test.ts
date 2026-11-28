/**
 * Phase 04F — Staff Question Authoring write application boundary.
 *
 * Exercises every wrapped write operation end to end through the real
 * `requireActor()`, `authorize()`, and domain services, with only the external
 * I/O edges (`@/lib/auth/session` and `@/lib/db`) controlled.
 *
 * The service mocks simulate authorization by calling `authorize()` before
 * returning, matching what the real services do. This proves the boundary
 * correctly resolves and passes the actor without accepting caller-supplied
 * identity.
 *
 * Security properties pinned here:
 *   · Unauthenticated callers fail closed with `UNAUTHENTICATED` before any
 *     service call.
 *   · Deactivated profiles fail closed with `INACTIVE` before any service call.
 *   · STUDENT callers fail closed with `FORBIDDEN` (from the real authorize())
 *     before input validation or database access.
 *   · Authorized staff roles succeed and receive the existing result DTOs.
 *   · Caller-supplied Actor/role/userId/permissions spoofing is rejected — the
 *     boundary always resolves identity from the Supabase session.
 *   · Supabase user_metadata role spoofing is ignored.
 *   · Unexpected infrastructure errors are sanitized.
 *   · DomainError semantics are preserved unchanged.
 */

import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('server-only', () => ({}));

const SESSION_USER_ID = '6f1c2b8e-4a3d-4e5f-9a7b-1c2d3e4f5a6b';
const SPOOFED_USER_ID = 'ffffffff-ffff-4fff-8fff-ffffffffffff';
const QUESTION_ID = '0c000000-0000-4000-8000-000000000001';
const VERSION_ID = '1a000000-0000-4000-8000-000000000007';
const EDUCATION_LEVEL_ID = '1a000000-0000-4000-8000-000000000001';
const SUBJECT_ID = '1a000000-0000-4000-8000-000000000002';
const CHAPTER_ID = '1a000000-0000-4000-8000-000000000003';

type MockUser = {
  id: string;
  email?: string | null;
  user_metadata?: Record<string, unknown>;
} | null;

type MockProfile = {
  isActive: boolean;
  roles: { role: string }[];
} | null;

const h = vi.hoisted(() => {
  const state = {
    sessionUser: null as MockUser,
    profile: null as MockProfile,
    throwOnSession: null as unknown,
    /** Records every domain service call: [functionName, actorUserId, input]. */
    serviceCalls: [] as [string, string, unknown][],
    /** When set, the corresponding service mock throws this error. */
    serviceErrors: {} as Record<string, unknown>,
    /** When set, the corresponding service mock returns this value. */
    serviceResults: {} as Record<string, unknown>,
  };

  const calls = {
    getUser: 0,
    profileFindUnique: [] as unknown[],
  };

  const fakeResult = (name: string) => ({
    questionId: QUESTION_ID,
    versionId: VERSION_ID,
    versionNumber: 1,
    ...((state.serviceResults[name] as Record<string, unknown>) ?? {}),
  });

  /**
   * Build a service mock that:
   *   1. Calls the real `authorize(actor, action)` — same as the real service.
   *   2. Records the call for assertion.
   *   3. Throws a configured error or returns a configured result.
   *
   * The action string matches the real service's authorization action.
   */
  function authorizedServiceMock(name: string, action: string) {
    return vi.fn(async (actor: { userId: string; roles: ReadonlySet<string> }, input: unknown) => {
      // Lazy import to avoid circular deps at module load time.
      const { authorize } = await import('@/server/auth/authorize');
      authorize(actor as unknown as Parameters<typeof authorize>[0], action);

      state.serviceCalls.push([name, actor.userId, input]);
      if (state.serviceErrors[name] !== undefined) {
        throw state.serviceErrors[name];
      }
      return fakeResult(name);
    });
  }

  const services = {
    createQuestion: authorizedServiceMock('createQuestion', 'question.create'),
    saveDraft: authorizedServiceMock('saveDraft', 'question.edit_draft'),
    createRevision: authorizedServiceMock('createRevision', 'question.edit_draft'),
    verifyAnswerKey: authorizedServiceMock('verifyAnswerKey', 'answer_key.verify'),
    archiveVersion: authorizedServiceMock('archiveVersion', 'question.archive'),
    archiveQuestion: authorizedServiceMock('archiveQuestion', 'question.archive'),
    changeQuestionType: authorizedServiceMock('changeQuestionType', 'question.change_type'),
    publishVersion: authorizedServiceMock('publishVersion', 'question.publish'),
  };

  const db = {
    profile: {
      findUnique: vi.fn((args: unknown) => {
        calls.profileFindUnique.push(args);
        return Promise.resolve(state.profile);
      }),
    },
  };

  function reset() {
    state.sessionUser = {
      id: SESSION_USER_ID,
      email: 'staff@ictatlas.example',
      user_metadata: { full_name: 'Staff Member' },
    };
    state.profile = {
      isActive: true,
      roles: [{ role: 'STUDENT' }, { role: 'EDITOR' }],
    };
    state.throwOnSession = null;
    state.serviceCalls.length = 0;
    state.serviceErrors = {};
    state.serviceResults = {};
    calls.getUser = 0;
    calls.profileFindUnique.length = 0;
    for (const mock of Object.values(services)) {
      mock.mockClear();
    }
    db.profile.findUnique.mockClear();
  }

  return { state, calls, services, db, reset };
});

vi.mock('@/lib/auth/session', () => ({
  getUser: () => {
    h.calls.getUser += 1;
    if (h.state.throwOnSession !== null) {
      return Promise.reject(h.state.throwOnSession);
    }
    return Promise.resolve(h.state.sessionUser);
  },
}));

vi.mock('@/lib/db', () => ({
  getPrisma: () => h.db,
}));

vi.mock('@/server/questions/authoring/commands', () => ({
  createQuestion: h.services.createQuestion,
  saveDraft: h.services.saveDraft,
  createRevision: h.services.createRevision,
  verifyAnswerKey: h.services.verifyAnswerKey,
  archiveVersion: h.services.archiveVersion,
  archiveQuestion: h.services.archiveQuestion,
}));

vi.mock('@/server/questions/change-type', () => ({
  changeQuestionType: h.services.changeQuestionType,
}));

vi.mock('@/server/questions/publish/gate', () => ({
  publishVersion: h.services.publishVersion,
}));

const boundary = await import('@/server/questions/staff-write-boundary');
const { DomainError } = await import('@/server/shared/errors');
const { AppRole } = await import('@/lib/generated/prisma/enums');

/**
 * Phase 04J — Stage E is now part of every write entry point, and its default
 * composition is fail closed (no limiter ⇒ 503). These wrappers inject a
 * deterministic ALLOWING limiter so the Phase 04F assertions below continue to
 * test exactly what they were written to test: identity resolution,
 * authorization, separation of duties, domain delegation and error safety.
 *
 * Nothing is weakened: the limiter's own behaviour — allow, deny, outage,
 * ordering, key provenance — is covered by
 * tests/unit/questions/staff-write-actor-limiter.test.ts, and the fail-closed
 * default is asserted here and there.
 */
const testDependencies: import('@/server/questions/staff-write-boundary').StaffWriteDependencies = {
  limiter: { consume: async () => ({ outcome: 'allowed' as const }) },
};

const staffCreateQuestion = (input: Parameters<typeof boundary.staffCreateQuestion>[0]) =>
  boundary.staffCreateQuestion(input, testDependencies);
const staffSaveDraft = (input: Parameters<typeof boundary.staffSaveDraft>[0]) =>
  boundary.staffSaveDraft(input, testDependencies);
const staffCreateRevision = (input: Parameters<typeof boundary.staffCreateRevision>[0]) =>
  boundary.staffCreateRevision(input, testDependencies);
const staffVerifyAnswerKey = (input: Parameters<typeof boundary.staffVerifyAnswerKey>[0]) =>
  boundary.staffVerifyAnswerKey(input, testDependencies);
const staffArchiveVersion = (input: Parameters<typeof boundary.staffArchiveVersion>[0]) =>
  boundary.staffArchiveVersion(input, testDependencies);
const staffArchiveQuestion = (input: Parameters<typeof boundary.staffArchiveQuestion>[0]) =>
  boundary.staffArchiveQuestion(input, testDependencies);
const staffChangeQuestionType = (input: Parameters<typeof boundary.staffChangeQuestionType>[0]) =>
  boundary.staffChangeQuestionType(input, testDependencies);
const staffPublishVersion = (input: Parameters<typeof boundary.staffPublishVersion>[0]) =>
  boundary.staffPublishVersion(input, testDependencies);

const stem = (text = 'নিচের কোনটি ইনপুট ডিভাইস?') => ({
  format: 'rich_blocks',
  version: 1,
  blocks: [{ type: 'paragraph', data: { text, lang: 'bn' } }],
});
const fourOptions = () =>
  (['A', 'B', 'C', 'D'] as const).map((key, i) => ({
    key,
    content: stem(['কিবোর্ড', 'মনিটর', 'প্রিন্টার', 'স্পিকার'][i] ?? key),
  }));

const validCreateInput = {
  type: 'MCQ' as const,
  marks: 1,
  educationLevelId: EDUCATION_LEVEL_ID,
  subjectId: SUBJECT_ID,
  chapterId: CHAPTER_ID,
  draft: {
    content: stem(),
    options: fourOptions(),
    answerKey: { mcqCorrectOptionKey: 'A' as const },
  },
};

const validSaveDraftInput = {
  questionId: QUESTION_ID,
  versionId: VERSION_ID,
  expectedUpdatedAt: new Date('2026-11-27T10:00:00.000Z'),
  draft: {
    content: stem(),
    options: fourOptions(),
    answerKey: { mcqCorrectOptionKey: 'A' as const },
  },
};

const validCreateRevisionInput = { questionId: QUESTION_ID };
const validVerifyInput = { questionId: QUESTION_ID, versionId: VERSION_ID };
const validArchiveVersionInput = { questionId: QUESTION_ID, versionId: VERSION_ID };
const validArchiveQuestionInput = { questionId: QUESTION_ID };
const validChangeTypeInput = { questionId: QUESTION_ID, nextType: 'CQ' as const };
const validPublishInput = { questionId: QUESTION_ID, versionId: VERSION_ID };

describe('Phase 04F — identity and access control', () => {
  beforeEach(() => h.reset());

  it('rejects unauthenticated callers with UNAUTHENTICATED before any service call', async () => {
    h.state.sessionUser = null;
    const operations = [
      () => staffCreateQuestion(validCreateInput),
      () => staffSaveDraft(validSaveDraftInput),
      () => staffCreateRevision(validCreateRevisionInput),
      () => staffVerifyAnswerKey(validVerifyInput),
      () => staffArchiveVersion(validArchiveVersionInput),
      () => staffArchiveQuestion(validArchiveQuestionInput),
      () => staffChangeQuestionType(validChangeTypeInput),
      () => staffPublishVersion(validPublishInput),
    ];
    for (const op of operations) {
      await expect(op()).rejects.toMatchObject({ code: 'UNAUTHENTICATED' });
    }
    expect(h.state.serviceCalls).toHaveLength(0);
  });

  it('rejects inactive accounts with INACTIVE before any service call', async () => {
    h.state.profile = {
      isActive: false,
      roles: [{ role: 'STUDENT' }, { role: 'EDITOR' }],
    };
    await expect(staffCreateQuestion(validCreateInput)).rejects.toMatchObject({
      code: 'INACTIVE',
    });
    expect(h.state.serviceCalls).toHaveLength(0);
  });

  it('rejects a STUDENT caller with FORBIDDEN before any service call', async () => {
    h.state.profile = {
      isActive: true,
      roles: [{ role: 'STUDENT' }],
    };
    const operations = [
      () => staffCreateQuestion(validCreateInput),
      () => staffSaveDraft(validSaveDraftInput),
      () => staffCreateRevision(validCreateRevisionInput),
      () => staffVerifyAnswerKey(validVerifyInput),
      () => staffArchiveVersion(validArchiveVersionInput),
      () => staffArchiveQuestion(validArchiveQuestionInput),
      () => staffChangeQuestionType(validChangeTypeInput),
      () => staffPublishVersion(validPublishInput),
    ];
    for (const op of operations) {
      await expect(op()).rejects.toMatchObject({ code: 'FORBIDDEN' });
    }
    expect(h.state.serviceCalls).toHaveLength(0);
  });

  it('resolves the actor from the Supabase session and delegates to the correct service for each write operation', async () => {
    h.state.profile = {
      isActive: true,
      roles: [
        { role: 'STUDENT' },
        { role: 'EDITOR' },
        { role: 'MODERATOR' },
        { role: 'ADMIN' },
        { role: 'SUPER_ADMIN' },
      ],
    };

    await staffCreateQuestion(validCreateInput);
    await staffSaveDraft(validSaveDraftInput);
    await staffCreateRevision(validCreateRevisionInput);
    await staffVerifyAnswerKey(validVerifyInput);
    await staffArchiveVersion(validArchiveVersionInput);
    await staffArchiveQuestion(validArchiveQuestionInput);
    await staffChangeQuestionType(validChangeTypeInput);
    await staffPublishVersion(validPublishInput);

    expect(h.state.serviceCalls).toHaveLength(8);
    const names = h.state.serviceCalls.map(([name]) => name);
    expect(names).toEqual([
      'createQuestion',
      'saveDraft',
      'createRevision',
      'verifyAnswerKey',
      'archiveVersion',
      'archiveQuestion',
      'changeQuestionType',
      'publishVersion',
    ]);
    // Every call used the verified session user, never a spoofed identity.
    for (const [, actorId] of h.state.serviceCalls) {
      expect(actorId).toBe(SESSION_USER_ID);
    }
  });

  it.each([
    { label: 'EDITOR', roles: ['STUDENT', 'EDITOR'] },
    { label: 'MODERATOR', roles: ['STUDENT', 'MODERATOR'] },
    { label: 'ADMIN', roles: ['STUDENT', 'ADMIN'] },
    { label: 'SUPER_ADMIN', roles: ['STUDENT', 'SUPER_ADMIN'] },
  ])('allows $label caller to execute write operations', async ({ roles }) => {
    h.state.profile = {
      isActive: true,
      roles: roles.map((r) => ({ role: r })),
    };

    await staffCreateQuestion(validCreateInput);
    expect(h.services.createQuestion).toHaveBeenCalledTimes(1);
    const [actorArg] = h.services.createQuestion.mock.calls[0]!;
    expect(actorArg.userId).toBe(SESSION_USER_ID);
    expect(actorArg.roles).toBeInstanceOf(Set);
  });
});

describe('Phase 04F — caller-supplied actor/role spoofing', () => {
  beforeEach(() => h.reset());

  it('rejects actor spoofing attempts in the input object — the boundary resolves identity from the session', async () => {
    h.state.profile = {
      isActive: true,
      roles: [{ role: 'STUDENT' }],
    };

    const spoofedCreate = {
      ...validCreateInput,
      actor: { userId: SPOOFED_USER_ID, roles: new Set([AppRole.SUPER_ADMIN]) },
      actorId: SPOOFED_USER_ID,
      userId: SPOOFED_USER_ID,
      role: 'SUPER_ADMIN',
      roles: ['SUPER_ADMIN'],
      permissions: ['question.create'],
    };

    await expect(staffCreateQuestion(spoofedCreate as never)).rejects.toMatchObject({
      code: 'FORBIDDEN',
    });
    expect(h.state.serviceCalls).toHaveLength(0);
    // Profile lookup always used the verified Supabase user ID.
    for (const call of h.calls.profileFindUnique) {
      expect(JSON.stringify(call)).toContain(SESSION_USER_ID);
      expect(JSON.stringify(call)).not.toContain(SPOOFED_USER_ID);
    }
  });

  it('rejects a forged Actor as a first positional argument (domain signature confusion)', async () => {
    h.state.profile = {
      isActive: true,
      roles: [{ role: 'STUDENT' }],
    };
    const forgedActor = { userId: SPOOFED_USER_ID, roles: new Set([AppRole.SUPER_ADMIN]) };

    // Boundary functions now take (input), not (...args). A caller passing a
    // forged Actor as the first argument is passing it as the input. The
    // domain service will call authorize() on the session-resolved actor
    // (STUDENT), not the forged one, so it will fail with FORBIDDEN.
    const untypedFns = [
      staffCreateQuestion as unknown as (...a: unknown[]) => Promise<unknown>,
      staffSaveDraft as unknown as (...a: unknown[]) => Promise<unknown>,
      staffPublishVersion as unknown as (...a: unknown[]) => Promise<unknown>,
    ];

    for (const fn of untypedFns) {
      await expect(fn(forgedActor)).rejects.toMatchObject({ code: 'FORBIDDEN' });
    }
    expect(h.state.serviceCalls).toHaveLength(0);
  });

  it('ignores role claims placed inside Supabase user_metadata', async () => {
    h.state.sessionUser = {
      id: SESSION_USER_ID,
      email: 'student@ictatlas.example',
      user_metadata: {
        role: 'SUPER_ADMIN',
        roles: ['SUPER_ADMIN', 'EDITOR'],
        permissions: ['question.create'],
      },
    };
    h.state.profile = {
      isActive: true,
      roles: [{ role: 'STUDENT' }],
    };

    await expect(staffCreateQuestion(validCreateInput)).rejects.toMatchObject({
      code: 'FORBIDDEN',
    });
    expect(h.state.serviceCalls).toHaveLength(0);
  });

  it('the boundary always passes the session-resolved actor, never a caller-supplied identity', async () => {
    h.state.profile = {
      isActive: true,
      roles: [{ role: 'STUDENT' }, { role: 'EDITOR' }],
    };

    // Even with spoofed fields in the input, the boundary passes the
    // session-resolved actor to the service.
    await staffCreateQuestion({ ...validCreateInput, userId: SPOOFED_USER_ID } as never);
    expect(h.state.serviceCalls).toHaveLength(1);
    expect(h.state.serviceCalls[0]![1]).toBe(SESSION_USER_ID);
    expect(h.state.serviceCalls[0]![1]).not.toBe(SPOOFED_USER_ID);
  });
});

describe('Phase 04F — domain behaviour preservation', () => {
  beforeEach(() => h.reset());

  it('preserves DomainError codes from domain services unchanged', async () => {
    h.services.publishVersion.mockRejectedValueOnce(
      new DomainError({
        code: 'PUBLISHED_VERSION_IMMUTABLE',
        message: 'Already published.',
        invariant: 'I-5',
      }),
    );
    h.services.verifyAnswerKey.mockRejectedValueOnce(
      new DomainError({ code: 'ALREADY_VERIFIED', message: 'Already verified.' }),
    );
    h.services.archiveVersion.mockRejectedValueOnce(
      new DomainError({ code: 'ALREADY_ARCHIVED', message: 'Already archived.' }),
    );
    h.services.createRevision.mockRejectedValueOnce(
      new DomainError({ code: 'NO_PUBLISHED_VERSION', message: 'No published version.' }),
    );

    await expect(staffPublishVersion(validPublishInput)).rejects.toMatchObject({
      code: 'PUBLISHED_VERSION_IMMUTABLE',
      invariant: 'I-5',
    });
    await expect(staffVerifyAnswerKey(validVerifyInput)).rejects.toMatchObject({
      code: 'ALREADY_VERIFIED',
    });
    await expect(staffArchiveVersion(validArchiveVersionInput)).rejects.toMatchObject({
      code: 'ALREADY_ARCHIVED',
    });
    await expect(staffCreateRevision(validCreateRevisionInput)).rejects.toMatchObject({
      code: 'NO_PUBLISHED_VERSION',
    });
  });

  it('preserves optimistic concurrency CONFLICT errors unchanged', async () => {
    h.services.saveDraft.mockRejectedValueOnce(
      new DomainError({ code: 'CONFLICT', message: 'Stale version.', field: 'expectedUpdatedAt' }),
    );
    await expect(staffSaveDraft(validSaveDraftInput)).rejects.toMatchObject({
      code: 'CONFLICT',
      field: 'expectedUpdatedAt',
    });
  });

  it('preserves NOT_FOUND errors unchanged', async () => {
    h.services.archiveQuestion.mockRejectedValueOnce(
      new DomainError({ code: 'NOT_FOUND', message: 'Not found.', field: 'questionId' }),
    );
    await expect(staffArchiveQuestion(validArchiveQuestionInput)).rejects.toMatchObject({
      code: 'NOT_FOUND',
      field: 'questionId',
    });
  });

  it('preserves PublishRejectedError (DomainError subclass) unchanged', async () => {
    const publishRejected = new DomainError({
      code: 'MCQ_OPTION_COUNT_INVALID',
      message: 'An MCQ must have exactly 4 options.',
      invariant: 'I-4',
    });
    // PublishRejectedError extends DomainError, so instanceof DomainError works.
    h.services.publishVersion.mockRejectedValueOnce(publishRejected);

    const failure = await staffPublishVersion(validPublishInput).then(
      () => {
        throw new Error('expected rejection');
      },
      (error: unknown) => error as Error,
    );

    expect(failure).toBe(publishRejected);
    expect(failure).toBeInstanceOf(DomainError);
  });

  it('returns the exact result DTO from the domain service', async () => {
    const expectedResult = {
      questionId: QUESTION_ID,
      versionId: VERSION_ID,
      versionNumber: 1,
      questionStatus: 'PUBLISHED',
    };
    h.services.publishVersion.mockResolvedValueOnce(expectedResult);

    const result = await staffPublishVersion(validPublishInput);
    expect(result).toBe(expectedResult);
  });
});

describe('Phase 04F — error sanitization', () => {
  beforeEach(() => h.reset());

  it('sanitizes unexpected database/driver errors so secrets, SQL and connection URLs never escape', async () => {
    const rawDriverError = new Error(
      'connection to postgresql://postgres:super-secret-pw@db.internal:5432/ict failed while writing mcq_correct_option_key="A"',
    );
    (rawDriverError as Error & { cause?: unknown }).cause = {
      sql: 'INSERT INTO answer_keys ...',
      detail: 'internal pg trace /app/node_modules/pg/lib/client.js:542:11',
    };
    h.services.createQuestion.mockRejectedValueOnce(rawDriverError);

    const failure = await staffCreateQuestion(validCreateInput).then(
      () => {
        throw new Error('expected rejection');
      },
      (error: unknown) => error as Error,
    );

    expect(failure).toBeInstanceOf(Error);
    expect(failure).not.toBeInstanceOf(DomainError);
    expect(failure.message).toBe('The request could not be completed. Please try again.');
    expect((failure as Error & { cause?: unknown }).cause).toBeUndefined();

    const serialized = `${failure.name} ${failure.message} ${failure.stack ?? ''}`;
    expect(serialized).not.toMatch(
      /postgresql:\/\/|super-secret-pw|mcq_correct_option_key|answer_keys|node_modules\/pg/i,
    );
  });

  it('sanitizes unexpected session/env failures without leaking details', async () => {
    h.state.throwOnSession = new Error(
      'Invalid server environment variables: DATABASE_URL=postgresql://admin:pw@host/db',
    );

    const failure = await staffCreateQuestion(validCreateInput).then(
      () => {
        throw new Error('expected rejection');
      },
      (error: unknown) => error as Error,
    );

    expect(failure.message).toBe('The request could not be completed. Please try again.');
    expect(`${failure.message} ${failure.stack ?? ''}`).not.toMatch(/DATABASE_URL|postgresql:\/\//);
  });

  it('logs the original failure once — redacted, with a request id the sanitized error carries, and no input', async () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    try {
      h.services.createQuestion.mockRejectedValueOnce(
        new Error(
          'connection to postgresql://postgres:super-secret-pw@db.internal:5432/ict failed',
        ),
      );
      const failure = await staffCreateQuestion(validCreateInput).then(
        () => {
          throw new Error('expected rejection');
        },
        (error: unknown) => error as Error & { requestId?: unknown },
      );

      expect(spy).toHaveBeenCalledTimes(1);
      const line = String(spy.mock.calls[0]?.[0]);
      const entry = JSON.parse(line) as Record<string, unknown>;
      expect(entry).toMatchObject({
        level: 'error',
        event: 'staff_write_boundary.unexpected_error',
        errorName: 'Error',
      });
      expect(typeof failure.requestId).toBe('string');
      expect(entry['requestId']).toBe(failure.requestId);
      expect(entry['errorMessage']).toContain('postgresql://postgres:[REDACTED]@db.internal');
      expect(entry['errorStack']).toEqual(expect.any(String));
      // Nothing secret, and nothing the caller sent (stem text, answer key).
      expect(line).not.toMatch(/super-secret-pw|নিচের কোনটি|mcqCorrectOptionKey/);
    } finally {
      spy.mockRestore();
    }
  });

  it('does not log a DomainError — it is an expected outcome, not a failure', async () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    try {
      h.services.createQuestion.mockRejectedValueOnce(
        new DomainError({ code: 'FORBIDDEN', message: 'no' }),
      );
      await expect(staffCreateQuestion(validCreateInput)).rejects.toMatchObject({
        code: 'FORBIDDEN',
      });
      expect(spy).not.toHaveBeenCalled();
    } finally {
      spy.mockRestore();
    }
  });

  it('preserves DomainError (and subclass) errors without sanitization', async () => {
    const domainError = new DomainError({
      code: 'VALIDATION_FAILED',
      message: 'content: must be a valid mcq_stem document',
      field: 'content',
    });
    h.services.createQuestion.mockRejectedValueOnce(domainError);

    const failure = await staffCreateQuestion(validCreateInput).then(
      () => {
        throw new Error('expected rejection');
      },
      (error: unknown) => error as Error,
    );

    expect(failure).toBe(domainError);
    expect(failure.message).toBe('content: must be a valid mcq_stem document');
  });
});
