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
Nine owner decisions are required (§6). **Eight of the nine have a local-implementation component; only
SW-6 is release-only.** No write Route Handler should be created until SW-1, SW-2, SW-3, SW-7, SW-8 and
SW-9 are answered, because each of those changes the shape of the gate that every handler will call.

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

One ordering, applied by every write handler, fail-closed at each step.

```text
  ── TRANSPORT GATE (no identity, no database, no body read) ────────────────
  1. method        → not in {POST, PATCH} .................... 405 + Allow
  2. Host          → Host / :authority not in allowlist ...... 403
  3. Origin        → see SW-1/SW-2 matrix .................... 403
  4. Sec-Fetch-Site→ cross-site | same-site .................. 403
  5. Content-Type  → not exactly application/json ............ 415
  6. body size     → over the approved ceiling (streamed) .... 413
  7. pre-auth IP rate limit .................................. 429
  ── IDENTITY ───────────────────────────────────────────────────────────────
  8. staff<Verb>(input)  → requireActor() inside the boundary → UNAUTHENTICATED 401 / INACTIVE 403
  ── AUTHORIZATION + DOMAIN ─────────────────────────────────────────────────
  9. domain service: authorize → validate → lock → write + audit in one tx
     → FORBIDDEN 403 · VALIDATION_FAILED 422 · CONFLICT 409 · invariant codes
  ── PROJECTION ─────────────────────────────────────────────────────────────
 10. explicit DTO + `Cache-Control: private, no-store` + `X-Request-Id`
```

**Two properties of this ordering are decisions, not accidents, and must be recorded as such:**

- **The transport gate precedes identity.** It performs no database work, so a forged or malformed
  request costs nothing; and because `requireActor()` *provisions a profile* (finding 8), authenticating
  first would turn every forged request into a write. The cost is that an anonymous cross-site request
  receives `403` rather than `401`.
- **The domain-validation disclosure order is unchanged from Phase 04E (E9).** Once past the gate, a
  caller with no session still learns nothing about the accepted input shape, because the domain
  authorizes before parsing (E6). The transport gate reveals only the caller's own headers back to the
  caller. **No information about another user, another resource, or the accepted business schema is
  disclosed at any step.**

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
correction that OD-06 itself already states: **advisory locks are not counters.** The implementation must
be a single atomic statement — `INSERT … ON CONFLICT (key, window) DO UPDATE SET count = count + 1
RETURNING count` — not a read-then-write, and not a lock.

**Why not Upstash now:** it is a new availability dependency and a new secret for a staff-only surface
with a small actor population, and `.env.example` already carries unused `UPSTASH_*` placeholders (E13)
which invites the assumption that it is provisioned. It is not, and it is not in the env schema.
**Why not in-memory:** a per-instance counter is not a limit; it multiplies by the instance count and
resets on deploy.

**Failure mode: fail closed.** If the limiter cannot reach its store, write requests are refused (503 via
the existing envelope), not allowed. Justification: this is a low-volume internal authoring tool, not a
revenue path; the availability cost of refusing is hours of editor inconvenience, while the cost of
failing open is forfeiting the control exactly when the system is degraded — which is the attacker's
chosen moment. **If the owner prefers fail-open for availability, it must be recorded as accepted risk
and must alarm on every occurrence.**

**Placement:** the pre-auth check runs in the transport gate (step 7 of §4); the per-actor check runs
after `requireActor()` resolves, before the domain service runs, so a throttled request never opens a
transaction. Neither is inside the domain transaction — an external counter is not part of database
atomicity, and pretending it is would make rate limiting fail whenever a transaction rolls back.

**Blocking:** **local** (interface and failure mode); provider provisioning is **release**.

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

**Recommended default for SW-6.4 only (the one part that is design, not policy):** emit `429` with the
existing envelope, code `RATE_LIMITED` — the code OD-17 §9 already reserved for this — plus `Retry-After`,
plus `X-Request-Id`, and `Cache-Control: private, no-store`. **`RATE_LIMITED` must not be added to the
status table until a real limiter exists**: the current module deliberately omits 429 because "publishing
a 429 without a real limiter would be a claim, not a control"
(`server/questions/read-api/errors.ts:55-58`). That is the right instinct and this brief preserves it.

**Blocking:** **release** for thresholds; **local** only for the 429 contract shape (SW-6.4).

---

### SW-7 — Write request validation: content type and body size

**Question.** What media type is accepted, and what is the request-body ceiling?

**Content-Type: PROPOSED default — require exactly `application/json`.**

- Accept `application/json` with optional `charset=utf-8`; **reject** `application/x-www-form-urlencoded`,
  `multipart/form-data`, `text/plain`, JSON-ish vendor types, and a missing header — `415`, envelope code
  `INVALID_REQUEST`.
- Do **not** attempt to sniff or coerce. A rejected body must never be partially parsed.
- Reject `Content-Encoding` other than identity unless a decompressing proxy is explicitly configured —
  otherwise a small compressed body expands after the size check.

**Body size: the policy decision, not a number.**

The decision needed is: **what is the largest *acceptable* authoring payload, and is it acceptable that
this ceiling rejects documents the approved content schema permits?** Appendix A shows a schema-valid
draft can reach ~1.4 × 10⁸ bytes, so the two are genuinely independent and the answer cannot be derived.

**OWNER-SUPPLIED:** the ceiling in bytes; whether it is uniform or per-endpoint (`saveDraft` and
`createQuestion` carry a full `draft`; `archiveQuestion`/`verifyAnswerKey` carry only ids, so a single
global ceiling is generous but blunt); and whether the ceiling must support future asset/upload endpoints
(which it should **not** — uploads belong on a separate path per OD-19, never inside a JSON authoring
body).

**Two implementation requirements that are not policy, and must hold whatever number is chosen:**

1. **Enforce while reading, not from `Content-Length` alone.** A chunked body may omit the header, and a
   declared length may lie. Read the stream with a hard byte cap, abort at the limit, and **never
   truncate and parse** — a truncated JSON body that happens to parse is a silent data-loss bug.
2. **Answer `413`, not `400`, and log it.** A 413 is an operational signal (a client is sending something
   unexpected); a 400 hides it.

**Blocking:** content type **local**; the ceiling value **local** (it shapes the handler) with a
**release** confirmation.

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
| **SW-5** | Rate-limit provider, keys, failure mode | Postgres atomic counter (`ON CONFLICT … DO UPDATE … RETURNING`); IP pre-auth + actorId post-auth; **fail closed** (503) with alerting; Upstash only when justified | **local** |
| **SW-6** | Rate-limit thresholds and 429 behaviour | **No numbers.** Owner supplies per-actor, per-IP, window, `Retry-After`, alerting, exemptions. Design default: 429 + `RATE_LIMITED` + `Retry-After` — **only once a limiter exists** | **release** |
| **SW-7** | Content type and body-size policy | Exactly `application/json` (else 415); a **streamed** byte ceiling whose value is owner-supplied, accepting that it rejects some schema-valid documents (413, never truncate) | **local** (both) · **release** (confirm value) |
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
| P1 | **Transport guard module** — method, `Host`, `Origin`, `Sec-Fetch-Site`, `Content-Type`, size, pre-auth limit | new server-only module; called by every write handler | must not live in `proxy.ts` (finding 6) |
| P2 | **Trusted-origin configuration** + validation | `lib/env.ts` server schema; env template | name and values are SW-3 |
| P3 | **Cookie attributes** applied to the session | `lib/supabase/server.ts`, `lib/supabase/proxy.ts` (`cookieOptions`) | verify against `@supabase/ssr@0.12.7` before assuming an option is honoured; P8 covers the UI consequence |
| P4 | **Bounded body reader** with streamed cap | transport guard module | never `await request.json()` before the cap |
| P5 | **Rate-limiter interface + Postgres atomic counter** + failure path | new server-only module | a counter needs a table, and creating one is a schema change **out of scope here** — it would be migration `0006` under its own review, which is why SW-5 must be answered first |
| P6 | **Extend the error module**, not fork it — status parameter on `TransportError`, add `RATE_LIMITED`/429 and the write-side domain-code mappings | `server/questions/read-api/errors.ts` (or a shared rename) | one status table, per-code tests (SW-8) |
| P7 | **Request-id plumbing** transport → boundary → audit | `server/questions/staff-write-boundary.ts` signatures, `server/questions/authoring/commands.ts` `requestIdOf`, `server/auth/audit.ts` | SW-8; propagate, never re-derive |
| P8 | **Staff UI session posture** — no `createBrowserClient` on staff authoring routes | `app/(admin)/staff/**`, `lib/supabase/client.ts` usage | required only if SW-4 chooses Option A |
| P9 | **Write handlers** — thin adapters over the eight existing boundary functions | `app/api/v1/staff/questions/**` | **no new endpoint contracts are invented here**; the operation set is the eight functions that already exist |
| P10 | **Tests** — see §10 | `tests/unit/questions/write-api/`, `tests/integration/questions/` | |

**Ordering constraint:** P1, P2, P6 and P9 must land together. A write handler without its guard, or a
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
missing environment value or threshold is paperwork that can follow. Eight decisions have a local
component; **SW-6 is release-only**; SW-3, SW-4 and SW-7 each have a release component on top of their
local one.

### 8.1 Blocks local implementation

| Blocker | Why it blocks code, not deployment |
|---|---|
| **SW-1** CSRF mechanism | Determines the guard's signature and every handler's first statement. Choosing a token after the fact reorders parsing, auth and body reads. |
| **SW-2** absent/`null` Origin policy | The reject matrix is the guard's branch structure. |
| **SW-3** trusted-origin source | Config shape and env schema entry; the guard cannot be written against a variable that does not exist. |
| **SW-4** `HttpOnly` + Option A/B | Decides whether the staff UI may use the browser Supabase client at all — a UI architecture branch, not a flag. |
| **SW-5** provider + failure mode | Interface, dependency, and the 503 path. |
| **SW-6.4** 429 contract shape | Whether `RATE_LIMITED` enters the status table now or later. |
| **SW-7** content type + ceiling | Body-reader implementation and status codes. |
| **SW-8** request-id model | Whether the boundary signatures change (P7). |
| **SW-9** violation projection | Response DTO shape for the publish/verify endpoints. |

### 8.2 Blocks release only

| Blocker | Why implementation can proceed | What must be supplied |
|---|---|---|
| **SW-6.1/2/3/5** thresholds, windows, alerting, exemptions | A limiter can be built and run in shadow/enforce-with-provisional-values locally | Owner-supplied numbers; institutional-NAT consideration (a campus can present one IP) |
| **SW-3 values + topology** | The guard can be built against configuration | Per-environment origin lists; confirmed hosting (Vercel vs self-hosted); TLS termination; trusted-proxy hops |
| **SW-4.7** session lifetime/revocation window | Attributes can be set without it | OD-15 answer: maximum acceptable revocation window |
| **Provided rate-limit store** | Code and tests can run | Provisioned store + secret + rotation |
| **Supabase operational attestation (OD-17 §14, still PENDING)** | Unrelated to the write transport | Five-point attestation from the environment owner; **this brief does not clear it and does not restate it** |
| **Security verification pass** | — | `docs/security/security-guidelines.md:27` pre-release testing, including CSRF/session behaviour; findings resolved or explicitly accepted |

### 8.3 The honest summary

**LOCAL: buildable once SW-1, SW-2, SW-3, SW-4, SW-5, SW-7, SW-8, SW-9 are answered.** No write Route
Handler should exist before then.
**RELEASE: additionally requires** SW-6 numbers, SW-3 environment values and hosting topology, SW-4.7
session lifetime, a provisioned limiter store, the OD-17 §14 attestation, and the pre-release security
testing pass. **A merged write API is not an authorized write API.**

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

---

## 10. Verification plan (what the tests must prove, once built)

Derived from `docs/security/security-guidelines.md:27` and the existing 04F/04G test discipline. Each row
is a test that must exist and must fail if the control is removed.

| # | Test | Asserts |
|---|---|---|
| T1 | Forged `POST` with a foreign `Origin` while carrying a valid staff cookie | 403, no state change, no audit row, no profile provisioning |
| T2 | `Origin: null`; absent `Origin`; unparseable `Origin`; `Origin` allowlisted but `Sec-Fetch-Site: cross-site` | each rejected, per the SW-2 matrix |
| T3 | Host-header injection (`Host: attacker.tld`) with a valid allowlisted `Origin` | 403 — the checks are independent |
| T4 | Cross-origin `fetch` from an allowlisted origin (CORS preflight) | no `Access-Control-Allow-Origin`, no `Allow-Credentials`; preflight is not approved |
| T5 | `application/x-www-form-urlencoded`, `multipart/form-data`, `text/plain` | 415, envelope code `INVALID_REQUEST`, body never parsed |
| T6 | Body one byte over the approved ceiling, sent **chunked with no `Content-Length`** | 413, connection aborted, no truncate-and-parse |
| T7 | Anonymous caller with a malformed body | 403 (gate) — and after passing the gate, a sessionless caller still learns nothing about input shape (E9 preserved) |
| T8 | `STUDENT` session, fully valid origin | `FORBIDDEN` 403 from the domain; **no** authorization logic in the transport |
| T9 | Separation of duties | author publishing own version → `FORBIDDEN`; SUPER_ADMIN → allowed (E5) |
| T10 | Set-Cookie on every session response | `Secure`, `HttpOnly`, `SameSite` present as decided; no `Domain` |
| T11 | Forged `X-Request-Id` request header | ignored; response/audit use the server-generated id |
| T12 | Successful write | response `X-Request-Id` **equals** the `audit_events.request_id` written in that transaction |
| T13 | Failed publish with multiple violations | no answer key, option key, rubric content or question content in the response; envelope shape respected |
| T14 | Limiter unavailable | write refused (503) — proves fail-closed |
| T15 | Limiter tripped | 429 + `RATE_LIMITED` + `Retry-After`; **and** a test that no 429 path exists before a limiter is enabled |
| T16 | `GET` on a write-only path; `POST` on a read-only path | 405 with `Allow`, not an HTML error page |
| T17 | Repository scan | no `'use server'` appears; no handler imports Prisma; no `'use client'` module imports the write boundary (pattern already used in `tests/unit/questions/staff-write-boundary-server-only.test.ts`) |

---

## 11. Recommended next implementation task

**Not** the write endpoints. The endpoints are the last step, and building them first is how a control
becomes a comment.

> **Phase 04J — Staff Write Transport Guard (no endpoints yet).**
> Implement §4 steps 1–7 as a single server-only, dependency-injected module with its own unit-test
> suite, against the decisions recorded here. It satisfies T1–T7 and T11 at the unit level, has no
> Prisma import, no route handler, no business logic and no endpoint contract, and it is invalid to merge
> until every one of SW-1, SW-2, SW-3, SW-4, SW-5, SW-7, SW-8 and SW-9 has an owner answer.

Rationale: the guard is the only new security surface the write API introduces, it is testable in
isolation, and it is the thing that must be impossible to "forget" when eight handlers are written. The
handlers then become eight nearly identical thin adapters (P9) over functions that already work — the
same shape as the GET slice, which is the point.

**Then, in order:** P6/P7 (error module + request-id plumbing) → P9 (the eight adapters) → P10
(integration tests, T7–T17) → release gate (§8.2).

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
