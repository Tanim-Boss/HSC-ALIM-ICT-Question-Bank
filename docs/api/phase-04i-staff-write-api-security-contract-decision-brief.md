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
  1. **Stage A / streamed-body contradiction.** The streamed byte ceiling left the stage defined as
     reading no body and became **Stage C — bounded body read**, containing a byte counter and a JSON
     parse of the bounded buffer, with schema validation left in the **domain** stage, where `authorize`
     already precedes it (that stage is Stage F as §4 now numbers it; it was Stage E in the revision this
     entry describes). §4.1 tabulates reading vs parsing vs validating; the section now numbered §4.3
     fixes C's position after the limiter and before identity and states the provisioning protection that
     follows; §4.6 now states what is disclosed pre-identity; §4.7 now carries request-bytes consumption
     in the persistence table; SW-5.3 records that the limiter and the ceiling are complementary.
     P1/P4a/P4b, SW-7, §6, §8.1, T5–T7, T14, T16b, T17b, T20 and §11 follow.
  2. **Route Handler approval prerequisites.** §1 now states one prerequisite set — SW-1, SW-2, SW-3,
     SW-4, SW-5, SW-6.4, SW-7, SW-8, SW-9 — identical to §6, §8.1, §8.3 and §11. The previous list
     silently omitted SW-4, SW-5 and SW-6.4; all three are named as local blockers.
- **2026-11-28 — security contract review corrections, round three** (same PR #28): three findings. **No
  owner decision answered, no threshold, ceiling value, window or environment value invented, no control
  weakened, P5b not authorized, no migration created.**
  1. **The post-auth actor limiter was missing from the sequence.** SW-5 and SW-5.2 described two
     keyspaces, but §4 drew only the IP limiter, and the persistence table and test plan knew only one.
     §4 now has **seven stages**: the actor limiter became **Stage E**, between identity (D) and the
     domain service (F). New §4.4 tabulates both layers — key, source of the identity component,
     position, failure, store — and states that both use one port with two keyspaces, that `actorId`
     comes only from `requireActor()`, and that a denial or outage leaves the domain service uninvoked.
     §4.7 gains a separate **Actor counters** column. SW-5's layer table, SW-5.1 (a fifth port
     property), the "Placement (revised)" paragraph and SW-5.2 (a keyspace comparison plus the
     no-in-memory rule) follow, as do P5a, §8.1, T15b–T15e, T16c, T20 and §11.
  2. **P5b authorization contradicted the handler prerequisite.** §1 said handlers need all nine *plus*
     P5b; §8.2 said nothing in 04J depends on P5b. Both were true of different gates. §1 now defines
     **three gates** — local implementation + unit tests (nine decisions), integration against the real
     adapter (P5b), production readiness (Gate 2 + §8.2) — and §7, §8, §8.2, §8.3 and §11 state the
     same three. P5b is explicitly **not granted** by the brief, and no rate-limiting claim may be made
     from fake-based tests.
  3. **T6c contradicted itself** — "accepted at the ceiling" plus "may be inclusive or exclusive per the
     owner's value". The boundary is now one stated convention: `bodyBytes <= configuredLimit` accepted,
     `bodyBytes > configuredLimit` → 413 (§4.2). The *value* remains owner-supplied; the *comparison* is
     an implementation convention, and T6/T6b/T6c all assert the same predicate.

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

- **2026-11-28 — architecture consistency correction, round four** (same PR #28): one finding. **No owner
  decision answered, no threshold, window, exemption, topology or environment value invented, no control
  weakened, P5b not authorized, no migration created, and no new API claimed to exist.**
  1. **Stage E had no unambiguous owner.** §4 placed the actor limiter after `requireActor()` but never said
     which component calls it, how the port reaches it, or where the action component comes from. New
     **§4.5** is the authoritative statement: Stage B is owned by the **transport guard**, Stage E by
     **`staff-write-boundary`**, and the route handler calls neither. §4.5.1 specifies two server-side
     injection points sharing one port contract, and forbids request-controlled selection, global mutable
     singletons, in-memory production fallbacks and duplicate identity resolution. §4.5.2 states, from the
     verified code, that the boundary **cannot** enforce Stage E today — all eight entry points take
     `(input)` and call `requireActor()` inline with no seam — and defines **P11** as the smallest change
     plus **P12** (`RATE_LIMITED` absent from `DomainErrorCode`, so a denial would surface as a sanitized
     `500`). §4.5.3 fixes the key's provenance and records that **granularity is SW-6.1's decision, not
     SW-6.6's**, which concerns exemptions.
  2. **Propagated** to §4.4 (owner and injection rows), §4.8 (ownership plus "does not exist today"), SW-5,
     SW-5.1 (sixth property), SW-5.2, SW-6.1/SW-6.6 classification, §6, P5a/P11/P12, §7 sequencing, §8.1,
     §10 (T15b–T15g, T16c/T16d, T20 and an eight-point evidence table) and §11 (acceptance criteria,
     five things 04J must not claim, sequencing).
- **2026-11-28 — SW-6.1 classification consistency correction, round five** (same PR #28): one finding.
  **No owner decision answered or selected, no threshold, window, exemption or operational value invented,
  no architecture changed, P5b not authorized, no migration created.**
  1. **SW-6.1 was classified two ways at once.** §4.5.3 and §8.1 treated its action-key granularity as a
     local blocker while §8.2 classified all of SW-6.1 as release-only. The identifier is preserved and the
     decision is **split into two independently classified parts**: **SW-6.1a** (actor key granularity, per
     write endpoint or per declared action class) is a **LOCAL IMPLEMENTATION BLOCKER** — it decides the
     key shape P11 emits, and involves no number; **SW-6.1b** (numeric actor allowance) is a **RELEASE
     BLOCKER ONLY**. Neither policy is chosen on the owner's behalf; the mapping seam may be built before
     SW-6.1a is answered, but the granularity may not be claimed settled.
  2. **The SW-6 split table went from two kinds to three** (code / code-shape / value), and the surrounding
     text now records that the previous two revisions each got this wrong in a different way.
  3. **Propagated** to §1 (Gate 1 list and the note that SW-6 appears in both gates), §4.5.3, §6 register,
     §7 P11, §8.1, §8.2, §8.3 (Gates 1 and 3) and §11 (acceptance criteria and the five things 04J must not
     claim).
  4. **Revision history reordered** into strict chronology: the round-three entry had been left after
     round four. Entry content is unchanged; only their order is corrected.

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
   precede identity resolution (§4 steps 2–3). The same fact fixes the limiter order in both directions:
   the IP limiter must precede identity (Stage B) to protect provisioning, and the actor limiter must
   **follow** it (Stage E) because the `actorId` it keys on does not exist until `requireActor()` returns.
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

**Three different gates are routinely confused, so they are stated separately here and kept consistent
in §7, §8.2, §8.3 and §11:**

| Gate | What it authorizes | Requires |
|---|---|---|
| **1. Local implementation and unit testing** | writing the guard, the boundary's Stage E seam and the handler adapters, and proving their ordering against an injected limiter port and a deterministic double | **only the local owner decisions** — the nine, with SW-6 split so that **SW-6.1a** (granularity) and **SW-6.4** (wire contract) count as local while **SW-6.1b** (numbers) does not |
| **2. Integration testing against the real adapter** | claiming the limiter actually limits under concurrency and across instances | P5b built: the Postgres adapter and persistent counter, **separately authorized** |
| **3. Production readiness and deployment** | operating the write API | Gate 2 passed, the store provisioned, plus every §8.2 release item — thresholds, topology, session lifetime, the OD-17 §14 attestation, the pre-release security pass |

> **Gate 1.** No write Route Handler may be created until **SW-1, SW-2, SW-3, SW-4, SW-5, SW-6.1a,
> SW-6.4, SW-7, SW-8 and SW-9** each have an owner answer. **Numeric allowances are not required for this
> gate** — SW-6.1b, SW-6.2, SW-6.3, SW-6.5, SW-6.6 and SW-6.7 are release values.
>
> **SW-6 spans both gates because it is not one decision.** SW-6 bundles several distinct decisions of
> **three distinct kinds — code, code shape and value — spanning two gates**, and they must be answered —
> and gated — separately (see the §SW-6 "three kinds" table, which is authoritative):
>
> | SW-6 decision | Kind | Gate |
> |---|---|---|
> | **SW-6.4** — 429 wire contract | **Code** — it changes the error module | **1 — local** |
> | **SW-6.1a** — actor action-key granularity | **Code shape** — it decides the key P11 emits | **1 — local** |
> | **SW-6.1b** — numeric actor allowance | **Value** — a number, a window | **3 — release** |
> | **SW-6.2, SW-6.3, SW-6.5, SW-6.6, SW-6.7** — IP allowance, window semantics, alerting, exemptions, quota on refusal | **Values and operations** | **3 — release** |
>
> So SW-6.4 and SW-6.1a are answered before local code is written, and SW-6.1b with the remaining
> numeric and operational values is answered before production. **SW-6.1a and SW-6.1b are different
> decisions with different gates**: **SW-6.1a** chooses *which key* the limiter composes (per write
> endpoint or per declared action class) and involves no number, while **SW-6.1b** chooses *how much* that
> key is allowed and involves nothing else. Confusing them in either direction is a defect — treating
> SW-6.1a as a value defers the key format to release, and treating SW-6.1b as code makes a number a
> blocking prerequisite for local work. Neither may be used to excuse the other, and **no part of SW-6.1 is classified as wholesale
> release-only.**
>
> **Gate 2/3.** Handlers may be written and unit-tested against the port **without** P5b, and that is the
> whole point of the injection seam. But **P5b is not authorized by this brief, and no production
> rate-limiting claim may be made from fake-based tests.** Production operation must not be authorized
> until the real adapter and persistent counter are implemented, provisioned, integration-tested (T18)
> and reviewed.

An earlier revision stated this as "all nine plus the separately authorized adapter", which read as one
gate and then contradicted itself two paragraphs later when §8.2 said 04J depends on nothing in P5b. Both
statements were half right: the nine decisions gate *code*, and P5b gates the *claim that the system is
limited*. Splitting them is the correction. Likewise, an earlier prerequisite list named only SW-1, SW-2,
SW-3, SW-7, SW-8 and SW-9, silently exempting SW-4 (cookie attributes, which decide the staff UI's session
architecture), SW-5 (the limiter port the gate calls) and SW-6.4 (the 429 shape in the error module).
Those three are local blockers and are named in Gate 1.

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

One ordering, applied by every write handler, fail-closed at each step. It is split into **seven stages**
so that each claim in this brief is true of the stage that makes it: a stage that reads no body at all, a
stage whose only write is an IP counter, a stage that consumes request bytes without interpreting them as
a document, a stage that resolves identity, **a stage whose only write is an actor counter**, a stage that
touches business data, and a stage that shapes the response. The §10 tests are organised around these
seams.

```text
  ── STAGE A — PURE REQUEST-METADATA VALIDATION (no I/O, no body read) ─────
  1. method        → not in {POST, PATCH} .................... 405 + Allow
  2. Host          → Host / :authority not in allowlist ...... 403
  3. Origin        → see SW-1/SW-2 matrix .................... 403
  4. Sec-Fetch-Site→ cross-site | same-site .................. 403
  5. Content-Type  → parsed media type not application/json .. 415
  ── STAGE B — PRE-AUTH IP LIMITER (side effect: IP counter only) ────────
  6. IP-keyed rate limit ................................. 429 / 503
  ── STAGE C — BOUNDED BODY READ (consumes bytes; no schema validation) ───
  7. read the body, streaming, bodyBytes <= ceiling ..... 413 + abort
  8. JSON-parse the bounded body ..................... 400 (malformed)
  ── STAGE D — IDENTITY (reads the session; may provision a profile) ──────
  9. staff<Verb>(input)  → requireActor() inside the boundary → UNAUTHENTICATED 401 / INACTIVE 403
  ── STAGE E — POST-AUTH ACTOR LIMITER (side effect: actor counter only) ──
 10. actorId+action-keyed rate limit .................... 429 / 503, domain never entered
  ── STAGE F — AUTHORIZATION + DOMAIN (schema validation lives here) ──────
 11. domain service: authorize → validate → lock → write + audit in one tx
     → FORBIDDEN 403 · VALIDATION_FAILED 422 · CONFLICT 409 · invariant codes
  ── STAGE G — PROJECTION ─────────────────────────────────────────────────
 12. explicit DTO + `Cache-Control: private, no-store` + `X-Request-Id`
```

### 4.1 Bounded byte reading is a separate stage, and it is neither parsing nor validation

The three activities are distinct, and conflating them is what produced an earlier defect (Stage A both
claiming "no body read" and listing a streamed size check):

| Activity | Stage | Reads bytes? | Interprets content? | Applies business rules? | Failure |
|---|:-:|:-:|:-:|:-:|---|
| **Bounded byte reading** — consume at most the approved ceiling, abort past it | **C** | yes | **no** — it never looks inside a document | no | `413`, stream aborted |
| **JSON parsing** — decode the bounded buffer into a value, or reject it as malformed | **C** | the buffer only | **yes, syntactically** | no | `400 INVALID_REQUEST` |
| **Schema validation** — required fields, UUIDs, enums, bounds, content-block profiles | **F** | no | yes, semantically | **yes** — domain rules | `422 VALIDATION_FAILED` / `CONTENT_PROFILE_INVALID` |

Stated as invariants:

- **Stage A never reads the body.** It inspects request metadata and the already-loaded configuration
  allowlist (SW-3) and nothing else. Its five checks are exactly method, `Host`, `Origin`,
  `Sec-Fetch-Site` and the parsed `Content-Type`.
- **The `Content-Type` rejection precedes any body read.** A request refused at Stage A step 5 is
  refused before a single body byte is consumed. This is preserved unchanged and is the reason the
  media-type check sits in Stage A rather than beside the reader.
- **Stage C reads bytes but applies no business rule.** It cannot know what a valid question is, which
  taxonomy identifiers exist, or whether an answer key is consistent. Every such judgement stays in
  Stage F, inside the domain service that already owns it.
- **Schema validation remains post-authorization and post-identity.** `authorize` runs before parsing
  inside the existing commands (E6), so the Phase 04E ordering property — a caller cannot probe the
  accepted parameter set without standing — continues to hold where it always applied: at the schema
  layer.

### 4.2 The byte ceiling: one boundary convention

The ceiling is enforced by counting bytes as they arrive, never by trusting `Content-Length` (§SW-7).
The boundary is **inclusive**, fixed here as an implementation convention so that the reader, the tests
and the operator's configuration mean the same thing:

```text
bodyBytes <= configuredLimit   →  accepted by the bounded reader
bodyBytes  > configuredLimit   →  rejected with 413, stream aborted
```

`configuredLimit` is **owner-supplied** (SW-7) and this brief states no value for it. The predicate is
*not* owner-supplied: an inclusive convention is a mechanical choice, and leaving it undefined would mean
a test asserting "exactly at the ceiling" could pass or fail depending on an unwritten assumption. The
counter must therefore be maintained against the same predicate — increment, compare `<=`, abort on the
first byte that makes it false — and must never be written as a `<` comparison against the limit.

### 4.3 Where the body is read, and why it sits there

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
IP limiter, and delivered a body within the ceiling. An oversized body is refused in Stage C; a
throttled request never reaches Stage C at all.

**What an early rejection does with the connection.** A `413` and a `429` are returned by aborting the
request rather than draining a body that may be arbitrarily large — the point of the ceiling is to not
consume those bytes. Whether an aborted stream is surfaced to the client as a clean `413` or as a
connection reset depends on the hosting layer and the HTTP version, and **must be verified against
Next.js 16.4.6 at implementation time** (E17); the client contract in SW-6.4 must therefore tolerate
either without treating a reset as a retryable success.

### 4.4 Two limiter layers with two different keyspaces

There are **two** limiter checks, not one, and they are not the same control applied twice. They sit in
different stages, use different keys, answer different questions, and fail for different reasons. An
earlier revision of this brief described the actor limiter in SW-5 and SW-5.2 but then drew only the IP
limiter into the sequence; the actor layer had no stage, no persistence column and no test. It has all
three now.

| | **Stage B — pre-auth IP limiter** | **Stage E — post-auth actor limiter** |
|---|---|---|
| **Owner** | **transport guard** (P1) | **`staff-write-boundary`** (§4.5) — never the route handler or the guard |
| **Question answered** | how much may *this address* spend before we know who it is? | how much may *this identified person* spend on *this action*? |
| **Key** | trusted-proxy-derived client IP (SW-3.5) | **`actorId` from `requireActor()` + action** — never a caller-supplied id, header, body field or query parameter |
| **Where the key comes from** | request metadata, before identity | the resolved actor, after identity — the *only* acceptable source |
| **Position** | Stage B, before the body read | Stage E, after identity and **before the domain service** |
| **Protects against** | anonymous floods, and profile provisioning by forged requests | legitimate-user damage and mistake amplification (a loop-editor re-publishing) |
| **Counter store** | IP counters | actor counters — **separate keyspace** |
| **Port delivered by** | the guard's own dependency parameter | the boundary's own dependency parameter |
| **Failure** | `503` fail-closed, body never read | `503` fail-closed, **domain service never invoked** |
| **Denial** | `429` + truthful `Retry-After` | `429` + truthful `Retry-After` |

**Same port, different keys.** Both calls go through the single injected limiter port (SW-5.1) — one
method, one decision type, one failure classification. What differs is the key the **caller** composes,
which is precisely why the port must not compose keys itself (SW-5.1 property 4). One contract, two
keyspaces: `ip:<address>` at Stage B and `actor:<actorId>:<action>` at Stage E.

**The actor key must not be caller-controllable, and this is not a detail.** If any part of the key could
be set by the request, an attacker with one valid session would mint fresh budgets by varying it — the
limit would exist and mean nothing. `actorId` comes from the session via `requireActor()`; the action
component comes from the resolved route, not from the body. A caller-supplied identity anywhere on this
path is already forbidden (E2), and the limiter key is a place that rule is easy to violate quietly.

**A denied or unavailable actor limiter prevents the domain service from running.** This must be
structural, not defensive: the domain call is unreachable unless the actor-limiter decision is
"allowed". Because the decision happens inside the boundary — after `requireActor()` and before the
domain service — the transport gains no authorization or business-validation logic; it gains one more
call to the same port it already holds.

**Why Stage E is after identity rather than before.** The actor key does not exist until `requireActor()`
returns. Resolving identity a second time earlier in the transport to obtain the key sooner would be the
duplicated-identity-resolution defect this brief forbids elsewhere; the only correct source of `actorId`
is the resolution that the boundary already performs. **The ownership of each call site, the injection
path and the action-key provenance are specified in §4.5** — this table states *what* differs between the
layers; §4.5 states *who calls them*.

### 4.5 Which component owns Stage E, and how the port reaches it

§4.4 establishes that there are two limiter layers. It does not, by itself, establish *who calls the
second one*. This section does, and it is the authoritative statement: if any other section of this brief
appears to place Stage E somewhere else, this section governs.

**One owner per stage. The actor limiter is not transport code.**

| Stage | Owner | Why that component |
|---|---|---|
| **A** pure metadata | transport guard (P1) | needs no actor and no body; pure by construction |
| **B** IP limiter | transport guard (P1) | keyed on the client address, which exists before anything else |
| **C** bounded body read | transport guard (P4a/P4b) | the body is the transport's payload |
| **D** identity | **`staff-write-boundary`** | it already calls `requireActor()` once per operation; identity is its responsibility and must not be duplicated |
| **E** actor limiter | **`staff-write-boundary`** | its key does not exist until D completes, and D happens *inside* the boundary |
| **F** authorization + domain | existing domain services | `authorize` stays exactly where it is |
| **G** projection | route handler | response shape is transport's concern |

**The exact control flow**, stated once so no section has to guess:

```text
route handler
  └─ transport guard ── A: metadata ─ B: IP limiter ─ C: bounded read ─ (fail ⇒ return, boundary never entered)
        └─ staff-write-boundary
              └─ requireActor()                    ← the ONLY identity resolution. Stage D.
                    └─ Stage E: actor limiter      ← keyed on that actor. Deny/unavailable ⇒ domain never called
                          └─ existing domain service ── authorize → validate → lock → write + audit (Stage F)
                                └─ result
  └─ projection (Stage G) ── explicit DTO, no-store, X-Request-Id
```

**Why the boundary owns E and the guard must not.** Three independent reasons, any one of which decides it:

1. **The key does not exist upstream.** `actorId` is produced by `requireActor()`, which the boundary calls.
   A guard-side Stage E would have to obtain it, which means either a second `requireActor()` — forbidden
   here, and a second session round-trip plus a possible second provisioning path — or accepting an
   `actorId` passed in by the caller, which is the caller-supplied-identity defect (E2) in its purest form.
2. **It must be unbypassable.** A limiter call in the route handler is a line the next handler author can
   forget. A limiter call inside the boundary sits on the only path to the domain service, so "eight thin
   adapters" cannot each get it slightly wrong.
3. **It must not be a second authorization layer.** Stage E belongs next to the code that already resolves
   the actor, so that the ordering `resolve → limit → authorize` is visible in one function rather than
   split across two files.

**What the route handler may and may not do.** The handler invokes the boundary **only after** Stages A–C
have passed; a guard failure returns without the boundary being entered. The handler never calls the
limiter itself, never passes an actor identity to the boundary, and never re-implements any stage.

**Authorization is untouched.** Passing Stage E grants nothing. Stage F's `authorize` call still runs
inside the domain service exactly as it does today (`server/auth/authorize.ts`), including separation of
duties. Stage E answers *how much*, never *whether*; the two must not be merged, and Stage F must never be
skipped because Stage E passed.

#### 4.5.1 Dependency injection at two call sites, with no request-controlled selection

The same limiter port is supplied to both owners, by **server-side constructor-style injection at
composition time** — never by anything in the request:

| Call site | Owner | Receives the port via | Composed by |
|---|---|---|---|
| Stage B (IP) | transport guard | the guard's own dependency parameter | production composition (server startup / route module scope) |
| Stage E (actor) | `staff-write-boundary` | the boundary's own dependency parameter | the same composition root |

Both sites use the **same port contract** and the **same failure classification** (§SW-5.1): one method,
one decision type, "allowed" / "denied" / "unavailable". Neither site may define its own variant, and
neither may interpret "unavailable" differently.

**What is forbidden, stated as a list so it can be tested:**

- **No request input selects the implementation.** No header, cookie, query parameter, body field, user
  claim or URL segment may choose, replace or configure the limiter. The dependency is fixed before the
  request exists.
- **No global mutable singleton.** A module-level `let limiter` that a request could reach, or a mutable
  export that tests and production both rebind, makes the production wiring unknowable from the call site.
- **No in-memory production fallback.** If no adapter is composed, the correct behaviour is to fail
  closed — not to substitute a per-process counter (§SW-5.2).
- **No duplicated identity resolution to obtain an actor id.** The boundary passes the `Actor` it already
  has; it does not call `requireActor()` again for the limiter, and the guard does not call it at all.

**Production vs test composition.** Production composes the real configured adapter (P5b once authorized);
tests compose deterministic fakes. That difference is a property of the **composition root**, not of the
call sites — the boundary and the guard are written identically in both cases, which is what makes the
fake meaningful (§SW-5.1, §8.3 Gate 2).

#### 4.5.2 The boundary change this requires — stated, not assumed

**The current boundary does not accept a limiter dependency, and cannot enforce Stage E as written.** This
is verified, not inferred: all eight entry points have the identical shape

```ts
export async function staffCreateQuestion(input: CreateQuestionInput): Promise<CreateQuestionResult> {
  return withBoundarySafety(async () => {
    const actor = await requireActor();
    return createQuestion(actor, input);
  });
}
```

(`server/questions/staff-write-boundary.ts:146-269`). There is no dependency parameter, no seam between
`requireActor()` and the domain call, and `withBoundarySafety` (line 122) collapses every non-`DomainError`
into a fixed-message internal error. Consequently this brief does **not** claim Stage E already exists, and
does not claim the boundary can enforce it today.

The **smallest boundary change** that satisfies §4.5.1 is a future implementation requirement (P11):

1. **An optional second parameter** carrying the composed dependencies — `(input, deps)` where `deps`
   includes the limiter port. Optional so the eight existing signatures and their ~40 existing call sites
   in `tests/unit/questions/staff-write-boundary.test.ts` and
   `tests/integration/questions/staff-write-boundary.test.ts` keep compiling; the *default* must be a
   fail-closed composition, never a permissive or in-memory one.
2. **A single private helper** — `enforceActorLimit(actor, action, deps)` — called between `requireActor()`
   and the domain call, so the ordering is written once rather than eight times. Eight copies of the same
   three lines is how one of them ends up in the wrong order.
3. **One `switch`-free action mapping** shared with the rest of the system: the action component is the
   **operation's own declared action** (§4.5.3), looked up from a single exported constant, so a new entry
   point cannot acquire a silently different key.

**A consequence the owner must see.** `withBoundarySafety` preserves `DomainError` and collapses everything
else. A Stage E denial therefore reaches the wire as `429` **only if** the limiter failure is expressed as a
`DomainError` with a mappable code — which means `RATE_LIMITED` must exist in `DomainErrorCode`
(`server/shared/errors.ts:19-76`, where it is currently **absent**) and in `STATUS_BY_DOMAIN_CODE`
(`server/questions/read-api/errors.ts:60-67`, also currently absent). That is precisely SW-6.4's code work
(P6). The alternative — letting the limiter throw past the boundary — would surface as a sanitized `500`,
which is fail-closed but operationally indistinguishable from a bug. **This brief recommends the
`DomainError` route and records the `500` outcome as unacceptable**, and leaves the choice of *which
mapping* to SW-6.4 rather than deciding it here.

#### 4.5.3 Action-key provenance and granularity

The actor key has two components, and each has exactly one legal source:

| Component | Source | Not from |
|---|---|---|
| **actor identity** | the verified `Actor` returned by `requireActor()` — `actor.userId` | any header, cookie, body field, query parameter, claim, or caller-declared id |
| **action component** | a **server-owned, explicit mapping** from the resolved write operation to its declared action | arbitrary URL text, the request path segment, a body `action` field, or anything the client can vary |

**The mapping already exists and should be reused, not reinvented.** Every write operation in this system
already has a declared action in the permission matrix — `question.create`, `question.edit_draft`,
`question.change_type`, `question.publish`, `question.archive`, `answer_key.verify`
(`server/auth/permissions.ts:26-33`) — and each boundary entry point's docstring already names the action
it delegates. The key's action component must come from that same vocabulary, held in one exported place,
so that authorization and rate limiting cannot disagree about what operation is being performed. There are
**eight entry points and six declared actions**, because `createRevision` shares `question.edit_draft` and
`archiveVersion`/`archiveQuestion` share `question.archive` — a fact the granularity decision below
depends on.

**Granularity is an owner decision and remains open.** Two defensible policies, both consistent with the
evidence:

| Policy | Key shape | Consequence |
|---|---|---|
| **Per declared action** (six keys) | `actor:<id>:question.edit_draft` | an editor's whole drafting workload — `saveDraft` *and* `createRevision` — shares one budget |
| **Per endpoint** (eight keys) | `actor:<id>:POST /api/v1/staff/questions/draft` | each endpoint is separately limited, at the cost of a larger key space and a mapping that must be kept in step with the routes |

**This is SW-6.1a, not SW-6.6.** SW-6.1a is the part of SW-6.1 that states the allowance is "per actor, per
write endpoint **or** per action class"; that is exactly the question above, so the choice belongs to
SW-6.1a and this brief does **not** make it. SW-6.6 is a different question — whether any endpoint is
**exempt** from limiting altogether — and must not be used to record this choice. SW-6.1b is the *other*
part of SW-6.1: the numeric allowance, which is a release value and does not decide the key shape.

**Classification, stated once here and kept consistent in §1, §6, §8.1, §8.2, §8.3 and §11:
SW-6.1a is a LOCAL IMPLEMENTATION BLOCKER. SW-6.1b is a RELEASE BLOCKER ONLY.**

Until the owner answers SW-6.1a, P11 may define the **mapping seam** — the operation → action lookup and
the place the optional route id would come from — but must **not** claim the final key granularity is
settled. Writing the seam so either granularity is a one-line change (map operation → action, and
optionally operation → route id) is the maximum that may be built ahead of that answer; choosing one shape
and calling it decided would be this brief taking the owner's decision.

**No numbers.** Neither policy implies an allowance, a window or a burst size; those are **SW-6.1b**'s
values (and SW-6.2's for the IP layer) and are absent from this document on purpose.

**What is stable and reviewable.** The mapping is a single exported constant, changed only by a committed
diff that a reviewer sees — not derived at runtime from the request, and not distributed across eight
handlers.

### 4.6 Information disclosed at each stage

Stages A–C run before identity, so they necessarily return some outcomes to a caller whose standing is
unknown; Stage E runs after it and reveals something different. Stating exactly what each reveals is part
of the contract rather than a footnote:

| Outcome | Stage | What the caller learns | What it does not learn |
|---|---|---|---|
| `405`, `403` (Host/Origin/Fetch metadata) | A | that this endpoint rejects the method or the request's own origin | nothing about other users, resources or the schema |
| `415` | A | the accepted media type | nothing about the schema |
| `429`, `503` (IP) | B | that an address limit applies, or that the limiter is unavailable | no threshold, no counter value (SW-6.4 forbids echoing either) |
| `413` | C | that a size ceiling exists and was exceeded | **not the ceiling's value** |
| `400` | C | that the body was not well-formed JSON | nothing about the accepted parameter set |
| `401`, `403` (inactive) | D | whether the caller has a usable session | nothing about the parameter set |
| `429`, `503` (actor) | E | that an actor limit applies, or that the limiter is unavailable | **no actor counter value, and not that other actors are or are not limited** |

**Schema outcomes remain post-identity.** `422 VALIDATION_FAILED`, `CONTENT_PROFILE_INVALID`, `404` and
every `*_CONFLICT` code are produced in Stage F, after `requireActor()`, after the actor limiter, and
after `authorize` — so the Phase 04E property that a sessionless caller cannot probe the accepted
parameter set still holds at the layer that decides it.

**This is a deliberate difference from the read path, and it should be reviewed as such.** The 04G read
handlers resolve identity before reporting even a transport failure (`parseStaffTransport`, E9). The
write path does not, because doing so would make every malformed anonymous request pay for a database
read and a possible profile provisioning — exactly the cost Stages A–C exist to prevent. Framing
outcomes (`413`, `400`) are therefore disclosed pre-identity; schema and authorization outcomes are not.
If the owner prefers the read path's stricter convention, it must be revisited together with SW-5,
because it converts anonymous malformed traffic into identity-resolution load.

### 4.7 Persistence and resource consumption by stage

"No state change" is ambiguous until it names a column, so it does here. Each limiter layer gets its own
column, because they are separate stores even when they share one adapter.

| Stage | Business tables | `audit_events` | `profiles` (provisioning) | IP counters | Actor counters | Request bytes consumed |
|---|:-:|:-:|:-:|:-:|:-:|:-:|
| A — pure metadata | no | no | no | no | no | **none** |
| B — pre-auth IP limiter | no | no | no | **yes** | no | none |
| C — bounded body read | no | no | no | no | no | **yes, ≤ ceiling** |
| D — identity | no | no | **yes, first sight of a user** | no | no | none further |
| E — post-auth actor limiter | no | no | no | no | **yes** | none |
| F — domain service | **yes** | **yes, same transaction** | no | no | no | none further |
| G — projection | no | no | no | no | no | none |

Four consequences worth stating because they are easy to miss:

1. A request refused at Stage B has **already** consumed a pre-auth IP counter unit, since the increment
   happens before the outcome is known. A request refused at Stage E has likewise already consumed an
   actor unit. Whether either refusal should be refunded is an owner value decision (SW-6.7), not
   something an implementer should quietly pick.
2. Neither counter increment is part of the domain transaction (SW-5): each is its own statement, so a
   rolled-back write does not un-count.
3. **Only Stage C consumes attacker-controlled bytes, and the ceiling bounds it.** That is the property
   the IP limiter at Stage B complements: B bounds how many Stage C executions can occur, C bounds what
   each may cost.
4. **Neither limiter stage is a proof of standing.** Stage B runs before identity and Stage E runs after
   it, but neither grants authority: Stage F still performs its own `authorize` call, and nothing in
   either limiter path may be used as a substitute for it.

### 4.8 The properties that must not drift

- **Stage A is pure: no database, no network, no body read, no clock-dependent decision.** A forged or
  malformed request is refused before anything observable happens. An earlier revision of this brief
  called the whole prefix "the transport gate", claimed it "performs no database work" while listing a
  PostgreSQL-backed counter inside it, and listed a streamed size check inside a stage defined as
  reading no body. Both were genuine contradictions; the counter is Stage B and the reader is Stage C, so
  each claim is now true of the stage that makes it.
- **Stages B and E are the only stages that write anything outside a business transaction**, and each is
  confined to its own counter keyspace. Neither touches a business table, writes an `audit_events` row,
  or provisions a profile.
- **Stages A, B and C all precede identity.** Because `requireActor()` provisions a profile, putting
  identity first would turn forged or oversized requests into profile writes. The cost is that an
  anonymous request refused before Stage D receives `403`/`415`/`429`/`413`/`400` rather than `401`.
- **Stage E sits between identity and the domain service, and is owned by the boundary.** It is not
  transport authorization — it decides *how much*, never *whether*. It must never be the thing that
  determines permission, and Stage F must never be skipped because Stage E passed. **The route handler
  and the transport guard must not call the actor limiter** (§4.5); the boundary is the only owner,
  because it is the only component that holds the resolved actor without resolving identity twice.
- **Stage E does not exist in the boundary today, and this brief does not pretend it does.** The eight
  entry points currently take `(input)` and call `requireActor()` inline with no dependency parameter and
  no seam before the domain call. P11 (§4.5.2) is the smallest change that creates one.
- **Fail-closed is unchanged at every stage.** An IP limiter that cannot reach its store yields `503`
  (Stage B); a body over the ceiling yields `413` with no partial parse (Stage C); an actor limiter that
  cannot reach its store yields `503` and the domain service is never invoked (Stage E); an unconfigured
  trusted-origin allowlist refuses every write (SW-3). No stage gained a permissive branch, and **no
  stage may fall back to an in-memory counter** (§8.2).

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

| Layer | Key | Stage | Owner | Purpose | Failure |
|---|---|---|---|---|---|
| **Pre-auth abuse control** | client IP (trusted-proxy-derived, SW-3.5) | **B** — before the body read and before identity | **transport guard** | bound the cost an anonymous caller can impose — importantly, because `requireActor()` provisions profiles (finding 8) | `503`, body never read |
| **Per-actor write control** | **`actorId` from `requireActor()`** + server-owned action | **E** — after identity, before the domain service | **`staff-write-boundary`** | bound legitimate-user damage and mistake amplification (a loop-editor repeatedly publishing) | `503`, **domain service never invoked** |

**Both layers are mandatory and independently placed.** The sequence in §4 has a stage for each; an
earlier revision named the actor layer here and then omitted it from the sequence, the persistence table
and the test plan, which is how a described control becomes an unimplemented one. Neither may be
dropped, and neither substitutes for the other (§4.4).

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
4. **The key is composed by the caller, not the port** — IP-scoped pre-auth (Stage B) and actor-scoped
   post-auth (Stage E) are different keyspaces (SW-5.2), and a port that quietly chose a key would hide
   that. The same port instance serves both calls; only the composed key differs, so an adapter cannot
   tell the layers apart and cannot special-case one of them.
5. **A failure is a failure at either layer.** The port's classified "unavailable" means the same thing
   in both calls — refuse, don't proceed — so an implementer cannot implement fail-closed for the IP
   limiter and accidentally treat the actor limiter as advisory.
6. **One contract, two injection points.** The same port type is injected into the transport guard
   (Stage B) and into `staff-write-boundary` (Stage E), each through its own server-side dependency
   parameter at composition time. A second, parallel limiter interface for the actor layer would defeat
   the point of the seam (§4.5.1).

**An explicit limit on what a test double proves.** A deterministic fake is what makes §10 testable
without a database, and it is the right tool. It is **not** a rate limiter and proves nothing about
production: it demonstrates that the *caller* honours "denied" and "unavailable" correctly — the
fail-closed branch, the 429 and 503 shapes, the `Retry-After` plumbing. It does not demonstrate
concurrency safety, cross-instance aggregation, or that any threshold holds under load. Those are
properties of the Postgres adapter and can only be shown against a real database, which is why that
adapter needs its own integration tests (T18) and its own migration review. **No reviewer should read
"rate limiting is implemented" from a green unit suite over a fake.**

**Placement (revised).** Both layers have exactly one position, and §4 draws both.

*Stage B — the IP limiter.* After the pure metadata validation (Stage A) and **before** the bounded body
read (Stage C) and identity resolution (Stage D). It must precede both: before identity because the
profile-provisioning write it guards happens inside `requireActor()`, and before the reader because
reading up to the ceiling is the resource cost the limiter exists to bound (SW-5.3). It is the only
pre-identity stage that writes anything, and what it writes is limited to IP counter state (§4.7).

*Stage E — the actor limiter.* **Owned by `staff-write-boundary`, immediately after its single
`requireActor()` call and before the domain service runs**, so a throttled request never opens a business
transaction and never executes a business rule. **The route handler and the transport guard do not call
it** — see §4.5 for the ownership model, the injection path and the reason a guard-side actor limiter is
not implementable without either a second identity resolution or a caller-supplied actor identity. The key
is composed from the resolved `actorId` — never from a header, body field, query parameter or claim the
caller could set — plus the operation's server-owned declared action (§4.5.3), so one actor's budget
cannot be refilled by varying a request value.

Neither check is inside the domain transaction: an external counter is not part of database atomicity,
and pretending it is would make rate limiting fail whenever a transaction rolled back, and would make a
refused write roll back a counter it legitimately consumed. Neither check may be skipped when the other
passes: Stage B refusing stops the request before Stage C, and Stage E refusing stops it before Stage F.
**A denied or unavailable decision at Stage E must leave the domain service uninvoked** — encoded as a
control-flow property (the domain call is unreachable unless the decision is "allowed"), not as a
convention an implementer might forget.

**SW-5.3 — the limiter and the body ceiling are complementary controls, not alternatives.** The IP
limiter bounds *how many* requests reach the reader; the streamed ceiling bounds *what each one costs*.
Ordering them B → C means a rate-limited request is refused without its body being read, which is the
only arrangement in which the IP control actually protects against oversized-body resource
consumption. Reversing them would let an anonymous attacker force an unbounded number of ceiling-sized
reads before any counter moved. Neither control subsumes the other, and both are required.

**Failure mode: fail closed at both layers.** If either limiter reports "unavailable", the write is
refused with 503 through the existing envelope — at Stage B before the body is read, at Stage E before
the domain service is entered. Justification: this is a low-volume internal authoring tool, not a revenue
path; the availability cost of refusing is hours of editor inconvenience, while the cost of failing open
is forfeiting the control exactly when the system is degraded — which is the attacker's chosen moment.
**If the owner prefers fail-open for availability, it must be recorded as accepted risk and must alarm on
every occurrence**, and that answer is a single decision covering both layers rather than one per layer.
Note the asymmetry that follows from Stage B's position: fail-closed also means a limiter outage blocks
*authenticated* staff whose identity was never resolved, so an outage reads as "nothing works" rather
than "some things are slow". That is the intended trade, and it must be alertable. A Stage E outage has a
different signature — identity and body read succeeded, nothing was written — and should be
distinguishable in the logs for that reason.

**SW-5.2 — the two keyspaces, and why they are not one budget.** The IP key and the actor key are
deliberately separate. They answer different questions ("how much may *this address* spend before we know
who it is?" and "how much may *this person* spend?"), they are answered at different stages, and
collapsing them would mean an authenticated caller's legitimate work consumes the same budget as an
anonymous flood from the same address — or, worse, that one shared campus NAT throttles its whole
department on one key. The consequence to accept: **a single actor can hold two budgets**, and a
legitimate user behind a busy NAT reaches the IP ceiling before their own. That is a reason to keep the
IP allowance generous relative to the actor allowance, which is a number only the owner can supply
(SW-6.1b, SW-6.2).

| | IP keyspace | Actor keyspace |
|---|---|---|
| Composed key | `ip:<trusted-proxy address>` | `actor:<actorId>:<action>` — action provenance and granularity in §4.5.3 |
| Call site owner | transport guard | `staff-write-boundary` |
| Source of the identity component | request metadata (proxy chain, SW-3.5) | **`requireActor()`** — the resolved session actor |
| Caller-controllable components | none (a spoofed `X-Forwarded-For` is admitted only from a configured proxy, SW-3) | **none** — `actorId` is resolved, the action is the resolved route |
| Written at | Stage B | Stage E |
| Consumed when unusable | `503`, fail closed | `503`, fail closed, domain uninvoked |
| Survives a rolled-back write | yes — separate statement | yes — separate statement |
| Shared across actors | yes, by design (one address, many people) | no — one budget per actor per action |

**No in-memory fallback, at either layer.** If the configured store cannot be reached, the answer is
`503`, never a per-process counter and never an "allow while degraded" branch: a per-instance counter is
not a limit (it multiplies by instance count and resets on deploy), so falling back to one would silently
convert a security control into a formality while the logs still said "rate limited". This is a code
property, not a deployment preference — the port has no in-memory implementation that the production path
can reach, and T20 asserts that no handler or guard imports one.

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
| **SW-6.1a** | **Actor action-key granularity** — one key per **write endpoint**, or one key per **declared action class**. **This is the part that owns the granularity question (§4.5.3)**; SW-6.6 does not, and it is not a release value — it decides the key the code composes | How a real editor works (autosave cadence, bulk edits) — not measured. The two granularities are concrete: eight entry points map to six declared actions, because `createRevision` shares `question.edit_draft` and both archive operations share `question.archive` |
| **SW-6.1b** | **Numeric actor allowance** — sustained and burst limits per actor, with their windows | Depends on traffic, team size and abuse tolerance; a number here is a typo away from either unusable or toothless. **Releasing** a limit is a different act from **writing** the code that enforces one |
| SW-6.2 | Sustained and burst allowance **per IP**, pre-auth | Depends on how many editors share a campus NAT — an institutional network can present one IP for a whole department |
| SW-6.3 | Window semantics: fixed, sliding, or token bucket | Changes both fairness and storage shape; pick one deliberately |
| SW-6.4 | 429 client contract: `Retry-After` header, localized message, and whether the UI queues/retries | README requires a "clear, localized message rather than a raw 429" (`README.md:1077`) |
| SW-6.5 | Whether a limiter trip is audited, alerted, or both | Operational ownership decision |
| SW-6.6 | Whether any endpoint is **exempt** from limiting altogether — **not** the action-key granularity, which is SW-6.1a | Should default to "none"; an exemption is an attack surface |
| SW-6.7 | Whether a request refused at Stage B still consumes an IP counter unit (it does by construction, since the increment precedes the decision); whether a request rejected at Stage C for exceeding the ceiling has already spent the IP unit Stage B granted it (it has); and whether a request denied at Stage E still consumes an **actor** unit (it does, unchanged from the decision) | An abuse-control trade-off: refunding refusals lets an attacker probe for free; charging them means a typo-ridden client can exhaust its own quota |

#### SW-6 is three kinds of decision with two different gates

Two earlier revisions got this wrong in different ways. The first classified all of SW-6 as
"release-only", which was wrong because the 429 **wire shape** is not a value — it is code, and it changes
the error module. The second split off SW-6.4 and left the rest release-only, which was wrong again,
because **SW-6.1's granularity choice decides a key the code composes**. The correct split has three kinds:

| Part | What it decides | Kind | Gate |
|---|---|---|---|
| **SW-6.4 — 429 wire contract** | That `RATE_LIMITED` becomes a mapped code; that `TransportError` gains a status parameter; that `Retry-After`, `X-Request-Id` and `Cache-Control` are emitted; the fixed user-safe message | **Code** — `server/questions/read-api/errors.ts` (`STATUS_BY_DOMAIN_CODE`, `TransportError`) | **Local** |
| **SW-6.1a — actor key granularity** | Per write endpoint or per declared action class. The key format P11 emits depends on it | **Code shape** — the key composition in the boundary | **Local** |
| **SW-6.1b — numeric actor allowance** | Sustained and burst numbers, and their windows | **Value** | **Release** |
| **SW-6.2, SW-6.3, SW-6.5, SW-6.6** | IP allowance, window semantics, alerting, exemptions | **Values / operations** | **Release** |
| **SW-6.7 — quota spent on refusal** | Whether a request refused at Stage B or denied at Stage E continues to consume a unit, and whether a Stage C rejection refunds the IP unit Stage B already spent | **Value** | **Release** |

**The distinction that matters for SW-6.1a.** It is not a threshold and involves no number — it is a choice
between two concrete key shapes (`actor:<id>:question.edit_draft` versus
`actor:<id>:POST …/draft`). Because P11's mapping must emit one of them, an unanswered SW-6.1a blocks the
*shape* of local code while an unanswered SW-6.1b blocks only its *release*. Collapsing the two into a
single "SW-6.1 = release" row is what hid that dependency.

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
   truncate and parse** — a truncated JSON body that happens to parse is a silent data-loss bug. The
   comparison is `bodyBytes <= configuredLimit` → accept, `bodyBytes > configuredLimit` → `413` (§4.2):
   the boundary is **inclusive**, and that convention is fixed here rather than left to the
   implementation. It says nothing about the *value* of `configuredLimit`, which remains owner-supplied.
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
| **SW-5** | Rate-limit provider, keys, failure mode, and the injected-port boundary | **Two layers, two keyspaces, two owners, one injected port.** IP pre-auth at **Stage B**, owned by the **transport guard** (before the body read); `actorId`+server-owned action post-auth at **Stage E**, owned by **`staff-write-boundary`** (after its single `requireActor()`, before the domain service). The route handler calls neither. Actor key never caller-supplied; Postgres atomic counter (`ON CONFLICT … DO UPDATE … RETURNING`) as the production adapter; **fail closed** (503) at both layers, domain uninvoked on Stage E failure; no in-memory fallback; Upstash only when justified | **local** (port, both call sites, failure classification, two injection points) · **release** (store choice, provisioning) · **separately authorized** (counter table + migration, P5b) |
| **SW-6** | Rate-limit thresholds **and** the 429 wire contract | **Two gates, because it is more than one kind of decision.** SW-6.4 (code): `RATE_LIMITED` mapped, `TransportError` takes a status, `Retry-After`/`X-Request-Id`/no-store emitted — behind an enabled limiter, never as an unmapped 429. **SW-6.1a** (code shape): actor key per endpoint or per action class. SW-6.1b/2/3/5/6/7 (values): **no numbers**; owner supplies allowances, windows, alerting, exemptions, quota-on-refusal | **local** (SW-6.4 **and SW-6.1a**) · **release** (SW-6.1b, SW-6.2, SW-6.3, SW-6.5, SW-6.6, SW-6.7) |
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
| P5a | **Limiter port** — interface, decision/failure types, key composition, and the **Stage B call site** (IP) in the guard plus the **Stage E call site** (actor) in the boundary | new pure module; injected into the guard **and** into `staff-write-boundary` | **buildable with no Prisma import and no migration.** One contract, two keyspaces, two owners (§4.5). Unit-tested against a deterministic fake, which proves the caller only — never that production is limited |
| P5b | **Postgres adapter + counter table** | new server-only module + **one migration** | **separately authorized work — the authorization is not granted by this brief.** Owning a table is a schema change (migration `0006` under its own review); needs the owner's SW-5 answer and its own integration tests (T18). **Gate 2**: until it exists and is reviewed, nothing may claim the system is rate limited |
| P6 | **Extend the error module**, not fork it — status parameter on `TransportError`, add `RATE_LIMITED`/429 and the write-side domain-code mappings | `server/questions/read-api/errors.ts` (or a shared rename) | one status table, per-code tests (SW-8) |
| P7 | **Request-id plumbing** transport → boundary → audit | `server/questions/staff-write-boundary.ts` signatures, `server/questions/authoring/commands.ts` `requestIdOf`, `server/auth/audit.ts` | SW-8; propagate, never re-derive |
| P8 | **Staff UI session posture** — no `createBrowserClient` on staff authoring routes | `app/(admin)/staff/**`, `lib/supabase/client.ts` usage | required only if SW-4 chooses Option A |
| P9 | **Write handlers** — thin adapters over the eight existing boundary functions | `app/api/v1/staff/questions/**` | **no new endpoint contracts are invented here**; the operation set is the eight functions that already exist |
| P10 | **Tests** — see §10 | `tests/unit/questions/write-api/`, `tests/integration/questions/` | |
| P11 | **Stage E seam in the boundary** — optional dependency parameter, one private `enforceActorLimit(actor, action, deps)` helper between `requireActor()` and the domain call, and the single exported operation→action mapping | `server/questions/staff-write-boundary.ts` (all eight entry points) | **the smallest change that makes Stage E possible at all** (§4.5.2). The default is **fail-closed** — never permissive, never in-memory. **The mapping seam may be built before SW-6.1a is answered, but the key granularity it emits may not be finalized until then** (§4.5.3) |
| P12 | **`RATE_LIMITED` in the domain error vocabulary** — so a Stage E denial reaches the wire as `429` instead of being collapsed to a sanitized `500` by `withBoundarySafety` | `server/shared/errors.ts:19-76`, `server/questions/read-api/errors.ts:60-67` | SW-6.4's code work. **Absent today in both files** — verified. Without it, Stage E is fail-closed but undiagnosable from the client perspective |

**Ordering constraint:** P1, P2, P4a, P4b, P5a, P6, P9 and **P11** must land together. P1 (pure) and P4a
(reads bytes) are separate exports of the same module precisely so that a handler cannot call the reader
while appearing to have run only the pure checks. P5a carries the port and the Stage B call site; **P11 is
what puts the Stage E call site in the only place it can legally be**. Landing P5a without P11 produces a
guard that wires the IP limiter and a boundary that has no actor limiter — the exact half-implemented state
§4.5 exists to prevent, and one a reviewer would not see from the handler diff alone. A write handler without its guard, or a guard without a handler that calls it, is a control
that exists only on paper — which is the failure mode OD-17 §14 exists to prevent.

**What P5a being buildable does not mean.** It means Gate 1 can be satisfied without a database; it does
**not** mean rate limiting is implemented. Until P5b lands, provisioned and integration-tested, every
statement about the limiter in this repository describes a *caller* that is correct against a fake. The
three gates are defined in §1 and repeated in §8.3.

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

**Three gates, not two.** A local blocker and a release blocker are not the only categories here, because
the limiter separates cleanly into a *caller* and a *store*:

| Gate | Can proceed when | Cannot claim |
|---|---|---|
| **1 — local implementation + unit tests** | the nine decisions are answered | that the system is rate limited |
| **2 — integration against the real adapter** | P5b is authorized, built, provisioned and reviewed | production readiness |
| **3 — production readiness** | Gate 2 plus every §8.2 release item | — |

P5b sits between gates 1 and 2 and is **not authorized by this brief**. Collapsing these into one gate is
what produced the earlier contradiction (handlers must wait for the adapter / handlers need not wait for
the adapter); both halves were true of different gates.

### 8.1 Blocks local implementation

| Blocker | Why it blocks code, not deployment |
|---|---|
| **SW-1** CSRF mechanism | Determines the guard's signature and every handler's first statement. Choosing a token after the fact reorders metadata validation, the limiter, the body read and identity. |
| **SW-2** absent/`null` Origin policy | The reject matrix is the guard's branch structure. |
| **SW-3** trusted-origin source | Config shape and env schema entry; the guard cannot be written against a variable that does not exist. |
| **SW-4** `HttpOnly` + Option A/B | Decides whether the staff UI may use the browser Supabase client at all — a UI architecture branch, not a flag. |
| **SW-5** port, failure classification, **two injection points**, both keyspaces | The guard cannot call a limiter that has no shape; fail-closed has to be classified, not guessed from an exception; the actor key's only legal source (`requireActor()`'s `actorId`) fixes Stage E's owner as the boundary; and the action component has to be fixed before the key format can be written. **SW-5 does not block P11's shape — but SW-6.1a blocks the key's granularity** (§4.5.3). |
| **SW-6.4** 429 wire contract | `RATE_LIMITED` in the status table, `TransportError`'s status parameter, `Retry-After` — all code in the error module, and emitted identically by both limiter stages. |
| **SW-6.1a** actor key granularity | Decides the key P11's mapping emits: `actor:<id>:<action>` or `actor:<id>:<route>`. No number is involved, but the shape of local code is. Until it is answered the mapping seam may be built; the granularity may not be claimed as settled (§4.5.3). |
| **SW-7** parsed `Content-Type` + ceiling | The media-type parser (Stage A) and the byte reader (Stage C) are two artefacts with different purity; both are shaped by this answer. |
| **SW-8** request-id model | Whether the boundary signatures change (P7). |
| **SW-9** violation projection | Response DTO shape for the publish/verify endpoints. |

### 8.2 Blocks release only

| Blocker | Why implementation can proceed | What must be supplied |
|---|---|---|
| **SW-6.1b, SW-6.2, SW-6.3, SW-6.5, SW-6.6, SW-6.7** allowances, windows, alerting, exemptions, quota-on-refusal | The port, the guard, the Stage E seam and the 429 shape can all be built against an injected limiter — **provided SW-6.1a is answered**, since the key shape is local | Owner-supplied numbers; institutional-NAT consideration (a campus can present one IP) |
| **SW-3 values + topology** | The guard can be built against configuration | Per-environment origin lists; confirmed hosting (Vercel vs self-hosted); TLS termination; trusted-proxy hops |
| **SW-4.7** session lifetime/revocation window | Attributes can be set without it | OD-15 answer: maximum acceptable revocation window |
| **Chosen rate-limit store, provisioned + secret + rotation** | The port is injected; the fake stands in for tests | Owner's SW-5 provider answer and a provisioned store |
| **Counter table + migration (P5b)** — if Postgres is chosen | Nothing in 04J depends on it — **Gate 1 is unaffected** | **Separately authorized** schema change under its own migration review. **Not granted here** |
| **Integration test against the real adapter (T18) — Gate 2** | No unit-level test depends on it | A provisioned store; concurrent-increment evidence; review. **Until this passes, no rate-limiting claim may be made** |
| **No in-memory fallback** — a code invariant, not an item to supply | Stated so it cannot be "solved" during deployment | The production path must have **no** in-memory limiter implementation reachable: not as a fallback, not as a default wiring, not behind a flag. An outage yields `503`, never a silent per-process counter |
| **Supabase operational attestation (OD-17 §14, still PENDING)** | Unrelated to the write transport | Five-point attestation from the environment owner; **this brief does not clear it and does not restate it** |
| **Security verification pass** | — | `docs/security/security-guidelines.md:27` pre-release testing, including CSRF/session behaviour; findings resolved or explicitly accepted |

### 8.3 The honest summary

**GATE 1 — LOCAL — the same nine, with no exemption (SW-6 counted as its local part, SW-6.1a).** No write
Route Handler should exist until **SW-1, SW-2, SW-3, SW-4, SW-5, SW-6.1a, SW-6.4, SW-7, SW-8 and SW-9**
are answered, because each answer changes the shape of the gate every handler calls — SW-6.1a because it
decides the actor-key format. This is the identical set stated in §1, §6 and §11. Satisfying Gate 1 permits
code and its unit tests against an injected port and a fake — **nothing more**. Numeric allowances
(SW-6.1b and the rest of SW-6's values) are deliberately **not** required here.

**GATE 2 — INTEGRATION — requires P5b, which is not authorized here.** No claim that the system is rate
limited may be made until the Postgres adapter and its persistent counter table exist, are provisioned,
pass T18 (concurrent increments against a real database, aggregate across connections) and are reviewed.
A green unit suite over a deterministic fake proves the *caller* honours "allowed", "denied" and
"unavailable" — it proves nothing about concurrency, cross-instance aggregation, or whether any threshold
holds under load (SW-5.1). **The separately authorized work is exactly: the counter table, its migration,
the adapter, and T18. It is not granted by this brief, and a merge of this document does not grant it.**

**GATE 3 — RELEASE — additionally requires the values and the environment:** the **numeric** rate-limit
values and operational rules — **SW-6.1b** (actor allowance), SW-6.2 (IP allowance), SW-6.3 (window
semantics), SW-6.5 (audit/alert), SW-6.6 (exemptions), SW-6.7 (quota on refusal); SW-3's per-environment
origin lists and hosting topology; SW-4.7's session-lifetime answer; a chosen and provisioned limiter
store; the OD-17 §14 attestation; and the pre-release security testing pass. **A merged write API is not an authorized write API, and a tested write API is not a
production-ready one.**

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
  authorizes a schema change, **and nothing here may be read as evidence that the system is — or is ready
  to be — rate limited.** Handlers can be written and unit-tested against the port; that satisfies one
  gate of three (§1, §8.3).
- **The byte-ceiling value is not decided, only its comparison.** §4.2 and SW-7 fix the convention
  (`bodyBytes <= configuredLimit` accepted, `>` rejected with 413) because that is an implementation
  detail with a right answer; the number itself is SW-7's owner-supplied value.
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
| T6 | Body **one byte over** the ceiling (`configuredLimit + 1`), sent **chunked with no `Content-Length`**, IP limiter allowing | 413; the reader aborts at the ceiling; **no partial JSON is ever parsed** (assert the parser was not called); the ceiling value is never echoed. With T6c this fixes the boundary as `<= accept, > reject` |
| T6b | Declared `Content-Length` **lied about** — header says under the ceiling, stream delivers `configuredLimit + 1` | still 413 from the streamed counter; proves the header is not trusted and that the counter, not the header, decides the boundary |
| T6c | Body exactly **at** the ceiling (`bodyBytes == configuredLimit`), and a body **one byte under** it | **both accepted** by the reader — the convention is `bodyBytes <= configuredLimit` (§4.2), asserted with a configured test limit, not an invented production value. Paired with T6 (`configuredLimit + 1` → 413), this pins the boundary to exactly one convention |
| T7 | Anonymous caller with a well-formed body within the ceiling, limiter **allowing** | reaches identity: `401` from `requireActor()`, with the body read and parsed but **no schema outcome disclosed** — proves Stage C precedes Stage D without leaking the parameter set |
| T8 | `STUDENT` session, fully valid origin | `FORBIDDEN` 403 from the domain; **no** authorization logic in the transport |
| T9 | Separation of duties | author publishing own version → `FORBIDDEN`; SUPER_ADMIN → allowed (E5) |
| T10 | Set-Cookie on every session response | `Secure`, `HttpOnly`, `SameSite` present as decided; no `Domain` |
| T11 | Forged `X-Request-Id` request header | ignored; response/audit use the server-generated id |
| T12 | Successful write | response `X-Request-Id` **equals** the `audit_events.request_id` written in that transaction |
| T13 | Failed publish with multiple violations | no answer key, option key, rubric content or question content in the response; envelope shape respected |
| T14 | **IP limiter (Stage B)** reports **unavailable** (injected fake) | refused with 503 through the envelope, **before the body is read and before identity resolution** — the injected reader and `requireActor` are both asserted uncalled. Proves fail-closed, proves the classification is honoured rather than an exception escaping, and proves B precedes C |
| T15 | **IP limiter (Stage B)** reports **denied** (injected fake) | 429 + `RATE_LIMITED` + a truthful `Retry-After` from the fake's reset instant; **and** a build with no limiter wired has **no** 429 path (`RATE_LIMITED` absent from the status table) |
| T15b | **Actor limiter (Stage E, in the boundary)** reports **denied** (injected fake), caller otherwise fully valid | 429 + `RATE_LIMITED` + truthful `Retry-After`; **the domain service is asserted never invoked** — zero domain calls, no transaction, no business row, no `audit_events` row. Also asserts the boundary called `requireActor()` **exactly once** and the guard called it **zero times** |
| T15c | **Actor limiter (Stage E, in the boundary)** reports **unavailable** (injected fake), caller valid | 503 through the envelope; **domain service asserted never invoked**, profile write unchanged, no `audit_events` row. Proves Stage E fail-closed prevents domain execution rather than merely decorating it. Repeat for all eight entry points — a helper applied to seven of eight is the defect this catches |
| T15d | **Actor key provenance** — request carries `X-Actor-Id`, `actorId` in the body, a `?actorId=` query parameter, an `X-Action` header, an `action` body field, and a forged claim, all different from the session actor and the real operation | the limiter is called with the **session actor's** id and the **operation's declared action** every time; none of the forged values appears in any key. The fake records every key it received. Proves the actor keyspace cannot be refilled, or its granularity rewritten, by a caller |
| T15f | **Operation → action mapping** — every one of the eight entry points, invoked in turn | each produces the action its docstring declares, from the single exported mapping: `createQuestion`→`question.create`, `saveDraft`→`question.edit_draft`, `createRevision`→`question.edit_draft`, `verifyAnswerKey`→`answer_key.verify`, `archiveVersion`→`question.archive`, `archiveQuestion`→`question.archive`, `changeQuestionType`→`question.change_type`, `publishVersion`→`question.publish`. Six distinct actions across eight operations — the fact SW-6.1a's granularity choice rests on |
| T15g | **Route handler cannot bypass Stage E** — a handler wired to the real guard and boundary, with the actor limiter denying | the response is 429 and the domain is uninvoked. A second assertion calls the boundary directly with a denying port and gets the same outcome, proving the check lives in the boundary rather than in any handler. **No handler-side limiter call exists to disable** (repo scan, T20) |
| T15e | **Both layers wired** — IP limiter allows, actor limiter allows | the limiter port is called **twice** per successful request, with keys from visibly different keyspaces (`ip:…` then `actor:…`), in that order — and by **two different components**: the guard for the first, the boundary for the second. Both use the identical contract, and an "unavailable" result at either layer produces the same fail-closed outcome. Proves both stages exist, neither is skipped, and neither has been given its own variant interface |
| T16 | A request that Stage A must refuse, presented while a limiter is wired | counter is **not** incremented — proving Stage A precedes Stage B, i.e. attacker traffic cannot spend the cheapest budget |
| T16b | A request the **IP limiter denies**, carrying a body | body is **not read** — reader asserted uncalled — proving B precedes C, so a throttled attacker cannot make the server consume bytes |
| T16c | A request for which **Stage A** must refuse, with both limiters wired | **neither** limiter is called — no IP increment and no actor increment — and the **boundary is never entered**, so `requireActor()` is not called either. Proves A precedes both, and that the handler returns without invoking the boundary |
| T16d | An **IP-limiter denial** (Stage B), with the boundary wired | body never read, `requireActor()` never called, boundary never entered, no actor increment. Proves B precedes C, D and E — the guard's refusal stops the request before any identity work |
| T17 | Anonymous-but-well-formed request whose body is within the ceiling, both limiters allowing | reaches Stage D; `requireActor()` may provision a profile — the test asserts provisioning is **possible here and nowhere earlier**, and that `audit_events` is still untouched. Also asserts the **actor** limiter was *not* called, since there is no actor |
| T17b | Oversized body from a caller with a **valid staff cookie** | 413 at Stage C, **before identity** — profile row unchanged, no `audit_events` row, no business row. This is the test that proves Stage C, not Stage D, protects provisioning from oversized-body abuse |
| T18 | **Postgres adapter only** — concurrent increments against a real database | exactly one unit consumed per call under concurrency; aggregate across two connections. **Cannot be satisfied by the fake**; belongs to P5b's own suite |
| T19 | `GET` on a write-only path; `POST` on a read-only path | 405 with `Allow`, not an HTML error page |
| T20 | Repository scan | no `'use server'` appears; no handler imports Prisma; **the Stage A guard, the Stage C reader and the P5a port import no Prisma**; the Stage A export touches no `request.body`; **no in-memory limiter implementation is reachable from the production path** (no fallback wiring, no default in-process adapter); **no route handler or guard imports the actor-limiter call** (the boundary is its only caller — §4.5); **no request input reaches the limiter dependency** (no header/query/body read in the composition path); no `'use client'` module imports the write boundary (pattern already used in `tests/unit/questions/staff-write-boundary-server-only.test.ts`) |

**Reading this table correctly.** T1–T17b and T19–T20 are satisfiable with injected doubles — a scriptable
fake limiter, a spy reader and a spy domain service — and no database, which is what makes Phase 04J
buildable before any migration. **T18 is the only test that says anything about production rate
limiting**, and it cannot run until the counter table exists. A green unit suite proves the *wiring and
the ordering* are correct — it never proves the system is limited, and it never proves the ceiling is
right for real documents.

**Both limiter layers are covered, and neither coverage is optional.** Stage B is covered by T14, T15,
T16b, T16d; Stage E by T15b, T15c, T15d, T15e, T15f, T15g; the interaction between the layers by T15e,
T16c and T16d. The domain-service spy in T15b/T15c is the assertion that carries the security claim: a
limiter whose denial is *observed* but not *enforced* would pass a 429 test and fail the contract.

**The eight evidence points this round requires, and where each is proven.** These are requirements for
future implementation tests, not claims that any test has been written or has passed:

| Required evidence | Test |
|---|---|
| Stage B denial prevents body reading **and** identity resolution | T16b, T16d |
| Stage E runs only after **exactly one** successful `requireActor()` | T15b (call-count assertion on both components) |
| Stage E denial/unavailability prevents domain invocation | T15b, T15c (all eight entry points) |
| Actor key uses the resolved actor id **and** the server-owned action mapping | T15d, T15f |
| Forged request metadata cannot alter actor id or action key | T15d |
| The route handler cannot bypass the boundary's Stage E check | T15g, T20 |
| Both layers use the same port contract and fail-closed semantics | T15e, T14 vs T15c |
| No in-memory implementation reachable from production composition | T20 |

---

## 11. Recommended next implementation task

**Not** the write endpoints. The endpoints are the last step, and building them first is how a control
becomes a comment.

> **Phase 04J — Staff Write Transport Guard (no endpoints yet).**
> Implement §4 **Stages A, B, C and E** — pure metadata validation, the **pre-auth IP limiter call site**
> in the guard, the bounded body reader, and the **post-auth actor limiter call site** in
> `staff-write-boundary` — against the decisions recorded here. Stage A (P1), the byte reader and JSON
> parse (P4a/P4b) and the limiter port with its Stage B call site (P5a) live in the transport module; the
> Stage E call site and its operation→action mapping are **P11**, in the boundary. A handler cannot appear
> to have run the pure checks while actually having read a body, and cannot wire one limiter layer while
> appearing to have wired both.
>
> **The two call sites have two different owners, and that is the architecture** (§4.5): the guard owns
> Stage B because the IP key exists before identity; the boundary owns Stage E because `actorId` exists
> only after its single `requireActor()` call. The route handler calls neither limiter. The transport does
> not resolve identity a second time and does not gain authorization or business-validation logic. The
> domain call is unreachable unless the actor-limiter decision is "allowed".
>
> Both limiters are consumed through the **same injected port**, each injected server-side at composition
> time through its owner's own dependency parameter. 04J ships no Prisma import, no database adapter, no
> migration, no counter table, and **no in-memory limiter**.
>
> **Acceptance criteria.** Landing P5a alone is not acceptance: without P11 there is a guard that limits by
> IP and a boundary that does not limit by actor — a half-implemented control that no handler diff would
> reveal. Acceptance is P5a **and** P11 together, with T14, T15, T15b–T15g, T16b–T16d and T20 passing
> against deterministic fakes, a spy reader, a spy domain service and a call-counting `requireActor`
> double, plus T1–T17b and T19 at the unit level. No route handler, no business logic, no endpoint
> contract. It is invalid to merge until every one of SW-1, SW-2, SW-3, SW-4, SW-5, **SW-6.1a**, SW-6.4,
> SW-7, SW-8 and SW-9 has an owner answer — and **not** because of any number: SW-6.1b is release-only and
> its absence does not block this work.
>
> **Five things 04J must not be described as doing.** It does not implement production rate limiting —
> the fake proves the caller, not the limit (SW-5.1), and that claim requires P5b, which is **not
> authorized by this brief**. It does not enable 429: `RATE_LIMITED` enters the status table only
> alongside a limiter that can actually deny (SW-6.4, P12). It does not choose the byte ceiling — it
> enforces whatever value SW-7 supplies, and its tests assert the inclusive boundary (`<=` accept, `>` 413)
> rather than an invented number. It does not decide permissions — Stage E decides *how much*, Stage F
> decides *whether*. And it does not choose the actor key's granularity — T15f must satisfy whichever of
> the two policies **SW-6.1a** selects, so the mapping is written to be switched by one line rather than
> baked into the key format. **SW-6.1b's number is not needed for any of this.**

Rationale: the guard is the only new security surface the write API introduces, it is testable in
isolation, and it is the thing that must be impossible to "forget" when eight handlers are written. The
handlers then become eight nearly identical thin adapters (P9) over functions that already work — the
same shape as the GET slice, which is the point.

**Then, in order:** P11 (**the Stage E seam** — it is the other half of the limiter and must land with
P5a, not after it) and P12 (`RATE_LIMITED`, so a Stage E denial is a `429` rather than a sanitized `500`)
→ P6/P7 (error module + request-id plumbing) → **P5b (Postgres adapter + counter
table, separately authorized — the migration and the adapter are not implied by anything in 04J)** → P9
(the eight adapters) → P10 (integration tests: T18 against the real adapter, which is what closes Gate 2)
→ the §8.2/§8.3 release gate. P9 may be written before P5b lands, because the handlers depend on the
**port**, not on the store; but the sequence is not complete, and Gate 2 is not satisfied, until P5b is
authorized, built and tested.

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
