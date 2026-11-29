/**
 * Transport-level input validation for the two write operations whose domain
 * services have no Zod schema.
 *
 * Six of the eight write operations validate through the existing
 * `server/questions/authoring/schemas.ts` Zod schemas inside the domain
 * service, after identity and authorization (Phase 04I §4.6). The remaining
 * two — `changeQuestionType` and `publishVersion` — take plain TypeScript
 * interfaces with no runtime schema, so an invalid UUID or enum value would
 * reach a database cast and surface as a 500.
 *
 * This module supplies the missing shape check at the transport boundary,
 * before the boundary is entered. It validates ONLY shape (UUID format,
 * enum membership, strict-object) — no business rule, no authorization, no
 * content profile. The failure is the same `VALIDATION_FAILED` (422) the
 * domain schemas throw, so the wire contract is identical to the other six
 * operations.
 *
 * WHY NOT IN THE DOMAIN
 * ---------------------
 * Adding Zod validation to `change-type.ts` / `gate.ts` would break the
 * existing AMB-5 unit suite, which drives those services with non-UUID fake
 * ids (`'q-1'`) against a mocked transaction client. The domain services
 * remain byte-identical; the transport owns the shape check for the two
 * operations that lack one. A future domain-side schema can replace this
 * without changing the wire contract.
 */

import { z } from 'zod';

import { QuestionType } from '@/lib/generated/prisma/enums';
import { DomainError } from '@/server/shared/errors';

/** Mirrors `ChangeQuestionTypeInput` (`server/questions/change-type.ts`). */
export const changeQuestionTypeWireSchema = z.strictObject({
  questionId: z.uuid(),
  nextType: z.enum(QuestionType),
});

/** Mirrors `PublishVersionInput` (`server/questions/publish/gate.ts`). */
export const publishVersionWireSchema = z.strictObject({
  questionId: z.uuid(),
  versionId: z.uuid(),
});

function pathOf(path: readonly PropertyKey[]): string {
  return path
    .map((part, index) =>
      typeof part === 'number' ? `[${part}]` : `${index === 0 ? '' : '.'}${String(part)}`,
    )
    .join('');
}

/** Parses `input` or throws the same `VALIDATION_FAILED` the domain throws. */
export function parseWireInput<S extends z.ZodType>(schema: S, input: unknown): z.output<S> {
  const result = schema.safeParse(input);
  if (result.success) return result.data;
  const issues = result.error.issues;
  const first = issues[0];
  const field = first === undefined ? undefined : pathOf(first.path);
  throw new DomainError({
    code: 'VALIDATION_FAILED',
    message:
      issues
        .slice(0, 3)
        .map((issue) => `${pathOf(issue.path) || '(input)'}: ${issue.message}`)
        .join('; ') + (issues.length > 3 ? ` (+${String(issues.length - 3)} more)` : ''),
    ...(field === undefined || field === '' ? {} : { field }),
  });
}
