import 'server-only';

/**
 * `PATCH /api/v1/staff/questions/[id]/type` — Phase 04K staff question type
 * change.
 *
 * Thin HTTP adapter over `staffChangeQuestionType` (Phase 04F boundary).
 * `questionId` comes from the path; the body carries `{ nextType }`. Success
 * is 200. The I-6 and AMB-5 gates stay in the domain service.
 */

import { staffChangeQuestionType } from '@/server/questions/staff-write-boundary';
import { handleStaffWrite } from '@/server/questions/write-api/handler';
import { toChangeQuestionTypeDto } from '@/server/questions/write-api/dto';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

const ROUTE = 'PATCH /api/v1/staff/questions/[id]/type';

type RouteContext = { params: Promise<{ id: string }> };

async function handle(request: Request, context: RouteContext): Promise<Response> {
  const { id } = await context.params;
  return handleStaffWrite({
    request,
    route: ROUTE,
    allowedMethod: 'PATCH',
    successStatus: 200,
    params: { id },
    buildInput: (json, params) => {
      const body = (json ?? {}) as Record<string, unknown>;
      // Combine path id + body field only. NO semantic validation here:
      // Phase 04I §4.6 requires the domain authorization decision (after
      // identity resolution) to precede any UUID/enum check. The domain
      // validates the input; an invalid value is rejected there, not here.
      return {
        questionId: params['id'] as string,
        nextType: body['nextType'],
      } as Parameters<typeof staffChangeQuestionType>[0];
    },
    execute: staffChangeQuestionType,
    toDto: toChangeQuestionTypeDto,
  });
}

export async function PATCH(request: Request, context: RouteContext): Promise<Response> {
  return handle(request, context);
}

/** Refused with 405 so the caller receives the JSON envelope, not HTML. */
export async function POST(request: Request, context: RouteContext): Promise<Response> {
  return handle(request, context);
}
