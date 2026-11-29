/**
 * Explicit wire DTOs for the Phase 04K staff write API.
 *
 * OD-17 §7 is unambiguous: every response uses a purpose-built DTO, timestamps
 * are ISO-8601 UTC strings, field names are camelCase, and a domain result is
 * never serialized wholesale. These mappers are the only place a write result
 * becomes JSON.
 *
 * Each mapper is field-by-field: unknown keys on the domain object (for
 * example an internal column a future service adds) are dropped, not spread.
 * The only transformation is `Date` → ISO-8601 UTC string, exactly as the
 * Phase 04G read DTOs do (`server/questions/read-api/dto.ts`).
 *
 * Pure: types only, no Prisma client, no I/O.
 */

import type {
  ArchiveResult,
  CreateQuestionResult,
  CreateRevisionResult,
  SaveDraftResult,
  VerifyAnswerKeyResult,
} from '@/server/questions/authoring/commands';
import type { ChangeQuestionTypeResult } from '@/server/questions/change-type';
import type { PublishResult } from '@/server/questions/publish/gate';

/** ISO-8601 UTC. `toISOString()` always renders the `Z` suffix. */
function iso(value: Date): string {
  return value.toISOString();
}

/* ------------------------------------------------------------------------- */
/* createQuestion                                                            */
/* ------------------------------------------------------------------------- */

export interface CreateQuestionDto {
  readonly questionId: string;
  readonly versionId: string;
  readonly versionNumber: number;
  readonly versionUpdatedAt: string;
}

export function toCreateQuestionDto(result: CreateQuestionResult): CreateQuestionDto {
  return {
    questionId: result.questionId,
    versionId: result.versionId,
    versionNumber: result.versionNumber,
    versionUpdatedAt: iso(result.versionUpdatedAt),
  };
}

/* ------------------------------------------------------------------------- */
/* saveDraft                                                                 */
/* ------------------------------------------------------------------------- */

export interface SaveDraftDto {
  readonly versionId: string;
  readonly versionUpdatedAt: string;
  readonly changedFields: readonly string[];
  readonly answerKeyVerified: boolean | null;
}

export function toSaveDraftDto(result: SaveDraftResult): SaveDraftDto {
  return {
    versionId: result.versionId,
    versionUpdatedAt: iso(result.versionUpdatedAt),
    changedFields: [...result.changedFields],
    answerKeyVerified: result.answerKeyVerified,
  };
}

/* ------------------------------------------------------------------------- */
/* createRevision                                                            */
/* ------------------------------------------------------------------------- */

export interface CreateRevisionDto {
  readonly versionId: string;
  readonly versionNumber: number;
  readonly fromVersionId: string;
  readonly versionUpdatedAt: string;
}

export function toCreateRevisionDto(result: CreateRevisionResult): CreateRevisionDto {
  return {
    versionId: result.versionId,
    versionNumber: result.versionNumber,
    fromVersionId: result.fromVersionId,
    versionUpdatedAt: iso(result.versionUpdatedAt),
  };
}

/* ------------------------------------------------------------------------- */
/* verifyAnswerKey                                                           */
/* ------------------------------------------------------------------------- */

export interface VerifyAnswerKeyDto {
  readonly versionId: string;
  readonly verifiedById: string;
  readonly verifiedAt: string;
}

export function toVerifyAnswerKeyDto(result: VerifyAnswerKeyResult): VerifyAnswerKeyDto {
  return {
    versionId: result.versionId,
    verifiedById: result.verifiedById,
    verifiedAt: iso(result.verifiedAt),
  };
}

/* ------------------------------------------------------------------------- */
/* archiveVersion / archiveQuestion                                          */
/* ------------------------------------------------------------------------- */

export interface ArchiveDto {
  readonly questionId: string;
  readonly archivedVersionIds: readonly string[];
  readonly questionStatus: ArchiveResult['questionStatus'];
}

export function toArchiveDto(result: ArchiveResult): ArchiveDto {
  return {
    questionId: result.questionId,
    archivedVersionIds: [...result.archivedVersionIds],
    questionStatus: result.questionStatus,
  };
}

/* ------------------------------------------------------------------------- */
/* changeQuestionType                                                        */
/* ------------------------------------------------------------------------- */

export interface ChangeQuestionTypeDto {
  readonly questionId: string;
  readonly previousType: ChangeQuestionTypeResult['previousType'];
  readonly type: ChangeQuestionTypeResult['type'];
  readonly questionStatus: ChangeQuestionTypeResult['questionStatus'];
}

export function toChangeQuestionTypeDto(result: ChangeQuestionTypeResult): ChangeQuestionTypeDto {
  return {
    questionId: result.questionId,
    previousType: result.previousType,
    type: result.type,
    questionStatus: result.questionStatus,
  };
}

/* ------------------------------------------------------------------------- */
/* publishVersion                                                            */
/* ------------------------------------------------------------------------- */

export interface PublishDto {
  readonly questionId: string;
  readonly versionId: string;
  readonly versionNumber: number;
  readonly questionStatus: PublishResult['questionStatus'];
}

export function toPublishDto(result: PublishResult): PublishDto {
  return {
    questionId: result.questionId,
    versionId: result.versionId,
    versionNumber: result.versionNumber,
    questionStatus: result.questionStatus,
  };
}
