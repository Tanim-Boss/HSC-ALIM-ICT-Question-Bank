/**
 * Phase 04J — Stage D/E inside `staff-write-boundary`.
 *
 * The approved contract for the actor limiter:
 *   1. after exactly ONE successful `requireActor()`;
 *   2. before the domain operation;
 *   3. keyed on the VERIFIED actor id;
 *   4. with a SERVER-OWNED action class;
 *   5. uniformly across all eight entry points.
 *
 * These tests drive the real boundary with only the external edges (`@/lib/auth/session`,
 * `@/lib/db` and the domain services) mocked, and inject a deterministic limiter
 * as the boundary's own dependency. Authorization still runs inside the service
 * mocks through the real `authorize()`, so a STUDENT is still refused by the
 * domain — the limiter answers "how much", never "whether".
 */

import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('server-only', () => ({}));

const SESSION_USER_ID = '6f1c2b8e-4a3d-4e5f-9a7b-1c2d3e4f5a6b';
const SPOOFED_USER_ID = 'ffffffff-ffff-4fff-8fff-ffffffffffff';

type LimiterState = {
  decision: { outcome: 'allowed' } | { outcome: 'denied'; retryAfterSeconds?: number };
  throws: unknown;
};

const h = vi.hoisted(() => {
  const state = {
    sessionUser: null as {
      id: string;
      email?: string | null;
      user_metadata?: Record<string, unknown>;
    } | null,
    profile: null as { isActive: boolean; roles: { role: string }[] } | null,
    limiter: { decision: { outcome: 'allowed' }, throws: null } as LimiterState,
    /** Ordered evidence: 'limit' or 'service:<name>'. */
    events: [] as string[],
    /** Every key the limiter was asked about. */
    keys: [] as string[],
    /** Every domain service call: [name, actorId, input]. */
    serviceCalls: [] as [string, string, unknown][],
    serviceErrors: {} as Record<string, unknown>,
  };

  const counts = {
    getUser: 0,
    profileFindUnique: 0,
  };

  const result = (name: string) => ({
    questionId: '0c000000-0000-4000-8000-000000000001',
    versionId: '1a000000-0000-4000-8000-000000000007',
    versionNumber: 1,
    service: name,
  });

  function authorizedServiceMock(name: string, action: string) {
    return vi.fn(async (actor: { userId: string; roles: ReadonlySet<string> }, input: unknown) => {
      const { authorize } = await import('@/server/auth/authorize');
      // The real authorization decision, exactly as the real service makes it.
      authorize(actor as unknown as Parameters<typeof authorize>[0], action);

      state.events.push(`service:${name}`);
      state.serviceCalls.push([name, actor.userId, input]);
      if (state.serviceErrors[name] !== undefined) throw state.serviceErrors[name];
      return result(name);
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
      findUnique: vi.fn(() => {
        counts.profileFindUnique += 1;
        return Promise.resolve(state.profile);
      }),
    },
  };

  function reset() {
    state.sessionUser = {
      id: SESSION_USER_ID,
      email: 'editor@ictatlas.example',
      user_metadata: { full_name: 'Editor' },
    };
    state.profile = {
      isActive: true,
      roles: [{ role: 'STUDENT' }, { role: 'EDITOR' }, { role: 'MODERATOR' }],
    };
    state.limiter = { decision: { outcome: 'allowed' }, throws: null };
    state.events.length = 0;
    state.keys.length = 0;
    state.serviceCalls.length = 0;
    state.serviceErrors = {};
    counts.getUser = 0;
    counts.profileFindUnique = 0;
    for (const mock of Object.values(services)) mock.mockClear();
    db.profile.findUnique.mockClear();
  }

  return { state, counts, services, db, reset };
});

vi.mock('@/lib/auth/session', () => ({
  getUser: () => {
    h.counts.getUser += 1;
    return Promise.resolve(h.state.sessionUser);
  },
  isAuthenticated: () => Promise.resolve(h.state.sessionUser !== null),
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

import {
  FAIL_CLOSED_STAFF_WRITE_DEPENDENCIES,
  staffArchiveQuestion,
  staffArchiveVersion,
  staffChangeQuestionType,
  staffCreateQuestion,
  staffCreateRevision,
  staffPublishVersion,
  staffSaveDraft,
  staffVerifyAnswerKey,
  type StaffWriteDependencies,
} from '@/server/questions/staff-write-boundary';
import { DomainError } from '@/server/shared/errors';
import type { RateLimitAttempt, RateLimitDecision } from '@/server/shared/rate-limit';

/** One deterministic limiter per test, injected as the boundary's dependency. */
const limiter: StaffWriteDependencies = {
  limiter: {
    async consume(attempt: RateLimitAttempt): Promise<RateLimitDecision> {
      h.state.events.push('limit');
      h.state.keys.push(attempt.key);
      if (h.state.limiter.throws !== null) throw h.state.limiter.throws;
      return h.state.limiter.decision;
    },
  },
};

interface OperationCase {
  readonly name: string;
  readonly action: string;
  readonly run: (dependencies?: StaffWriteDependencies) => Promise<unknown>;
}

const OPERATIONS: readonly OperationCase[] = [
  {
    name: 'createQuestion',
    action: 'question.create',
    run: (deps) => staffCreateQuestion({} as never, deps),
  },
  {
    name: 'saveDraft',
    action: 'question.edit_draft',
    run: (deps) => staffSaveDraft({} as never, deps),
  },
  {
    name: 'createRevision',
    action: 'question.edit_draft',
    run: (deps) => staffCreateRevision({} as never, deps),
  },
  {
    name: 'verifyAnswerKey',
    action: 'answer_key.verify',
    run: (deps) => staffVerifyAnswerKey({} as never, deps),
  },
  {
    name: 'archiveVersion',
    action: 'question.archive',
    run: (deps) => staffArchiveVersion({} as never, deps),
  },
  {
    name: 'archiveQuestion',
    action: 'question.archive',
    run: (deps) => staffArchiveQuestion({} as never, deps),
  },
  {
    name: 'changeQuestionType',
    action: 'question.change_type',
    run: (deps) => staffChangeQuestionType({} as never, deps),
  },
  {
    name: 'publishVersion',
    action: 'question.publish',
    run: (deps) => staffPublishVersion({} as never, deps),
  },
];

beforeEach(() => h.reset());

describe('Phase 04J — Stage D: identity before the limiter', () => {
  it('refuses an unauthenticated caller with UNAUTHENTICATED and never consults the limiter', async () => {
    h.state.sessionUser = null;

    await expect(staffCreateQuestion({} as never, limiter)).rejects.toMatchObject({
      code: 'UNAUTHENTICATED',
    });

    expect(h.state.keys).toHaveLength(0);
    expect(h.state.serviceCalls).toHaveLength(0);
  });

  it('refuses a deactivated profile with INACTIVE and never consults the limiter', async () => {
    h.state.profile = { isActive: false, roles: [{ role: 'EDITOR' }] };

    await expect(staffCreateQuestion({} as never, limiter)).rejects.toMatchObject({
      code: 'INACTIVE',
    });

    expect(h.state.keys).toHaveLength(0);
    expect(h.state.serviceCalls).toHaveLength(0);
  });

  it('resolves identity exactly once for an allowed write', async () => {
    await staffCreateQuestion({} as never, limiter);

    expect(h.counts.getUser).toBe(1);
    expect(h.counts.profileFindUnique).toBe(1);
    expect(h.state.keys).toHaveLength(1);
  });

  it('resolves identity exactly once for a denied write', async () => {
    h.state.limiter.decision = { outcome: 'denied', retryAfterSeconds: 30 };

    await expect(staffCreateQuestion({} as never, limiter)).rejects.toMatchObject({
      code: 'RATE_LIMITED',
    });

    expect(h.counts.getUser).toBe(1);
    expect(h.counts.profileFindUnique).toBe(1);
    expect(h.state.serviceCalls).toHaveLength(0);
  });
});

describe('Phase 04J — Stage E: actor limiter decisions', () => {
  it('allows an authorized staff write and delegates to the domain service', async () => {
    const result = (await staffCreateQuestion({} as never, limiter)) as unknown as {
      service: string;
    };
    expect(result.service).toBe('createQuestion');
    expect(h.state.serviceCalls).toHaveLength(1);
  });

  it('denies with RATE_LIMITED / 429 semantics and never enters the domain', async () => {
    h.state.limiter.decision = { outcome: 'denied', retryAfterSeconds: 45 };

    const failure = await staffCreateQuestion({} as never, limiter).then(
      () => {
        throw new Error('expected rejection');
      },
      (error: unknown) => error,
    );

    expect(failure).toBeInstanceOf(DomainError);
    expect(failure).toMatchObject({ code: 'RATE_LIMITED', retryAfterSeconds: 45 });
    expect(h.state.serviceCalls).toHaveLength(0);
  });

  it('omits the retry duration when the limiter supplies none', async () => {
    h.state.limiter.decision = { outcome: 'denied' };

    await expect(staffCreateQuestion({} as never, limiter)).rejects.toMatchObject({
      code: 'RATE_LIMITED',
      retryAfterSeconds: undefined,
    });
  });

  it('fails closed with RATE_LIMIT_UNAVAILABLE when the limiter throws', async () => {
    h.state.limiter.throws = new Error('redis://user:secret@cache.internal unreachable');

    const failure = await staffCreateQuestion({} as never, limiter).then(
      () => {
        throw new Error('expected rejection');
      },
      (error: unknown) => error,
    );

    expect(failure).toBeInstanceOf(DomainError);
    expect(failure).toMatchObject({ code: 'RATE_LIMIT_UNAVAILABLE' });
    expect((failure as Error).message).not.toMatch(/redis|secret|cache\.internal/);
    expect(h.state.serviceCalls).toHaveLength(0);
  });

  it('fails closed when no limiter is composed (the default dependency set)', async () => {
    await expect(staffCreateQuestion({} as never)).rejects.toMatchObject({
      code: 'RATE_LIMIT_UNAVAILABLE',
    });
    expect(h.state.serviceCalls).toHaveLength(0);
    expect(FAIL_CLOSED_STAFF_WRITE_DEPENDENCIES.limiter).toBeUndefined();
  });
});

describe('Phase 04J — Stage E: uniform enforcement across all eight entry points', () => {
  it.each(OPERATIONS)('$name keys on the verified actor and $action', async (operation) => {
    await operation.run(limiter);

    expect(h.state.keys).toEqual([`actor:${SESSION_USER_ID}:${operation.action}`]);
    expect(h.state.serviceCalls).toHaveLength(1);
    expect(h.state.serviceCalls[0]?.[0]).toBe(operation.name);
    expect(h.state.serviceCalls[0]?.[1]).toBe(SESSION_USER_ID);
  });

  it.each(OPERATIONS)('$name refuses when the actor limiter denies', async (operation) => {
    h.state.limiter.decision = { outcome: 'denied' };

    await expect(operation.run(limiter)).rejects.toMatchObject({ code: 'RATE_LIMITED' });
    expect(h.state.serviceCalls).toHaveLength(0);
  });

  it.each(OPERATIONS)(
    '$name fails closed when the actor limiter is unavailable',
    async (operation) => {
      await expect(operation.run()).rejects.toMatchObject({ code: 'RATE_LIMIT_UNAVAILABLE' });
      expect(h.state.serviceCalls).toHaveLength(0);
    },
  );

  it.each(OPERATIONS)('$name consults the limiter before the domain service', async (operation) => {
    await operation.run(limiter);
    expect(h.state.events).toEqual(['limit', `service:${operation.name}`]);
  });
});

describe('Phase 04J — Stage E: the key cannot come from the request', () => {
  it('ignores actor id, role, action class and rate-limit key in the input', async () => {
    const spoofed = {
      actorId: SPOOFED_USER_ID,
      userId: SPOOFED_USER_ID,
      role: 'SUPER_ADMIN',
      roles: ['SUPER_ADMIN'],
      action: 'question.publish',
      actionClass: 'question.publish',
      rateLimitKey: `actor:${SPOOFED_USER_ID}:question.publish`,
    };

    await staffCreateQuestion(spoofed as never, limiter);

    expect(h.state.keys).toEqual([`actor:${SESSION_USER_ID}:question.create`]);
    expect(JSON.stringify(h.state.keys)).not.toContain(SPOOFED_USER_ID);
  });
});

describe('Phase 04J — authorization and separation of duties are unchanged', () => {
  it('still refuses a STUDENT with FORBIDDEN after the limiter allows', async () => {
    h.state.profile = { isActive: true, roles: [{ role: 'STUDENT' }] };

    await expect(staffCreateQuestion({} as never, limiter)).rejects.toMatchObject({
      code: 'FORBIDDEN',
    });

    // The limiter ran (it decides "how much", not "whether") and the domain
    // service made the authorization decision.
    expect(h.state.keys).toHaveLength(1);
    expect(h.state.events).toEqual(['limit']);
  });

  it('preserves a separation-of-duties FORBIDDEN raised by the domain service', async () => {
    h.state.serviceErrors.publishVersion = new DomainError({
      code: 'FORBIDDEN',
      message: 'You cannot publish a version you last edited.',
    });

    await expect(staffPublishVersion({} as never, limiter)).rejects.toMatchObject({
      code: 'FORBIDDEN',
    });
    expect(h.state.keys).toEqual([`actor:${SESSION_USER_ID}:question.publish`]);
  });

  it('preserves domain errors unchanged after the limiter has allowed', async () => {
    h.state.serviceErrors.saveDraft = new DomainError({
      code: 'CONFLICT',
      message: 'Stale.',
      field: 'expectedUpdatedAt',
    });

    await expect(staffSaveDraft({} as never, limiter)).rejects.toMatchObject({
      code: 'CONFLICT',
      field: 'expectedUpdatedAt',
    });
  });
});

describe('Phase 04J — the audit correlation id is server-generated', () => {
  it('replaces a caller-supplied requestId with a server-generated UUID', async () => {
    await staffCreateQuestion({ requestId: 'attacker-chosen-correlation' } as never, limiter);

    const input = h.state.serviceCalls[0]?.[2] as { requestId?: unknown };
    expect(input.requestId).toEqual(expect.any(String));
    expect(input.requestId).not.toBe('attacker-chosen-correlation');
    expect(String(input.requestId)).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/,
    );
  });

  it('uses a different id for each call', async () => {
    await staffCreateQuestion({} as never, limiter);
    await staffCreateQuestion({} as never, limiter);

    const first = (h.state.serviceCalls[0]?.[2] as { requestId?: unknown }).requestId;
    const second = (h.state.serviceCalls[1]?.[2] as { requestId?: unknown }).requestId;
    expect(first).not.toBe(second);
  });

  it('leaves the rest of the input untouched', async () => {
    const input = { questionId: '0c000000-0000-4000-8000-000000000001', nextType: 'CQ' };
    await staffChangeQuestionType(input as never, limiter);

    expect(h.state.serviceCalls[0]?.[2]).toMatchObject({
      questionId: input.questionId,
      nextType: 'CQ',
      requestId: expect.any(String),
    });
  });
});
