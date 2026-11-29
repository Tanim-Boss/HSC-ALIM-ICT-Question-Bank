# Phase 04K — Staff Write API Route Handlers: Implementation Record

**Status at Phase 04K completion:** implemented in application code and tests. **No migration, schema change, RLS/grant change, database operation or deployment was added in that phase.** P5b was then separately gated and not implemented. **Current status:** P5b is implemented by [Phase 04L](./phase-04l-persistent-rate-limiter.md); writes still fail closed unless required policy configuration is supplied and the persistent database operation succeeds.

- **Date:** 2026-11-29 (UTC)
- **Repository:** `Tanim-Boss/HSC-ALIM-ICT-Question-Bank`
- **Decisions applied:** the owner-approved Phase 04I security contract
  ([`phase-04i-staff-write-api-security-contract-decision-brief.md`](./phase-04i-staff-write-api-security-contract-decision-brief.md),
  SW-1 through SW-9) and the Phase 04J transport guard
  ([`phase-04j-staff-write-transport-guard.md`](./phase-04j-staff-write-transport-guard.md)).
  This document describes what was **built**, not a new decision.

## 1. What exists now

| Component | Path | Purpose |
|---|---|---|
| Shared adapter | `server/questions/write-api/handler.ts` | One implementation of guard → boundary → projection for all eight handlers |
| Composition root | `server/questions/write-api/composition.ts` | Assembles guard deps + configured persistent IP and actor/action limiters; missing/invalid config fails closed |
| Wire DTOs | `server/questions/write-api/dto.ts` | Explicit field-by-field mappers; `Date` → ISO-8601 UTC |
| Route Handlers | `app/api/v1/staff/questions/**/route.ts` | Eight thin adapters (see §2) |
| Tests | `tests/unit/questions/write-api/write-routes.test.ts` | 49 HTTP-contract cases driving the real handlers |

## 2. Endpoint / method map

All paths are under `/api/v1/staff/questions` (OD-17 §5). `questionId` and `versionId` in the path
are resource locators, never credentials; authorization is re-evaluated on every request inside the
domain service.

| # | Method + path | Boundary function | Success | Request body (JSON) |
|---|---|---|---|---|
| 1 | `POST /api/v1/staff/questions` | `staffCreateQuestion` | 201 | `CreateQuestionInput` verbatim (existing Zod schema) |
| 2 | `PATCH /api/v1/staff/questions/[id]/versions/[versionId]/draft` | `staffSaveDraft` | 200 | `{ expectedUpdatedAt, draft }`; ids from path |
| 3 | `POST /api/v1/staff/questions/[id]/revisions` | `staffCreateRevision` | 201 | `{}`; `questionId` from path |
| 4 | `POST /api/v1/staff/questions/[id]/versions/[versionId]/verify-answer-key` | `staffVerifyAnswerKey` | 200 | `{}`; ids from path |
| 5 | `POST /api/v1/staff/questions/[id]/versions/[versionId]/archive` | `staffArchiveVersion` | 200 | `{}`; ids from path |
| 6 | `POST /api/v1/staff/questions/[id]/archive` | `staffArchiveQuestion` | 200 | `{}`; `questionId` from path |
| 7 | `PATCH /api/v1/staff/questions/[id]/type` | `staffChangeQuestionType` | 200 | `{ nextType }`; `questionId` from path |
| 8 | `POST /api/v1/staff/questions/[id]/versions/[versionId]/publish` | `staffPublishVersion` | 200 | `{}`; ids from path |

**Method policy.** Each operation accepts exactly one method. The shared adapter refuses the other
with 405 and `Allow: <operation method>`, returning the JSON envelope rather than a framework HTML
page. Other HTTP methods (GET/PUT/DELETE/…) on these paths receive the framework 405.

**Success statuses.** 201 for the two creates (`createQuestion`, `createRevision` — a new resource
exists after the call); 200 for the six updates/actions. This follows REST convention; OD-17 §9
defines error statuses but no success statuses, so the choice is recorded here as the 04K
determination.

**Request fields.** No field was invented. All eight operations validate through Zod schemas inside
the domain service, after authorization (Phase 04I §4.6). Six reuse the existing schemas
(`server/questions/authoring/schemas.ts`) verbatim. The remaining two (`changeQuestionType`,
`publishVersion`) now have co-located schemas (`changeQuestionTypeInputSchema`,
`publishVersionInputSchema`) that validate the existing TypeScript interface
(`{ questionId, nextType }` / `{ questionId, versionId }`) — UUID format and enum membership,
same `VALIDATION_FAILED` 422 the other six throw. See §5.

**Response DTOs.** No field was invented. Each response is the existing boundary result projected
field-by-field (`server/questions/write-api/dto.ts`); the only transformation is `Date` →
ISO-8601 UTC string (OD-17 §7), exactly as the Phase 04G read DTOs do. Unknown keys on the domain
object are dropped, never spread.

**No operation was withheld.** All eight boundary entry points have a defined input type and result
type, so all eight are exposed. The wire representation above (paths, methods, success statuses) is
the 04K determination recorded here; Phase 04I §9 explicitly left endpoint paths/methods to a
separate contract task, and this phase is that task.

## 3. How each endpoint connects to the boundary

Every handler is the same five steps, written once in `handleStaffWrite`:

```text
route handler (thin; ~30 lines each)
  └─ handleStaffWrite                       server/questions/write-api/handler.ts
       1. loadStaffWriteComposition         guard deps + actor limiter (fail closed)
       2. guardStaffWriteRequest            Stages A → B → C (no identity, no domain)
       3. buildInput(json, params)          merge path ids + body; NO schema validation
       4. staff<Verb>(input, { limiter, requestId })   server/questions/staff-write-boundary.ts
            D. requireActor()               exactly once
            E. enforceRateLimit(actor:<id>:<action>)   server-owned action class
            F. existing domain service      authorize → validate → lock → write + audit
       5. toDto(result) + staffWriteJsonResponse / staffWriteErrorResponse   Stage G
```

- **No duplication.** Authorization, Zod validation, content profiles, row locking, optimistic
  concurrency, separation of duties, transactions, audit and database-error mapping all stay in the
  domain services. The handler imports no Prisma client, no domain service and no `requireActor`
  (pinned by source-scan tests).
- **Exactly one `requireActor()` per write.** It runs inside `executeStaffWrite` in the boundary.
  Neither the guard nor the handler resolves identity.
- **Action-class mapping is untouched.** `server/questions/write-api/action-class.ts` remains the
  single operation → declared-action map (eight entry points onto six actions). Each route
  delegates to its own boundary function, so the correct action class follows by construction.
- **Request ID.** The guard mints one id before Stage A and returns it on both outcomes. The
  handler passes it to the boundary as `dependencies.requestId` (audit correlation) and uses it for
  the response envelope and `X-Request-Id`. The boundary overwrites any `requestId` inside the
  input DTO with it, so a caller-supplied id can never reach the audit trail. No request header is
  ever read for the id.

## 4. Security guard integration and failure behavior

Every Phase 04I/04J decision is preserved by construction (the handler calls the existing guard and
boundary; it adds no branch of its own):

| Control | Where it lives | Failure |
|---|---|---|
| Exact-match Origin allowlist; no Referer fallback | Stage A (`metadata.ts`) | 403 `FORBIDDEN` (generic, indistinguishable from authorization denial) |
| `Sec-Fetch-Site: same-origin` required | Stage A | 403 `FORBIDDEN` |
| Configured Host allowlist | Stage A | 403 `FORBIDDEN` |
| JSON-only Content-Type (`application/json`, optional `charset=utf-8`) | Stage A (`content-type.ts`) | 415 `INVALID_CONTENT_TYPE` |
| Content-Encoding absent or `identity` only | Stage A | 415 `UNSUPPORTED_CONTENT_ENCODING` |
| Stage A before body/identity/limiter | `guard.ts` ordering | body stream never pulled on refusal (proven by tests) |
| Bounded streaming body (inclusive ceiling) | Stage C (`bounded-body.ts`) | 413 `PAYLOAD_TOO_LARGE`, stream cancelled |
| Trusted-proxy-aware client IP | Stage B (`client-ip.ts`) | 503 `RATE_LIMIT_UNAVAILABLE` |
| Pre-auth IP limiter (Stage B) | `guard.ts` | 429 `RATE_LIMITED` / 503 `RATE_LIMIT_UNAVAILABLE` |
| Exactly one `requireActor()` (Stage D) | boundary | 401 `UNAUTHENTICATED` / 403 `INACTIVE` |
| Post-auth actor limiter (Stage E), key `actor:<id>:<action>` | boundary | 429 / 503, domain never invoked |
| Fail-closed limiter (absent/throwing/malformed) | `rate-limit.ts` | 503, never 500, never in-memory fallback |
| Safe envelope + `X-Request-Id` + `private, no-store` | Stage G (`errors.ts`, `shared/http.ts`) | every response, success or failure |
| Secure/HttpOnly/SameSite=Lax cookies | `lib/supabase/cookie-policy.ts` (Phase 04J) | unchanged |
| Separation of duties + authorization | domain services (Stage F) | 403 `FORBIDDEN` |

**Phase 04K baseline.** At completion of this phase, `loadStaffWriteComposition()` composed no
limiter because P5b had not yet been authorized. The guard therefore refused writes at Stage B with
503 before reading the body or resolving identity. Phase 04L now supplies the persistent adapter at
this seam. Under the current implementation, writes still fail closed unless valid policy
configuration is supplied and each PostgreSQL operation succeeds. An in-memory counter is never a
fallback.

## 5. Security-ordering correction (authorization precedes validation)

`changeQuestionType` and `publishVersion` originally took plain TypeScript interfaces with no
runtime schema, so an invalid UUID would reach a `::uuid` database cast and surface as a sanitized
500. The first Phase 04K implementation put the shape check at the transport
(`server/questions/write-api/input.ts`), running it in `buildInput` **before** `requireActor()` and
domain authorization. That violated Phase 04I §4.6: semantic validation must not precede identity
resolution and authorization, because it discloses input-shape information to unauthorized callers.

The correction moves the check into the domain services, immediately after `authorize` and before
any lock or read:

```text
requireActor (D) → actor limiter (E) → authorize → validate → lock/write/audit (F)
```

`change-type.ts` and `gate.ts` now define co-located Zod schemas and call `parseInput` after
`authorize`, exactly as the other six operations do in `authoring/commands.ts`. The transport
performs no semantic validation: every `buildInput` only combines path identifiers with the
already-parsed JSON value. `server/questions/write-api/input.ts` was deleted.

The schemas are deliberately **non-strict** (`z.object`, not `z.strictObject`): unknown properties
are stripped, not rejected. The service reads only the declared fields from the parsed data, so a
caller-supplied extra property (e.g. a legacy bypass flag) is inert and the AMB-5 gate still runs.
This preserves the behavioural proof in `tests/unit/questions/amb5-service-enforcement.test.ts`,
which smuggles an extra property and asserts the gate refuses. The security-relevant checks —
UUID format and enum membership — are identical to the strict schemas. The AMB-5 fixture ids were
updated from non-UUID (`'q-1'`) to a valid UUID so the service reaches the gate; no assertion was
changed.

## 6. Tests

`tests/unit/questions/write-api/write-routes.test.ts` (57 cases) drives the real Route Handler
exports with real `Request` objects. Only the composition root and the boundary are faked; the
guard, body reader, DTO mappers and error projection are production code.

Covered: successful delegation for all eight operations (correct boundary function, correct input
assembly, correct status, ISO DTO, request-id consistency, no-store headers); malformed JSON (400);
no transport semantic validation — invalid UUID/enum values reach the boundary unvalidated
(Phase 04I §4.6); `UNAUTHENTICATED` (401), `FORBIDDEN` (403), `VALIDATION_FAILED` (422),
`CONFLICT` (409), generic 500 with no internal detail; Origin/Host/`Sec-Fetch-Site` rejection
(403); Content-Type (415); Content-Encoding (415); oversized body (413); unusable configuration
(503); IP limiter denial (429 + `Retry-After`), unavailable (503) and throwing (503); actor
limiter denial (429) and outage (503) via the boundary; caller-supplied `X-Request-Id` and body
`requestId` never reaching the audit correlation; method policy (405 + `Allow`); no boundary entry
on any guard refusal; source scans pinning no Prisma/domain/`requireActor` import, no semantic
validation (no Zod/`safeParse`) in any route, and exactly one boundary function per route.

`tests/unit/questions/write-api/validation-order.test.ts` (9 cases) proves the corrected execution
order by driving the real boundary and real domain services (only session and database edges
faked): unauthenticated + invalid input → `UNAUTHENTICATED` with no transaction; unauthorized +
invalid input → `FORBIDDEN` with no validation and no transaction; authorized + invalid input →
`VALIDATION_FAILED` with no transaction; authorized + valid input → the domain proceeds (write
recorded for change-type, transaction opened for publish). The recorded database calls are the
witness that validation ran only after authorization.

The full unit suite (64 files, 1714 tests) passes with no existing test weakened, deleted or
skipped. PostgreSQL integration tests for the boundary already exist
(`tests/integration/questions/staff-write-boundary.test.ts`) and are unaffected; no new integration
test was added because route integration would duplicate that coverage without a database-backed
limiter (P5b).

## 7. Explicit non-goals honoured

In Phase 04K there was no P5b adapter, migration, Prisma schema/index/constraint change, RLS/grant
change, hosted database access, G-1 change, deployment or workflow dispatch. Phase 04L adds the
separately reviewed adapter and migration; it does not change Phase 04I/04J decisions, domain
authorization rules, or add a student/guest/public write API. No production deployment authorization
is implied.

## 8. Remaining limitations

1. **Phase 04K had no limiter adapter.** Phase 04L adds the adapter; current writes remain fail-closed without valid configuration or successful PostgreSQL operations.
2. **Unmapped write-path domain codes are 500.** The shared status table covers the codes these
   operations raise (`UNAUTHENTICATED`, `INACTIVE`, `FORBIDDEN`, `NOT_FOUND`, `CONFLICT`,
   `VALIDATION_FAILED`, `CONTENT_PROFILE_INVALID`, `RATE_LIMITED`, `RATE_LIMIT_UNAVAILABLE`); other
   invariant/`*_CONFLICT` codes remain a logged generic 500 per OD-17 §9 (do not guess a status).
3. **Proxy topology is configuration, not proof.** `STAFF_WRITE_TRUSTED_PROXY_HOPS` must match the
   real deployment.
4. **Local HTTP development** cannot store the now-`Secure` session cookie; use an HTTPS origin.
