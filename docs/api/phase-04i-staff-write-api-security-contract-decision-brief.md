# Phase 04I — Staff Write API Security Contract: Owner Decision Brief

**Status:** DECISION PREPARATION ONLY. This brief makes no decision, approves no control, creates no
endpoint, and changes no application code, migration, schema, grant, RLS policy, configuration or
deployment. It is the one document the owner must answer before a single authenticated staff write
endpoint is built.

- **Date:** 2026-11-28 (UTC)
- **Repository:** `Tanim-Boss/HSC-ALIM-ICT-Question-Bank`
- **Branch:** `arena/dd690a6e-hsc-alim-ict-question-bank`
- **Evidence baseline:** `origin/main` at `fdd6edb23b1f9394d67f7d57138d6ce774f64779` (merge of PR #27).
  The branch was fast-forwarded from `0ac7fd2` onto that commit before this brief was written, so
  **every citation below resolves in the working tree.** Nothing was rebased, rewritten or force-pushed.
- **Database:** no production or staging database was contacted. No migration was applied.
- **Scope question this brief answers:** *what is the minimum security contract that must be settled
  before `POST`/`PATCH` Route Handlers for staff question authoring may exist?*

## Revision history

- **2026-11-28 — initial draft** (commit `bef9c44`): nine decisions framed, evidence baseline established.
- **2026-11-28 — review corrections** (this revision, same PR #28): four review findings resolved. **No
  owner decision was answered, no threshold supplied, and no control weakened.** The changes are
  corrections of internal consistency; where a recommendation changed, it became *stricter* or more
  precise, never looser.
  1. **Pre-auth limiter ordering.** §4 was restructured so that "the transport gate performs no database
     access" is true of the stage that claims it: the pure validation prefix (A) became separate from the
     pre-auth limiter (B), and a persistence table states exactly what each stage may write. *(A later
     revision in the same PR split this further — the body read left Stage A for its own stage; see the
     entry below.)* SW-5 gained **SW-5.1** (an injected port, with the adapter and its migration as
     separately authorized work) and **SW-5.2** (why IP and actor budgets are different keyspaces). §10
     gained T16–T18 to distinguish business rows, audit rows, profile provisioning and counter state.
  2. **SW-6 classification.** Reconciled across §1, §6, §8.1, §8.2 and §8.3. SW-6 is now split: the 429
     **wire contract** (SW-6.4) is a **local** decision because it changes the error module; only the
     **values** are release-only. Added SW-6.7 (quota spent on a refused request) as an explicit owner
     value rather than an implementer's silent choice.
  3. **Content-Type contract.** SW-7 no longer says "exactly `application/json`" while accepting
     `charset`. It now specifies parsed media-type matching with one accepted parameter (`charset=utf-8`),
     rejection of suffixes/unknown parameters/duplicates, and an explicit ban on raw-header string
     equality. §4 step 5 and T5 follow.
  4. **Limiter implementation boundary.** §7 splits P5 into **P5a** (the port — buildable in 04J with no
     Prisma import and no migration) and **P5b** (the Postgres adapter and counter table — separately
     authorized). SW-5.1 and §11 state plainly that a deterministic fake proves the caller, not the limit.
- **2026-11-28 — final consistency corrections** (this revision, same PR #28): two blocking findings
  resolved. **No owner decision answered, no threshold, ceiling, window or environment value invented, no
  control weakened, and P5b is not authorized.**
  1. **Stage A / streamed-body contradiction.** §4 moved from five stages to **six**: the streamed byte
     ceiling left the stage defined as reading no body and became **Stage C — bounded body read**,
     containing a byte counter (C.1) and a JSON parse of the bounded buffer (C.2), with schema validation
     left in Stage E where `authorize` already precedes it. New §4.1 tabulates reading vs parsing vs
     validating; §4.2 fixes C's position after the limiter and before identity and states the
     provisioning protection that follows; §4.3 states exactly what is disclosed pre-identity; §4.4 adds
     request-bytes consumption to the persistence table; SW-5.3 records that the limiter and the ceiling
     are complementary. P1/P4a/P4b, SW-7, §6, §8.1, T5–T7, T14, T16b, T17b, T20 and §11 follow.
  2. **Route Handler approval prerequisites.** §1 now states one prerequisite set — SW-1, SW-2, SW-3,
     SW-4, SW-5, SW-6.4, SW-7, SW-8, SW-9 — identical to §6, §8.1, §8.3 and §11. The previous list
     silently omitted SW-4, SW-5 and SW-6.4; all three are named as local blockers.

Labels used throughout — the same vocabulary as the other decision packages in `docs/`:

| Label | Meaning |
|---|---|
| **VERIFIED** | read directly from this repository at the evidence baseline, or measured in this session |
| **DECIDED** | already fixed by the owner in an earlier pass; not reopened here |
| **PROPOSED** | this brief's recommendation; not approved, not implemented |
| **DERIVED** | follows from VERIFIED facts by stated reasoning; not itself measured |
| **OWNER-SUPPLIED** | a value or choice that does not exist anywhere in the repository and must be supplied |
| **OPEN** | a decision with no answer |
| **BLOCKING (local)** | must be answered before local implementation, or the implementation will be reworked |
| **BLOCKING (release)** | local implementation may proceed; deployment and public exposure may not |
| **SEPARATELY AUTHORIZED** | outside this phase's scope: needs its own task, review and (where relevant) migration (used in SW-5, §7, §8.3) |

---

## 1. Executive summary

**Ten findings carry the brief. None of them selects a policy.**

1. **The prerequisite is already written down — but not answered.** OD-17 §12 says: *"Mutation endpoints
   must not be implemented until a concrete cookie-authenticated mutation protection policy exists. That
   policy must address Origin/Host validation, cookie attributes, and CSRF tokens where required"*
   (`docs/api/od-17-api-wire-contract-decision-brief.md:151-156`, §17 line 230). **This brief is that
   policy's decision input. It is not the policy.**
2. **The write application layer exists and is complete; the transport layer does not, and must not be
   the place a policy is invented.** Eight write functions are implemented and unit-tested —
   `staffCreateQuestion`, `staffSaveDraft`, `staffCreateRevision`, `staffVerifyAnswerKey`,
   `staffArchiveVersion`, `staffArchiveQuestion`, `staffChangeQuestionType`, `staffPublishVersion`
   (`server/questions/staff-write-boundary.ts:146-269`) — each resolving identity itself via
   `requireActor()` and delegating every authorization, validation, locking, audit and error-mapping
   concern to the existing domain service. Its own header comment states the blocker verbatim
   (`server/questions/staff-write-boundary.ts:35-40`).
3. **This is the most security-sensitive API in the product, and the only one whose failure is
   irreversible.** A forged read returns data; a forged write **publishes a wrong answer key**, which is
   then immutable (`PUBLISHED_VERSION_IMMUTABLE`, I-5), is snapshotted into exams, and cannot be
   retracted from learners who already saw it. The GET slice needed Origin policy for hygiene; the write
   slice needs it as the primary control.
4. **The session cookie as currently configured is not a defensible basis for a write API.** **VERIFIED:**
   the repository passes no `cookieOptions` to `createServerClient` (`lib/supabase/server.ts:26-41`,
   `lib/supabase/proxy.ts:26-41`), so the library defaults of the **pinned** `@supabase/ssr@0.12.7` apply.
   Read from the published package at that exact version (`package/dist/main/utils/constants.js`):
   `{ path: '/', sameSite: 'lax', httpOnly: false, maxAge: 400 * 24 * 60 * 60 }` — **no `secure`
   attribute.** That is a 400-day, JavaScript-readable refresh token, sent over a transport the
   application does not assert as TLS-only. This is not a defect in Supabase; it is a decision that has
   never been taken. It is **SW-4**.
5. **No CSRF, Origin, Host, CSP or CORS control exists anywhere.** **VERIFIED:** no `Access-Control-*`
   header, no `headers()` block in `next.config.ts`, no `Content-Security-Policy`, no Origin or Host
   comparison, and no rate-limit code in the repository. There is also **no `'use server'` directive
   anywhere**, so there is no Server Action and no framework CSRF protection to inherit — which is the
   correct state, and it means the control must be built rather than assumed (SW-1).
6. **The enforcement point is a genuine decision, and the repository already implies the answer.**
   `proxy.ts` matches `/api/*` (`proxy.ts:10-18`) and would be the convenient place for an Origin gate.
   It must not be: the matcher is a single regex edit away from silently disabling the control; the file
   exists only to refresh sessions and explicitly makes no authorization decision
   (`proxy.ts:4-8`, `lib/supabase/proxy.ts:39-40`); and the middleware-bypass class of vulnerability
   (CVE-2025-29927) is precisely an "enforcement lives in the interceptor" failure. **PROPOSED:** the
   gate is a server-only function called by every write handler.
7. **Two request IDs will collide.** The read API **generates** its correlation id and explicitly never
   trusts a caller header (`server/questions/read-api/errors.ts:101`; `app/api/v1/staff/questions/route.ts:106-108`). The write
   inputs instead accept an **optional caller-supplied `requestId`** — `z.string().trim().min(1).max(128)`
   (`server/questions/authoring/schemas.ts:51`) — which is persisted to `audit_events.request_id`
   (`server/auth/audit.ts:40,80`; `prisma/migrations/0002_identity_audit/migration.sql:77`). A caller can
   therefore write a value of its choosing into the audit trail's correlation column. Low severity,
   real integrity question. **SW-8.**
8. **`requireActor()` is not side-effect free, which fixes the ordering.** It loads *or provisions* a
   profile (`server/auth/actor.ts:71-86`) — a database write — and the write boundary calls it inside
   `withBoundarySafety` before the domain service runs (`server/questions/staff-write-boundary.ts:122-140`).
   A transport that authenticates before validating the request would perform a provisioning write,
   and a Supabase round-trip, for every forged cross-site request. Origin enforcement must therefore
   precede identity resolution (§4 steps 2–3).
9. **No numeric limit of any kind is approved, and the schema does not imply one.** A schema-valid
   draft under the approved §7.12 limits can be **~1.4 × 10⁸ bytes** of UTF-8 JSON
   (`docs/database/...` §7.12 as encoded in `lib/validation/content-blocks/envelope.ts:25-58`;
   derivation in [Appendix A](#appendix-a--why-the-body-limit-cannot-be-derived-from-the-schema)).
   Any body limit is therefore a *policy that rejects schema-valid documents*. It must be chosen, not
   computed — **SW-7**.
10. **The single largest deployment unknown is the proxy topology, and it decides SW-3.** The blueprint
    plans Vercel, but self-hosting is not excluded and no deployment exists (`next.config.ts` sets no
    `output`, no trusted-proxy configuration, no forwarded-header handling). Whether `X-Forwarded-*` is
    trustworthy, and therefore whether any Host-derived check is meaningful, is not knowable from the
    repository. **OWNER-SUPPLIED.**

**Verdict:** **STAFF WRITE API — SECURITY CONTRACT NOT YET DECIDABLE BY ENGINEERING ALONE.**
Nine owner decisions are required (§6). **All nine have a local-implementation component** — including
SW-6, whose 429 wire-contract shape changes the error module.

**The single prerequisite set for creating a write Route Handler is all nine decisions plus the
separately authorized limiter adapter.** Stated once, and identical to §6, §8.1, §8.3 and §11:

> No write Route Handler may be created until **SW-1, SW-2, SW-3, SW-4, SW-5, SW-6.4, SW-7, SW-8 and
> SW-9** each have an owner answer. SW-6.4 is the code half of SW-6; its values (SW-6.1/2/3/5/6/7) gate
> release, not creation. The **Postgres limiter adapter and its counter table (P5b)** are separately
> authorized work that the Route Handlers depend on for production behaviour but that no handler may
> wait on to be written or unit-tested.

An earlier revision of this paragraph listed only SW-1, SW-2, SW-3, SW-7, SW-8 and SW-9, which silently
exempted SW-4 (cookie attributes, which decide the staff UI's session architecture), SW-5 (the limiter
port the gate calls) and SW-6.4 (the 429 shape in the error module). Those three are local blockers and
are named above.

---

## 2. Evidence baseline

Everything in this brief rests on the following, re-read at `fdd6edb`. The distinction between *what the
repository contains* and *what a deployed system does* is maintained throughout — as in OD-17 §14, a
committed control is not a deployed control.

| # | Fact | Evidence | Kind |
|---|---|---|---|
| E1 | Eight staff write application functions exist; each resolves its own actor; none has a route | `server/questions/staff-write-boundary.ts:146-269`; `app/api/v1/` contains only the two GET handlers | VERIFIED |
| E2 | The write boundary refuses caller-supplied identity by construction — it takes only `input` | `server/questions/staff-write-boundary.ts:146,164,179,197,214,229,243,264`; tests `tests/unit/questions/staff-write-boundary.test.ts:339-427` | VERIFIED |
| E3 | Identity = Supabase-verified user → UUID check → profile load/provision → `isActive` → role set | `server/auth/actor.ts:71-86`; `server/auth/profiles.ts` | VERIFIED |
| E4 | Permission matrix is code, deny-by-default, EDITOR ⊂ MODERATOR ⊂ ADMIN ⊂ SUPER_ADMIN; `question.publish`, `question.archive`, `answer_key.verify` are MODERATOR+ | `server/auth/permissions.ts:25-80` | DECIDED |
| E5 | Separation of duties: last editor may not publish or verify unless SUPER_ADMIN | `server/auth/authorize.ts:43-53`; `server/auth/separation-of-duties.ts:28-41` | DECIDED |
| E6 | Domain services authorize **before** parsing input | `server/questions/authoring/commands.ts:319-321` | VERIFIED |
| E7 | Every write is one transaction; the audit row is written on the same `tx`; audit payloads are flat and reject key/rubric/content field names | `server/auth/audit.ts:11-16,48-64,66-83` | DECIDED |
| E8 | One error envelope `{error:{code,message,requestId}}`, fixed status table, `Cache-Control: private, no-store`, `X-Request-Id`; no 429 path exists | `server/questions/read-api/errors.ts:41,60-67,89-107,147-186` | DECIDED |
| E9 | Read path establishes identity **before** disclosing any input-shape outcome (400/422) — a pinned Phase 04E property | `server/questions/read-api/input.ts:1-45,60-103`; `tests/unit/questions/staff-boundary.test.ts:313-323` | DECIDED |
| E10 | `PublishRejectedError extends DomainError` and carries `violations[]`; OD-17 §9 requires it not be serialized wholesale | `server/questions/publish/gate.ts:86-104`; `docs/api/od-17-api-wire-contract-decision-brief.md:137` | OPEN (SW-9) |
| E11 | No `'use server'` anywhere; no Server Actions exist | repository-wide grep at `fdd6edb` | VERIFIED |
| E12 | No CORS, CSP, security-header or Origin/Host logic anywhere; `next.config.ts` has no `headers()` | `next.config.ts:1-10`; repository-wide grep | VERIFIED |
| E13 | No rate limiter; `UPSTASH_*` appear only in `.env.example:36-37` and are **not** in the env schema | `.env.example:36-37`; `lib/env.ts:20-39` | VERIFIED |
| E14 | Cookie options are never configured; library defaults of `@supabase/ssr@0.12.7` apply | `lib/supabase/server.ts:26-41`; `lib/supabase/proxy.ts:26-41`; package tarball `package/dist/main/utils/constants.js` | VERIFIED |
| E15 | `proxy.ts` runs on every non-static path including `/api/*`, and is declared **not** an authorization boundary | `proxy.ts:4-18` | DECIDED |
| E16 | `NEXT_PUBLIC_APP_URL` is declared and validated but **never read** by any code | `lib/env.ts:23`; repository-wide grep | VERIFIED |
| E17 | Route Handlers in Next 16 have no built-in request-body limit; the ceiling comes from the proxy or host platform | external documentation; **must be re-verified against 16.4.6 at implementation** | DERIVED |

**Repo policy that constrains this brief** — `docs/security/authentication.md:17` ("secure, `HttpOnly`,
appropriately `SameSite` cookies … protect state-changing requests against CSRF as appropriate"),
`docs/security/security-guidelines.md:18,20,27` (abuse/rate limits, session/network attack, pre-release
CSRF/session testing), `docs/api/api-architecture.md:37` (rate-limit auth, answer saves, AI, exports),
OD-06 rate-limit backend (`docs/architecture/technology-decisions.md:47`), OD-15 session
lifetime/revocation (`:56`).

---

## 3. What a forged write actually buys, and what it does not

Stating this prevents both under- and over-engineering.

**In scope of the CSRF threat.** A malicious page on another origin causes a signed-in staff browser to
issue a write. Consequences, in severity order:

| Consequence | Path | Irreversible? |
|---|---|---|
| **Publish an attacker-chosen answer key** | `staffPublishVersion`; a wrong MCQ key becomes authoritative, immutable (I-5), exam-snapshotted | **Yes** — content is immutable and cannot be retracted from learners who saw it (OD-14) |
| **Verify an unreviewed key** | `staffVerifyAnswerKey`; removes a human control *before* publish | Partly |
| **Silently edit a draft** | `staffSaveDraft`; an editor's pending work is replaced. Optimistic concurrency (`expectedUpdatedAt`) is an *accidental* barrier here — a blind forgery cannot guess it — but a targeted one can read it from the detail endpoint first | Yes (draft content lost) |
| **Archive a published version/question** | `staffArchiveVersion` / `staffArchiveQuestion`; withdrawal of live content | Reversible in principle, disruptive in practice |
| **Change a question's type** | `staffChangeQuestionType`; crosses the AMB-5 review gate | Not without a new revision |

**Not in scope, and must not be claimed as protected.** CSRF is not authorization: a forged request
executes with the victim's *own* permissions, so separation of duties (E5) still applies and an
attacker cannot escalate a STUDENT session. CSRF protection does not stop XSS on the same origin, does
not stop a compromised staff account, and does not stop a malicious insider. Those are separate controls
(CSP, session policy, audit) and none is claimed here.

**Why SameSite alone is insufficient — the specific gaps.** `sameSite: 'lax'` (E14) already blocks the
classic cross-site form `POST`, so it is real protection and must be kept. It is not sufficient because:
(a) site ≠ origin, so a malicious page on any **sibling subdomain** is *same-site* and still attaches the
cookie; (b) top-level `GET` navigation still carries the cookie, so any future state-changing `GET` is
unprotected; (c) Chrome's documented "Lax + POST" grace window attaches default-Lax cookies to
top-level cross-site `POST` for roughly two minutes after they are set; (d) same-origin XSS defeats every
CSRF control. This is why the decision below treats SameSite as a *layer*, not the control.

---

## 4. Recommended control chain

One ordering, applied by every write handler, fail-closed at each step. It is split into **six stages**
so that each claim in this brief is true of the stage that makes it: a stage that reads no body at all, a
stage whose only write is a counter, a stage that consumes request bytes without interpreting them as a
document, a stage that resolves identity, a stage that touches business data, and a stage that shapes the
response. The §10 tests are organised around these seams.

```text
  ── STAGE A — PURE REQUEST-METADATA VALIDATION (no I/O, no body read) ─────
  1. method        → not in {POST, PATCH} .................... 405 + Allow
  2. Host          → Host / :authority not in allowlist ...... 403
  3. Origin        → see SW-1/SW-2 matrix .................... 403
  4. Sec-Fetch-Site→ cross-site | same-site .................. 403
  5. Content-Type  → parsed media type not application/json .. 415
  ── STAGE B — PRE-AUTH LIMITER (side effect: counter state only) ─────────
  6. IP-keyed rate limit ................................. 429 / 503
  ── STAGE C — BOUNDED BODY READ (consumes bytes; no schema validation) ───
  7. read the body, streaming, ≤ approved ceiling ...... 413 + abort
  8. JSON-parse the bounded body ..................... 400 (malformed)
  ── STAGE D — IDENTITY (reads the session; may provision a profile) ──────
  9. staff<Verb>(input)  → requireActor() inside the boundary → UNAUTHENTICATED 401 / INACTIVE 403
  ── STAGE E — AUTHORIZATION + DOMAIN (schema validation lives here) ──────
 10. domain service: authorize → validate → lock → write + audit in one tx
     → FORBIDDEN 403 · VALIDATION_FAILED 422 · CONFLICT 409 · invariant codes
  ── STAGE F — PROJECTION ─────────────────────────────────────────────────
 11. explicit DTO + `Cache-Control: private, no-store` + `X-Request-Id`
```

### 4.1 Bounded byte reading is a separate stage, and it is neither parsing nor validation

The three activities are distinct, and conflating them is what produced the earlier defect (Stage A both
claiming "no body read" and listing a streamed size check):

| Activity | Stage | Reads bytes? | Interprets content? | Applies business rules? | Failure |
|---|:-:|:-:|:-:|:-:|---|
| **Bounded byte reading** — consume at most the approved ceiling, abort past it | **C** | yes | **no** — it never looks inside a document | no | `413`, stream aborted |
| **JSON parsing** — decode the bounded buffer into a value, or reject it as malformed | **C** | the buffer only | **yes, syntactically** | no | `400 INVALID_REQUEST` |
| **Schema validation** — required fields, UUIDs, enums, bounds, content-block profiles | **E** | no | yes, semantically | **yes** — domain rules | `422 VALIDATION_FAILED` / `CONTENT_PROFILE_INVALID` |

Stated as invariants:

- **Stage A never reads the body.** It inspects request metadata and the already-loaded configuration
  allowlist (SW-3) and nothing else. Its five checks are exactly method, `Host`, `Origin`,
  `Sec-Fetch-Site` and the parsed `Content-Type`.
- **The `Content-Type` rejection precedes any body read.** A request refused at Stage A step 5 is
  refused before a single body byte is consumed. This is preserved unchanged and is the reason the
  media-type check sits in Stage A rather than beside the reader.
- **Stage C reads bytes but applies no business rule.** It cannot know what a valid question is, which
  taxonomy identifiers exist, or whether an answer key is consistent. Every such judgement stays in
  Stage E, inside the domain service that already owns it.
- **Schema validation remains post-authorization and post-identity.** `authorize` runs before parsing
  inside the existing commands (E6), so the Phase 04E ordering property — a caller cannot probe the
  accepted parameter set without standing — continues to hold where it always applied: at the schema
  layer.

### 4.2 Where the body is read, and why it sits there

Two placement questions, answered separately, because they have different answers.

**Bounded reading after the limiter (B → C).** The limiter's whole purpose is to bound the cost an
anonymous caller can impose. Reading up to the ceiling *is* such a cost. If the body were read first, an
unauthenticated attacker could force an arbitrary number of maximum-size reads before any counter moved,
which would make the IP control useless against precisely the resource-exhaustion threat it exists to
address. With the order fixed as B → C, a rate-limited request is refused **without its body being
read**, and the two controls compose: **B bounds the number of requests, C bounds the size of each**.
Neither substitutes for the other, and both are needed.

**Bounded reading before identity (C → D).** This is forced by the existing architecture, not chosen for
convenience. Every write application-boundary function takes an already-parsed input DTO and resolves
identity internally (`server/questions/staff-write-boundary.ts:146-269`, where `requireActor()` runs
inside `withBoundarySafety` before the domain service is called). The body must therefore be framed and
parsed before the boundary can be invoked. Resolving identity independently at the transport layer to
move it earlier would create a second identity resolution — forbidden by the constraint against
duplicated identity, authorization and audit logic — and would still leave the body to be read
afterwards.

This ordering is what preserves the **profile-provisioning** protection. Because `requireActor()`
provisions a profile on first sight of a user (finding 8), and because it sits in Stage D, an attacker
cannot cause a provisioning write until their request has already passed the metadata checks, passed the
limiter, and delivered a body within the ceiling. An oversized body is refused in Stage C; a throttled
request never reaches Stage C at all.

**What an early rejection does with the connection.** A `413` and a `429` are returned by aborting the
request rather than draining a body that may be arbitrarily large — the point of the ceiling is to not
consume those bytes. Whether an aborted stream is surfaced to the client as a clean `413` or as a
connection reset depends on the hosting layer and the HTTP version, and **must be verified against
Next.js 16.4.6 at implementation time** (E17); the client contract in SW-6.4 must therefore tolerate
either without treating a reset as a retryable success.

### 4.3 Information disclosed before identity is resolved

Stages A–C run before identity, so they necessarily return some outcomes to a caller whose standing is
unknown. Stating exactly what they reveal is part of the contract rather than a footnote:

| Outcome | Stage | What the caller learns | What it does not learn |
|---|---|---|---|
| `405`, `403` (Host/Origin/Fetch metadata) | A | that this endpoint rejects the method or the request's own origin | nothing about other users, resources or the schema |
| `415` | A | the accepted media type | nothing about the schema |
| `429`, `503` | B | that a limit applies, or that the limiter is unavailable | no threshold, no counter value (SW-6.4 forbids echoing either) |
| `413` | C | that a size ceiling exists and was exceeded | **not the ceiling's value** |
| `400` | C | that the body was not well-formed JSON | nothing about the accepted parameter set |

**Schema outcomes remain post-identity.** `422 VALIDATION_FAILED`, `CONTENT_PROFILE_INVALID`, `404` and
every `*_CONFLICT` code are produced in Stage E, after `requireActor()` and after `authorize` — so the
Phase 04E property that a sessionless caller cannot probe the accepted parameter set still holds at the
layer that decides it.

**This is a deliberate difference from the read path, and it should be reviewed as such.** The 04G read
handlers resolve identity before reporting even a transport failure (`parseStaffTransport`, E9). The
write path does not, because doing so would make every malformed anonymous request pay for a database
read and a possible profile provisioning — exactly the cost Stages A–C exist to prevent. Framing
outcomes (`413`, `400`) are therefore disclosed pre-identity; schema and authorization outcomes are not.
If the owner prefers the read path's stricter convention, it must be revisited together with SW-5,
because it converts anonymous malformed traffic into identity-resolution load.

### 4.4 Persistence and resource consumption by stage

"No state change" is ambiguous until it names a column, so it does here. Stages A, B and C share one
important property — **none of them writes a business table, an `audit_events` row or a `profiles` row** —
and differ only in the two columns at the right: B is the only one that writes a counter, and C is the
only one that consumes attacker-controlled bytes.

| Stage | Business tables | `audit_events` | `profiles` (provisioning) | Limiter counters | Request bytes consumed |
|---|:-:|:-:|:-:|:-:|:-:|
| A — pure metadata | no | no | no | no | **none** |
| B — pre-auth limiter | no | no | no | **yes** | none |
| C — bounded body read | no | no | no | no | **yes, ≤ the ceiling** |
| D — identity | no | no | **yes, first sight of a user** | no | none further |
| E — domain service | **yes** | **yes, same transaction** | no | no | none further |
| F — projection | no | no | no | no | none |

Three consequences worth stating because they are easy to miss:

1. A request refused at Stage B has **already** consumed a pre-auth counter unit, since the increment
   happens before the outcome is known — whether a refused or forged request should continue to consume
   quota is an owner value decision (SW-6.7), not something an implementer should quietly pick.
2. The counter increment is **not** part of the domain transaction (SW-5): it is its own statement, so a
   rolled-back write does not un-count.
3. **Only Stage C consumes attacker-controlled bytes, and the ceiling bounds it.** That is the property
   the limiter at Stage B complements: B bounds how many Stage C executions can occur, C bounds what each
   may cost.

### 4.5 The properties that must not drift

- **Stage A is pure: no database, no network, no body read, no clock-dependent decision.** A forged or
  malformed request is refused before anything observable happens. An earlier revision of this brief
  called the whole prefix "the transport gate", claimed it "performs no database work" while listing a
  PostgreSQL-backed counter inside it, and listed a streamed size check inside a stage defined as
  reading no body. Both were genuine contradictions; the counter is Stage B and the reader is Stage C, so
  each claim is now true of the stage that makes it.
- **Stage B is the only stage before identity that writes anything**, and what it writes is confined to
  limiter counter state. It never touches a business table, never writes an `audit_events` row and never
  provisions a profile.
- **Stages A, B and C all precede identity.** Because `requireActor()` provisions a profile, putting
  identity first would turn forged or oversized requests into profile writes. The cost is that an
  anonymous request refused before Stage D receives `403`/`415`/`429`/`413`/`400` rather than `401`.
- **Fail-closed is unchanged.** A limiter that cannot reach its store yields `503` (Stage B); a body that
  exceeds the ceiling yields `413` with no partial parse (Stage C); an unconfigured trusted-origin
  allowlist refuses every write (SW-3). No stage gained a permissive branch.

---

## 5. Decisions

Each decision states the question, this brief's recommended default, the reasoning, the trade-off, and
whether it blocks local implementation or release only. **A recommendation is not an approval.**

### SW-1 — CSRF protection mechanism

**Question.** What is the required protection for state-changing requests, and where is it enforced?

**PROPOSED default.**
Require, on every non-`GET`/`HEAD`/`OPTIONS` handler, **all** of:

1. **Exact-match Origin allowlist.** Parse `Origin` as a URL and compare scheme + host + port against a
   server-side allowlist of trusted origins. No substring, prefix or regex matching; the string
   `https://app.example.com` must not match `https://app.example.com.attacker.tld`.
2. **Fetch-Metadata corroboration.** Reject `Sec-Fetch-Site: cross-site` and `same-site` on mutations.
3. **`Content-Type: application/json`** exactly (SW-7), which is itself a CSRF control: it is a
   non-simple content type, so a cross-origin `fetch` requires a preflight this application never
   approves, and an HTML form cannot produce it.
4. **No token layer in the first release.** No synchronizer token, no double-submit cookie.

**Enforcement point:** a single server-only guard function, imported and called at the top of each write
handler. **Not** in `proxy.ts` (finding 6). If it is *also* wired into `proxy.ts` later, the handler call
remains the guarantee, because the matcher can be edited away.

**Response on failure:** the existing envelope with code `FORBIDDEN` and HTTP 403, with a **fixed,
generic message identical to an authorization failure**. Do not introduce a `CSRF_REJECTED` code: it would
require extending the envelope's closed code union (`server/questions/read-api/errors.ts:89-94`) and
would hand an attacker an oracle distinguishing "wrong origin" from "no permission". The `X-Request-Id`
and the server log are how an operator tells them apart.

**Rationale.** Origin + Fetch Metadata is stateless, has no token lifecycle, no storage, no expiry
policy, and no per-request server state — the smallest control that is actually a control for a
cookie-authenticated JSON API. A token layer is *needed* when the session cookie is readable by
JavaScript and the attacker is same-origin-adjacent; SW-4 addresses that root cause instead of layering
a token on top of it.

**Trade-off, stated plainly.** Origin enforcement depends on a browser sending `Origin`, which it does
for all cross-origin requests and for same-origin non-`GET` requests, but **not always** — see SW-2. It
also does nothing against XSS. If the owner later adds a non-browser client, this mechanism cannot serve
it (SW-2).

**Blocking:** **local.**

---

### SW-2 — Missing or invalid `Origin`, and non-browser clients

**Question.** What happens when `Origin` is absent, `null`, opaque, or unparseable — and what is the
supported story for a non-browser caller?

**PROPOSED default. Fail closed, with no exception:**

| `Origin` | `Sec-Fetch-Site` | Verdict |
|---|---|---|
| present, allowlisted | `same-origin` | allow |
| present, allowlisted | absent (non-Fetch-Metadata client) | allow — the Origin match is the control |
| present, allowlisted | `same-site` | **reject** (sibling-subdomain / site-confusion) |
| present, allowlisted | `cross-site` | **reject** (contradictory signals) |
| present, not allowlisted | any | **reject** |
| `Origin: null` | any | **reject** — sandboxed iframe, `data:`/`file:` document, or a redirect-masked origin |
| absent | absent | **reject** |
| absent | `same-origin`/`same-site`/`cross-site` | **reject** — the signals disagree; do not guess |
| unparseable | any | **reject** |

**Non-browser clients: none are supported in the first release, and the API must not pretend
otherwise.** OD-17 §6 already decided this — "no external or mobile-client implementation is in the first
release … no OAuth, API-key, or third-party client authentication" — and it follows that a client which
cannot send `Origin` has no sanctioned path. Rejecting it is therefore consistent with an existing
decision rather than a new restriction.

**Explicitly rejected as a fallback:** a `Referer` check to fill a missing `Origin`. `Referer` is
suppressed by `Referrer-Policy` and by privacy tooling on exactly the requests that look suspicious, so
it converts a certain rejection into an uncertain one. Also rejected: a `User-Agent` heuristic to detect
browsers — trivially spoofed, and it makes the control's behaviour unauditable.

**Trade-off.** Some legitimate tooling breaks: `curl` scripts, uptime probes, server-side smoke tests and
future CI checks will receive 403 unless they send an `Origin` header. That is the intended cost, and it
is cheap to pay — a test can set the header. If an owner ever needs machine clients, it is a **new
decision with its own credential lifecycle** (service token, rotation, scope, audit attribution), not a
relaxation of this one.

**Blocking:** **local.**

---

### SW-3 — Origin, Host and forwarded-header trust

**Question.** Where does "the trusted origin" come from, and which parts of the request may be believed
when deciding it?

**PROPOSED default.**

1. **Trusted origins are configuration, never derived from the request.** A server-only, comma-separated
   allowlist in the server env schema (`lib/env.ts`), parsed once, each entry validated as an absolute
   origin with an explicit scheme. Empty or invalid in production ⇒ **the application refuses every
   write request** (fail closed), and logs a startup-level error. Development may default to
   `http://localhost:3000`.
2. **Do not reuse `NEXT_PUBLIC_APP_URL` for this.** It is `NEXT_PUBLIC_*`, therefore inlined at build
   time, therefore immutable per deployment without a rebuild, and it is currently read by nothing
   (E16). Keep it as the browser-facing base URL; keep the trust decision in a server-only value.
3. **`Host` is validated, not trusted.** Reject any request whose `Host`/`:authority` is not in the same
   allowlist. This is a second, independent check (host-header injection, cache poisoning, reset-link
   poisoning), and it must pass on its own.
4. **Never *derive* the expected origin from `Host` or `X-Forwarded-Host`.** Comparing `Origin` against a
   request-supplied host collapses two independent checks into one and is the standard way this control
   is defeated. Compare against configuration; optionally *corroborate* against `Host`.
5. **Forwarded headers are honoured only from a configured proxy, and only for logging.** `X-Forwarded-For`
   is consumed solely to derive the client IP for rate limiting (SW-5) and only when the request arrives
   from a configured trusted proxy hop; otherwise the socket address is used. `X-Forwarded-Host` and
   `X-Forwarded-Proto` never influence the trust decision. `Forwarded` (RFC 7239) is not parsed unless the
   chosen host requires it.
6. **HTTPS is required in production.** A plaintext request is rejected before the Origin check, because
   over plaintext the `Origin` header and the cookie are both attacker-modifiable in transit — the check
   would be theatre. Development may allow HTTP for `localhost` only.

**Rationale.** This is the decision that makes the control meaningful: a request-derived expectation is
not an expectation. It also keeps the deployment unknown contained — whatever the proxy topology turns
out to be (finding 10), the answer to "which origin is trusted?" is a constant.

**Trade-off / cost.** Every environment, preview deployment and hostname must be enumerated in
configuration before writes work there. Preview deployments that mint a random hostname per build will
need either an explicit pattern **owned as a decision** (not a wildcard `*.vercel.app`, which would let
any Vercel-hosted site issue requests) or writes disabled on previews. This is a real operational burden
and the owner should accept it explicitly rather than discover it.

**OWNER-SUPPLIED:** the variable name, its value(s) per environment, and the preview-deployment policy.

**Blocking:** **local** (name and shape); **release** (values, proxy topology, TLS termination).

---

### SW-4 — Session and cookie security

**Question.** Which cookie attributes are required, and what session-validation guarantees does a write
endpoint rely on?

**Starting point (VERIFIED, E14).** The pinned library's defaults are `path: '/'`,
`sameSite: 'lax'`, `httpOnly: false`, `maxAge: 400 days`, **no `secure`** — and nothing in this repository
overrides them.

**PROPOSED default, in priority order:**

| # | Requirement | Recommendation | Why |
|---|---|---|---|
| 1 | `Secure` | **Required in production** for the session cookie | Without it the cookie is transmittable over HTTP; 400-day lifetime makes interception durable |
| 2 | `HttpOnly` | **Required** — `true` on the session cookie | A JavaScript-readable 400-day refresh token means any XSS on the shared origin is permanent staff-session theft. This is the single highest-value change in the package |
| 3 | `SameSite` | **`Lax` minimum; `Strict` preferred for the staff surface** | `Lax` blocks cross-site form `POST`; `Strict` additionally blocks same-site-sibling and top-level navigation, at the cost of breaking email/OAuth return paths |
| 4 | `Domain` | **Must not be set** (host-only cookie) | A `Domain` cookie is writable/readable by sibling subdomains — it converts one compromised subdomain into session fixation on staff |
| 5 | `Path` | `/` — no change | Required for the session to reach `/api/*`; a narrower path buys nothing here |
| 6 | `__Host-` prefix | **PROPOSED, if achievable; verify first** | Locks Secure + Path=/ + no Domain at the browser. Whether the prefix can be applied to the library's fixed cookie names via `cookieOptions.name`/`storageKey` **must be verified against `@supabase/ssr@0.12.7`**, not assumed |
| 7 | Session lifetime / refresh / revocation window | **OWNER-SUPPLIED (OD-15)** | No number is approved and none is invented here. The security contract needs only: revocation must take effect within a stated maximum window, and that window must be documented |

**The hard consequence the owner must decide, stated without euphemism.** `HttpOnly: true` **breaks the
browser Supabase client**, which stores and reads the session through `document.cookie`
(`lib/supabase/client.ts:1-23`). There are two coherent answers, and a third that is not coherent:

- **Option A (recommended): the staff authoring surface performs no client-side auth.** Sign-in, session
  refresh (`proxy.ts`) and every mutation stay server-side; `createBrowserClient` is not used on staff
  routes. Cost: no client-side realtime subscription and no client-side token refresh on those routes.
  Benefit: the token becomes unreadable to script, which is the correct posture for the highest-privilege
  session in the product.
- **Option B: keep `httpOnly: false` and compensate** with a strict CSP and a token-based CSRF layer. This
  is a legitimate architecture, but it is a *risk acceptance*: it means one XSS anywhere on the shared
  origin is full staff account takeover for 400 days. If chosen, it must be recorded as accepted risk,
  and SW-1 must be revisited to add the token layer.
- **Not coherent:** `httpOnly: true` while a browser client still needs `document.cookie`. That fails
  loudly at runtime and must not be discovered in staging.

**Session validation expectations for every write (all already true today, recorded so they are not
weakened later):**

- The session is verified **server-side per request** through `supabase.auth.getUser()`, which contacts
  the provider (`lib/auth/session.ts:14-27`). A locally decoded JWT, a cookie's mere presence, or a
  previously-verified result cached across requests is not evidence of identity.
- `requireActor()` re-checks the UUID shape, the profile's existence, and `isActive`, and derives roles
  from **stored** state — never from `user_metadata`, a claim or a header (`server/auth/actor.ts:71-86`;
  test `tests/unit/questions/staff-write-boundary.test.ts:392-412`).
- **Cookie-based authentication is the reason CSRF exists here.** The cookie is ambient: the browser
  attaches it to any request to this origin, which is exactly the property SW-1 exists to constrain. There
  is no `Authorization`-header path in this release, and none may be added without revisiting SW-1 and
  SW-2.

**Blocking:** attributes 1–2 and the Option A/B choice **block local implementation** (they change the UI's
session architecture). Attribute 7 blocks **release**.

---

### SW-5 — Rate limiting: provider architecture

**Question.** What enforces limits, and what happens when the limiter itself fails?

**PROPOSED default — a two-layer, actor-aware design:**

| Layer | Key | Runs | Purpose |
|---|---|---|---|
| Pre-auth abuse control | client IP (trusted-proxy-derived, SW-3.5) | before identity | bound the cost an anonymous caller can impose — importantly, because `requireActor()` provisions profiles (finding 8) |
| Per-actor write control | `actorId` + action (or endpoint) | after identity | bound legitimate-user damage and mistake amplification (a loop-editor repeatedly publishing) |

**Provider: Postgres atomic counters first; Upstash reserved.** This follows the already-recorded README
O6 default ("Upstash once traffic justifies it; Postgres advisory locks before that") and OD-06, with one
correction that OD-06 itself already states: **advisory locks are not counters.** The production
implementation must be a single atomic statement — `INSERT … ON CONFLICT (key, window) DO UPDATE SET
count = count + 1 RETURNING count` — not a read-then-write, and not a lock.

**Why not Upstash now:** it is a new availability dependency and a new secret for a staff-only surface
with a small actor population, and `.env.example` already carries unused `UPSTASH_*` placeholders (E13)
which invites the assumption that it is provisioned. It is not, and it is not in the env schema.
**Why not in-memory for production:** a per-instance counter is not a limit; it multiplies by the
instance count and resets on deploy.

#### SW-5.1 — The implementation boundary: an injected port, not an imported client

This is the part that decides whether Phase 04J can be built at all, and it is separable from the choice
of store. **Phase 04J consumes a limiter through an injected interface** — one method that takes a key and
a window descriptor, performs one atomic increment-or-read, and returns the decision plus the counter's
reset instant. It imports **no Prisma client, no driver, and no `server-only` database module**, and it
requires **no migration to build or to test**. The concrete Postgres adapter is a *separately authorized
piece of work*: it owns the counter table, which is a schema change (prerequisite P5b), and it cannot land
without the owner answering SW-5's provider question.

There are **three distinct artifacts**, and they are not interchangeable:

| Artifact | What it is | May ship to production? | Authorized by |
|---|---|---|---|
| **The port** (interface + decision types + failure classification) | Pure TypeScript; no I/O | Yes — it is the seam | This brief (SW-5), local |
| **The Postgres adapter** (atomic statement + counter table) | Real persistence | Yes, once reviewed | **Separate task**; needs a migration (P5b) and the owner's SW-5 answer |
| **The test double** (deterministic fake) | No I/O; exact, scriptable decisions | **No — tests only** | This brief, local |

**Four properties the port must have, whatever the adapter is:**

1. **Failure is classified, not thrown blindly.** The adapter reports "unavailable" distinctly from
   "allowed" and "denied", so the caller can implement fail-closed (below) rather than discovering an
   outage as an unhandled exception.
2. **One call decides and records.** A decide-then-record API cannot be atomic and would let a limiter
   permit two requests on the same unit under concurrency. The port must not offer a `check()` plus a
   separate `increment()`.
3. **The returned decision carries the reset instant**, because `Retry-After` (§SW-6.4) must be truthful;
   a hard-coded retry hint is a lie to the client and to the UI.
4. **The key is composed by the caller, not the port** — IP-scoped pre-auth and actor-scoped post-auth
   are different keyspaces (SW-5.2), and a port that quietly chose a key would hide that.

**An explicit limit on what a test double proves.** A deterministic fake is what makes §10 testable
without a database, and it is the right tool. It is **not** a rate limiter and proves nothing about
production: it demonstrates that the *caller* honours "denied" and "unavailable" correctly — the
fail-closed branch, the 429 and 503 shapes, the `Retry-After` plumbing. It does not demonstrate
concurrency safety, cross-instance aggregation, or that any threshold holds under load. Those are
properties of the Postgres adapter and can only be shown against a real database, which is why that
adapter needs its own integration tests (T18) and its own migration review. **No reviewer should read
"rate limiting is implemented" from a green unit suite over a fake.**

**Placement (revised).** The pre-auth check is **Stage B of §4**: after the pure metadata validation
(Stage A) and **before** the bounded body read (Stage C) and identity resolution (Stage D). It must
precede both — before identity because the profile-provisioning write it guards happens inside
`requireActor()`, and before the reader because reading up to the ceiling is the resource cost the
limiter exists to bound (SW-5.3). It is the only pre-identity stage that writes anything, and what it
writes is limited to counter state (see §4.4). The per-actor check runs after `requireActor()` resolves
and before the domain service runs, so a throttled request never opens a business transaction. Neither
check is inside the domain transaction — an external counter is not part of database atomicity, and
pretending it is would make rate limiting fail whenever a transaction rolled back, and would make a
refused write roll back a counter it legitimately consumed.

**SW-5.3 — the limiter and the body ceiling are complementary controls, not alternatives.** The IP
limiter bounds *how many* requests reach the reader; the streamed ceiling bounds *what each one costs*.
Ordering them B → C means a rate-limited request is refused without its body being read, which is the
only arrangement in which the IP control actually protects against oversized-body resource
consumption. Reversing them would let an anonymous attacker force an unbounded number of ceiling-sized
reads before any counter moved. Neither control subsumes the other, and both are required.

**Failure mode: fail closed.** If the limiter reports "unavailable", write requests are refused with
503 through the existing envelope, not allowed. Justification: this is a low-volume internal authoring
tool, not a revenue path; the availability cost of refusing is hours of editor inconvenience, while the
cost of failing open is forfeiting the control exactly when the system is degraded — which is the
attacker's chosen moment. **If the owner prefers fail-open for availability, it must be recorded as
accepted risk and must alarm on every occurrence.** Note the asymmetry that follows from Stage B's
position: fail-closed also means a limiter outage blocks *authenticated* staff whose identity was never
resolved, so an outage reads as "nothing works" rather than "some things are slow". That is the intended
trade, and it must be alertable.

**SW-5.2 — the two keyspaces, and why they are not one budget.** The IP key and the actor key are
deliberately separate. They answer different questions ("how much may *this address* spend before we know
who it is?" and "how much may *this person* spend?"), they are answered at different stages, and
collapsing them would mean an authenticated caller's legitimate work consumes the same budget as an
anonymous flood from the same address — or, worse, that one shared campus NAT throttles its whole
department on one key. The consequence to accept: **a single actor can hold two budgets**, and a
legitimate user behind a busy NAT reaches the IP ceiling before their own. That is a reason to keep the
IP allowance generous relative to the actor allowance, which is a number only the owner can supply
(SW-6.1, SW-6.2).

**Blocking:** **local** (port shape, failure classification, injection seam, fail-closed behaviour);
**release** (chosen store, provisioned store + secret); **separately authorized** (the counter table and
its migration, P5b).

---

### SW-6 — Rate limiting: thresholds and operational behaviour

**Question.** What are the numbers, and what does the user experience on 429?

**No number appears in this brief, and none may be inferred from it.** Thresholds depend on traffic,
team size, abuse tolerance and operational appetite — none of which is measured or recorded anywhere in
the repository. **OWNER-SUPPLIED:**

| # | Required answer | Why it cannot be defaulted |
|---|---|---|
| SW-6.1 | Sustained and burst allowance **per actor**, per write endpoint or per action class | Depends on how a real editor works (autosave cadence, bulk edits) — not measured |
| SW-6.2 | Sustained and burst allowance **per IP**, pre-auth | Depends on how many editors share a campus NAT — an institutional network can present one IP for a whole department |
| SW-6.3 | Window semantics: fixed, sliding, or token bucket | Changes both fairness and storage shape; pick one deliberately |
| SW-6.4 | 429 client contract: `Retry-After` header, localized message, and whether the UI queues/retries | README requires a "clear, localized message rather than a raw 429" (`README.md:1077`) |
| SW-6.5 | Whether a limiter trip is audited, alerted, or both | Operational ownership decision |
| SW-6.6 | Whether any endpoint is exempt | Should default to "none"; an exemption is an attack surface |
| SW-6.7 | Whether a request refused at Stage B still consumes a counter unit (it does today by construction, since the increment precedes the decision) — and, separately, whether a request rejected at Stage C for exceeding the ceiling has already spent the unit Stage B granted it (it has) | An abuse-control trade-off: refunding refusals lets an attacker probe for free; charging them means a typo-ridden client can exhaust its own quota |

#### SW-6 is two decisions with two different gates

An earlier revision classified SW-6 as "release-only". That was wrong: the 429 **wire shape** is not a
value, it is code, and it changes the error module. The split is:

| Part | What it decides | Kind | Gate |
|---|---|---|---|
| **SW-6.4 — 429 wire contract** | That `RATE_LIMITED` becomes a mapped code; that `TransportError` gains a status parameter; that `Retry-After`, `X-Request-Id` and `Cache-Control` are emitted; the fixed user-safe message | **Code** — `server/questions/read-api/errors.ts` (`STATUS_BY_DOMAIN_CODE`, `TransportError`) | **Local** |
| **SW-6.1, SW-6.2, SW-6.3, SW-6.5, SW-6.6** | Allowances, window semantics, alerting, exemptions | **Values / operations** | **Release** |
| **SW-6.7 — quota spent on refusal** | Whether a request refused at Stage B continues to consume a unit, and whether a Stage C rejection refunds the unit Stage B already spent | **Value** | **Release** |

**PROPOSED default for SW-6.4 (the code part):** emit `429` with the existing envelope, code
`RATE_LIMITED` — which OD-17 §9 already reserved for this — plus a truthful `Retry-After` derived from
the counter's reset instant, plus `X-Request-Id`, and `Cache-Control: private, no-store`. The message is
fixed and user-safe, and carries **no** threshold or counter detail: telling a caller their exact
remaining allowance hands them a probing oracle.

**The ordering constraint that preserves the current module's integrity.** `RATE_LIMITED` must not enter
`STATUS_BY_DOMAIN_CODE` in a build that cannot emit it. The module deliberately omits 429 today because
"publishing a 429 without a real limiter would be a claim, not a control"
(`server/questions/read-api/errors.ts:55-58`), and that instinct is correct. So the wire shape is
implemented **behind an enabled limiter**, in the same change as the port wiring — never as a mapped
status that nothing can produce. A build with no limiter must still have no 429 path, and T15 asserts
exactly that.

**Blocking:** **local** for SW-6.4 and the enabling ordering; **release** for every number, window,
exemption, alerting rule and SW-6.7.

---

### SW-7 — Write request validation: content type and body size

**Question.** What media type is accepted, and what is the request-body ceiling?

**Content-Type: PROPOSED default — exactly one media type, matched after parsing.**

An earlier revision said "require exactly `application/json`" and then, one clause later, accepted an
optional `charset`. Those are different contracts, and the phrase "exactly" was describing a raw-header
string comparison — which is both fragile and wrong. `application/json;charset=UTF-8` and
`application/json; charset="utf-8"` are the same media type, and a browser, a proxy or a client library
may emit either; an equality check on the header string would reject legitimate requests
non-deterministically and would be trivially bypassed by an attacker adding a parameter.

**The contract is therefore defined in three layers, and the third is what the check implements:**

1. **The media type must be `application/json`** — type, subtype, case-insensitive, **no suffix and no
   vendor variant**. `application/ld+json`, `application/merge-patch+json`,
   `application/json-patch+json`, `application/problem+json` and `text/json` are all rejected: each is a
   different document semantics, and accepting one by suffix would quietly accept a body whose shape the
   domain never validated.
2. **One parameter is accepted: `charset`, and only a value equivalent to `utf-8`** — compared
   case-insensitively and after stripping optional quotes. Absent `charset` is accepted, because JSON is
   UTF-8 by definition (RFC 8259 §8.1); `charset=utf-8` is accepted because it is redundant but correct.
   Any other charset — including `utf-16`, `latin1`, `us-ascii` — is **rejected with 415**, not ignored:
   silently decoding a body with a charset the parser did not use is how a filter and a parser end up
   disagreeing about the input.
3. **Every other parameter is rejected with 415.** Accepting unknown parameters is how a body arrives in a
   shape the validator did not model.
4. **Deduplicate, then refuse ambiguity.** Duplicate `Content-Type` headers are rejected. Repeated
   parameters (`charset=utf-8; charset=utf-16`) are rejected, not last-wins: RFC 9110 makes repeated
   parameters invalid, and resolving the conflict in the server's favour invites parser-differential
   attacks between this check and whatever sits in front of it.
5. **A missing header is 415**, not an attempt to infer the type. Reject **before** reading the body, so a
   refused request never buffers a payload.
6. **Do not sniff or coerce.** A rejected body must never be partially parsed.

**Implementation note, so this is not hand-rolled badly.** Use the platform's own parser —
`new Request(...).headers.get('content-type')` fed to a media-type parser, or a small tested tokenizer —
and return the parsed structure, never the raw string. Do **not** implement this as
`header === 'application/json' || header === 'application/json; charset=utf-8'`: that is the fragile
equality check this section exists to forbid, it fails on legal whitespace and quoting differences, and it
cannot distinguish "unsupported parameter" from "unsupported charset" for the error message. This is a
pure, unit-testable function, and T5 covers the matrix.

**Reject `Content-Encoding` other than identity** unless a decompressing proxy is explicitly configured —
otherwise a small compressed body expands *after* the size check and defeats it.

**Body size: the policy decision, not a number.**

The decision needed is: **what is the largest *acceptable* authoring payload, and is it acceptable that
this ceiling rejects documents the approved content schema permits?** Appendix A shows a schema-valid
draft can reach ~1.4 × 10⁸ bytes, so the two are genuinely independent and the answer cannot be derived.

**OWNER-SUPPLIED:** the ceiling in bytes; whether it is uniform or per-endpoint (`saveDraft` and
`createQuestion` carry a full `draft`; `archiveQuestion`/`verifyAnswerKey` carry only ids, so a single
global ceiling is generous but blunt); and whether the ceiling must support future asset/upload endpoints
(which it should **not** — uploads belong on a separate path per OD-19, never inside a JSON authoring
body).

**Four implementation requirements that are not policy, and must hold whatever number is chosen:**

1. **Enforce while reading, not from `Content-Length` alone.** A chunked body may omit the header, and a
   declared length may lie. Read the stream with a hard byte cap, abort at the limit, and **never
   truncate and parse** — a truncated JSON body that happens to parse is a silent data-loss bug.
2. **Answer `413`, not `400`, and log it.** A 413 is an operational signal (a client is sending something
   unexpected); a 400 hides it.
3. **Bounded reading is a distinct step from parsing and from validation** (§4.1). The reader counts
   bytes and knows nothing about JSON; the parser decodes the bounded buffer and knows nothing about
   questions; schema validation happens in the domain service after authorization. Collapsing these
   three into one function is how a "size check" ends up happening after the buffer was already filled.
4. **Do not echo the ceiling.** The `413` message must not state the limit. A caller who knows the exact
   ceiling can sit one byte under it; the value is configuration, and the response carries only that it
   was exceeded.

**Blocking:** content type **local** (Stage A parser); the ceiling value **local** (it shapes the Stage C
reader) with a **release** confirmation. The two are in different stages and must not be implemented as
one function (§4.1).

---

### SW-8 — Request ID and audit attribution

**Question.** Which request identifier is authoritative, and what is a caller-supplied `requestId`
allowed to mean?

**The conflict, precisely.** Two different identifiers currently exist:

| Identifier | Origin | Destination | Trust |
|---|---|---|---|
| `X-Request-Id` | generated server-side, `crypto.randomUUID()` (`server/shared/logger.ts:37-39`) | response header + envelope + logs | **trustworthy** — the read path explicitly never takes it from a client (`app/api/v1/staff/questions/route.ts:106-108`) |
| body `requestId` | **the caller**, optional, 1–128 chars (`server/questions/authoring/schemas.ts:51`) | `audit_events.request_id` (`server/auth/audit.ts:80`; `prisma/migrations/0002_identity_audit/migration.sql:77`) | **untrusted** |

A caller can put any 128-character string into the audit trail's correlation column. This is not a
catastrophic issue — it cannot forge an actor, an action or a timestamp — but it lets a caller *break
correlation* (all writes tagged with one value) or *impersonate* another request's correlation id in an
investigation. For the table that exists so an incident can be reconstructed, that is the wrong
direction of trust.

**PROPOSED default:**

1. **The transport generates the authoritative request id** — one per HTTP request, never read from an
   inbound header — and it is what appears in the envelope, the `X-Request-Id` response header, the logs,
   **and the audit row.**
2. **The caller's `requestId` is not an audit correlation id.** It should be reinterpreted explicitly as
   an **idempotency/dedupe key** or rejected at the wire boundary. **Do not silently persist it in the
   audit column.** Choosing between "reject", "ignore at the wire", and "reuse as an idempotency key" is
   part of this decision.
3. **One id, plumbed once.** Today the audit row receives only what the input carries
   (`server/questions/authoring/commands.ts:293-294`, used at every `writeAuditEvent` call). Making the
   transport id reach the audit row requires a deliberate change: an optional `requestId` on the
   application-boundary functions, passed through to the domain service. That is a **code change and
   therefore a prerequisite, not part of this brief** — and it must propagate the value, not re-derive
   one, so the log, the response and the audit row agree.

**Also recorded here (safe-error handling, reusing existing decisions rather than restating them):**

- The envelope, status table and `Cache-Control: private, no-store` are reused from
  `server/questions/read-api/errors.ts`. **Do not create a second envelope.** The write slice needs one
  extension, not a fork: `TransportError` currently hard-codes `status = 400` (`server/questions/read-api/errors.ts:78-87`) and
  should take a status parameter so `403`/`405`/`413`/`415`/`429` reuse it with code `INVALID_REQUEST`
  and no new vocabulary.
- Error text must never contain SQL, driver text, constraint names, stack traces, secrets, answer keys or
  rubrics — the boundary already guarantees this (`withBoundarySafety`,
  `server/questions/staff-write-boundary.ts:100-140`); the transport must not undo it by echoing input or
  by returning raw violation objects (SW-9).
- Unmapped domain codes continue to become a logged generic 500 rather than a guessed status
  (`server/questions/read-api/errors.ts:158-170`). The write path will raise **many** codes the read path cannot — the
  `*_CONFLICT` family, invariant codes, `VERSION_NOT_EDITABLE`, `DRAFT_ALREADY_EXISTS` — so the write
  status table **must be extended and tested per code**, not inherited and hoped for.

**Blocking:** **local.**

---

### SW-9 — Projecting multi-violation write failures

**Question.** How does a `PublishRejectedError` — which extends `DomainError` and carries
`violations[]` — appear on the wire?

**Why it cannot be deferred to implementation.** A publish attempt can fail on fifteen invariants at
once (I-3…I-15). The message already summarises ("*N problems must be fixed first*"), but the individual
violations carry `code`, `invariant` and `field`. OD-17 §9 explicitly says: *"Do not serialize that class
wholesale or expose arbitrary violation internals"* — without saying what to do instead.

**PROPOSED default.** Return the standard envelope with the aggregate `code` and aggregate `message`,
plus a **bounded list of `{code, field}` pairs only** — no per-violation free text, no invariant
identifiers, no internal state — capped at a small fixed count, and covered by a test that asserts no
answer key, option key, rubric text or question content appears anywhere in a failed-publish response.

**Rationale.** An editor must be able to act on a publish failure without guessing, so an empty generic
message would be a usability failure that pushes staff toward trial-and-error publishing — itself a
security-relevant outcome. But the response must stay an allowlist projection (the same discipline as the
DTO layer) rather than a serialization of an internal object.

**OWNER-SUPPLIED:** whether the bounded `details[]` list is acceptable in the wire contract at all, or
whether write responses must stay strictly to `{code, message, requestId}` and the UI must re-fetch the
question to discover the problems.

**Blocking:** **local.**

---

## 6. Consolidated approval register

Nine decisions, nine separate approval lines. They are not bundled: SW-4 can be answered without SW-5,
and answering one does not imply another.

| ID | Decision in one line | Recommended default | Blocks |
|---|---|---|---|
| **SW-1** | CSRF mechanism and enforcement point | Exact-match Origin allowlist + `Sec-Fetch-Site` + JSON-only content type; **no token** in v1; enforced in a per-handler guard, never in `proxy.ts`; failures are `FORBIDDEN`/403 | **local** |
| **SW-2** | Missing / `null` / unparseable `Origin`; non-browser clients | Fail closed on every absent or mismatched combination; no `Referer` fallback; **no non-browser client** in the first release | **local** |
| **SW-3** | Trusted origin, `Host` validation, forwarded headers, fail-closed | Server-only origin allowlist in config; validate `Host` against it; **never derive** the expected origin from `Host`/`X-Forwarded-Host`; honour forwarded headers only from a configured proxy, only for IP; HTTPS required in production; empty config ⇒ refuse all writes | **local** (name/shape) · **release** (values, proxy, TLS) |
| **SW-4** | Cookie attributes, `HttpOnly` consequence, session guarantees | `Secure` + `HttpOnly` + `SameSite=Lax` (Strict preferred) + no `Domain`; choose **Option A** (no client-side auth on staff routes) so `HttpOnly` is achievable; per-request `getUser()` and `isActive` re-check, unchanged | **local** (A/B + attributes) · **release** (lifetime/revocation window, OD-15) |
| **SW-5** | Rate-limit provider, keys, failure mode, and the injected-port boundary | An **injected limiter port** (atomic decide-and-record, classified failure, truthful reset instant); Postgres atomic counter (`ON CONFLICT … DO UPDATE … RETURNING`) as the production adapter; IP pre-auth (Stage B) + actorId post-auth; **fail closed** (503) with alerting; Upstash only when justified | **local** (port, failure classification, injection seam) · **release** (store choice, provisioning) · **separately authorized** (counter table + migration, P5b) |
| **SW-6** | Rate-limit thresholds **and** the 429 wire contract | **Two parts.** SW-6.4 (code): `RATE_LIMITED` mapped, `TransportError` takes a status, `Retry-After`/`X-Request-Id`/no-store emitted — implemented **behind an enabled limiter**, never as an unmapped 429. SW-6.1/2/3/5/6/7 (values): **no numbers**; owner supplies allowances, windows, alerting, exemptions, quota-on-refusal | **local** (SW-6.4) · **release** (all values) |
| **SW-7** | Content type and body-size policy | **One media type, parsed not string-matched:** `application/json`, optional `charset=utf-8` only, all other parameters/duplicates/suffixes rejected → 415 in Stage A, before any body read; a **streamed** byte ceiling enforced in Stage C, whose value is owner-supplied, accepting that it rejects some schema-valid documents (413 + abort, never truncate-and-parse, ceiling never echoed) | **local** (both) · **release** (confirm value) |
| **SW-8** | Request-id trust model and audit attribution | Transport generates the only authoritative id; it goes to envelope, header, logs **and** audit; caller `requestId` is **not** an audit correlation id (reuse-as-idempotency-key or reject — owner's choice); extend `TransportError` with a status instead of forking the envelope | **local** |
| **SW-9** | Multi-violation error projection | Standard envelope + bounded `{code, field}` list; never serialize `violations[]`; test asserts no key/rubric/content leaks | **local** |

**Recommended next-decision bundling for the owner's convenience** (an aid, not a constraint): SW-1, SW-2
and SW-3 are one coherent conversation; SW-4 is independent and is the highest-value single answer;
SW-5 and SW-6 are one conversation; SW-7 and SW-9 are one; SW-8 stands alone.

---

## 7. Implementation prerequisites (local work, once decisions exist)

These are the things that must be **built** — not decided — before the first write endpoint can be
reviewed. None is done by this brief.

| # | Prerequisite | Touch point | Note |
|---|---|---|---|
| P1 | **Stage A guard** — method, `Host`, `Origin`, `Sec-Fetch-Site`, parsed `Content-Type` | new server-only module; called by every write handler | pure: no Prisma, no network, **no body read**. Must not live in `proxy.ts` (finding 6) |
| P2 | **Trusted-origin configuration** + validation | `lib/env.ts` server schema; env template | name and values are SW-3 |
| P3 | **Cookie attributes** applied to the session | `lib/supabase/server.ts`, `lib/supabase/proxy.ts` (`cookieOptions`) | verify against `@supabase/ssr@0.12.7` before assuming an option is honoured; P8 covers the UI consequence |
| P4a | **Stage C byte reader** — counts bytes while streaming, aborts past the ceiling | same module as P1, exported as its own function | **does read the body; never validates schema.** Never `await request.json()` before the cap; never truncate-and-parse |
| P4b | **Stage C JSON parse** of the already-bounded buffer | same module as P4a | malformed → `400`; no schema knowledge; cannot run before P4a completes |
| P5a | **Limiter port** — interface, decision/failure types, key composition, and the Stage B call site | new pure module; injected into the guard | **buildable in 04J with no Prisma import and no migration.** Unit-tested against a deterministic fake, which proves the caller only — never that production is limited |
| P5b | **Postgres adapter + counter table** | new server-only module + **one migration** | **separately authorized work, not part of 04J.** Owning a table is a schema change (migration `0006` under its own review); needs the owner's SW-5 answer and its own integration tests (T18) |
| P6 | **Extend the error module**, not fork it — status parameter on `TransportError`, add `RATE_LIMITED`/429 and the write-side domain-code mappings | `server/questions/read-api/errors.ts` (or a shared rename) | one status table, per-code tests (SW-8) |
| P7 | **Request-id plumbing** transport → boundary → audit | `server/questions/staff-write-boundary.ts` signatures, `server/questions/authoring/commands.ts` `requestIdOf`, `server/auth/audit.ts` | SW-8; propagate, never re-derive |
| P8 | **Staff UI session posture** — no `createBrowserClient` on staff authoring routes | `app/(admin)/staff/**`, `lib/supabase/client.ts` usage | required only if SW-4 chooses Option A |
| P9 | **Write handlers** — thin adapters over the eight existing boundary functions | `app/api/v1/staff/questions/**` | **no new endpoint contracts are invented here**; the operation set is the eight functions that already exist |
| P10 | **Tests** — see §10 | `tests/unit/questions/write-api/`, `tests/integration/questions/` | |

**Ordering constraint:** P1, P2, P4a, P4b, P5a, P6 and P9 must land together. P1 (pure) and P4a (reads
bytes) are separate exports of the same module precisely so that a handler cannot call the reader while
appearing to have run only the pure checks. A write handler without its guard, or a
guard without a handler that calls it, is a control that exists only on paper — which is the failure mode
OD-17 §14 exists to prevent.

**What must NOT be built, restated because it is the easiest thing to get wrong:** no Server Action
(E11); no caller-supplied actor, role or permission anywhere on the path (E2); no second authorization
implementation in the transport; no duplicated audit write; no Prisma access from a handler; no new
business rule; no migration; no RLS or grant change; no change to the permission matrix or the
separation-of-duties rule.

---

## 8. Local blockers versus deployment/release blockers

The distinction matters because getting a structure decision wrong means rewriting the gate, whereas a
missing environment value or threshold is paperwork that can follow.

**All nine decisions have a local component** — SW-6 included, because its 429 wire shape is code in the
error module, not a number. What is release-only is the *values*: SW-6's allowances, windows, alerting,
exemptions and quota-on-refusal; the environment values of SW-3, SW-4 and SW-7; the chosen limiter store;
and the separately authorized counter table (P5b). The register in §6, this section and §8.3 state the
same split.

### 8.1 Blocks local implementation

| Blocker | Why it blocks code, not deployment |
|---|---|
| **SW-1** CSRF mechanism | Determines the guard's signature and every handler's first statement. Choosing a token after the fact reorders metadata validation, the limiter, the body read and identity. |
| **SW-2** absent/`null` Origin policy | The reject matrix is the guard's branch structure. |
| **SW-3** trusted-origin source | Config shape and env schema entry; the guard cannot be written against a variable that does not exist. |
| **SW-4** `HttpOnly` + Option A/B | Decides whether the staff UI may use the browser Supabase client at all — a UI architecture branch, not a flag. |
| **SW-5** port, failure classification, injection seam | The guard cannot call a limiter that has no shape; fail-closed has to be classified, not guessed from an exception. |
| **SW-6.4** 429 wire contract | `RATE_LIMITED` in the status table, `TransportError`'s status parameter, `Retry-After` — all code in the error module. |
| **SW-7** parsed `Content-Type` + ceiling | The media-type parser (Stage A) and the byte reader (Stage C) are two artefacts with different purity; both are shaped by this answer. |
| **SW-8** request-id model | Whether the boundary signatures change (P7). |
| **SW-9** violation projection | Response DTO shape for the publish/verify endpoints. |

### 8.2 Blocks release only

| Blocker | Why implementation can proceed | What must be supplied |
|---|---|---|
| **SW-6.1/2/3/5/6/7** allowances, windows, alerting, exemptions, quota-on-refusal | The port, the guard and the 429 shape can all be built against an injected limiter | Owner-supplied numbers; institutional-NAT consideration (a campus can present one IP) |
| **SW-3 values + topology** | The guard can be built against configuration | Per-environment origin lists; confirmed hosting (Vercel vs self-hosted); TLS termination; trusted-proxy hops |
| **SW-4.7** session lifetime/revocation window | Attributes can be set without it | OD-15 answer: maximum acceptable revocation window |
| **Chosen rate-limit store, provisioned + secret + rotation** | The port is injected; the fake stands in for tests | Owner's SW-5 provider answer and a provisioned store |
| **Counter table + migration (P5b)** — if Postgres is chosen | Nothing in 04J depends on it | **Separately authorized** schema change under its own migration review |
| **Supabase operational attestation (OD-17 §14, still PENDING)** | Unrelated to the write transport | Five-point attestation from the environment owner; **this brief does not clear it and does not restate it** |
| **Security verification pass** | — | `docs/security/security-guidelines.md:27` pre-release testing, including CSRF/session behaviour; findings resolved or explicitly accepted |

### 8.3 The honest summary

**LOCAL — the same nine, with no exemption.** No write Route Handler should exist until **SW-1, SW-2,
SW-3, SW-4, SW-5, SW-6.4, SW-7, SW-8 and SW-9** are answered, because each answer changes the shape of
the gate every handler calls. This is the identical set stated in §1, §6 and §11.

**RELEASE — additionally requires the values and the environment:** SW-6.1/2/3/5/6/7 numbers and
operational rules; SW-3's per-environment origin lists and hosting topology; SW-4.7's session-lifetime
answer; a chosen and provisioned limiter store; the OD-17 §14 attestation; and the pre-release security
testing pass.

**SEPARATELY AUTHORIZED — not part of 04J:** the counter table and its migration (P5b), and the Postgres
limiter adapter's integration tests. **A merged write API is not an authorized write API.**

---

## 9. What this brief explicitly does not decide

- No endpoint path, method, request body or response schema. The operation set is fixed by the eight
  existing functions (E1); their wire representation is a **separate** contract task, exactly as the GET
  slice needed its own.
- No changes to the permission matrix, separation of duties, audit content, DTO projections, cursors or
  any domain rule. All are treated as fixed.
- No new open-decision identifier is created. SW-1…SW-9 are decision items **inside this package**; if the
  owner wants them tracked in the central register, that is an OD-17/OD-15 clarification for a later
  documentation pass, not an addition made here.
- No statement about any deployed system. HTTPS enforcement, cookie attributes and trusted-proxy
  configuration are **code and configuration requirements**, not evidence that a deployment satisfies
  them.
- No claim that the current `sameSite: 'lax'` and `httpOnly: false` defaults were ever *chosen*. The
  evidence supports only that they were never overridden (E14).
- **No limiter store is selected and no counter table is designed.** SW-5 recommends Postgres and defines
  the port; the adapter and its migration are separate, separately authorized work (P5b). Nothing here
  authorizes a schema change.
- **No threshold, window, exemption or operational value exists.** SW-6 lists what the owner must supply
  and supplies none of it; where this brief names a mechanism (atomic increment, fail-closed, truthful
  `Retry-After`) it is describing a shape, not a limit.

---

## 10. Verification plan (what the tests must prove, once built)

Derived from `docs/security/security-guidelines.md:27` and the existing 04F/04G test discipline. Each row
is a test that must exist and must fail if the control is removed.

| # | Test | Asserts |
|---|---|---|
| T1 | Forged `POST` with a foreign `Origin` while carrying a valid staff cookie | 403, and **no write of any kind**: no business row, no `audit_events` row, no profile provisioning, **and no limiter increment** — refused in Stage A, before Stage B. This is the test that proves the pure prefix is pure |
| T2 | `Origin: null`; absent `Origin`; unparseable `Origin`; `Origin` allowlisted but `Sec-Fetch-Site: cross-site` | each rejected, per the SW-2 matrix (Stage A) |
| T3 | Host-header injection (`Host: attacker.tld`) with a valid allowlisted `Origin` | 403 — the checks are independent |
| T4 | Cross-origin `fetch` from an allowlisted origin (CORS preflight) | no `Access-Control-Allow-Origin`, no `Allow-Credentials`; preflight is not approved |
| T5 | Media-type matrix: `application/json` (no parameter); `application/json;charset=UTF-8`; `; charset="utf-8"`; no `charset` vs `charset=utf-16`; `application/ld+json`, `application/json-patch+json`, `text/json`; `application/x-www-form-urlencoded`, `multipart/form-data`, `text/plain`; **missing header**; **duplicate header**; **repeated `charset`** | accepted only for the four legal forms; every other case 415 with `INVALID_REQUEST`; **the body is never read** — asserted with an injected reader that throws if called, so this test fails if Stage A ever starts consuming bytes |
| T6 | Body one byte over the approved ceiling, sent **chunked with no `Content-Length`**, limiter allowing | 413; the reader aborts at the ceiling; **no partial JSON is ever parsed** (assert the parser was not called); ceiling value never echoed |
| T6b | Declared `Content-Length` **lied about** — header says under the ceiling, stream delivers over | still 413 from the streamed counter; proves the header is not trusted |
| T6c | Body exactly **at** the ceiling | accepted by the reader (the ceiling is inclusive or exclusive per the owner's value — assert the chosen boundary, not an invented one) |
| T7 | Anonymous caller with a well-formed body within the ceiling, limiter **allowing** | reaches identity: `401` from `requireActor()`, with the body read and parsed but **no schema outcome disclosed** — proves Stage C precedes Stage D without leaking the parameter set |
| T8 | `STUDENT` session, fully valid origin | `FORBIDDEN` 403 from the domain; **no** authorization logic in the transport |
| T9 | Separation of duties | author publishing own version → `FORBIDDEN`; SUPER_ADMIN → allowed (E5) |
| T10 | Set-Cookie on every session response | `Secure`, `HttpOnly`, `SameSite` present as decided; no `Domain` |
| T11 | Forged `X-Request-Id` request header | ignored; response/audit use the server-generated id |
| T12 | Successful write | response `X-Request-Id` **equals** the `audit_events.request_id` written in that transaction |
| T13 | Failed publish with multiple violations | no answer key, option key, rubric content or question content in the response; envelope shape respected |
| T14 | Limiter reports **unavailable** (injected fake) | refused with 503 through the envelope, **before the body is read and before identity resolution** — the injected reader and `requireActor` are both asserted uncalled. Proves fail-closed, proves the classification is honoured rather than an exception escaping, and proves B precedes C |
| T15 | Limiter reports **denied** (injected fake) | 429 + `RATE_LIMITED` + a truthful `Retry-After` from the fake's reset instant; **and** a build with no limiter wired has **no** 429 path (`RATE_LIMITED` absent from the status table) |
| T16 | A request that Stage A must refuse, presented while a limiter is wired | counter is **not** incremented — proving Stage A precedes Stage B, i.e. attacker traffic cannot spend the cheapest budget |
| T16b | A request the limiter **denies**, carrying a body | body is **not read** — reader asserted uncalled — proving B precedes C, so a throttled attacker cannot make the server consume bytes |
| T17 | Anonymous-but-well-formed request whose body is within the ceiling, limiter allowing | reaches Stage D; `requireActor()` may provision a profile — the test asserts provisioning is **possible here and nowhere earlier**, and that `audit_events` is still untouched |
| T17b | Oversized body from a caller with a **valid staff cookie** | 413 at Stage C, **before identity** — profile row unchanged, no `audit_events` row, no business row. This is the test that proves Stage C, not Stage D, protects provisioning from oversized-body abuse |
| T18 | **Postgres adapter only** — concurrent increments against a real database | exactly one unit consumed per call under concurrency; aggregate across two connections. **Cannot be satisfied by the fake**; belongs to P5b's own suite |
| T19 | `GET` on a write-only path; `POST` on a read-only path | 405 with `Allow`, not an HTML error page |
| T20 | Repository scan | no `'use server'` appears; no handler imports Prisma; **the Stage A guard, the Stage C reader and the P5a port import no Prisma**; the Stage A export touches no `request.body`; no `'use client'` module imports the write boundary (pattern already used in `tests/unit/questions/staff-write-boundary-server-only.test.ts`) |

**Reading this table correctly.** T1–T17b and T19–T20 are satisfiable with injected doubles — a fake
limiter and a spy reader — and no database, which is what makes Phase 04J buildable before any
migration. **T18 is the only test that says anything about production rate limiting**, and it cannot run
until the counter table exists. A green unit suite proves the *wiring and the ordering* are correct — it
never proves the system is limited, and it never proves the ceiling is right for real documents.

---

## 11. Recommended next implementation task

**Not** the write endpoints. The endpoints are the last step, and building them first is how a control
becomes a comment.

> **Phase 04J — Staff Write Transport Guard (no endpoints yet).**
> Implement §4 **Stages A, B and C** — pure metadata validation, the limiter call site, and the bounded
> body reader — as a single server-only, dependency-injected module with its own unit-test suite, against
> the decisions recorded here. Stage A (P1), the byte reader and JSON parse (P4a/P4b) and the limiter port
> (P5a) are separate exports of that module, so a handler cannot appear to have run the pure checks while
> actually having read a body. The limiter is consumed through the **injected port**; 04J ships no Prisma
> import, no database adapter, no migration and no counter table. It satisfies T1–T17b and T19–T20 at the
> unit level against a deterministic fake limiter and a spy reader, has no route handler, no business
> logic and no endpoint contract, and it is invalid to merge until every one of SW-1, SW-2, SW-3, SW-4,
> SW-5, SW-6.4, SW-7, SW-8 and SW-9 has an owner answer.
>
> **Three things 04J must not be described as doing.** It does not implement production rate limiting —
> the fake proves the caller, not the limit (SW-5.1), and that claim requires P5b. It does not enable 429:
> `RATE_LIMITED` enters the status table only alongside a limiter that can actually deny (SW-6.4). And it
> does not choose the byte ceiling — it enforces whatever value SW-7 supplies, and its tests assert the
> boundary behaviour rather than an invented number.

Rationale: the guard is the only new security surface the write API introduces, it is testable in
isolation, and it is the thing that must be impossible to "forget" when eight handlers are written. The
handlers then become eight nearly identical thin adapters (P9) over functions that already work — the
same shape as the GET slice, which is the point.

**Then, in order:** P6/P7 (error module + request-id plumbing) → P5b (Postgres adapter + counter table,
**separately authorized**) → P9 (the eight adapters) → P10 (integration tests, T18 and the §8.2 release
gate).

---

## Appendix A — Why the body limit cannot be derived from the schema

The tempting argument is: "the content schema already bounds every field, so the maximum body is
computable, so use it." It is computable, and the number is useless as a security ceiling.

**Approved limits** (`lib/validation/content-blocks/envelope.ts:25-58`, each citing §7.12):
200 blocks per document; `table` = up to 30 rows × 8 cells × 1000 characters per cell; per-option content
up to 3 blocks (`lib/validation/content-blocks/profiles.ts:173-183`); 4 options.

**DERIVED, with the assumption stated:**

```
one maximal table block        = 30 × 8 × 1000                =    240 000 characters
200 such blocks (blocksMax)    = 200 × 240 000                = 48 000 000 characters
UTF-8 Bengali at 3 bytes/char  = 48 000 000 × 3               ≈  144 000 000 bytes  (≈ 137 MiB)
```

plus JSON quoting, key names, escapes and the four options — so **a schema-valid draft can exceed
1.4 × 10⁸ bytes**. Realistic documents are three to five orders of magnitude smaller (a paragraph-based
stem is ~10³–10⁴ bytes; a table-bearing stem ~10⁵). Both statements are true simultaneously, which is
exactly why the ceiling is a policy: it must reject some documents the schema allows, and the owner has to
say that this is intended.

**Two secondary consequences worth carrying into the decision:**

- **Character limits are not byte limits.** Bengali text in UTF-8 is three bytes per character, so any
  ceiling reasoned about in characters under-counts by ~3×. The ceiling must be in **bytes**.
- **The schema's own bounds are not a DoS control.** Validation happens *after* the body is buffered; a
  limit that only rejects at the Zod stage protects nothing, because the memory was already spent.

---

## Appendix B — Cookie-default evidence

Reproduce with:

```bash
curl -sL https://registry.npmjs.org/@supabase/ssr/-/ssr-0.12.7.tgz | tar -xzO \
  package/dist/main/utils/constants.js
```

Observed at the pinned version (`package-lock.json` → `@supabase/ssr@0.12.7`):

```js
exports.DEFAULT_COOKIE_OPTIONS = {
  path: '/',
  sameSite: 'lax',
  httpOnly: false,
  maxAge: 400 * 24 * 60 * 60,
};
```

and no `secure` key anywhere in the package's `dist/`. The repository supplies no `cookieOptions`
(`lib/supabase/server.ts:26-41`, `lib/supabase/proxy.ts:26-41`), so these are the values in force.
No claim is made about which attributes a hosting platform or CDN may add in transit — that is deployment
configuration, and nothing in the repository asserts it.
