/**
 * Browser-safe client for the Phase 04G staff question read API
 * (`GET /api/v1/staff/questions`, `GET /api/v1/staff/questions/[id]`).
 *
 * This module is the ONLY place browser code talks to the staff read API.
 * It:
 *
 *   · calls the same-origin Route Handlers with the request's cookies
 *     (same-origin fetch sends them by default);
 *   · never sees, stores or forwards a credential — there is none in the
 *     browser bundle; authorization lives entirely in the server boundary;
 *   · decodes the OD-17 wire DTOs field-by-field and drops anything it does
 *     not know, so a future server-side field change can never smuggle a new
 *     property into browser state (defense in depth; the list DTO carries no
 *     answer key today and must not grow one through this path);
 *   · normalizes every failure — HTTP error envelope, malformed JSON, network
 *     failure, abort — into one `StaffApiError` shape the UI can branch on.
 *
 * No `server-only` import: this module is bundled for the browser. It contains
 * no privileged logic beyond "parse JSON", which is why that is all it does.
 */

export const STAFF_QUESTION_CACHE_HEADER = 'private, no-store';

/* ------------------------------------------------------------------------- */
/* Wire DTO types (camelCase, ISO-8601 UTC timestamps)                        */
/* ------------------------------------------------------------------------- */

export type StaffQuestionType = 'MCQ' | 'CQ';
export type StaffQuestionStatus = 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';
export type StaffQuestionDifficulty = 'EASY' | 'MEDIUM' | 'HARD';
export type StaffVersionStatus = 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';
export type StaffQuestionOrigin = 'MANUAL' | 'BULK_IMPORT' | 'AI_PARSER';
export type StaffSourceType =
  'BOARD' | 'COLLEGE' | 'MODEL_TEST' | 'TEST_EXAM' | 'INSTITUTION' | 'ORIGINAL';

export interface StaffQuestionVersionSummaryDto {
  readonly id: string;
  readonly versionNumber: number;
  readonly status: StaffVersionStatus;
  readonly updatedAt: string;
}

export interface StaffQuestionListItemDto {
  readonly id: string;
  readonly type: StaffQuestionType;
  readonly status: StaffQuestionStatus;
  readonly difficulty: StaffQuestionDifficulty;
  readonly marks: number;
  readonly educationLevelId: string;
  readonly subjectId: string;
  readonly chapterId: string | null;
  readonly topicId: string | null;
  readonly subtopicId: string | null;
  readonly tagIds: readonly string[];
  readonly versions: readonly StaffQuestionVersionSummaryDto[];
  readonly createdAt: string;
  readonly updatedAt: string;
}

export interface StaffQuestionListDto {
  readonly items: readonly StaffQuestionListItemDto[];
  /** Wire cursor for the next page; null on the last page. */
  readonly nextCursor: string | null;
  readonly hasMore: boolean;
}

export interface StaffQuestionSourceDto {
  readonly id: string;
  readonly sourceType: StaffSourceType;
  readonly boardId: string | null;
  readonly collegeId: string | null;
  readonly academicYearId: string | null;
  readonly sourceName: string | null;
}

export interface StaffQuestionOptionDto {
  readonly key: string;
  readonly content: unknown;
  readonly order: number;
}

export interface StaffQuestionAnswerKeyDto {
  readonly mcqCorrectOptionKey: string | null;
  readonly cqRubric: unknown;
  readonly isVerified: boolean;
  readonly verifiedById: string | null;
  readonly verifiedAt: string | null;
}

export interface StaffQuestionVersionDto {
  readonly id: string;
  readonly versionNumber: number;
  readonly status: StaffVersionStatus;
  readonly content: unknown;
  readonly createdById: string | null;
  readonly updatedById: string | null;
  readonly publishedById: string | null;
  readonly publishedAt: string | null;
  readonly createdAt: string;
  readonly updatedAt: string;
  readonly options: readonly StaffQuestionOptionDto[];
  /** Null when no key exists yet. Present only through staff authorization. */
  readonly answerKey: StaffQuestionAnswerKeyDto | null;
  readonly assetIds: readonly { readonly assetId: string; readonly blockRef: string }[];
}

export interface StaffQuestionDetailDto {
  readonly id: string;
  readonly type: StaffQuestionType;
  readonly status: StaffQuestionStatus;
  readonly difficulty: StaffQuestionDifficulty;
  readonly createdVia: StaffQuestionOrigin;
  readonly marks: number;
  readonly educationLevelId: string;
  readonly subjectId: string;
  readonly chapterId: string | null;
  readonly topicId: string | null;
  readonly subtopicId: string | null;
  readonly tagIds: readonly string[];
  readonly sources: readonly StaffQuestionSourceDto[];
  readonly versions: readonly StaffQuestionVersionDto[];
  readonly createdAt: string;
  readonly updatedAt: string;
}

/* ------------------------------------------------------------------------- */
/* Error model                                                                */
/* ------------------------------------------------------------------------- */

/** The OD-17 error codes the read API can emit, plus client-side failures. */
export type StaffApiErrorCode =
  | 'UNAUTHENTICATED'
  | 'INACTIVE'
  | 'FORBIDDEN'
  | 'NOT_FOUND'
  | 'VALIDATION_FAILED'
  | 'CONFLICT'
  | 'INVALID_REQUEST'
  | 'INTERNAL_ERROR'
  | 'NETWORK_ERROR'
  | 'INVALID_RESPONSE'
  | 'ABORTED';

export class StaffApiError extends Error {
  /** HTTP status, or 0 when no response was received (network / abort). */
  readonly status: number;
  readonly code: StaffApiErrorCode;
  /** Server correlation id from the OD-17 envelope, when one was supplied. */
  readonly requestId: string | null;

  constructor(init: {
    status: number;
    code: StaffApiErrorCode;
    message: string;
    requestId?: string | null;
  }) {
    super(init.message);
    this.name = 'StaffApiError';
    this.status = init.status;
    this.code = init.code;
    this.requestId = init.requestId ?? null;
  }
}

export function isStaffApiError(error: unknown): error is StaffApiError {
  return error instanceof StaffApiError;
}

/* ------------------------------------------------------------------------- */
/* Field decoders — known keys only, enum-checked                             */
/* ------------------------------------------------------------------------- */

const QUESTION_TYPES = new Set(['MCQ', 'CQ']);
const QUESTION_STATUSES = new Set(['DRAFT', 'PUBLISHED', 'ARCHIVED']);
const DIFFICULTIES = new Set(['EASY', 'MEDIUM', 'HARD']);
const ORIGINS = new Set(['MANUAL', 'BULK_IMPORT', 'AI_PARSER']);
const SOURCE_TYPES = new Set([
  'BOARD',
  'COLLEGE',
  'MODEL_TEST',
  'TEST_EXAM',
  'INSTITUTION',
  'ORIGINAL',
]);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function fieldString(value: unknown): string {
  if (typeof value !== 'string' || value.length === 0) {
    throw new StaffApiError({
      status: 0,
      code: 'INVALID_RESPONSE',
      message: 'The server returned an unexpected response.',
    });
  }
  return value;
}

function nullableString(value: unknown): string | null {
  return typeof value === 'string' ? value : null;
}

function fieldEnum<T extends string>(value: unknown, allowed: Set<string>, field: string): T {
  if (typeof value !== 'string' || !allowed.has(value)) {
    throw new StaffApiError({
      status: 0,
      code: 'INVALID_RESPONSE',
      message: `The server returned an unexpected ${field}.`,
    });
  }
  return value as T;
}

function fieldNumber(value: unknown, field: string): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    throw new StaffApiError({
      status: 0,
      code: 'INVALID_RESPONSE',
      message: `The server returned an unexpected ${field}.`,
    });
  }
  return value;
}

function stringArray(value: unknown): readonly string[] {
  if (!Array.isArray(value)) return [];
  return value.filter((entry): entry is string => typeof entry === 'string');
}

function invalidResponse(message: string): StaffApiError {
  return new StaffApiError({ status: 0, code: 'INVALID_RESPONSE', message });
}

function decodeVersionSummary(value: unknown): StaffQuestionVersionSummaryDto {
  if (!isRecord(value)) throw invalidResponse('The server returned an unexpected version.');
  return {
    id: fieldString(value.id),
    versionNumber: fieldNumber(value.versionNumber, 'versionNumber'),
    status: fieldEnum<StaffVersionStatus>(value.status, QUESTION_STATUSES, 'version status'),
    updatedAt: fieldString(value.updatedAt),
  };
}

function decodeListItem(value: unknown): StaffQuestionListItemDto {
  if (!isRecord(value)) throw invalidResponse('The server returned an unexpected question.');
  const versionsRaw = Array.isArray(value.versions) ? value.versions : [];
  return {
    id: fieldString(value.id),
    type: fieldEnum<StaffQuestionType>(value.type, QUESTION_TYPES, 'question type'),
    status: fieldEnum<StaffQuestionStatus>(value.status, QUESTION_STATUSES, 'question status'),
    difficulty: fieldEnum<StaffQuestionDifficulty>(value.difficulty, DIFFICULTIES, 'difficulty'),
    marks: fieldNumber(value.marks, 'marks'),
    educationLevelId: fieldString(value.educationLevelId),
    subjectId: fieldString(value.subjectId),
    chapterId: nullableString(value.chapterId),
    topicId: nullableString(value.topicId),
    subtopicId: nullableString(value.subtopicId),
    tagIds: stringArray(value.tagIds),
    versions: versionsRaw.map(decodeVersionSummary),
    createdAt: fieldString(value.createdAt),
    updatedAt: fieldString(value.updatedAt),
  };
}

export function decodeStaffQuestionListDto(value: unknown): StaffQuestionListDto {
  if (!isRecord(value)) throw invalidResponse('The server returned an unexpected response.');
  const items = Array.isArray(value.items) ? value.items.map(decodeListItem) : [];
  const nextCursor = typeof value.nextCursor === 'string' ? value.nextCursor : null;
  return {
    items,
    nextCursor,
    hasMore: nextCursor !== null,
  };
}

function decodeSource(value: unknown): StaffQuestionSourceDto | null {
  if (!isRecord(value)) return null;
  try {
    return {
      id: fieldString(value.id),
      sourceType: fieldEnum<StaffSourceType>(value.sourceType, SOURCE_TYPES, 'source type'),
      boardId: nullableString(value.boardId),
      collegeId: nullableString(value.collegeId),
      academicYearId: nullableString(value.academicYearId),
      sourceName: nullableString(value.sourceName),
    };
  } catch {
    // A malformed source row must not take down the whole detail view.
    return null;
  }
}

function decodeOption(value: unknown): StaffQuestionOptionDto | null {
  if (!isRecord(value)) return null;
  const key = value.key;
  if (typeof key !== 'string' || key.length === 0) return null;
  return {
    key,
    content: value.content ?? null,
    order: typeof value.order === 'number' && Number.isFinite(value.order) ? value.order : 0,
  };
}

function decodeAnswerKey(value: unknown): StaffQuestionAnswerKeyDto | null {
  if (value === null || value === undefined) return null;
  if (!isRecord(value)) return null;
  return {
    mcqCorrectOptionKey:
      typeof value.mcqCorrectOptionKey === 'string' ? value.mcqCorrectOptionKey : null,
    cqRubric: value.cqRubric ?? null,
    isVerified: value.isVerified === true,
    verifiedById: nullableString(value.verifiedById),
    verifiedAt: nullableString(value.verifiedAt),
  };
}

function decodeVersion(value: unknown): StaffQuestionVersionDto {
  if (!isRecord(value)) throw invalidResponse('The server returned an unexpected version.');
  const optionsRaw = Array.isArray(value.options) ? value.options : [];
  const assetsRaw = Array.isArray(value.assetIds) ? value.assetIds : [];
  return {
    id: fieldString(value.id),
    versionNumber: fieldNumber(value.versionNumber, 'versionNumber'),
    status: fieldEnum<StaffVersionStatus>(value.status, QUESTION_STATUSES, 'version status'),
    content: value.content ?? null,
    createdById: nullableString(value.createdById),
    updatedById: nullableString(value.updatedById),
    publishedById: nullableString(value.publishedById),
    publishedAt: nullableString(value.publishedAt),
    createdAt: fieldString(value.createdAt),
    updatedAt: fieldString(value.updatedAt),
    options: optionsRaw
      .map(decodeOption)
      .filter((option): option is StaffQuestionOptionDto => option !== null),
    answerKey: decodeAnswerKey(value.answerKey),
    assetIds: assetsRaw.filter(isRecord).flatMap((asset) => {
      try {
        return [
          {
            assetId: fieldString(asset.assetId),
            blockRef: fieldString(asset.blockRef),
          },
        ];
      } catch {
        return [];
      }
    }),
  };
}

export function decodeStaffQuestionDetailDto(value: unknown): StaffQuestionDetailDto {
  if (!isRecord(value)) throw invalidResponse('The server returned an unexpected response.');
  const versionsRaw = Array.isArray(value.versions) ? value.versions : [];
  const sourcesRaw = Array.isArray(value.sources) ? value.sources : [];
  return {
    id: fieldString(value.id),
    type: fieldEnum<StaffQuestionType>(value.type, QUESTION_TYPES, 'question type'),
    status: fieldEnum<StaffQuestionStatus>(value.status, QUESTION_STATUSES, 'question status'),
    difficulty: fieldEnum<StaffQuestionDifficulty>(value.difficulty, DIFFICULTIES, 'difficulty'),
    createdVia: fieldEnum<StaffQuestionOrigin>(value.createdVia, ORIGINS, 'origin'),
    marks: fieldNumber(value.marks, 'marks'),
    educationLevelId: fieldString(value.educationLevelId),
    subjectId: fieldString(value.subjectId),
    chapterId: nullableString(value.chapterId),
    topicId: nullableString(value.topicId),
    subtopicId: nullableString(value.subtopicId),
    tagIds: stringArray(value.tagIds),
    sources: sourcesRaw
      .map(decodeSource)
      .filter((source): source is StaffQuestionSourceDto => source !== null),
    versions: versionsRaw.map(decodeVersion),
    createdAt: fieldString(value.createdAt),
    updatedAt: fieldString(value.updatedAt),
  };
}

/* ------------------------------------------------------------------------- */
/* Fetch surface                                                              */
/* ------------------------------------------------------------------------- */

export interface StaffQuestionListQuery {
  readonly q?: string;
  readonly type?: StaffQuestionType;
  readonly status?: StaffQuestionStatus;
  readonly difficulty?: StaffQuestionDifficulty;
  readonly educationLevelId?: string;
  readonly subjectId?: string;
  readonly chapterId?: string;
  readonly topicId?: string;
  readonly boardId?: string;
  readonly collegeId?: string;
  readonly academicYearId?: string;
  readonly tagId?: string;
  /** Page size 1…50; omitted for the server default (20). */
  readonly limit?: number;
  readonly cursor?: string;
}

export function buildStaffQuestionListUrl(query: StaffQuestionListQuery): string {
  const params = new URLSearchParams();
  const entries: [string, string | number | undefined][] = [
    ['q', query.q],
    ['type', query.type],
    ['status', query.status],
    ['difficulty', query.difficulty],
    ['educationLevelId', query.educationLevelId],
    ['subjectId', query.subjectId],
    ['chapterId', query.chapterId],
    ['topicId', query.topicId],
    ['boardId', query.boardId],
    ['collegeId', query.collegeId],
    ['academicYearId', query.academicYearId],
    ['tagId', query.tagId],
    ['limit', query.limit === undefined ? undefined : String(query.limit)],
    ['cursor', query.cursor],
  ];
  for (const [name, value] of entries) {
    if (value === undefined || value === '') continue;
    params.set(name, String(value));
  }
  const serialized = params.toString();
  return `/api/v1/staff/questions${serialized === '' ? '' : `?${serialized}`}`;
}

const KNOWN_ERROR_CODES = new Set([
  'UNAUTHENTICATED',
  'INACTIVE',
  'FORBIDDEN',
  'NOT_FOUND',
  'VALIDATION_FAILED',
  'CONFLICT',
  'INVALID_REQUEST',
  'INTERNAL_ERROR',
]);

async function readEnvelope(response: Response): Promise<{
  code: StaffApiErrorCode;
  message: string;
  requestId: string | null;
}> {
  const fallbackMessage =
    response.status >= 500
      ? 'The request could not be completed.'
      : 'The request was not accepted.';
  try {
    const body: unknown = await response.json();
    if (isRecord(body) && isRecord(body.error)) {
      const code = typeof body.error.code === 'string' ? body.error.code : '';
      const message =
        typeof body.error.message === 'string' && body.error.message.trim().length > 0
          ? body.error.message
          : fallbackMessage;
      const requestId =
        typeof body.error.requestId === 'string' && body.error.requestId.length > 0
          ? body.error.requestId
          : null;
      return {
        code: (KNOWN_ERROR_CODES.has(code) ? code : 'INTERNAL_ERROR') as StaffApiErrorCode,
        message,
        requestId,
      };
    }
  } catch {
    // fall through — non-JSON or malformed body
  }
  return { code: 'INTERNAL_ERROR', message: fallbackMessage, requestId: null };
}

async function request<T>(
  url: string,
  decode: (value: unknown) => T,
  signal?: AbortSignal,
): Promise<T> {
  let response: Response;
  try {
    response = await fetch(url, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      credentials: 'same-origin',
      signal: signal ?? null,
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw new StaffApiError({
        status: 0,
        code: 'ABORTED',
        message: 'The request was cancelled.',
      });
    }
    throw new StaffApiError({
      status: 0,
      code: 'NETWORK_ERROR',
      message: 'Could not reach the server. Check your connection and try again.',
    });
  }

  if (!response.ok) {
    const envelope = await readEnvelope(response);
    throw new StaffApiError({
      status: response.status,
      code: envelope.code,
      message: envelope.message,
      requestId: envelope.requestId,
    });
  }

  let body: unknown;
  try {
    body = await response.json();
  } catch {
    throw new StaffApiError({
      status: response.status,
      code: 'INVALID_RESPONSE',
      message: 'The server returned a malformed response.',
    });
  }
  return decode(body);
}

export function fetchStaffQuestionList(
  query: StaffQuestionListQuery,
  signal?: AbortSignal,
): Promise<StaffQuestionListDto> {
  return request(buildStaffQuestionListUrl(query), decodeStaffQuestionListDto, signal);
}

export function fetchStaffQuestionDetail(
  questionId: string,
  signal?: AbortSignal,
): Promise<StaffQuestionDetailDto> {
  return request(
    `/api/v1/staff/questions/${encodeURIComponent(questionId)}`,
    decodeStaffQuestionDetailDto,
    signal,
  );
}
