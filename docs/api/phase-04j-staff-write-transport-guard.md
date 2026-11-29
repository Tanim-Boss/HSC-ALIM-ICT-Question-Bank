# Phase 04J — Staff Write Transport Guard: Implementation Record

**Status at Phase 04J completion:** implemented in application code and tests. **No Route Handler, no UI, no migration, no database operation and no deployment were added in that phase.** P5b was then separately gated and not implemented. **Current status:** P5b is implemented by [Phase 04L](./phase-04l-persistent-rate-limiter.md); activation remains configuration- and operations-gated. The P5b limitations below describe the Phase 04J baseline.

- **Date:** 2026-11-28 (UTC)
- **Repository:** `Tanim-Boss/HSC-ALIM-ICT-Question-Bank`
- **Decisions applied:** the owner-approved decisions recorded in the Phase 04J task and, where they
  point to it, the Phase 04I brief
  ([`phase-04i-staff-write-api-security-contract-decision-brief.md`](./phase-04i-staff-write-api-security-contract-decision-brief.md)).
  This document describes what was **built**, not a new decision.

## 1. What exists now

| Component | Path | Purpose |
|---|---|---|
| Transport configuration | `server/questions/write-api/transport-config.ts` | Explicit, server-owned Origin/Host allowlists, byte ceiling, trusted-proxy hop count. No defaults. |
| Content-Type parser | `server/questions/write-api/content-type.ts` | Exactly `application/json`, optional `charset=utf-8` quoted or unquoted (parsed, never string-compared). |
| Stage A — metadata | `server/questions/write-api/metadata.ts` | Method, Host, Origin, `Sec-Fetch-Site`, Content-Type, Content-Encoding. Pure, no body, no identity. |
| Trusted client address | `server/questions/write-api/client-ip.ts` | `X-Forwarded-For` trusted suffix selected by configured hops; no fallback header. |
| Stage C — bounded body | `server/questions/write-api/bounded-body.ts` | Streaming byte counter with early abort, then strict UTF-8 JSON parse. |
| Guard (A → B → C) | `server/questions/write-api/guard.ts` | Orchestrates the pre-identity stages. No identity, no authorization, no Prisma. |
| Composition root | `server/questions/write-api/dependencies.ts` | Reads configuration once; injects the IP limiter; fails closed. |
| Stage G projection | `server/questions/write-api/errors.ts` | Shared envelope, `RATE_LIMITED` → 429, truthful `Retry-After`, bounded validation details. |
| Limiter port | `server/shared/rate-limit.ts` | One contract, three outcomes, fail-closed classification, no key composition. |
| Operation → action map | `server/questions/write-api/action-class.ts` | Eight entry points onto six declared actions; both limiter keys. |
| Shared HTTP primitives | `server/shared/http.ts` | Envelope, no-store headers, request-id header, status table, detail projection. |
| Stage D/E seam | `server/questions/staff-write-boundary.ts` | One `requireActor()`, then the actor limiter, then the domain service. |
| Auth cookie policy | `lib/supabase/cookie-policy.ts` | `Secure`, `HttpOnly`, `SameSite=Lax`, host-only. |

## 2. Stage A–G execution order

```text
route handler (future; not part of this phase)
  └─ guardStaffWriteRequest                    server/questions/write-api/guard.ts
       A. validateStaffWriteMetadata           method → Host → Origin → Sec-Fetch-Site → Content-Type
       │                                        → Content-Encoding (identity/absent only)
       B. resolveTrustedClientIp → enforceRateLimit(ip:<address>)
       C. isUsableBodyCeiling → readAndParseJsonBody
  └─ staff<Verb>(input, deps)                  server/questions/staff-write-boundary.ts
       D. requireActor()                        exactly once
       E. enforceRateLimit(actor:<id>:<action>)  server-owned action class
       F. existing domain service               authorize → validate → lock → write + audit
  └─ staffWriteJsonResponse / staffWriteErrorResponse
       G. explicit body, Cache-Control: private, no-store, X-Request-Id
```

- **Stage A never reads the body.** Its input type has no body field, and the guard does not touch
  `request.body` until Stage C. The tests pass a body getter that throws to prove it.
- **Stage A never resolves identity.** It imports no session, no `requireActor` and no Prisma; a source
  scan pins that.
- **Stage B** consults the limiter after Stage A and before any byte is read. A denial is 429; an
  absent limiter, an adapter error or an unusable decision is a fail-closed 503.
- **Stage C** measures bytes from the stream (never `Content-Length`), refuses the first chunk that
  takes the total past the ceiling, cancels the reader and drops the partial buffer.
- **Stage D/E** are the only identity and actor-budget steps; the domain service keeps every
  authorization, transaction, separation-of-duties and audit concern.
- **Stage G** signs responses with a server-generated request id and never echoes a caller header.

## 3. Eight entry points, six action classes

Rate-limit granularity is **per declared action class** (approved decision SW-6.1a), not per URL:

| Entry point | Declared action |
|---|---|
| `staffCreateQuestion` | `question.create` |
| `staffSaveDraft` | `question.edit_draft` |
| `staffCreateRevision` | `question.edit_draft` |
| `staffVerifyAnswerKey` | `answer_key.verify` |
| `staffArchiveVersion` | `question.archive` |
| `staffArchiveQuestion` | `question.archive` |
| `staffChangeQuestionType` | `question.change_type` |
| `staffPublishVersion` | `question.publish` |

Keys: `ip:<trusted address>` (Stage B) and `actor:<verified actor id>:<action>` (Stage E). The mapping
is a single exported constant and its values are constrained to the permission matrix's `Action`
union, so the limiter and `authorize()` cannot disagree about which operation is running.

## 4. Configuration (server-only, no defaults)

| Variable | Meaning |
|---|---|
| `STAFF_WRITE_TRUSTED_ORIGINS` | Comma-separated canonical origins (`https://app.example`). Exact match; no derivation from Host or `X-Forwarded-Host`. |
| `STAFF_WRITE_TRUSTED_HOSTS` | Comma-separated `host[:port]` values; normalised to lowercase. |
| `STAFF_WRITE_MAX_BODY_BYTES` | The inclusive body ceiling. **Owner-supplied value; none is stated here.** |
| `STAFF_WRITE_TRUSTED_PROXY_HOPS` | Number of trusted reverse proxies; the client address is the Nth `X-Forwarded-For` entry from the right. Absent ⇒ Stage B refuses every write. |

Missing, blank, malformed or duplicated values are issues, and the composition root answers 503. There
is no `localhost` default and no permit-all mode.

## 5. Limiter port and failure semantics

```ts
interface RateLimiterPort {
  consume(attempt: { key: string }): Promise<RateLimitDecision>;
}
type RateLimitDecision =
  | { outcome: 'allowed' }
  | { outcome: 'denied'; retryAfterSeconds?: number }
  | { outcome: 'unavailable' };
```

- **Injected**, never a module-level mutable singleton, never selectable or configurable by a request.
- **No in-memory production limiter.** At the Phase 04J baseline, no adapter was composed because
  P5b was not authorized. Phase 04L now composes a persistent PostgreSQL adapter; missing
  configuration or a failed database operation remains fail-closed.
- **Denial** → `RATE_LIMITED` → HTTP 429; `Retry-After` only when a valid whole-second duration was
  supplied.
- **Outage / absent port / malformed decision** → `RATE_LIMIT_UNAVAILABLE` → HTTP 503, domain service
  never invoked.
- Neither outcome is a 500, and neither message exposes a provider, threshold, counter or key.

## 6. Cookie policy

`lib/supabase/cookie-policy.ts` supplies `{ path: '/', secure: true, httpOnly: true, sameSite: 'lax' }`
with **no `Domain`** to both server-side Supabase clients (`lib/supabase/server.ts`,
`lib/supabase/proxy.ts`). The pinned `@supabase/ssr@0.12.7` defaults are `httpOnly: false` with no
`secure` attribute, so the policy is passed explicitly rather than inherited.

Consequences stated honestly: `Secure` means a plain-HTTP local dev origin will not store the session
cookie; `HttpOnly` means browser JavaScript cannot read it, which is why staff routes authenticate
server-side only. No hosted Supabase setting was read or changed.

## 7. Error projection

- Envelope preserved: `{ error: { code, message, requestId } }`.
- Optional `details`: at most 20 `{ code, field }` entries, projected from a multi-violation failure.
  Raw `violations[]`, messages, invariants and constraint names are never serialized.
- Transport refusals use their own codes: `INVALID_REQUEST` (400), `METHOD_NOT_ALLOWED` (405 +
  `Allow`), `PAYLOAD_TOO_LARGE` (413), `INVALID_CONTENT_TYPE` (415), `UNSUPPORTED_CONTENT_ENCODING`
  (415), `SERVICE_UNAVAILABLE` (503).
- **CSRF metadata refusals are not a transport code.** A Host, Origin or `Sec-Fetch-Site` rejection
  reuses the existing domain code `FORBIDDEN` with HTTP 403 and the same message `authorize()` uses
  (`You do not have permission to do that.`). No header name, expected value, allowlist or `Referer`
  hint is disclosed, and every metadata failure produces a byte-identical body, so the response cannot
  be used to distinguish which check failed. The specific reason stays server-side.
- **Content-Encoding**: absent or `identity` (case-insensitive) is accepted; every other value
  (`gzip`, `br`, `deflate`, an empty value, a comma-joined chain/repeat) is refused with 415
  `UNSUPPORTED_CONTENT_ENCODING` in Stage A — before the body is read, before identity and before the
  limiter counter is spent. No decompression code exists, so there is nothing to fall back to.
- Unmapped domain codes are logged and answered with a generic 500 (OD-17 §9: do not guess a status).

### 7.1 One authoritative request id (B1 / SW-8)

`guardStaffWriteRequest` mints **one** id per incoming request, before Stage A runs, and returns it on
both success and failure. That same value is:

1. passed by the route to `staff<Verb>(input, { …deps, requestId })` and stamped onto the domain input
   by the boundary (overwriting anything in the DTO), so the audit row's correlation column matches;
2. used for the response envelope's `error.requestId` / success body and the `X-Request-Id` header;
3. used for every server-side log entry about the request.

`staff-write-boundary` no longer generates its own id when a transport id is supplied. A non-HTTP
internal caller with no transport id gets a single server-generated fallback; a supplied but unusable id
fails closed with `StaffBoundaryCompositionError` **without generating a replacement** (identity is not
resolved, no domain write runs, and neither the log entry nor the error carries an id — the transport's
id stays the only one). Invalid and absent ids are therefore different internal outcomes, and no request
header is ever read for the id, so a caller cannot choose it.

## 8. Tests

| Area | File |
|---|---|
| Stage A | `tests/unit/questions/write-api/stage-a-metadata.test.ts` |
| Content-Type | `tests/unit/questions/write-api/content-type.test.ts` |
| Content-Encoding | `tests/unit/questions/write-api/content-encoding.test.ts` |
| Request id (B1) | `tests/unit/questions/write-api/request-id.test.ts` |
| Configuration | `tests/unit/questions/write-api/transport-config.test.ts` |
| Trusted client IP | `tests/unit/questions/write-api/client-ip.test.ts` |
| Stage B | `tests/unit/questions/write-api/stage-b-ip-limiter.test.ts` |
| Stage C | `tests/unit/questions/write-api/stage-c-bounded-body.test.ts` |
| Guard ordering / composition / server-only | `tests/unit/questions/write-api/guard.test.ts`, `…/server-only.test.ts` |
| Stage G / P12 | `tests/unit/questions/write-api/errors.test.ts` |
| Mapping / keys | `tests/unit/questions/write-api/action-class.test.ts` |
| Stage D/E | `tests/unit/questions/staff-write-actor-limiter.test.ts` |
| Cookie policy | `tests/unit/auth/cookie-policy.test.ts` |

The Phase 04F suites (`staff-write-boundary.test.ts`, unit and integration) now inject an explicitly
allowing limiter, because the default composition is fail closed. Their assertions are unchanged, and a
dedicated test asserts the fail-closed default.

## 9. Explicit non-goals honoured

No API Route Handler, no UI, no Prisma adapter, no migration, no schema/index/constraint change, no RLS
or grant change, no hosted database access, no deployment or workflow dispatch, no G-1 change, no
numeric rate-limit threshold or window, no in-memory production limiter, no automatic fallback, and no
change to any existing domain authorization decision.

## 10. Remaining limitations

1. **Phase 04J had no limiter adapter.** Phase 04L adds the persistent adapter. The current
   application still fails closed with 503 when required configuration is absent/invalid or the
   PostgreSQL operation is unavailable.
2. **At the Phase 04J baseline, no write transport was wired.** Phase 04K added the Route Handlers;
   they call the guard before the boundary using the shared composition root.
3. **Unmapped write-path domain codes are 500.** A full write status table (publish-gate invariant
   codes in particular) is a separate, explicit decision.
4. **Proxy topology is configuration, not proof.** `STAFF_WRITE_TRUSTED_PROXY_HOPS` must match the real
   deployment; a wrong value either refuses traffic (too high) or trusts a client-supplied entry (too
   low).
5. **Local HTTP development** cannot store the now-`Secure` session cookie; use an HTTPS origin.
