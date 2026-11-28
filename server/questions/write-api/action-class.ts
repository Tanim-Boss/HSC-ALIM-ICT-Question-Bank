/**
 * The server-owned operation → declared-action mapping, and the two limiter keys
 * (Phase 04J, P11 / SW-6.1a).
 *
 * EIGHT ENTRY POINTS, SIX DECLARED ACTIONS — ON PURPOSE
 * -----------------------------------------------------
 * The staff write boundary exposes eight entry points, and the permission matrix
 * declares six actions for them:
 *
 *   createQuestion        → question.create
 *   saveDraft             → question.edit_draft
 *   createRevision        → question.edit_draft      (shares the drafting budget)
 *   verifyAnswerKey       → answer_key.verify
 *   archiveVersion        → question.archive
 *   archiveQuestion       → question.archive         (shares the archive budget)
 *   changeQuestionType    → question.change_type
 *   publishVersion        → question.publish
 *
 * The approved rate-limit granularity is **per declared action class**, not per
 * URL or endpoint. That is why `saveDraft` and `createRevision` spend one
 * `question.edit_draft` budget and both archive operations spend one
 * `question.archive` budget: a whole drafting workload is one workload.
 *
 * WHY THE ACTION COMES FROM HERE
 * ------------------------------
 * The action component is the SAME vocabulary `authorize()` uses
 * (`server/auth/permissions.ts`). One exported constant means the limiter and the
 * authorization decision can never disagree about which operation is being
 * performed, and a new entry point cannot quietly acquire a different key. The
 * mapping is a committed diff a reviewer sees; it is not derived from the URL,
 * the request path, a header, a body field or anything else the client controls.
 *
 * Pure and dependency-free (a type-only import of `Action`), so it is
 * unit-testable and importable by both the boundary and the transport.
 */

import type { Action } from '@/server/auth/permissions';

/** The eight write entry points, named as the boundary exports them. */
export const STAFF_WRITE_OPERATIONS = [
  'createQuestion',
  'saveDraft',
  'createRevision',
  'verifyAnswerKey',
  'archiveVersion',
  'archiveQuestion',
  'changeQuestionType',
  'publishVersion',
] as const;

export type StaffWriteOperation = (typeof STAFF_WRITE_OPERATIONS)[number];

/**
 * The single mapping. `satisfies` makes a missing or misspelled operation a
 * compile error, and constraining the values to `Action` makes an action that is
 * not in the permission matrix a compile error too.
 */
export const STAFF_WRITE_ACTION_CLASS = {
  createQuestion: 'question.create',
  saveDraft: 'question.edit_draft',
  createRevision: 'question.edit_draft',
  verifyAnswerKey: 'answer_key.verify',
  archiveVersion: 'question.archive',
  archiveQuestion: 'question.archive',
  changeQuestionType: 'question.change_type',
  publishVersion: 'question.publish',
} as const satisfies Record<StaffWriteOperation, Action>;

/**
 * The six distinct action classes the eight entry points map onto. Exported so a
 * test can pin the cardinality and so a future adapter can size its keyspace
 * from the policy rather than from a route list.
 */
export const STAFF_WRITE_ACTION_CLASSES = [
  'question.create',
  'question.edit_draft',
  'question.change_type',
  'question.publish',
  'question.archive',
  'answer_key.verify',
] as const satisfies readonly Action[];

/** The declared action for one operation. Total by construction. */
export function actionClassFor(operation: StaffWriteOperation): Action {
  return STAFF_WRITE_ACTION_CLASS[operation];
}

/**
 * Stage E key: the VERIFIED actor id (from `requireActor()`) plus the declared
 * action class. Neither component is caller-controllable, and neither is a role,
 * a permission, a route id or a raw URL.
 */
export function actorRateLimitKey(actorId: string, action: Action): string {
  return `actor:${actorId}:${action}`;
}

/**
 * Stage B key: the trusted-proxy-derived client address. Composed here so both
 * keyspaces are written by the same module and cannot drift into different
 * shapes.
 */
export function ipRateLimitKey(ip: string): string {
  return `ip:${ip}`;
}
