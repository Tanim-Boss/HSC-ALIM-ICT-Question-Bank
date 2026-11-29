import 'server-only';

/**
 * Shared adapter for the Phase 04K staff write Route Handlers.
 *
 * Every write handler is the same five steps, written once here so eight
 * handlers cannot drift apart:
 *
 *   1. Compose guard + actor-limiter dependencies (fail closed when the
 *      transport configuration is unusable).
 *   2. Run Stages A → B → C through `guardStaffWriteRequest` (pure metadata,
 *      IP limiter, bounded body). A refusal returns immediately; the boundary
 *      is never entered and identity is never resolved.
 *   3. Build the domain input from the parsed JSON plus the path parameters.
 *      No schema validation happens here — the domain service validates after
 *      identity and authorization (Phase 04I §4.6).
 *   4. Delegate to the existing Phase 04F boundary function with the
 *      authoritative request id from the guard. The boundary resolves identity
 *      exactly once (Stage D), enforces the actor budget (Stage E), then
 *      enters the domain service (Stage F).
 *   5. Project the result through an explicit DTO and the shared envelope
 *      (Stage G), or project any thrown error through the same envelope.
 *
 * What this module deliberately does NOT do
 * -----------------------------------------
 *   · No Prisma access, no query building, no business logic.
 *   · No `requireActor()` call — identity lives only in the boundary.
 *   · No limiter call — Stage B lives in the guard, Stage E in the boundary.
 *   · No schema validation — the domain owns it.
 *   · No caller-supplied actor id, role, permission or request id is ever
 *     read. The request id comes only from the guard.
 *
 * METHOD POLICY
 * -------------
 * The guard accepts POST and PATCH generically. Each operation allows exactly
 * one of them (see the route files). A request with the other method is
 * refused with 405 and an `Allow` header naming the operation's method, so
 * direct handler calls in tests match production routing (Next.js routes only
 * the exported methods to this handler).
 */

import type { StaffWriteDependencies } from '@/server/questions/staff-write-boundary';
import { newRequestId } from '@/server/shared/logger';

import { loadStaffWriteComposition } from './composition';
import {
  staffWriteErrorResponse,
  staffWriteJsonResponse,
  staffWriteRejectionResponse,
  writeRejection,
  type StaffWriteMethod,
} from './errors';
import { guardStaffWriteRequest } from './guard';

/** Path parameters for a route, as Next.js 16 provides them. */
export type WriteRouteParams = Record<string, string>;

export interface StaffWriteHandlerOptions<TInput, TResult, TDto> {
  /** The incoming HTTP request. */
  readonly request: Request;
  /** Fixed literal for log lines, e.g. `'POST /api/v1/staff/questions'`. */
  readonly route: string;
  /** The single HTTP method this operation accepts. */
  readonly allowedMethod: StaffWriteMethod;
  /** HTTP status for a successful write. */
  readonly successStatus: number;
  /** Path parameters from the route context (`{}` for collection routes). */
  readonly params: WriteRouteParams;
  /**
   * Builds the domain input from the guard-parsed JSON and the path
   * parameters. Must not validate schema — the domain does that after
   * identity and authorization. Must not read actor identity or request ids
   * from the JSON — the boundary overwrites `requestId` with the transport
   * id.
   */
  readonly buildInput: (json: unknown, params: WriteRouteParams) => TInput;
  /** The existing Phase 04F boundary function for this operation. */
  readonly execute: (input: TInput, dependencies: StaffWriteDependencies) => Promise<TResult>;
  /** Explicit wire DTO mapper for the boundary result. */
  readonly toDto: (result: TResult) => TDto;
}

/**
 * Runs one staff write request through the guard, the boundary and the
 * projection. Never throws: every outcome is a JSON `Response` with
 * `Cache-Control: private, no-store` and `X-Request-Id`.
 */
export async function handleStaffWrite<TInput, TResult, TDto>(
  options: StaffWriteHandlerOptions<TInput, TResult, TDto>,
): Promise<Response> {
  const { request, route, allowedMethod, successStatus, params } = options;

  // ── Composition (fail closed when the transport policy is unusable). ────
  // No request id exists yet (the guard mints it), so mint one here for this
  // refusal only. The guard never runs, so this is the only id for the request.
  const composition = loadStaffWriteComposition();
  if (!composition.ok) {
    const requestId = newRequestId();
    return staffWriteRejectionResponse(composition.rejection, requestId, route);
  }

  // ── Stages A → B → C (guard). ──────────────────────────────────────────
  // The guard mints the ONE authoritative request id before any stage runs.
  // It is used for the response envelope/header AND for audit correlation.
  const guardResult = await guardStaffWriteRequest(request, composition.composition.guard);
  if (!guardResult.ok) {
    return staffWriteRejectionResponse(guardResult.rejection, guardResult.requestId, route);
  }

  const { requestId } = guardResult;

  // ── Operation-specific method check. ───────────────────────────────────
  // The guard accepts POST and PATCH generically; each operation accepts one.
  // A mismatch is 405 with an `Allow` naming the operation's method.
  if (guardResult.method !== allowedMethod) {
    const rejection = writeRejection('method_not_allowed');
    // `writeRejection` sets `Allow: POST, PATCH`; narrow it to this operation.
    return staffWriteRejectionResponse({ ...rejection, allow: allowedMethod }, requestId, route);
  }

  // ── Stages D → E → F (boundary → domain). ──────────────────────────────
  // The boundary resolves identity exactly once, enforces the actor budget,
  // then delegates every domain concern to the existing service. The
  // transport id is passed through; the boundary overwrites any `requestId`
  // inside the input DTO with it.
  try {
    const input = options.buildInput(guardResult.json, params);
    const result = await options.execute(input, {
      limiter: composition.composition.actorLimiter,
      requestId,
    });
    return staffWriteJsonResponse(options.toDto(result), successStatus, requestId);
  } catch (error) {
    return staffWriteErrorResponse(error, requestId, route);
  }
}
