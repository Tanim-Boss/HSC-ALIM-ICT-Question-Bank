# Phase 04K — Staff Write API Route Handlers: Implementation Record

**Status:** implemented in application code and tests. **No migration, no schema change, no RLS/grant
change, no database operation and no deployment were added.** P5b (the persistent PostgreSQL limiter
adapter) remains separately gated and is **not** implemented; every write fails closed with 503 until
it is authorized.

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
| Composition root | `server/questions/write-api/composition.ts` | Assembles guard deps + actor limiter; fail-closed until P5b |
| Wire DTOs | `server/questions/write-api/dto.ts` | Explicit field-by-field mappers; `Date` → ISO-8601 UTC |
| Transport shape check | `server/questions/write-api/input.ts` | UUID/enum validation for the two operations with no domain Zod schema |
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

**Request fields.** No field was invented. Six operations reuse the existing Zod schemas
(`server/questions/authoring/schemas.ts`) verbatim through the domain service. The remaining two
(`changeQuestionType`, `publishVersion`) have no domain Zod schema; their wire shape is the existing
TypeScript interface (`{ questionId, nextType }` / `{ questionId, versionId }`), validated at the
transport by `server/questions/write-api/input.ts` (UUID + enum, strict-object, same
`VALIDATION_FAILED` 422 the domain throws). See §5.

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

**P5b fail-closed state.** `loadStaffWriteComposition()` composes no limiter (none is authorized).
The guard therefore refuses every write at Stage B with 503 before the body is read and before
identity is resolved. The endpoints are wired and tested against injected fakes, but in production
they return 503 until P5b is authorized, built and provisioned. This is the intended state, not a
defect, and it was preserved rather than weakened to make the endpoints appear operational.

## 5. The two operations without a domain Zod schema

`changeQuestionType` and `publishVersion` take plain TypeScript interfaces with no runtime schema.
An invalid UUID would reach a `::uuid` database cast and surface as a sanitized 500. Adding Zod
validation to those domain services was considered and rejected: the existing AMB-5 unit suite
drives them with non-UUID fake ids (`'q-1'`) against a mocked transaction client, and changing the
domain would break those tests. The shape check therefore lives at the transport
(`server/questions/write-api/input.ts`), validating only UUID format and enum membership with the
same `VALIDATION_FAILED` 422 the other six operations throw. The domain services are byte-identical
to Phase 04J.

The trade-off is stated honestly: for these two operations the shape outcome is disclosed before
identity (the handler validates before entering the boundary), whereas the other six validate after
identity and authorization inside the domain. UUID format and enum membership are not sensitive
parameter-set information, and the alternative (500 on invalid input) is worse. A future domain-side
schema can replace the transport check without changing the wire contract.

## 6. Tests

`tests/unit/questions/write-api/write-routes.test.ts` (49 cases) drives the real Route Handler
exports with real `Request` objects. Only the composition root and the boundary are faked; the
guard, body reader, DTO mappers and error projection are production code.

Covered: successful delegation for all eight operations (correct boundary function, correct input
assembly, correct status, ISO DTO, request-id consistency, no-store headers); malformed JSON (400);
transport shape validation for changeType/publish (422); `UNAUTHENTICATED` (401), `FORBIDDEN` (403),
`VALIDATION_FAILED` (422), `CONFLICT` (409), generic 500 with no internal detail; Origin/Host/
`Sec-Fetch-Site` rejection (403); Content-Type (415); Content-Encoding (415); oversized body (413);
unusable configuration (503); IP limiter denial (429 + `Retry-After`), unavailable (503) and
throwing (503); actor limiter denial (429) and outage (503) via the boundary; caller-supplied
`X-Request-Id` and body `requestId` never reaching the audit correlation; method policy (405 +
`Allow`); no boundary entry on any guard refusal; source scans pinning no Prisma/domain/`requireActor`
import in handlers and exactly one boundary function per route.

The full unit suite (63 files, 1697 tests) passes with no existing test weakened, deleted or
skipped. PostgreSQL integration tests for the boundary already exist
(`tests/integration/questions/staff-write-boundary.test.ts`) and are unaffected; no new integration
test was added because route integration would duplicate that coverage without a database-backed
limiter (P5b).

## 7. Explicit non-goals honoured

No P5b adapter, no migration, no Prisma schema/index/constraint change, no RLS/grant change, no
hosted database access, no G-1 change, no deployment or workflow dispatch, no change to Phase
04I/04J decisions, no change to domain authorization rules, no student/guest/public write API, no
unrelated refactor, no merge/approve/close of this PR. No production deployment authorization is
implied.

## 8. Remaining limitations

1. **No limiter adapter exists.** Until P5b is authorized, every staff write fails closed with 503.
2. **Unmapped write-path domain codes are 500.** The shared status table covers the codes these
   operations raise (`UNAUTHENTICATED`, `INACTIVE`, `FORBIDDEN`, `NOT_FOUND`, `CONFLICT`,
   `VALIDATION_FAILED`, `CONTENT_PROFILE_INVALID`, `RATE_LIMITED`, `RATE_LIMIT_UNAVAILABLE`); other
   invariant/`*_CONFLICT` codes remain a logged generic 500 per OD-17 §9 (do not guess a status).
3. **Proxy topology is configuration, not proof.** `STAFF_WRITE_TRUSTED_PROXY_HOPS` must match the
   real deployment.
4. **Local HTTP development** cannot store the now-`Secure` session cookie; use an HTTPS origin.
