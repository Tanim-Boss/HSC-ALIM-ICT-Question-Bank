import 'server-only';

/**
 * Staff Question Authoring write application boundary (Phase 04F, Stage D/E of
 * Phase 04J).
 *
 * Transport-neutral orchestration layer between the staff write transport guard
 * and the existing question-authoring write services:
 *
 *   · createQuestion         (server/questions/authoring/commands.ts)
 *   · saveDraft              (server/questions/authoring/commands.ts)
 *   · createRevision         (server/questions/authoring/commands.ts)
 *   · verifyAnswerKey        (server/questions/authoring/commands.ts)
 *   · archiveVersion         (server/questions/authoring/commands.ts)
 *   · archiveQuestion        (server/questions/authoring/commands.ts)
 *   · changeQuestionType     (server/questions/change-type.ts)
 *   · publishVersion         (server/questions/publish/gate.ts)
 *
 * Responsibilities at this boundary, in order — this ordering is the security
 * contract and it is written ONCE, in `executeStaffWrite`:
 *
 *   1. STAGE D — resolve the verified `Actor` from the server-side Supabase
 *      session via exactly ONE `requireActor()` call. Never from caller-supplied
 *      actor IDs, roles, permissions or claims.
 *   2. STAGE E — consult the injected actor limiter, keyed on that verified actor
 *      id plus the operation's DECLARED ACTION from the single server-owned
 *      mapping (`server/questions/write-api/action-class.ts`). A denial is
 *      `RATE_LIMITED` (429); an absent or failing limiter is
 *      `RATE_LIMIT_UNAVAILABLE` (503) and the domain service is never entered.
 *   3. STAGE F — delegate every domain concern (authorization, Zod validation,
 *      row locking, optimistic concurrency, separation-of-duties, transactional
 *      writes, audit events, error mapping) to the existing service without
 *      duplicating any of that logic.
 *   4. Sanitize unexpected failures so raw database errors, connection strings,
 *      stack traces or answer-key internals never cross the application
 *      boundary, while preserving `DomainError` semantics unchanged.
 *
 * WHICH COMPONENT OWNS STAGE E, AND WHY IT IS HERE
 * ------------------------------------------------
 * The actor limiter cannot live in the route handler or the transport guard: its
 * key is the actor id, which only exists after identity resolution, and identity
 * resolution already happens here — once. A guard-side Stage E would either call
 * `requireActor()` a second time (a second session round-trip and a second
 * provisioning path) or accept an actor id from the request, which is the
 * caller-supplied-identity defect. Putting the check here also makes it
 * unbypassable: every write entry point must pass through `executeStaffWrite`,
 * so a new transport cannot forget it.
 *
 * Passing Stage E grants NOTHING. Stage F's `authorize` call still runs inside
 * the domain service exactly as before, including separation of duties. The
 * limiter answers "how much", never "whether".
 *
 * DEPENDENCY INJECTION, NO HIDDEN STATE
 * -------------------------------------
 * Each entry point takes an optional second parameter carrying the composed
 * dependencies. The default is `FAIL_CLOSED_STAFF_WRITE_DEPENDENCIES` — an empty
 * object, i.e. no limiter — so an un-composed call is refused (503) rather than
 * silently allowed. There is no module-level mutable binding, no request-
 * controlled selection, and no in-memory production fallback. Production
 * composes the real adapter at the application's composition root; tests compose
 * deterministic fakes. The code in between is identical in both cases.
 *
 * REQUEST ID — ONE AUTHORITATIVE VALUE (Phase 04J B1 / SW-8)
 * ---------------------------------------------------------
 * The correlation id written to `audit_events` is the SAME value the HTTP
 * response carries in its envelope and `X-Request-Id`. It is established once at
 * the transport boundary (`server/questions/write-api/guard.ts`) and passed in
 * through `StaffWriteDependencies.requestId`; this module uses it verbatim and
 * does NOT generate a second id when it is supplied.
 *
 * A non-HTTP internal caller with no transport id of its own gets exactly ONE
 * server-generated fallback, reused for audit correlation, logging and any
 * sanitized failure. That fallback cannot create ambiguity on the HTTP path,
 * which always supplies an id. A supplied but UNUSABLE id fails closed without
 * generating a replacement — a second id for the same request would break the
 * correlation the transport already established.
 *
 * `server/questions/authoring/schemas.ts` still accepts an optional
 * caller-supplied `requestId` (existing public contract), but this boundary
 * overwrites it with the authoritative id, so a caller cannot place a value of
 * their choosing in the audit trail's correlation column.
 *
 * The domain services remain the authority for validation, authorization,
 * concurrency, transaction and audit behaviour. This boundary resolves identity,
 * enforces the actor budget and adds error safety.
 *
 * OD-17 (public API paths, HTTP methods, status mappings and wire envelopes) is
 * finalized, and the write transport's Stage A–C guard now exists
 * (`server/questions/write-api/`). Write Route Handlers remain out of scope for
 * this phase; this boundary stays transport-neutral.
 */

import { requireActor, type Actor } from '@/server/auth/actor';
import {
  archiveQuestion,
  archiveVersion,
  createQuestion,
  createRevision,
  saveDraft,
  verifyAnswerKey,
  type ArchiveResult,
  type CreateQuestionResult,
  type CreateRevisionResult,
  type SaveDraftResult,
  type VerifyAnswerKeyResult,
} from '@/server/questions/authoring/commands';
import {
  changeQuestionType,
  type ChangeQuestionTypeInput,
  type ChangeQuestionTypeResult,
} from '@/server/questions/change-type';
import {
  publishVersion,
  type PublishResult,
  type PublishVersionInput,
} from '@/server/questions/publish/gate';
import type {
  ArchiveQuestionInput,
  ArchiveVersionInput,
  CreateQuestionInput,
  CreateRevisionInput,
  SaveDraftInput,
  VerifyAnswerKeyInput,
} from '@/server/questions/authoring/schemas';
import { DomainError } from '@/server/shared/errors';
import { describeError, logger, newRequestId } from '@/server/shared/logger';
import { enforceRateLimit, type RateLimiterPort } from '@/server/shared/rate-limit';
import {
  actionClassFor,
  actorRateLimitKey,
  type StaffWriteOperation,
} from './write-api/action-class';

/* ── Re-exports ──────────────────────────────────────────────────────────── */

export type {
  ArchiveQuestionInput,
  ArchiveResult,
  ArchiveVersionInput,
  ChangeQuestionTypeInput,
  ChangeQuestionTypeResult,
  CreateQuestionInput,
  CreateQuestionResult,
  CreateRevisionInput,
  CreateRevisionResult,
  PublishResult,
  PublishVersionInput,
  SaveDraftInput,
  SaveDraftResult,
  VerifyAnswerKeyInput,
  VerifyAnswerKeyResult,
};

/* ── Dependencies ────────────────────────────────────────────────────────── */

/**
 * The actor limiter, injected. `undefined` is a valid composition and the
 * fail-closed one: the boundary then refuses every write with
 * `RATE_LIMIT_UNAVAILABLE`.
 */
export interface StaffWriteDependencies {
  readonly limiter?: RateLimiterPort;
  /**
   * The authoritative, server-generated correlation id for this request
   * (Phase 04J B1 / SW-8).
   *
   * An HTTP request gets exactly ONE id, created by the transport guard
   * (`server/questions/write-api/guard.ts`) before any stage runs. The route
   * passes that id here so the audit row and the response envelope/header carry
   * the same value. When it is supplied, this boundary MUST NOT generate
   * another one.
   *
   * `undefined` is reserved for non-HTTP internal callers (tests, future
   * background work) with no transport id of their own; those get a
   * server-generated fallback. The HTTP path always supplies a value, so the
   * fallback can never create an ambiguity there.
   *
   * This is server-owned composition state, never request input: a caller
   * cannot set it, and any `requestId` inside the input DTO is overwritten.
   *
   * An unusable supplied value fails closed before identity resolution and
   * never causes a replacement id to be generated.
   */
  readonly requestId?: string;
}

/**
 * The default dependency value has no limiter. Deliberately NOT an in-memory
 * counter and deliberately NOT permissive: an un-composed call cannot proceed.
 * HTTP composition supplies the persistent adapter only when its configuration
 * is valid; otherwise Stage E fails closed.
 */
export const FAIL_CLOSED_STAFF_WRITE_DEPENDENCIES: StaffWriteDependencies = Object.freeze({});

/* ── Boundary safety ─────────────────────────────────────────────────────── */

const SAFE_UNEXPECTED_MESSAGE = 'The request could not be completed. Please try again.';

class StaffBoundaryInternalError extends Error {
  /** Correlates this sanitized error with the server log entry for the original. */
  readonly requestId: string;

  constructor(requestId: string) {
    super(SAFE_UNEXPECTED_MESSAGE);
    this.name = 'StaffBoundaryInternalError';
    this.stack = `${this.name}: ${this.message}`;
    this.requestId = requestId;
  }
}

/** The longest correlation id the write schemas accept (and this boundary writes). */
const MAX_REQUEST_ID_LENGTH = 128;

/**
 * A server-owned composition defect detected BEFORE any work was done: the
 * boundary was called with a transport id that cannot be correlated.
 *
 * It deliberately carries NO `requestId`. Generating one here would produce a
 * SECOND correlation value for a request whose authoritative id already exists
 * (the transport's), and copying the unusable value would put caller-controlled
 * text into a correlation field. The transport's id remains the only id, and the
 * route — which owns it — logs the failure. `reason` distinguishes this from an
 * absent id, which is resolved normally, and is never serialized.
 */
class StaffBoundaryCompositionError extends Error {
  /** Which server-owned invariant was violated. Server-side only. */
  readonly reason = 'invalid_request_id' as const;

  constructor() {
    super(SAFE_UNEXPECTED_MESSAGE);
    this.name = 'StaffBoundaryCompositionError';
    this.stack = `${this.name}: ${this.message}`;
  }
}

/** A supplied id is usable when it is non-blank, untrimmed-clean and bounded. */
function isUsableRequestId(supplied: string): boolean {
  return (
    supplied !== '' && supplied === supplied.trim() && supplied.length <= MAX_REQUEST_ID_LENGTH
  );
}

/**
 * Resolves the ONE correlation id this call will use.
 *
 *   · a valid transport-supplied id is used verbatim — no second generation;
 *   · `undefined` (non-HTTP internal caller only) falls back to exactly ONE
 *     server-generated id, reused for audit correlation, logging and any
 *     sanitized failure;
 *   · a supplied but unusable id is a programming error in server-owned
 *     composition. It fails closed WITHOUT generating a replacement, so a single
 *     request never acquires a second id: identity is never resolved, no domain
 *     operation runs, and no log entry or error invents a correlation value.
 */
function resolveRequestId(supplied: string | undefined): string {
  if (supplied === undefined) return newRequestId();
  if (isUsableRequestId(supplied)) return supplied;

  // No fields: the value is caller-controlled text and must not be logged, and a
  // freshly generated id would be a second correlation value for this request.
  logger.error('staff_write_boundary.invalid_request_id');
  throw new StaffBoundaryCompositionError();
}

/**
 * Preserves intentional `DomainError` failures (including `PublishRejectedError`,
 * which extends `DomainError`, and the `RATE_LIMITED` / `RATE_LIMIT_UNAVAILABLE`
 * limiter outcomes) and collapses any unexpected infrastructure or runtime
 * exception into a non-chain-linked error with a fixed, secret-free message and
 * sanitized stack (no `cause`, driver text, SQL, connection URL or key data).
 *
 * `requestId` is the authoritative id resolved ONCE per call (transport-supplied
 * on the HTTP path) and used for BOTH the audit correlation value and any
 * sanitized failure, so the two always match.
 */
async function withBoundarySafety<T>(
  requestId: string,
  work: (requestId: string) => Promise<T>,
): Promise<T> {
  try {
    return await work(requestId);
  } catch (error) {
    if (error instanceof DomainError) {
      throw error;
    }
    // Log the original (redacted, never the input) before it is replaced, so
    // the failure stays diagnosable; the request id links the two.
    logger.error('staff_write_boundary.unexpected_error', { requestId, ...describeError(error) });
    throw new StaffBoundaryInternalError(requestId);
  }
}

/**
 * The single enforcement pattern every write entry point uses: resolve identity
 * once, enforce the actor budget, then enter the domain.
 *
 * `operation` is a compile-time literal, not a runtime string from a request, so
 * the action class cannot be influenced by a caller.
 */
async function executeStaffWrite<Result>(
  operation: StaffWriteOperation,
  dependencies: StaffWriteDependencies,
  run: (actor: Actor, requestId: string) => Promise<Result>,
): Promise<Result> {
  const requestId = resolveRequestId(dependencies.requestId);

  return withBoundarySafety(requestId, async (correlationId) => {
    // Stage D — the ONLY identity resolution on this path.
    const actor = await requireActor();

    // Stage E — verified actor id + declared action. Deny/unavailable means the
    // domain service below is never invoked.
    await enforceRateLimit(dependencies.limiter, {
      key: actorRateLimitKey(actor.userId, actionClassFor(operation)),
    });

    return run(actor, correlationId);
  });
}

/** Inputs that already carry an optional, caller-supplied correlation id. */
interface RequestIdCarrier {
  readonly requestId?: string;
}

/**
 * Replaces any caller-supplied `requestId` with the authoritative one. The rest
 * of the input is untouched, so the existing domain schemas and their
 * strict-object behaviour are unchanged.
 */
function withServerRequestId<T extends RequestIdCarrier>(input: T, requestId: string): T {
  return { ...input, requestId };
}

/* ── 1. createQuestion — question.create ─────────────────────────────────── */

/**
 * Creates a new question with an initial DRAFT version. Resolves the actor from
 * the verified Supabase session, enforces the `question.create` actor budget and
 * delegates authorization (`question.create`), Zod validation, content-block
 * profile checks, row creation, option/answer-key writes, audit and database
 * error mapping to `createQuestion` in `server/questions/authoring/commands.ts`.
 */
export async function staffCreateQuestion(
  input: CreateQuestionInput,
  dependencies: StaffWriteDependencies = FAIL_CLOSED_STAFF_WRITE_DEPENDENCIES,
): Promise<CreateQuestionResult> {
  return executeStaffWrite('createQuestion', dependencies, (actor, requestId) =>
    createQuestion(actor, withServerRequestId(input, requestId)),
  );
}

/* ── 2. saveDraft — question.edit_draft ──────────────────────────────────── */

/**
 * Saves an updated draft for an existing DRAFT version. Enforces the
 * `question.edit_draft` actor budget, then delegates authorization
 * (`question.edit_draft`), optimistic concurrency (`expectedUpdatedAt`), Zod
 * validation, content-block profile checks, minimal-diff option/answer-key
 * writes, verification reset rules, audit and database error mapping to
 * `saveDraft` in `server/questions/authoring/commands.ts`.
 */
export async function staffSaveDraft(
  input: SaveDraftInput,
  dependencies: StaffWriteDependencies = FAIL_CLOSED_STAFF_WRITE_DEPENDENCIES,
): Promise<SaveDraftResult> {
  return executeStaffWrite('saveDraft', dependencies, (actor, requestId) =>
    saveDraft(actor, withServerRequestId(input, requestId)),
  );
}

/* ── 3. createRevision — question.edit_draft ─────────────────────────────── */

/**
 * Creates a new DRAFT version by copying the published version's content,
 * options, answer key and asset links. Shares the `question.edit_draft` actor
 * budget with `saveDraft` (per declared action class, not per endpoint), then
 * delegates authorization (`question.edit_draft`), I-3 status preservation,
 * audit and database error mapping to `createRevision`.
 */
export async function staffCreateRevision(
  input: CreateRevisionInput,
  dependencies: StaffWriteDependencies = FAIL_CLOSED_STAFF_WRITE_DEPENDENCIES,
): Promise<CreateRevisionResult> {
  return executeStaffWrite('createRevision', dependencies, (actor, requestId) =>
    createRevision(actor, withServerRequestId(input, requestId)),
  );
}

/* ── 4. verifyAnswerKey — answer_key.verify ──────────────────────────────── */

/**
 * Marks a DRAFT version's answer key as verified. Enforces the
 * `answer_key.verify` actor budget, then delegates authorization
 * (`answer_key.verify`), separation-of-duties (the version's last editor cannot
 * verify their own work unless SUPER_ADMIN, read under the transaction lock),
 * Zod validation, version mutability checks, audit and database error mapping
 * to `verifyAnswerKey`.
 */
export async function staffVerifyAnswerKey(
  input: VerifyAnswerKeyInput,
  dependencies: StaffWriteDependencies = FAIL_CLOSED_STAFF_WRITE_DEPENDENCIES,
): Promise<VerifyAnswerKeyResult> {
  return executeStaffWrite('verifyAnswerKey', dependencies, (actor, requestId) =>
    verifyAnswerKey(actor, withServerRequestId(input, requestId)),
  );
}

/* ── 5. archiveVersion — question.archive ────────────────────────────────── */

/**
 * Archives one DRAFT or PUBLISHED version and re-derives the question's status.
 * Enforces the `question.archive` actor budget (`archiveVersion` and
 * `archiveQuestion` share it), then delegates authorization
 * (`question.archive`), I-3 rollup, Zod validation, audit and database error
 * mapping to `archiveVersion`.
 */
export async function staffArchiveVersion(
  input: ArchiveVersionInput,
  dependencies: StaffWriteDependencies = FAIL_CLOSED_STAFF_WRITE_DEPENDENCIES,
): Promise<ArchiveResult> {
  return executeStaffWrite('archiveVersion', dependencies, (actor, requestId) =>
    archiveVersion(actor, withServerRequestId(input, requestId)),
  );
}

/* ── 6. archiveQuestion — question.archive ───────────────────────────────── */

/**
 * Archives every non-archived version; the question becomes ARCHIVED. Enforces
 * the shared `question.archive` actor budget, then delegates authorization
 * (`question.archive`), I-3 rollup, Zod validation, audit and database error
 * mapping to `archiveQuestion`.
 */
export async function staffArchiveQuestion(
  input: ArchiveQuestionInput,
  dependencies: StaffWriteDependencies = FAIL_CLOSED_STAFF_WRITE_DEPENDENCIES,
): Promise<ArchiveResult> {
  return executeStaffWrite('archiveQuestion', dependencies, (actor, requestId) =>
    archiveQuestion(actor, withServerRequestId(input, requestId)),
  );
}

/* ── 7. changeQuestionType — question.change_type ────────────────────────── */

/**
 * Changes a question's type. Enforces the `question.change_type` actor budget,
 * then delegates authorization (`question.change_type`), I-6 and AMB-5 gates
 * (read under the transaction lock), audit and database error mapping to
 * `changeQuestionType` in `server/questions/change-type.ts`.
 */
export async function staffChangeQuestionType(
  input: ChangeQuestionTypeInput,
  dependencies: StaffWriteDependencies = FAIL_CLOSED_STAFF_WRITE_DEPENDENCIES,
): Promise<ChangeQuestionTypeResult> {
  return executeStaffWrite('changeQuestionType', dependencies, (actor, requestId) =>
    changeQuestionType(actor, withServerRequestId(input, requestId)),
  );
}

/* ── 8. publishVersion — question.publish ────────────────────────────────── */

/**
 * Publishes a DRAFT version. Enforces the `question.publish` actor budget, then
 * delegates authorization (`question.publish`), separation-of-duties (the
 * version's last editor cannot publish their own work unless SUPER_ADMIN, read
 * under the transaction lock), publish gate evaluation, I-3 rollup, I-5
 * immutability, audit and database error mapping to `publishVersion`.
 *
 * `PublishRejectedError` (which extends `DomainError`) is preserved unchanged.
 */
export async function staffPublishVersion(
  input: PublishVersionInput,
  dependencies: StaffWriteDependencies = FAIL_CLOSED_STAFF_WRITE_DEPENDENCIES,
): Promise<PublishResult> {
  return executeStaffWrite('publishVersion', dependencies, (actor, requestId) =>
    publishVersion(actor, withServerRequestId(input, requestId)),
  );
}
