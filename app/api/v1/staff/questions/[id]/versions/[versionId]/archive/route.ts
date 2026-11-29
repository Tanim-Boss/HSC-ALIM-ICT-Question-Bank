import 'server-only';

/**
 * `POST /api/v1/staff/questions/[id]/versions/[versionId]/archive` — Phase
 * 04K staff version archive.
 *
 * Thin HTTP adapter over `staffArchiveVersion` (Phase 04F boundary). Both ids
 * come from the path; the body is an empty JSON object `{}`. Success is 200.
 */

import { staffArchiveVersion } from '@/server/questions/staff-write-boundary';
import { handleStaffWrite } from '@/server/questions/write-api/handler';
import { toArchiveDto } from '@/server/questions/write-api/dto';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

const ROUTE = 'POST /api/v1/staff/questions/[id]/versions/[versionId]/archive';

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
      }) as Parameters<typeof staffArchiveVersion>[0],
    execute: staffArchiveVersion,
    toDto: toArchiveDto,
  });
}

export async function POST(request: Request, context: RouteContext): Promise<Response> {
  return handle(request, context);
}

/** Refused with 405 so the caller receives the JSON envelope, not HTML. */
export async function PATCH(request: Request, context: RouteContext): Promise<Response> {
  return handle(request, context);
}
