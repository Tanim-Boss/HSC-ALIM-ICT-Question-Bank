import 'server-only';

/**
 * `POST /api/v1/staff/questions/[id]/archive` — Phase 04K staff question
 * archive.
 *
 * Thin HTTP adapter over `staffArchiveQuestion` (Phase 04F boundary). The
 * domain input is only `{ questionId }`, so the body is an empty JSON object
 * `{}`; `questionId` comes from the path. Success is 200.
 */

import { staffArchiveQuestion } from '@/server/questions/staff-write-boundary';
import { handleStaffWrite } from '@/server/questions/write-api/handler';
import { toArchiveDto } from '@/server/questions/write-api/dto';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

const ROUTE = 'POST /api/v1/staff/questions/[id]/archive';

type RouteContext = { params: Promise<{ id: string }> };

async function handle(request: Request, context: RouteContext): Promise<Response> {
  const { id } = await context.params;
  return handleStaffWrite({
    request,
    route: ROUTE,
    allowedMethod: 'POST',
    successStatus: 200,
    params: { id },
    buildInput: (_json, params) =>
      ({ questionId: params['id'] as string }) as Parameters<typeof staffArchiveQuestion>[0],
    execute: staffArchiveQuestion,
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
