import 'server-only';

/**
 * `POST /api/v1/staff/questions/[id]/versions/[versionId]/publish` — Phase
 * 04K staff version publish.
 *
 * Thin HTTP adapter over `staffPublishVersion` (Phase 04F boundary). Both ids
 * come from the path; the body is an empty JSON object `{}`. Success is 200.
 * Separation of duties, the publish gate, I-3 rollup and I-5 immutability
 * stay in the domain service.
 */

import { staffPublishVersion } from '@/server/questions/staff-write-boundary';
import { handleStaffWrite } from '@/server/questions/write-api/handler';
import { toPublishDto } from '@/server/questions/write-api/dto';
import { parseWireInput, publishVersionWireSchema } from '@/server/questions/write-api/input';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

const ROUTE = 'POST /api/v1/staff/questions/[id]/versions/[versionId]/publish';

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
      // Shape validation for the path ids. The domain service has no Zod
      // schema (see write-api/input.ts); without this an invalid UUID would
      // reach a database cast and surface as 500.
      parseWireInput(publishVersionWireSchema, {
        questionId: params['id'] as string,
        versionId: params['versionId'] as string,
      }) as Parameters<typeof staffPublishVersion>[0],
    execute: staffPublishVersion,
    toDto: toPublishDto,
  });
}

export async function POST(request: Request, context: RouteContext): Promise<Response> {
  return handle(request, context);
}

/** Refused with 405 so the caller receives the JSON envelope, not HTML. */
export async function PATCH(request: Request, context: RouteContext): Promise<Response> {
  return handle(request, context);
}
