import 'server-only';

/**
 * `POST /api/v1/staff/questions/[id]/revisions` — Phase 04K staff revision
 * creation.
 *
 * Thin HTTP adapter over `staffCreateRevision` (Phase 04F boundary). The
 * domain input is only `{ questionId }`, so the body is an empty JSON object
 * `{}`; `questionId` comes from the path. Success is 201 Created (a new
 * DRAFT version exists after this call).
 */

import { staffCreateRevision } from '@/server/questions/staff-write-boundary';
import { handleStaffWrite } from '@/server/questions/write-api/handler';
import { toCreateRevisionDto } from '@/server/questions/write-api/dto';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

const ROUTE = 'POST /api/v1/staff/questions/[id]/revisions';

type RouteContext = { params: Promise<{ id: string }> };

async function handle(request: Request, context: RouteContext): Promise<Response> {
  const { id } = await context.params;
  return handleStaffWrite({
    request,
    route: ROUTE,
    allowedMethod: 'POST',
    successStatus: 201,
    params: { id },
    buildInput: (_json, params) =>
      ({ questionId: params['id'] as string }) as Parameters<typeof staffCreateRevision>[0],
    execute: staffCreateRevision,
    toDto: toCreateRevisionDto,
  });
}

export async function POST(request: Request, context: RouteContext): Promise<Response> {
  return handle(request, context);
}

/** Refused with 405 so the caller receives the JSON envelope, not HTML. */
export async function PATCH(request: Request, context: RouteContext): Promise<Response> {
  return handle(request, context);
}
