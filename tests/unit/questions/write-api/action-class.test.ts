/**
 * Phase 04J — the server-owned operation → declared-action mapping (P11).
 *
 * The approved granularity is PER DECLARED ACTION CLASS, not per URL. With eight
 * entry points and six actions, `saveDraft`/`createRevision` share one budget and
 * `archiveVersion`/`archiveQuestion` share another. The mapping is pinned here so
 * a future entry point cannot acquire a silently different key.
 */

import { describe, expect, it } from 'vitest';

import {
  STAFF_WRITE_ACTION_CLASS,
  STAFF_WRITE_ACTION_CLASSES,
  STAFF_WRITE_OPERATIONS,
  actionClassFor,
  actorRateLimitKey,
  ipRateLimitKey,
} from '@/server/questions/write-api/action-class';
import { isKnownAction } from '@/server/auth/permissions';

const ACTOR_ID = '6f1c2b8e-4a3d-4e5f-9a7b-1c2d3e4f5a6b';

describe('Phase 04J — operation → action class', () => {
  it('maps eight entry points onto exactly six declared actions', () => {
    expect(STAFF_WRITE_OPERATIONS).toHaveLength(8);
    expect(STAFF_WRITE_ACTION_CLASSES).toHaveLength(6);

    const mapped = new Set(
      STAFF_WRITE_OPERATIONS.map((operation) => STAFF_WRITE_ACTION_CLASS[operation]),
    );
    expect(mapped.size).toBe(6);
    expect([...mapped].sort()).toEqual([...STAFF_WRITE_ACTION_CLASSES].sort());
  });

  it('uses only actions that exist in the permission matrix', () => {
    for (const action of STAFF_WRITE_ACTION_CLASSES) {
      expect(isKnownAction(action)).toBe(true);
    }
  });

  it('pins the exact mapping', () => {
    expect(STAFF_WRITE_ACTION_CLASS).toEqual({
      createQuestion: 'question.create',
      saveDraft: 'question.edit_draft',
      createRevision: 'question.edit_draft',
      verifyAnswerKey: 'answer_key.verify',
      archiveVersion: 'question.archive',
      archiveQuestion: 'question.archive',
      changeQuestionType: 'question.change_type',
      publishVersion: 'question.publish',
    });
  });

  it('shares one budget for each duplicated action class', () => {
    expect(actionClassFor('saveDraft')).toBe(actionClassFor('createRevision'));
    expect(actionClassFor('archiveVersion')).toBe(actionClassFor('archiveQuestion'));
  });

  it('never derives the action from a URL, route or request value', () => {
    // The mapping is a total function of an operation literal only; there is no
    // route table and no path segment anywhere in this module's exports.
    expect(Object.keys(STAFF_WRITE_ACTION_CLASS).sort()).toEqual(
      [...STAFF_WRITE_OPERATIONS].sort(),
    );
    for (const operation of STAFF_WRITE_OPERATIONS) {
      expect(actionClassFor(operation)).toBe(STAFF_WRITE_ACTION_CLASS[operation]);
    }
  });
});

describe('Phase 04J — limiter keys', () => {
  it('composes the actor key from the verified id and the declared action', () => {
    expect(actorRateLimitKey(ACTOR_ID, 'question.publish')).toBe(
      `actor:${ACTOR_ID}:question.publish`,
    );
  });

  it('composes the IP key from the trusted address only', () => {
    expect(ipRateLimitKey('203.0.113.9')).toBe('ip:203.0.113.9');
  });

  it('puts the two keyspaces in different namespaces', () => {
    expect(actorRateLimitKey(ACTOR_ID, 'question.create')).not.toBe(ipRateLimitKey(ACTOR_ID));
    expect(ipRateLimitKey('203.0.113.9').startsWith('ip:')).toBe(true);
    expect(actorRateLimitKey(ACTOR_ID, 'question.create').startsWith('actor:')).toBe(true);
  });
});
