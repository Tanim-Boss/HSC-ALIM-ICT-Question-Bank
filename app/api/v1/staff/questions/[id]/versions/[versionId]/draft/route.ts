import 'server-only';

/**
 * `PATCH /api/v1/staff/questions/[id]/versions/[versionId]/draft` — Phase 04K
 * staff draft save.
 *
 * Thin HTTP adapter over `staffSaveDraft` (Phase 04F boundary). `questionId`
 * and `versionId` come from the path (consistent with `GET …/[id]`); the body
 * carries `{ expectedUpdatedAt, draft }`. The full domain input is assembled
 * here and validated by the domain service after identity and authorization —
 * nothing is restated in this file. Success is 200.
 */

import { staffSaveDraft } from '@/server/questions/staff-write-boundary';
import { handleStaffWrite } from '@/server/questions/write-api/handler';
import { toSaveDraftDto } from '@/server/questions/write-api/dto';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

const ROUTE = 'PATCH /api/v1/staff/questions/[id]/versions/[versionId]/draft';

type RouteContext = { params: Promise<{ id: string; versionId: string }> };

async function handle(request: Request, context: RouteContext): Promise<Response> {
  const { id, versionId } = await context.params;
  return handleStaffWrite({
    request,
    route: ROUTE,
    allowedMethod: 'PATCH',
    successStatus: 200,
    params: { id, versionId },
    buildInput: (json, params) => {
      const body = (json ?? {}) as Record<string, unknown>;
      return {
        questionId: params['id'] as string,
        versionId: params['versionId'] as string,
        expectedUpdatedAt: body['expectedUpdatedAt'],
        draft: body['draft'],
      } as Parameters<typeof staffSaveDraft>[0];
    },
    execute: staffSaveDraft,
    toDto: toSaveDraftDto,
  });
}

export async function PATCH(request: Request, context: RouteContext): Promise<Response> {
  return handle(request, context);
}

/** Refused with 405 so the caller receives the JSON envelope, not HTML. */
export async function POST(request: Request, context: RouteContext): Promise<Response> {
  return handle(request, context);
}
