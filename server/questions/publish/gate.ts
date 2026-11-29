import 'server-only';

/**
 * The publish gate's transactional half.
 *
 * Everything here is I/O: load a `QuestionSnapshot` in one consistent read, run
 * the pure rules from `./rules.ts`, then perform the status change and the I-3
 * rollup in ONE transaction. The rules are not restated here — if a rule needs
 * to change, it changes in `rules.ts` where it is unit-tested.
 *
 * WHY A TRANSACTION AND WHY THIS ORDER
 *
 * §3.13 assigns I-3 and I-13 to "one transaction". The sequence is:
 *
 *   1. lock the question row (`SELECT … FOR UPDATE`) so two concurrent publishes
 *      cannot both see "no published version" and both write one — the partial
 *      unique index `uq_question_versions_one_published_per_question` would
 *      reject the second with 23505 anyway, but a lock turns a raw conflict into
 *      a clean serialised decision.
 *   1b. lock the version row (`FOR NO KEY UPDATE`), so no child write
 *      (option / answer key / asset pin) can be in flight or start while the
 *      gate validates — the migration 0005 trigger locks the same row FOR SHARE.
 *   2. read the snapshot inside the transaction.
 *   3. run the gate. Any violation aborts before a write happens.
 *   4. write the version status, then the question rollup, then commit.
 *
 * If the gate passes but the write still violates a constraint, V-5's mapper
 * converts it — the database remains the last line of defence (§3.13's premise),
 * and it is exercised rather than bypassed.
 *
 * `assertVersionMutable` (I-5) and `assertTypeChangeAllowed` (I-6) are called
 * on every write path in this module, including the ones that do not publish.
 */

import { z } from 'zod';

import { getPrisma } from '@/lib/db';
import { authorize, type Actor } from '@/server/auth/authorize';
import { writeAuditEvent } from '@/server/auth/audit';
import { parseInput } from '@/server/questions/authoring/schemas';
import { DomainError, ViolationCollector } from './errors';
import { mapUniqueViolation } from './db-errors';
import {
  loadQuestionSnapshot,
  type QuestionReader,
  type TypeLookup,
  type VersionLookup,
} from './snapshot';
import {
  assertLegacyArchiveReviewRequired,
  assertTypeChangeAllowed,
  assertVersionMutable,
  checkStatusRollup,
  deriveQuestionStatus,
  evaluatePublishGate,
  type QuestionSnapshot,
  type QuestionStatus,
  type QuestionType,
  type VersionStatus,
} from './rules';

// Re-exported so existing importers keep one entry point for the gate.
export { loadQuestionSnapshot, type SnapshotRow } from './snapshot';

/**
 * The subset of the interactive transaction client the publish path uses.
 *
 * It `extends QuestionReader`, so a `tx` cannot be passed to
 * `loadQuestionSnapshot` unless it is genuinely capable of performing the read
 * — the compiler enforces that the same object that takes the lock is the one
 * that reads.
 *
 * Declared structurally because the generated client is git-ignored; an
 * untyped `tx` would make every callback parameter an implicit `any`.
 */
interface TransactionClient extends QuestionReader {
  $queryRaw(query: TemplateStringsArray, ...values: readonly unknown[]): Promise<unknown>;
  readonly question: QuestionReader['question'] & {
    update(args: unknown): Promise<unknown>;
  };
  readonly questionVersion: {
    update(args: unknown): Promise<unknown>;
    // Used by assertContentWriteAllowed (I-5). Declared here because the guard
    // accepts this client type, so the interface must cover every member the
    // guard can reach.
    findUnique<T = { readonly status: string; readonly versionNumber: number }>(
      args: unknown,
    ): Promise<T | null>;
  };
}

/** Raised when a publish is refused. Carries every violation, not just the first. */
export class PublishRejectedError extends DomainError {
  readonly violations: readonly DomainError[];

  constructor(violations: readonly DomainError[]) {
    const [first] = violations;
    super({
      code: first?.code ?? 'CONTENT_PROFILE_INVALID',
      message:
        violations.length === 1
          ? (first?.message ?? 'The question cannot be published.')
          : `The question cannot be published: ${String(violations.length)} problems must be fixed first.`,
      ...(first?.invariant === undefined ? {} : { invariant: first.invariant }),
      ...(first?.field === undefined ? {} : { field: first.field }),
    });
    this.name = 'PublishRejectedError';
    this.violations = violations;
  }
}

export interface PublishResult {
  readonly questionId: string;
  readonly versionId: string;
  readonly versionNumber: number;
  readonly questionStatus: QuestionStatus;
}

export interface PublishVersionInput {
  readonly questionId: string;
  readonly versionId: string;
  /** Correlation id recorded on the audit row. Optional; never used for decisions. */
  readonly requestId?: string;
}

/**
 * Shape validation for the publish input (Phase 04K security-ordering
 * correction).
 *
 * This runs INSIDE the domain service, AFTER `authorize` — never at the
 * transport. Phase 04I §4.6 requires authorization to precede semantic
 * validation, so an unauthorized caller is refused before any input-shape
 * information is disclosed.
 *
 * Deliberately NON-strict (`z.object`, not `z.strictObject`): unknown
 * properties are stripped, not rejected. The service reads only the three
 * declared fields from the parsed data, so a caller-supplied extra property
 * is inert. The security-relevant checks — UUID format for both ids — are
 * identical to the strict schemas used by the other six write operations.
 */
const publishVersionInputSchema = z.object({
  questionId: z.uuid(),
  versionId: z.uuid(),
  requestId: z.string().trim().min(1).max(128).optional(),
});

/**
 * Publishes a version, or refuses with every reason.
 *
 * `ver` is not taken from the caller: the gate reads it from inside the
 * transaction, so a stale caller cannot publish against a snapshot it saw
 * earlier.
 *
 * Phase 04B: `actor` must hold `question.publish` (checked before any lock is
 * taken) and must not be the version's last editor unless SUPER_ADMIN
 * (separation of duties, checked inside the transaction where the editor id is
 * read under the lock). The version records `published_by`/`published_at`, and
 * one `audit_events` row is written on the same transaction, so a failed audit
 * insert rolls the publish back.
 */
export async function publishVersion(
  actor: Actor,
  input: PublishVersionInput,
): Promise<PublishResult> {
  // Role check first: an actor who may never publish is refused before a row
  // lock is taken on their behalf.
  authorize(actor, 'question.publish');

  // Phase 04I §4.6: semantic validation AFTER authorization. An unauthorized
  // caller is refused above and never reaches this parse, so no input-shape
  // information leaks before the authorization decision.
  const data = parseInput(publishVersionInputSchema, input);

  const prisma = getPrisma();

  try {
    // `tx` is deliberately NOT annotated with `TransactionClient`: the real
    // client's callback parameter is the full transaction client, and under
    // strictFunctionTypes a narrower annotation is rejected because a caller
    // could pass something conforming to the wider type. Annotating it also
    // stops the result being inferred as PublishResult. One explicit narrowing
    // keeps both properties and still forbids implicit any.
    return await prisma.$transaction(async (tx): Promise<PublishResult> => {
      const db = tx as unknown as TransactionClient;

      // 1. serialise concurrent publishes of the same question
      await db.$queryRaw`SELECT id FROM questions WHERE id = ${data.questionId}::uuid FOR UPDATE`;

      // 1b. lock the version row BEFORE reading its children (migration 0005
      //     protocol). Every child write locks this row FOR SHARE, which
      //     conflicts with FOR NO KEY UPDATE: a child write in flight makes us
      //     wait until it commits — the snapshot read below then sees it — and
      //     a child write that starts now waits for us and is refused once the
      //     version is PUBLISHED. Without this, the gate could validate a child
      //     state that a concurrent writer changes before the publish commits.
      //     Order: question, then version — the same order every command uses.
      await db.$queryRaw`SELECT id FROM question_versions WHERE id = ${data.versionId}::uuid AND question_id = ${data.questionId}::uuid FOR NO KEY UPDATE`;

      // 2. read through the SAME client that holds the lock (D2).
      //
      // `db`, not `getPrisma()`. Reading through the pool would open a second
      // connection, which sees only the pre-transaction committed state and
      // would make step 1's lock meaningless. Every read whose consistency
      // depends on the lock goes through `db` for the rest of this callback.
      const snapshot = await loadQuestionSnapshot(db, data.questionId);

      const target = snapshot.versions.find((v) => v.id === data.versionId);
      if (target === undefined) {
        throw new DomainError({
          code: 'CONTENT_PROFILE_INVALID',
          message: 'That version does not belong to this question.',
        });
      }

      // I-5: a published version is immutable, so "publish" on one is a no-op
      // that must be refused rather than repeated.
      if (target.status === 'PUBLISHED') {
        throw new DomainError({
          code: 'PUBLISHED_VERSION_IMMUTABLE',
          invariant: 'I-5',
          message: 'That version is already published.',
        });
      }

      // Separation of duties, read under the lock through the same client.
      const authorship = await tx.questionVersion.findUniqueOrThrow({
        where: { id: data.versionId },
        select: { createdById: true, updatedById: true },
      });
      authorize(actor, 'question.publish', {
        lastEditorId: authorship.updatedById ?? authorship.createdById,
      });

      // 3. run the gate against the snapshot AS IT WILL BE after this write.
      const prospective: QuestionSnapshot = {
        ...snapshot,
        versions: snapshot.versions.map((v) =>
          v.id === data.versionId ? { ...v, status: 'PUBLISHED' as VersionStatus } : v,
        ),
      };

      const { violations } = evaluatePublishGate(prospective);
      if (violations.length > 0) {
        throw new PublishRejectedError(
          violations.map(
            (v) =>
              new DomainError({
                code: v.code,
                message: v.message,
                ...(v.invariant === undefined ? {} : { invariant: v.invariant }),
                ...(v.field === undefined ? {} : { field: v.field }),
              }),
          ),
        );
      }

      const questionStatus = deriveQuestionStatus(prospective.versions);
      const rollupCheck = new ViolationCollector();
      checkStatusRollup({ ...prospective, status: questionStatus }, rollupCheck);
      // If the rollup disagrees with the versions we just computed, the bug is
      // ours, not the user's — fail loudly rather than write a wrong status.
      if (!rollupCheck.isEmpty) throw rollupCheck.list()[0];

      // 4. write: version status + publisher, then the I-3 rollup, then the
      //    audit row, then commit. All on `tx`, so all or nothing.
      await tx.questionVersion.update({
        where: { id: data.versionId },
        data: { status: 'PUBLISHED', publishedById: actor.userId, publishedAt: new Date() },
      });
      await tx.question.update({
        where: { id: data.questionId },
        data: { status: questionStatus },
      });
      await writeAuditEvent(tx, {
        actorId: actor.userId,
        action: 'question.publish',
        resourceType: 'question_version',
        resourceId: data.versionId,
        before: {
          questionId: data.questionId,
          versionNumber: target.versionNumber,
          status: target.status,
          questionStatus: snapshot.status,
        },
        after: {
          questionId: data.questionId,
          versionNumber: target.versionNumber,
          status: 'PUBLISHED',
          questionStatus,
          publishedBy: actor.userId,
        },
        ...(data.requestId === undefined ? {} : { requestId: data.requestId }),
      });

      return {
        questionId: data.questionId,
        versionId: data.versionId,
        versionNumber: target.versionNumber,
        questionStatus,
      };
    });
  } catch (error) {
    // The database stays the last line of defence; its conflict becomes ours.
    const mapped = mapUniqueViolation(error);
    if (mapped !== null) throw mapped;
    throw error;
  }
}

/**
 * Updates a version's content, options or key.
 *
 * Refuses outright when the version is published (I-5) — a correction is a new
 * version, not an edit. The remaining work of applying the change is the
 * caller's; this function exists to put the I-5 guard on the one path every
 * content write must take.
 */
export async function assertContentWriteAllowed(
  versionId: string,
  client?: VersionLookup,
): Promise<void> {
  // `client` is optional here (and only here) because this guard is a
  // pre-condition a caller can run inside its own transaction. `publishVersion`
  // deliberately takes no client: it owns its transaction.
  //
  // The cast is a widening, not a lie: the generated client satisfies
  // VersionLookup. Casting avoids forming a union of two differently-shaped
  // `findUnique` delegates, which TypeScript rejects as not callable.
  const reader: VersionLookup = client ?? (getPrisma() as unknown as VersionLookup);
  const version = await reader.questionVersion.findUnique({
    where: { id: versionId },
    select: { status: true, versionNumber: true },
  });
  if (version === null) {
    throw new DomainError({
      code: 'CONTENT_PROFILE_INVALID',
      message: 'That version does not exist.',
    });
  }
  assertVersionMutable({
    status: version.status as VersionStatus,
    versionNumber: version.versionNumber,
  });
}

/** I-6: refuse a type change once any version of the question is published. */
export async function assertQuestionTypeChangeAllowed(
  questionId: string,
  nextType: QuestionType,
  client?: TypeLookup,
): Promise<void> {
  const reader: TypeLookup = client ?? (getPrisma() as unknown as TypeLookup);
  const question = await reader.question.findUnique({
    where: { id: questionId },
    select: { type: true, versions: { select: { status: true } } },
  });
  if (question === null) {
    throw new DomainError({
      code: 'CONTENT_PROFILE_INVALID',
      message: 'That question does not exist.',
    });
  }
  const versions = question.versions.map((v: { status: string }, index: number) => ({
    id: String(index),
    versionNumber: index + 1,
    status: v.status as VersionStatus,
    content: null,
    options: [],
    answerKey: null,
    assetLinks: [],
  }));

  assertTypeChangeAllowed(nextType, question.type as QuestionType, versions);

  // AMB-5 (owner-approved, FAIL CLOSED). This call is the difference between
  // the policy existing and the policy being enforced: before it was added,
  // this entry point returned normally for an all-archived question and a
  // caller could change its type with no review at all. Both gates run, in this
  // order, because they answer different questions:
  //   - assertTypeChangeAllowed      → is a version published RIGHT NOW?
  //   - assertLegacyArchiveReview…   → is publication status UNKNOWABLE?
  // A question can satisfy only the second, and only the second is the legacy
  // archived case the owner decided to fail closed.
  assertLegacyArchiveReviewRequired(nextType, question.type as QuestionType, versions);
}
