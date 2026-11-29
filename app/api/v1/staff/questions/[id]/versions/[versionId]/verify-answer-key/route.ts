import 'server-only';

/**
 * `POST /api/v1/staff/questions/[id]/versions/[versionId]/verify-answer-key`
 * — Phase 04K staff answer-key verification.
 *
 * Thin HTTP adapter over `staffVerifyAnswerKey` (Phase 04F boundary). Both
 * ids come from the path; the body is an empty JSON object `{}`. Success is
 * 200. Separation of duties (last editor cannot verify unless SUPER_ADMIN)
 * stays in the domain service.
 */

import { staffVerifyAnswerKey } from '@/server/questions/staff-write-boundary';
import { handleStaffWrite } from '@/server/questions/write-api/handler';
import { toVerifyAnswerKeyDto } from '@/server/questions/write-api/dto';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

const ROUTE = 'POST /api/v1/staff/questions/[id]/versions/[versionId]/verify-answer-key';

type RouteContext = { params: Promise<{ id: string; versionId: string }> };

async function handle(request: Request, context: RouteContext): Promise<Response> {
  const { id, versionId } = await context.params;
  return handleStaffWrite({
    request,
    route: ROUTE,
    allowedMethod: 'POST',
    successStatus: 200,
    params: { id, versionId },
    buildInput: (_json, params) =>
      ({
        questionId: params['id'] as string,
        versionId: params['versionId'] as string,
      }) as Parameters<typeof staffVerifyAnswerKey>[0],
    execute: staffVerifyAnswerKey,
    toDto: toVerifyAnswerKeyDto,
  });
}

export async function POST(request: Request, context: RouteContext): Promise<Response> {
  return handle(request, context);
}

/** Refused with 405 so the caller receives the JSON envelope, not HTML. */
export async function PATCH(request: Request, context: RouteContext): Promise<Response> {
  return handle(request, context);
}
