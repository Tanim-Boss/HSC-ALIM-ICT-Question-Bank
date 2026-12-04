# ICT Atlas — Phase 02: Authenticated Staff-State Evidence Feasibility Audit

- **Artifact status:** Feasibility audit and implementation plan only. This is **not** a surface specification of record, not an owner decision, not an approval instrument, and it closes no evidence track. It authorizes no implementation.
- **Audit date:** 2026-12-04 (UTC) / 2026-12-05 (Asia/Dhaka).
- **Verified baseline:** `origin/main` at `68f46d65039197c91ba94be6128f1f6c4ed3fce5` — the merge commit of PR #56 (*docs(design): Phase 02 staff-route rendered evidence capture*). Fetched and verified fresh for this audit (§2). PR #56 is `MERGED`; the audit's STOP condition was **not** triggered.
- **Work branch:** `arena/59d83627-hsc-alim-ict-question-bank` (the session branch for this task; the single PR for this work is opened from it, based on current `main`).
- **Task source:** the recommended next evidence task in the [staff-route rendered evidence capture](phase-02-staff-route-rendered-evidence.md) §14 and the [ST-3 surface mapping review](phase-02-st3-surface-mapping-review.md) §11 — scoped here as a **feasibility audit only**, because the data-dependent states remain blocked by unavailable authentication and database prerequisites.
- **Scope boundary:** documentation only. No application component, CSS, token, layout, behavior, test, workflow, branch-protection, deployment, authentication, authorization, database, migration, RLS, or hosted-configuration change was made. No environment was provisioned, no database was created, no session was established, and no screenshot was captured or fabricated. No manual theme toggle or theme override was introduced; `DEC-P02-09` (system preference only) is preserved. Every owner decision and open status is preserved (§14).

## 1. Executive verdict

**Verdict: FEASIBLE — the missing authenticated, data-dependent staff UI states can be captured in a safe, isolated, local-only test environment, subject to the owner decisions in §8. This audit implements nothing and authorizes nothing.**

1. **The evidence baseline is verified and merged.** PR #56 is `MERGED` (2026-12-04T16:48:37Z); its merge commit `68f46d6…` is the current `origin/main` head and is in main ancestry (§2). PR #56 changed only documentation/evidence files (21 files, all under `docs/design/`), so the application source is identical to the PR #55 baseline that the [context inventory](phase-02-real-screen-context-inventory.md) and [ST-3 review](phase-02-st3-surface-mapping-review.md) cite; their source anchors carry forward unchanged.
2. **The gap is precisely an authentication-and-data gap, not a component gap.** Every missing state already has an implemented component and a real server branch (§3, §4). What PR #56 could not capture — populated lists, pagination, chips, empty/refresh/error states, the authenticated detail body, version tabs, MCQ/CQ content, answer keys, asides, and the copied state — is gated behind a verified Supabase session, an active staff profile with `question.read_staff`, and a populated database (§5). None of that exists in the current environment, and PR #56 correctly refused to fake it.
3. **A local-only full stack is the only approach that exercises the real authorized path.** Of the four approaches compared (§6), only an isolated local PostgreSQL plus a local-only Supabase-compatible identity provider plus synthetic seed data, served by a production build and captured in a real browser, reproduces the genuine server authorization, DTO projection, cursor pagination, taxonomy-enabled filters, and answer-key disclosure. Mocked browser responses and jsdom fixtures cannot close `GAP-02`; they are supplements, not substitutes (§7).
4. **The sandbox can host the database and browser halves; the identity provider is the constrained half.** Verified probes (§6.5) show: no Docker, no system PostgreSQL, no Go toolchain, and no Supabase CLI are present; GitHub release-asset downloads redirect to a host outside the sandbox network allowlist, so a real local GoTrue binary cannot be fetched here. A PostgreSQL 16 server **is** provisionable from allowlisted package registries (npm `@embedded-postgres/linux-x64` has 22 PG16 builds; PyPI `pgserver` 0.1.4 ships PostgreSQL 16.2 with a cp311 manylinux x86_64 wheel), and the Chromium capture path is already proven in this sandbox by PR #56. The identity provider therefore has two realizations: a full local Supabase stack on an owner machine with Docker (highest fidelity), or a minimal local auth stand-in inside the sandbox (genuine application code path, stand-in identity verification — must be labeled, owner acceptance required).
5. **Nothing here changes governance or product behavior.** `E2`, `E2-Dark`, `E2-Light`, `E3`–`E7`, `E2-D-02`…`E2-D-07`, `DEC-P02-01`, `DEC-P02-02` keep their existing statuses; `DEC-P02-09` is preserved; `GAP-03` (no primary CTA) remains blocking and is not addressed by any capture (§14). No schema, migration, application code, CSS, token, component, or route behavior is changed by this audit or proposed to be changed by the next task.
6. **Readiness verdict: READY FOR OWNER REVIEW** — for this feasibility audit and its recommended approach. The next implementation task (§10) is **proposed, not authorized**; it begins only after the owner decisions in §8 are recorded.

## 2. Verified repository baseline

All checks were executed before any analysis. No discrepancy was found.

| Check | Command | Result |
|---|---|---|
| Latest `origin/main` | `git fetch origin main` + `git rev-parse origin/main` | `68f46d65039197c91ba94be6128f1f6c4ed3fce5` |
| PR #56 state | `gh pr view 56 --json number,title,state,mergedAt,mergeCommit,baseRefName,headRefName,url` | `MERGED`; base `main`; head `arena/6c568ac4-hsc-alim-ict-question-bank`; `mergeCommit.oid` = `68f46d65039197c91ba94be6128f1f6c4ed3fce5`; merged `2026-12-04T16:48:37Z`; title "docs(design): Phase 02 staff-route rendered evidence capture" |
| PR #56 merge commit in main ancestry | `git merge-base --is-ancestor 68f46d6… origin/main` | True — the PR #56 merge commit **is** the current `origin/main` head (ancestry by identity) |
| PR #56 changed files | `gh pr view 56 --json files` | 21 files, all under `docs/design/` (the evidence document, 19 PNGs, `capture-manifest.json`). **No application source changed**, so the PR #55 baseline source anchors used by the inventory/review remain valid at this head |
| Current branch | `git branch --show-current` | `arena/59d83627-hsc-alim-ict-question-bank` |
| Feature base SHA | `git rev-parse HEAD` (at audit start) | `68f46d65039197c91ba94be6128f1f6c4ed3fce5` (equals `origin/main`) |
| Working tree at start | `git status` | Clean; nothing staged or modified |
| Clone depth (disclosed) | `git rev-parse --is-shallow-repository` | `true` — the checkout is shallow (depth 1). The required check (PR #56 merge commit present in current main ancestry) holds by identity because main head equals that merge commit; deeper historical ancestry is not locally materialized and was not needed |

**STOP condition evaluated:** the task instructs STOP if PR #56 is not merged. PR #56 **is** merged and its merge commit is in current main ancestry, so the audit proceeded. Had it not been merged, no analysis or document would have been produced on an unmerged baseline.

Authoritative documents read before analysis: the [staff-route rendered evidence capture](phase-02-staff-route-rendered-evidence.md) (PR #56 deliverable; §11 blockers, §13 gap register, §14 next task), the [real-screen/context inventory](phase-02-real-screen-context-inventory.md) (route register §3.1, context register §3.2, gap register §9.2), the [ST-3 surface mapping review](phase-02-st3-surface-mapping-review.md) (PR #55 deliverable), the [Phase 02 master owner decision pack](phase-02-owner-decision-pack.md) (`DEC-P02-09` theme policy, status table), the [E2 complete-layer owner decision pack](phase-02-e2-complete-layer-specification-owner-decision-pack.md) (E2 scope/status), and the [E2-D-01 owner decision brief](phase-02-e2-d-01-surface-tier-mapping-owner-decision-brief.md) (ST-3 + HT-3 selection §9). The application source, API handlers, authentication/authorization boundary, data access, and tests were then inspected directly (§4, §5) — not relied on from documentation alone.

## 3. PR #56 evidence gaps (the states this audit assesses)

PR #56 captured 19 genuine screenshots of the **unauthenticated / taxonomy-degraded** staff surfaces and recorded the data-dependent states as **blocked, not substituted** ([evidence §11](phase-02-staff-route-rendered-evidence.md)). The blocked set, restated here as the audit's subject:

| PR #56 blocked capture | Inventory context | Gap IDs | Why blocked in PR #56 |
|---|---|---|---|
| Populated question list, cards, badges, pagination, active-filter chips | `CTX-007`, `CTX-008`, `CTX-009` | `GAP-01`, `GAP-02`, `GAP-09`, `GAP-13` | List API answers 401 (no Supabase session, no database) |
| Detail body: version tabs, MCQ keyed option, CQ nesting, answer-key region, aside panels, copied state | `CTX-012`…`CTX-018` | `GAP-01`, `GAP-02`, `GAP-09`, `GAP-13` | Detail API answers 401 before any question data loads; copied state also needs clipboard access |
| Empty / filtered-empty / refresh / skeleton states | `CTX-006`, `CTX-008`, `CTX-009` | `GAP-09`, `GAP-11`, `GAP-13` | Require authorized data, or artificial network manipulation that PR #56 declined for steady-state renders |
| Hover/pressed deltas; detail-route and populated-data print | `CTX-005`…`CTX-018` | `GAP-10`, `GAP-11`, `GAP-15` | Require the authorized environment and paired measurement |

**What PR #56 already evidenced (not re-audited as missing):** the staff shell, search toolbar, the taxonomy-degraded filter panel (disabled selects with visible reason), the 401 "Staff sign-in required" panel with live reference ids, the mobile filter disclosure open state, sticky-header-over-scroll, focus-visible skip link, and print-media Light rendering — all in Light/Dark at 320/390/768/1440. These are real renders of real branches and are not fabricated. The audit's subject is exclusively the **authenticated, data-dependent** remainder.

**Honesty rule carried forward:** a state is not "verified" merely because its component exists. Every row in §4 records what is source-verified, what is test-covered, and what rendered evidence is still missing.

## 4. Route/component/API dependency map

### 4.1 The two product routes and their data flow

Only two product routes exist (the root `/` is a self-declared non-product specimen; `app/(student)` is empty). Both staff pages are server components that load a fail-soft taxonomy dictionary and render a client screen inside `Suspense`; the client screens fetch question data from the same-origin staff read API.

```text
app/(admin)/staff/layout.tsx — StaffLayout (chrome only; no authorization decision)
├── questions/page.tsx — /staff/questions
│   └── loadStaffQuestionTaxonomy() [server, DB, no auth] → Suspense → StaffQuestionBankScreen
│       └── fetchStaffQuestionList() → GET /api/v1/staff/questions [auth + DB]
└── questions/[id]/page.tsx — /staff/questions/[id]
    └── loadStaffQuestionTaxonomy() [server, DB, no auth] → Suspense → StaffQuestionDetailScreen
        └── fetchStaffQuestionDetail() → GET /api/v1/staff/questions/[id] [auth + DB]
```

Sources: [staff layout](../../app/%28admin%29/staff/layout.tsx), [list page](../../app/%28admin%29/staff/questions/page.tsx), [detail page](../../app/%28admin%29/staff/questions/%5Bid%5D/page.tsx), [browser API client](../../lib/staff-questions/api.ts), [taxonomy loader](../../server/questions/staff-taxonomy.ts).

### 4.2 API / server dependency chain

| Endpoint / loader | Handler | Boundary → service | Data accessed | Authorization |
|---|---|---|---|---|
| `GET /api/v1/staff/questions` | [list route](../../app/api/v1/staff/questions/route.ts) `GET` | `listStaffQuestions` ([staff-boundary](../../server/questions/staff-boundary.ts)) → `listQuestionsForStaff` ([queries](../../server/questions/authoring/queries.ts)) | `questions` + `question_versions` via `LIST_SELECT` (deliberately **no** answer key/options/content); `search_text` for `q`; keyset `(createdAt DESC, id DESC)` cursor | `requireActor()` then `authorize(actor, 'question.read_staff')` **before** input validation/disclosure |
| `GET /api/v1/staff/questions/[id]` | [detail route](../../app/api/v1/staff/questions/%5Bid%5D/route.ts) `GET` | `getStaffQuestion` → `getQuestionForStaff` | `DETAIL_SELECT`: question, versions, options, **answer key/rubric**, asset pins, sources, tags | Same; `NOT_FOUND` → safe 404; id is a locator, never a credential |
| Taxonomy dictionary (both pages) | [staff-taxonomy.ts](../../server/questions/staff-taxonomy.ts) `loadStaffQuestionTaxonomy` | Direct Prisma read (server-only) | 9 reference tables (levels, subjects, chapters, topics, subtopics, boards, colleges, years, tags), 1,000-row caps; fail-soft `{ available: false }` | **None** — reference labels are non-sensitive; not an authorization boundary |
| Session refresh (every matched request) | [proxy.ts](../../proxy.ts) → [lib/supabase/proxy.ts](../../lib/supabase/proxy.ts) | `createServerClient(...).auth.getUser()` | Supabase Auth `/auth/v1/user` (network) | Refresh only; no authorization decision; re-verified server-side per request |

The browser client ([lib/staff-questions/api.ts](../../lib/staff-questions/api.ts)) issues same-origin `GET` with `credentials: 'same-origin'`, decodes the OD-17 wire DTOs field-by-field (dropping unknown fields), and normalizes every failure into one `StaffApiError` shape. The list DTO carries no answer key; the detail DTO carries the answer key **only** because the caller already passed `question.read_staff`.

### 4.3 Authenticated-state register (the audit's per-state map)

Auth codes (defined in §5): **A1** = verified Supabase session + active profile + `question.read_staff` (EDITOR and up); **A0** = no auth (server reference data only); **A2** = A1 plus browser clipboard-write permission. "Existing coverage" is **source-verified test existence**, not a claim that this audit re-ran the suites (§11).

| ID | State (inventory CTX) | Route / component | Required data & API | Auth | Existing coverage (source-verified) | Rendered evidence still missing |
|---|---|---|---|---|---|---|
| `AS-01` | Populated list: cards, badges, Open links (`CTX-007`) | `/staff/questions` — [question-bank-screen.tsx](../../components/staff-questions/question-bank-screen.tsx), [question-card.tsx](../../components/staff-questions/question-card.tsx), [badges.tsx](../../components/staff-questions/badges.tsx) | List API 200 with ≥1 item; seeded questions + taxonomy labels | A1 | Bank unit tests "requests the first page … renders cards", "announces the result count"; integration [staff-boundary.test.ts](../../tests/integration/questions/staff-boundary.test.ts) (real PG) | Browser render of populated cards/badges in both themes/viewports |
| `AS-02` | Pagination: Next/Prev, page-size select, disabled branches (`CTX-007`) | [question-pagination.tsx](../../components/staff-questions/question-pagination.tsx) | List API with `nextCursor`/`hasMore`; >1 page of seed rows; cursor-stack sessionStorage | A1 | Bank tests "follows the wire cursor forward and back", "disables Previous on a deep-linked cursor", page-size/cursor-history suite (7 cases) | Rendered pagination incl. disabled Previous/Next and loading-disable |
| `AS-03` | Search field with query + clear button (`CTX-004`) | [question-search.tsx](../../components/staff-questions/question-search.tsx) | List API `q` param; `search_text` projection (migration 0003) | A1 | Bank tests debounce/trim/Escape; integration [staff-search.test.ts](../../tests/integration/questions/staff-search.test.ts) (Bangla/English/mixed, real PG) | Rendered search-with-query and clear affordance |
| `AS-04` | Filter panel with taxonomy **enabled** + selected selects (`CTX-005`, inverse of `CTX-011`) | [question-filters.tsx](../../components/staff-questions/question-filters.tsx) | Taxonomy `available: true` (seeded reference tables); enum + taxonomy selections | A0 for the panel data; A1 for resulting list | Bank test "disables taxonomy filters when reference data is unavailable" covers the **degraded** branch only; enabled branch is source-traced | Rendered **enabled** taxonomy selects (PR #56 only captured the disabled/degraded panel) |
| `AS-05` | Active-filter chips, count badge, remove, clear-all (`CTX-005`) | [question-bank-screen.tsx](../../components/staff-questions/question-bank-screen.tsx) chips region | URL-driven filters; taxonomy labels for chip text | A1 | Bank tests "shows active filters as removable chips", "clear-all removes every filter", dependent-taxonomy suite (8 cases) | Rendered chips/selected-state/count badge; remove-button hover fill (`surface-hover`) |
| `AS-06` | Empty bank, unfiltered (`CTX-009`) | [status-panels.tsx](../../components/staff-questions/status-panels.tsx) `StaffEmptyState` | List API 200 with `items: []`, no active filters | A1 | Bank test "reports an empty bank honestly when no filters are active" | Rendered unfiltered empty panel |
| `AS-07` | Filtered-empty + Clear-all action (`CTX-009`) | `StaffEmptyState` (`hasFilters`) | List API 200 empty **with** active filters | A1 | Bank test "offers clear-all when filters produced nothing" | Rendered filtered-empty panel + action |
| `AS-08` | Initial loading skeleton (route Suspense + client) (`CTX-006`) | [skeletons.tsx](../../components/staff-questions/skeletons.tsx) `QuestionListSkeleton`; bank loading branch | First fetch in flight (no previous data) | A1 | Bank "rendering and loading" describe; detail "shows a skeleton while loading" | Rendered skeleton; PR #56 declined to freeze it via network manipulation (transient-state policy, §8 decision 6) |
| `AS-09` | Refresh: retained list, `opacity-60`, pulse track, pagination loading (`CTX-008`) | bank screen `isRefreshing` branch | Query change while previous data exists; second fetch in flight | A1 | Bank "never lets a superseded response replace newer results" (stale-request logic) | Rendered refresh treatment in both themes; reduced-motion behavior |
| `AS-10` | Error states: 403, list-404, validation 422, network, unexpected 500 (`CTX-010`) | [status-panels.tsx](../../components/staff-questions/status-panels.tsx) `StaffErrorPanel` | Respective API failures (401 already captured by PR #56) | A1 (403 needs an authenticated **non-staff** or inactive actor) | Bank tests "permission panel on 403", "request id on unexpected failures", "recovers … cursor rejected (422)", "network error and retries" | Rendered 403/404/422/network/500 panels (401 exists); list-404 copy-role ambiguity `GAP-14` |
| `AS-11` | Authenticated detail header + badges + back/copy chrome (`CTX-012`) | `/staff/questions/[id]` — [question-detail-screen.tsx](../../components/staff-questions/question-detail-screen.tsx) | Detail API 200; seeded question | A1 | Detail tests "requests the authorized detail endpoint", back-link state preservation | Rendered populated header/chrome (PR #56 captured only the 401 chrome) |
| `AS-12` | Detail loading skeleton + detail error (404 etc.) (`CTX-013`) | `QuestionDetailSkeleton`; `StaffErrorPanel` with detail 404 override | Detail fetch in flight / failure | A1 | Detail tests "shows a skeleton while loading", "routes 404 to a not-found panel with retry", 401/403/network | Rendered detail skeleton and detail-specific 404 |
| `AS-13` | Version tabs: selected/unselected, status dots, switching (`CTX-016`) | detail screen version tablist | Detail API with **>1 version**; newest selected after fetch | A1 | Detail test "selects the newest version by default and switches on tab click" | Rendered selected/unselected tabs + dots; keyboard/AT behavior (`GAP-11`) |
| `AS-14` | MCQ: stem, ordered options, keyed option, answer-key region, verification badge (`CTX-014`, `CTX-018`) | detail `McqContent`, `AnswerKeySection`, `VerificationBadge` | Detail API MCQ with options + answer key (verified and unverified variants) | A1 | Detail tests "renders every option … marks only the keyed option correct", "verification state", "never invents an answer key" | Rendered keyed-option selected-state, Canvas answer-key region, verification badges |
| `AS-15` | CQ: stimulus, subquestions, marking guide, rubric parts, expected-answer disclosure, malformed fallback (`CTX-015`, `CTX-018`) | detail CQ content, `CqRubric`; [content-renderer.tsx](../../components/question/content-renderer.tsx) | Detail API CQ with subquestions + rubric (well-formed and malformed variants) | A1 | Detail tests "renders stimulus, both sub-questions … mark allocations", "parsed rubric", "falls back to raw document"; renderer tests (12) | Rendered Surface-on-Surface subquestions, Canvas marking region, `code-surface` malformed fallback |
| `AS-16` | Aside: sources, tags, version metadata (incl. empty variants) (`CTX-017`) | detail `SourcesPanel`, `TagsPanel`, `VersionMetaPanel` | Detail API sources/tags/version bookkeeping (populated and empty) | A1 | Detail tests "renders the sources panel … board and year labels", "shows the tag label" | Rendered aside composition; empty-source/empty-tag copy |
| `AS-17` | Copy interaction: default → Copied (2 s) → reset; clipboard failure (`CTX-012`) | detail `copyId` callback | Successful detail fetch + `navigator.clipboard.writeText` | A2 | Source-traced (`setCopied`, 2 s timeout, `aria-live`); no dedicated unit test found for the copied transient | Rendered default/Copied states; clipboard-failure reset |
| `AS-18` | Rich-block variants across hosts (table, code, math, callout, image/flowchart placeholder, heading, list) (`CTX-018`) | [content-renderer.tsx](../../components/question/content-renderer.tsx) `RichBlocks` | Seed content exercising each block type on stem/option/subquestion hosts | A1 | Renderer tests cover many blocks; **no flowchart/heading-specific test** (`GAP-13`) | Rendered block appearance across Surface/selected/Canvas/Elevated hosts in both themes |

**Coverage boundary.** The unit suites ([bank](../../tests/unit/staff-questions/question-bank-screen.test.tsx), [detail](../../tests/unit/staff-questions/question-detail-screen.test.tsx), [renderer](../../tests/unit/staff-questions/content-renderer.test.tsx), [api-client](../../tests/unit/staff-questions/api-client.test.ts)) are jsdom with stubbed `fetch`/navigation — component evidence, not browser-rendered or authorized-path evidence. The route-handler contract tests ([read-api harness](../../tests/unit/questions/read-api/harness.ts)) fake only the session reader and Prisma singleton. The integration suites run against real PostgreSQL: [staff-boundary](../../tests/integration/questions/staff-boundary.test.ts) stubs only the Supabase session reader (so `requireActor`/`authorize`/the services run for real), while [staff-list-filters](../../tests/integration/questions/staff-list-filters.test.ts) and [staff-search](../../tests/integration/questions/staff-search.test.ts) call the services directly with explicit fixture actors. The Playwright [smoke spec](../../tests/e2e/smoke.spec.ts) targets `/` only. **No existing test produces a browser screenshot of an authenticated staff data state.** That is the precise hole this feasibility audit addresses.

## 5. Authentication and authorization requirements

### 5.1 The enforced chain (source-verified)

Every staff read request enforces, in order:

1. **Session cookie → verified user.** The browser sends the Supabase SSR auth cookie (same-origin). [lib/auth/session.ts](../../lib/auth/session.ts) `getUser()` calls `supabase.auth.getUser()`, which performs a **network verification** against `${NEXT_PUBLIC_SUPABASE_URL}/auth/v1/user`. When Supabase is unconfigured, `createClient()` returns null → `getUser()` returns null → `UNAUTHENTICATED` (this is the 401 PR #56 observed).
2. **Actor resolution.** [server/auth/actor.ts](../../server/auth/actor.ts) `requireActor()` rejects a null/non-UUID user (`UNAUTHENTICATED`), then `loadOrProvisionProfile()` ([profiles.ts](../../server/auth/profiles.ts)) reads `profiles` + `user_roles`, **auto-provisioning a STUDENT profile on first use**. A deactivated profile → `INACTIVE`.
3. **Authorization.** [server/auth/authorize.ts](../../server/auth/authorize.ts) `authorize(actor, 'question.read_staff')` consults the code-defined permission matrix ([permissions.ts](../../server/auth/permissions.ts)): `question.read_staff` is **EDITOR and up** (EDITOR ⊂ MODERATOR ⊂ ADMIN ⊂ SUPER_ADMIN). STUDENT holds no question-bank permission → `FORBIDDEN`. Deny-by-default; unknown actions refused even for SUPER_ADMIN.
4. **Data projection.** Only after authorization does the service read via Prisma and project the explicit DTO. The list projection never includes an answer key; the detail projection includes it only for an authorized caller.

**Status mapping** ([server/shared/http.ts](../../server/shared/http.ts)): `UNAUTHENTICATED → 401`, `INACTIVE → 403`, `FORBIDDEN → 403`, `NOT_FOUND → 404`, `VALIDATION_FAILED → 422` (transport parse → 400). **Disclosure ordering:** identity is resolved before any input-validation outcome is disclosed, so an anonymous caller gets 401/403, never a 400/422 that reveals the accepted parameter set. The UI routes 401 **and** `INACTIVE` to the "Staff sign-in required" panel ([status-panels.tsx](../../components/staff-questions/status-panels.tsx) L57–L65); 403 to the permission panel; 404 to a not-found panel (detail overrides the copy).

### 5.2 Cookie policy and the local-origin consequence

[lib/supabase/cookie-policy.ts](../../lib/supabase/cookie-policy.ts) fixes `{ path: '/', secure: true, httpOnly: true, sameSite: 'lax' }` with no `Domain` (host-only). The file's own comment states the local consequence honestly: **`Secure` means the session cookie is only stored over HTTPS; a plain-HTTP `next dev` must use an HTTPS local origin or the browser drops the cookie.** This policy must not be weakened for capture. Two implications for the local environment:

- The conservative, repo-aligned path is an **HTTPS local origin** (locally-trusted certificate; TLS termination in front of the production server). `openssl` is present in the sandbox; Next.js `next start` does not itself terminate TLS, so a local TLS proxy or `next dev --experimental-https` would be needed — and dev mode is undesirable for evidence (PR #56 chose production builds deliberately).
- Chromium treats `http://localhost` / `http://127.0.0.1` as trustworthy and may accept `Secure` cookies there. Whether the capture browser stores and sends the cookie over plain loopback HTTP is an **empirical question to verify in the implementation task** (§11), not assumed here. No cookie-policy change is permitted either way.

### 5.3 No sign-in route exists — session must be provisioned out-of-band

There is **no implemented sign-in/registration/password-recovery screen** (`GAP-04`; the 401 panel references sign-in but has no destination). Therefore an authenticated capture cannot "log in through the UI." The session must be established through the identity provider's own token flow and transported into the browser as the provider's SSR cookies — the standard Playwright `storageState` pattern. Verified from the pinned `@supabase/ssr@0.12.7` package source (packed and inspected read-only, §6.5): cookies use the `sb-<project-ref>-auth-token` storage-key pattern (overridable via `cookieOptions.name`), `base64url` encoding with a `base64-` prefix, and chunking at `MAX_CHUNK_SIZE = 3180`. A capture harness can obtain a session from the local provider's password-grant token endpoint and set the corresponding cookie(s) in the browser context with the policy attributes.

**This is not an authorization bypass.** No application code is modified; `requireActor()` and `authorize()` still run on every request against the (local) provider and database. Only the absent sign-in UI is replaced by out-of-band session provisioning. The fidelity of "verified user" is exactly the fidelity of the local identity provider (§6, B1 vs B2), and must be labeled accordingly.

### 5.4 Auth codes used in §4.3

- **A0** — no authentication; server reference-data load only (taxonomy panel availability).
- **A1** — verified Supabase session (cookie) + active profile + `question.read_staff` (EDITOR+). Required for every question-data state.
- **A2** — A1 plus browser clipboard-write permission (for the copied state). Playwright/puppeteer can grant clipboard permission to the capture context.

### 5.5 Role/data prerequisites for specific states

- **403 permission panel (`AS-10`):** an authenticated **STUDENT** (or otherwise non-`read_staff`) actor, or a deactivated profile (`INACTIVE`, which the UI shows as the sign-in panel). Both are synthetic actors in the disposable database.
- **Staff role grant:** profiles auto-provision as STUDENT, so a staff role must be granted in the disposable database. The integration [auth-fixtures.ts](../../tests/integration/auth-fixtures.ts) already defines fixed role actors (student/editor/moderator/admin/superAdmin) and idempotent `ensureActorProfiles`; [scripts/db/bootstrap-super-admin.ts](../../scripts/db/bootstrap-super-admin.ts) is the approved one-user promotion path. Granting a role row in a **disposable local database** is test-data setup, not a change to the code-defined permission policy.
- **Separation of duties / stamps:** published/verified seed rows must carry publisher/verifier stamps (migration 0002 CHECKs) and respect separation of duties; the fixtures' `publishStamp()`/`verifyStamp()` supply these.

## 6. Local-only environment options and comparison

### 6.1 Option A — Existing jsdom component/unit fixtures

Render the real components in jsdom with stubbed `fetch`/navigation (the existing bank/detail/renderer suites).

- **Fidelity:** real component logic and branch selection, but **no browser layout, compositing, fonts, or pixels**. Cannot produce screenshot evidence.
- **Auth realism:** none (transport stubbed); authorization not exercised.
- **Isolation/cleanup:** trivial (in-memory). **Reproducibility:** high (`npm test`).
- **Env/setup:** none beyond `npm ci` + Prisma generate.
- **Staging/prod risk:** none.
- **Verdict:** already exists and is valuable regression coverage; **cannot** fill the rendered-evidence gap or close `GAP-02`.

### 6.2 Option B — Isolated local-only full stack (recommended)

Disposable local PostgreSQL + a **local-only** Supabase-compatible identity provider + synthetic seed data + production build (`next build` && `next start`) + real Chromium capture. Two realizations of the identity provider:

- **B1 — Full local Supabase stack on an owner machine with Docker.** `supabase start` runs the real local GoTrue auth service and PostgreSQL. Highest auth fidelity (real Supabase Auth software, real token verification), entirely local. Requires Docker and the Supabase CLI on the execution machine.
- **B2 — In-sandbox embedded PostgreSQL + minimal local auth stand-in.** PostgreSQL 16 from an allowlisted registry (npm `@embedded-postgres/linux-x64` PG16 builds, or PyPI `pgserver` 0.1.4 = PostgreSQL 16.2); a small local Node HTTP service implementing the subset of the Supabase Auth HTTP contract the app consumes (`GET /auth/v1/user`, `POST /auth/v1/token?grant_type=password`, refresh, logout). The application's SSR cookie handling, proxy refresh, `requireActor`, profile provisioning, `authorize`, and Prisma path all run genuinely; **the identity verification itself is a stand-in**, so captures must be labeled "local auth stand-in, not production Supabase" and owner acceptance is required (§8 decision 2).

Common properties:

- **Fidelity:** highest — real server authorization, real DTO projection, real keyset cursors, real taxonomy-enabled filters, real answer-key disclosure, real production bundle.
- **Auth realism:** B1 real local Supabase Auth; B2 genuine app code path with stand-in identity verification (labeled).
- **Isolation/cleanup:** dedicated disposable cluster/data-dir/port/database; dropped after capture; `.env.local` removed; generated Prisma client git-ignored.
- **Reproducibility:** high if seed scripts and migration application are scripted and pinned; manifest records commit SHA, seed description, and per-capture metadata.
- **Env/setup:** `DATABASE_URL`, `DIRECT_URL` (loopback), `NEXT_PUBLIC_SUPABASE_URL` (loopback), `NEXT_PUBLIC_SUPABASE_ANON_KEY` (locally generated disposable), `NEXT_PUBLIC_APP_URL`; production build; browser provisioning (§6.5). **Not** required: service-role key, AI keys, `STAFF_WRITE_*` (writes stay fail-closed; seeding uses domain services in-process, not the HTTP write API).
- **Staging/prod risk:** containable to zero with loopback-only assertions (§9); no hosted endpoint is configured.

### 6.3 Option C — Browser-only mocked API responses

Serve the production build with no DB/auth and intercept `/api/v1/staff/questions*` in the browser automation layer, returning crafted DTO JSON.

- **Fidelity:** real components + real client DTO decode + real browser pixels, but the **server path is not exercised**; data is hand-authored, not produced by the real query/projection.
- **Auth realism:** none — the 401 boundary is bypassed at the network layer; authorization is not run.
- **Isolation/cleanup:** trivial. **Reproducibility:** high (fixtures pinned).
- **Env/setup:** production build + browser; no DB/auth env.
- **Staging/prod risk:** none.
- **Verdict:** useful as a **labeled supplement** for transient states that steady-state capture cannot freeze (loading/refresh/error) and for rich-block variants hard to seed; **cannot** close `GAP-02` and must never be presented as authorized-path evidence. Any such capture is labeled "fixture-backed visual render."

### 6.4 Option D — Existing automated browser infrastructure

[playwright.config.ts](../../playwright.config.ts) (Chromium project; production server in CI), the [smoke spec](../../tests/e2e/smoke.spec.ts), the [playwright-run-guard](../../scripts/ci/playwright-run-guard.mjs), and the [phase03 build/e2e workflow](../../.github/workflows/phase03-application-build-e2e.yml).

- **What it is:** a capture/execution **harness**, not a data approach. It currently targets `/` only; there is no staff spec, no auth setup, no DB.
- **Reuse:** B and C reuse this harness (or the PR #56 puppeteer-core + `@sparticuz/chromium` path). The run-guard philosophy ("a skipped suite is not a pass") should govern any new capture suite.
- **Constraint:** Playwright's own browser-download host is outside the sandbox allowlist; in-sandbox capture uses the `@sparticuz/chromium` executable (PR #56 precedent), optionally via Playwright `executablePath`.
- **Verdict:** infrastructure to reuse, not a standalone way to obtain authenticated data states.

### 6.5 Verified sandbox capabilities and provisioning constraints (probed read-only for this audit)

These are **verified facts** about the current sandbox, gathered with read-only commands and package-metadata queries (no install, no server started, no database created):

| Item | Probe | Result |
|---|---|---|
| Node / npm | `node --version`, `npm --version` | v22.22.3 / 10.9.8 (engine `>=20.9.0` satisfied) |
| Python / pip / gcc / openssl | version probes | Python 3.11.2, pip 23.0.1, gcc 12.2, openssl present |
| Docker / PostgreSQL / Go / Supabase CLI / caddy / nginx | `command -v` | **All absent**; no `/usr/lib/postgresql` |
| Network allowlist | task environment | Only `github.com`, `codeload.github.com`, `api.github.com`, `registry.npmjs.org`, `pypi.org`, `files.pythonhosted.org` |
| Embedded PostgreSQL (npm) | `npm view @embedded-postgres/linux-x64 versions` | Package exists; **22 PG16.x builds** present (e.g. 16.2.0-beta.11, 16.4.0-beta.12); binaries bundled in the npm tarball (allowlisted host) |
| Embedded PostgreSQL (PyPI) | `https://pypi.org/pypi/pgserver/json` | `pgserver` 0.1.4; description badges **PostgreSQL 16.2**; `cp311-cp311-manylinux_2_17_x86_64.manylinux2014_x86_64.whl` exists (allowlisted host) |
| Chromium capture | `npm view @sparticuz/chromium version` | 158.0.0 — the same package PR #56 used successfully in this sandbox |
| Supabase SSR cookie contract | `npm pack @supabase/ssr@0.12.7` + source inspection (in `/tmp`, not committed) | `base64url` encoding, `base64-` prefix, `MAX_CHUNK_SIZE = 3180`, `sb-<project-ref>-auth-token` storage-key pattern, `cookieOptions.name` override |
| Real local GoTrue binary | `curl -sI` GitHub release asset | Release-asset download **302-redirects to `objects.githubusercontent.com`**, which is **outside** the allowlist → binary fetch blocked in-sandbox (redirect observed; download not attempted). Go toolchain absent, so source build is also impractical here |
| Prisma engine download | PR #56 §4 record | `binaries.prisma.sh` unreachable; `prisma generate` worked with a disclosed `PRISMA_SCHEMA_ENGINE_BINARY` placeholder workaround. Whether `prisma migrate deploy` needs a fetched engine in-sandbox is **unverified** (§11) |
| Disposable-DB migration precedent | [phase04a-v45-application.yml](../../.github/workflows/phase04a-v45-application.yml) | CI applies `prisma/migrations/*/migration.sql` in order via `psql -f` on a disposable PostgreSQL 16 service — an established raw-SQL apply path that needs no Prisma engine |

**Consequence.** The database and browser halves of Option B are feasible inside this sandbox from allowlisted registries. The identity provider is the constrained half: B1 (real local Supabase) needs Docker, which is absent here but may exist on an owner machine; B2 (local auth stand-in) is fully feasible here but carries a fidelity label. This is the central owner decision (§8).

### 6.6 Comparison summary

| Axis | A (jsdom) | B1 (local Supabase) | B2 (sandbox stand-in) | C (mocked API) | D (harness) |
|---|---|---|---|---|---|
| Browser pixels | No | Yes | Yes | Yes | Depends on B/C |
| Real server auth path | No | **Yes** | **Yes** (app code) | No | — |
| Identity verification realism | None | **Real local Supabase Auth** | Stand-in (labeled) | None | — |
| Real DTO/query/cursor data | No | **Yes** | **Yes** | Hand-authored | — |
| Closes `GAP-02` | No | **Yes** | Only with owner acceptance of stand-in fidelity | No | — |
| Data isolation/cleanup | Trivial | Disposable local | Disposable local | Trivial | — |
| Reproducibility | High | High (scripted) | High (scripted) | High | — |
| Sandbox-feasible now | Yes | **No (Docker absent)** | **Yes** | Yes | Yes (with sparticuz Chromium) |
| Staging/prod risk | None | None (loopback) | None (loopback) | None | — |

## 7. Recommended approach

**Recommendation: Option B — an isolated, local-only full stack — as the single approach for capturing the authenticated staff data states.** Realize the identity provider as **B1 (full local Supabase stack via Docker) where an owner-approved machine with Docker is available**, and as **B2 (embedded local PostgreSQL + minimal local auth stand-in) inside this sandbox** when B1 is not available. Use **Option C only as a clearly-labeled supplement** for transient states (loading/refresh/error) and hard-to-seed rich-block variants that steady-state authorized capture cannot freeze; never present C as authorized-path evidence. Keep **Option A** as regression coverage and reuse **Option D** as the capture harness.

Reasons:

1. **Only B exercises the genuine authorized path.** `GAP-02` asks for the staff UI against the real API, identity, and database. B runs `requireActor → authorize → Prisma → DTO` for real, produces real keyset cursors and taxonomy-enabled filters, and discloses the answer key only through real authorization. A and C cannot do this; treating their output as `GAP-02` evidence would repeat the over-claim this Phase 02 work has consistently refused.
2. **B matches the product's read-only evidence scope.** The staff surface is read-only; seeding goes through the real authoring domain services in-process (as the integration tests do), and the HTTP write API stays fail-closed (no `STAFF_WRITE_*` env). No write transport, rate-limit policy, or hosted configuration is touched.
3. **B's risks are containable to zero with loopback-only safeguards (§9).** Every connection string and provider URL is asserted to resolve to loopback before any command runs; the database is a dedicated disposable cluster; no production/staging secret or endpoint is configured.
4. **B is reproducible and honest.** Scripted migration application + scripted synthetic seed + a capture manifest (commit SHA, seed description, per-capture metadata, SHA-256) make the evidence re-verifiable. The B2 stand-in is labeled explicitly so no one mistakes it for production Supabase.
5. **The sandbox can host B2 today; B1 is the higher-fidelity upgrade.** Verified probes (§6.5) confirm the database and browser halves are provisionable from allowlisted registries. The owner chooses the venue and the identity-provider realization (§8), rather than the audit silently assuming one.

**What this recommendation does not do:** it does not unblock `GAP-03` (no primary CTA exists; none may be invented), does not create auth/student/examination/AI-Tutor/overlay screens (`GAP-04`–`GAP-08` stay `NOT FOUND`), does not select any hover literal or token (`E2-D-02` stays OPEN), and does not change `DEC-P02-09` (system preference only; no toggle).

## 8. Exact prerequisites and owner decisions required

### 8.1 Technical prerequisites (for the implementation task, not performed here)

1. **Dependencies & client:** `npm ci`; `prisma generate` (with the disclosed `PRISMA_SCHEMA_ENGINE_BINARY` workaround if the engine host is unreachable, per PR #56). Generated client lives in git-ignored `lib/generated/prisma`.
2. **Disposable PostgreSQL 16:** a dedicated cluster/data-dir on a dedicated loopback port and database (e.g. `127.0.0.1:54329/ict_atlas_evidence`), provisioned from an allowlisted registry (npm `@embedded-postgres/linux-x64` PG16 build or PyPI `pgserver` 0.1.4). Applying role must permit `CREATE EXTENSION pg_trgm` (migration 0003) and `session_replication_role` (the [purge helper](../../tests/integration/purge.ts) used by integration cleanup).
3. **Migrations 0001–0006 applied** to the disposable database via either the approved [deploy gate](../../scripts/db/deploy-gate.sh) (`npm run db:deploy`, checksum-gated `prisma migrate deploy`) **or** the CI-precedent raw-SQL apply (`psql -f` each `migration.sql` in order, as [phase04a-v45-application.yml](../../.github/workflows/phase04a-v45-application.yml) does on disposable databases). `prisma migrate dev`/`reset`/`db push` remain **prohibited** (Option C; [migrate-disabled.sh](../../scripts/db/migrate-disabled.sh)). Owner chooses the path (§8.2 decision 8).
4. **Synthetic seed** via the real authoring domain services and existing fixture patterns ([auth-fixtures.ts](../../tests/integration/auth-fixtures.ts), [publish-fixtures.ts](../../tests/fixtures/questions/publish-fixtures.ts)): taxonomy reference rows; role actors (staff EDITOR+, a STUDENT for 403, a deactivated profile for INACTIVE); MCQ and CQ questions with rich-block variants, multi-version questions, verified/unverified/null answer keys, malformed rubric, populated/empty sources and tags, and enough rows for pagination at page sizes 10/20/50. Bangla/English/mixed content for search. **No real user data.**
5. **Local-only identity provider:** B1 (`supabase start` on a Docker machine) or B2 (minimal local Node auth service implementing the consumed Supabase Auth subset). Loopback URL; locally generated disposable anon key.
6. **Session provisioning:** obtain a staff session from the local provider's password-grant token endpoint; set the `sb-…-auth-token` SSR cookie(s) in the browser context with the policy attributes (§5.3). Verify the Secure-cookie/local-origin behavior empirically (§5.2); use an HTTPS local origin if plain loopback HTTP drops the cookie. No application code change.
7. **Production build & serve:** `npm run build` then `npm run start` bound to loopback; both staff routes reachable. Capture with the proven Chromium path (`@sparticuz/chromium` + puppeteer-core, or Playwright `executablePath`), reusing PR #56's font (Noto Sans Bengali from `google/fonts`) and any NSS/NSPR provisioning.
8. **Capture matrix & integrity:** capture §4.3 states in Light/Dark at 320/390/768/1440 (plus print and the transient states under the approved policy); write a manifest with commit SHA, seed description, viewport, emulated preference, observed state, and SHA-256 per image; re-hash to verify. Reuse the `docs/design/evidence/<task-slug>/` convention.
9. **Cleanup:** drop the disposable cluster/database; stop local servers; remove `.env.local`; leave no generated artifact, credential, or browser profile in Git.

### 8.2 Owner decisions still required (none assumed by this audit)

| # | Decision | Why it is the owner's |
|---|---|---|
| 1 | **Authorize provisioning a local-only evidence environment at all.** | This audit is feasibility only; it grants no implementation authorization. |
| 2 | **Choose the identity-provider realization (B1 vs B2) and accept its fidelity label; decide whether B2 stand-in-backed captures may count toward `GAP-02` or only toward `GAP-01`/`GAP-09`/`GAP-13` visual evidence.** | `GAP-02` asks for the real identity path; a stand-in verifies identity only as faithfully as its implementation. Accepting that equivalence is an evidence-policy decision, not an engineering one. |
| 3 | **Approve the out-of-band session-provisioning method** (provider token flow + SSR cookie injection via browser automation; no sign-in route invented; no app code change). | It replaces an absent UI (`GAP-04`) and must be explicitly sanctioned so it is not mistaken for an authorization bypass. |
| 4 | **Resolve the Secure-cookie / local-origin question** (HTTPS local origin vs Chromium loopback trust) empirically, without changing `cookie-policy.ts`. | The cookie policy is a security decision (Phase 04J); weakening it for capture is prohibited. |
| 5 | **Approve the synthetic seed scope** (counts, Bangla content, rich-block variants, multi-version, malformed rubric, null key, empty sources/tags, pagination depth) and confirm no real user data enters the environment. | Data scope and the no-real-data rule are owner/governance decisions ([environments.md](../../docs/deployment/environments.md)). |
| 6 | **Decide whether controlled-latency / controlled-failure captures of transient states (loading/refresh/error) are acceptable as a labeled evidence class.** | PR #56 declined network manipulation for steady-state renders; capturing transient states requires a deliberate, labeled policy exception. |
| 7 | **Choose the execution venue** (this sandbox under its allowlist vs an owner machine with Docker), given the verified provisioning constraints (§6.5). | Determines B1 availability and the provisioning path. |
| 8 | **Approve the disposable-DB migration application path** (checksum-gated `db:deploy` vs CI-precedent raw SQL) for the evidence database only. | Both are established; the choice affects reproducibility and the checksum-gate guarantee. |
| 9 | **Confirm evidence-storage convention reuse** (`docs/design/evidence/<task-slug>/` + manifest) and that no owner-decision status changes. | Keeps the evidence package consistent with PR #56 and governance intact. |
| 10 | **Reaffirm `DEC-P02-09`** (system preference only; no toggle) and that `GAP-03` remains blocking (no CTA invented). | Preserves the approved theme policy and the blocked primary-button mapping. |

## 9. Security and isolation safeguards

The implementation task must enforce all of the following. This audit already obeyed them (it provisioned nothing and accessed no hosted service).

1. **Loopback-only assertions before any database or provider command.** `DATABASE_URL`/`DIRECT_URL` host must be `127.0.0.1` or `localhost`; `NEXT_PUBLIC_SUPABASE_URL` host must be loopback. **Refuse** any non-loopback host, any `*.supabase.co`, any pooler hostname, or any production/staging endpoint. Fail closed before connecting.
2. **No production or staging access or modification.** No hosted database, no hosted Supabase configuration, no RLS/grants/policy changes on any hosted project, no production deployment, no workflow dispatch. Migration 0004's RLS lockdown applies locally exactly as committed (the `anon`/`authenticated` revoke is skipped where those roles do not exist, i.e. locally); no policy is edited.
3. **No production credentials, tokens, or secrets.** All env values are local/synthetic; the anon key is generated locally and disposable; the service-role key is **not** used. `.env.local` is git-ignored (`.gitignore` covers `.env.*` except `.env.example`); nothing sensitive is committed or logged.
4. **Disposable, isolated database.** Dedicated cluster/data-dir, dedicated loopback port, dedicated database name; never shared with any other environment; dropped after capture. Seed data is synthetic only — no real student records, no real answer keys from production.
5. **No authentication bypass or weakened authorization.** Application code, cookie policy, permission matrix, and boundary are unchanged. `requireActor()`/`authorize()` run on every request. Session provisioning uses the provider's own token flow; role grants are rows in the disposable database (test data), not policy changes. The HTTP write API stays fail-closed (no `STAFF_WRITE_*` env supplied).
6. **No schema/migration/application/CSS/token/component/route change.** The next task adds only capture tooling, seed scripts, and evidence artifacts insofar as the owner authorizes; it changes no product behavior, no design token, and introduces no theme toggle or override (`DEC-P02-09` preserved).
7. **No fabricated screenshots.** Every image is a direct browser encoding of an actual render; nothing cropped, retouched, recolored, composited, or synthesized. Transient-state captures produced under controlled latency/failure are **labeled** with the manipulation used. A manifest records SHA-256, byte size, viewport, commit SHA, and seed description; integrity is re-verified by re-hashing.
8. **Network posture.** Only allowlisted hosts are used for provisioning (npm registry, PyPI, github.com/codeload/api). No staging/production endpoint is contacted. GitHub release-asset hosts are outside the allowlist and are not used.
9. **Cleanup and Git hygiene.** Drop the disposable database; stop local servers; remove `.env.local`; generated Prisma client, browser profiles, and capture tooling stay git-ignored or out-of-repo. The repository diff contains only authorized documentation/evidence (and any owner-approved capture tooling), never credentials or real user data.
10. **Governance preservation.** No owner-decision or evidence-track status is changed by the capture; `E2` and children stay OPEN; `GAP-03` stays blocking; no WCAG/measurement claim is made without the applicable rendered evidence.

## 10. Proposed next implementation task (separate from this audit — NOT authorized)

**Proposed task (single, focused): "Phase 02 — Authorized staff data-state evidence capture (local-only environment)."** One task, one feature branch, one PR, based on current `main`. It begins **only after** the §8.2 owner decisions are recorded; this audit implies no authorization.

Scope, in order:

1. **Provision** the disposable local PostgreSQL 16 and the chosen local-only identity provider (B1 or B2), with loopback-only assertions (§9.1). Provision the capture browser and fonts (PR #56 path).
2. **Apply migrations 0001–0006** by the owner-approved path (§8.2 decision 8); assert the catalog (protected composite FKs present; RLS enabled).
3. **Seed** synthetic taxonomy, role actors, and questions via the real authoring services/fixtures (§8.1.4), covering the §4.3 state matrix incl. multi-version, MCQ/CQ, verified/unverified/null keys, malformed rubric, empty sources/tags, and pagination depth.
4. **Provision a staff session** through the local provider's token flow and inject the SSR cookies (§5.3); verify the Secure-cookie/local-origin behavior (§5.2); confirm a real authorized 200 from both read endpoints before capture.
5. **Build and serve** the production bundle on loopback; capture the §4.3 states in Light/Dark at 320/390/768/1440, plus print, plus the transient states under the approved policy (§8.2 decision 6), plus the copied state (clipboard permission granted).
6. **Record** a capture manifest (commit SHA, seed description, per-capture metadata, SHA-256) under `docs/design/evidence/<task-slug>/`; re-hash to verify integrity; label any stand-in-backed or controlled-latency capture explicitly.
7. **Clean up** (§9.9); document results, updating **evidence status only** (no owner-decision status change), and report honestly which states were captured, which remain blocked, and why.

Acceptance for that task (proposed): every §4.3 state either has a genuine, labeled browser capture tied to a real authorized render (B) or a clearly-labeled fixture-backed supplement (C) where the owner approved it; `GAP-02` is closed **only** if the owner accepted the identity-provider fidelity (B1, or B2 with explicit acceptance); otherwise `GAP-02` stays open and the visual gaps (`GAP-01`/`GAP-09`/`GAP-13`) are addressed with the fidelity label recorded. No WCAG claim, no token selection, no CTA invention, no theme toggle.

**Explicitly out of scope for that task:** any production/staging access; any schema/migration/application/CSS/token/component/route change; any hosted Supabase configuration; any deployment or workflow dispatch; any repository-settings change; inventing auth/student/examination/AI-Tutor/overlay screens; resolving `E2-D-02` hover literals or `GAP-03`.

## 11. Limitations and unverified assumptions

1. **This audit provisioned and rendered nothing.** No database was created, no migration applied, no seed written, no session established, no server started, no screenshot captured. All feasibility claims about the environment are from source inspection and read-only metadata probes, not from a running stack.
2. **Embedded PostgreSQL compatibility is unverified at runtime.** The npm/PyPI packages exist and advertise PG16 (§6.5), but this audit did not install or run them. Whether the bundled server permits `CREATE EXTENSION pg_trgm`, `session_replication_role`, and the full migration 0001–0006 chain in this sandbox is **to be verified in the implementation task**.
3. **Prisma `migrate deploy` engine need in-sandbox is unverified.** PR #56 disclosed a `prisma generate` workaround; whether `migrate deploy` requires a fetched schema engine here was not tested. The CI-precedent raw-SQL apply path (§6.5) is the fallback that needs no engine.
4. **Secure-cookie behavior over loopback HTTP is unverified.** Chromium's localhost trust may accept `Secure` cookies on `http://127.0.0.1`, but this was not empirically confirmed; the conservative HTTPS-local-origin path remains the default until verified (§5.2).
5. **The B2 auth stand-in's contract coverage is partial by design.** The consumed Supabase Auth subset was identified from source (`/auth/v1/user`, password/refresh token, logout) and the SSR cookie format was verified from the pinned package, but the full session lifecycle (expiry, refresh, chunked cookies, sign-out) against a stand-in is **unverified** and must be exercised in the implementation task.
6. **Real local GoTrue (B1) was not provisioned.** Docker is absent in this sandbox and the release-asset host is outside the allowlist (§6.5); B1 is therefore an owner-machine option, not a verified in-sandbox capability.
7. **Test-coverage claims are source-verified existence, not re-run results.** This audit read the test files and the inventory's recorded targeted run (5 files / 103 tests at the PR #54 baseline); it did **not** re-run `npm test`, the integration suites, typecheck, lint, or build. PR #56 recorded those passing at the same application source (docs-only delta since), which carries forward as a recorded fact, not a fresh result.
8. **Shallow clone.** The checkout is depth 1 (§2); deeper ancestry was not materialized. The required PR #56-in-main check holds by identity.
9. **No CI ran for this audit.** The only PR-triggered application workflow ([phase03](../../.github/workflows/phase03-application-build-e2e.yml)) is path-filtered to application paths; a documentation-only change triggers no CI job. There is no green CI run to cite for this PR, and none is claimed.
10. **Line anchors.** Source citations were verified at the current head; because PR #56 was docs-only, the inventory/review anchors (PR #55 baseline) remain valid. File-level links are used where exact line anchors were not individually re-verified.
11. **Owner decisions are genuinely open.** The recommendation depends on §8.2 decisions (especially 2, 6, 7); until recorded, the implementation task must not begin.

## 12. Evidence classification (explicit)

| Class | Examples in this audit |
|---|---|
| **Verified facts** | PR #56 `MERGED`, merge commit `68f46d6…` = current `origin/main` head and in main ancestry; PR #56 changed 21 docs-only files; working tree clean at start; sandbox tool presence/absence (Node 22, no Docker/PG/Go/Supabase CLI); npm `@embedded-postgres/linux-x64` has 22 PG16 builds; PyPI `pgserver` 0.1.4 = PG16.2 with a cp311 manylinux wheel; `@sparticuz/chromium` 158.0.0; `@supabase/ssr@0.12.7` cookie encoding/chunking/storage-key format; GitHub release assets redirect to `objects.githubusercontent.com` (outside allowlist); CI applies migration SQL via `psql -f` on disposable PG16 |
| **Source-code observations** | The two staff routes and their client/server split; the `requireActor → authorize('question.read_staff') → Prisma → DTO` chain; EDITOR-and-up permission matrix; status mapping (401/403/404/422/400) and disclosure ordering; Secure/HttpOnly/SameSite=Lax host-only cookie policy and its local-HTTPS consequence; no sign-in route (`GAP-04`); taxonomy fail-soft loader; list DTO has no answer key, detail DTO discloses it only after authorization; per-state component branches (§4.3); existing test scopes (jsdom stubbed transport; integration real PG with stubbed session; smoke targets `/`) |
| **Recommendations** | Option B as the single approach (B1 preferred, B2 sandbox-feasible with label); C only as a labeled transient-state supplement; reuse D harness and A regression coverage; loopback-only safeguards; scripted seed + manifest; the §10 next-task scope |
| **Unverified assumptions** | Runtime compatibility of embedded PG with the migration chain; `migrate deploy` engine need in-sandbox; Secure-cookie acceptance over loopback HTTP; full stand-in session lifecycle; B1 availability on an owner machine; re-run test/build results (not executed here) |
| **Owner decisions still required** | The ten decisions in §8.2 — environment authorization, identity-provider fidelity acceptance, session-provisioning sanction, local-origin resolution, seed scope, transient-state policy, execution venue, migration-apply path, evidence convention, and `DEC-P02-09`/`GAP-03` reaffirmation |

## 13. Validation performed for this audit

| Check | Command / method | Result |
|---|---|---|
| Baseline & PR verification | `git fetch origin main`; `git rev-parse origin/main`; `git merge-base --is-ancestor`; `gh pr view 56 …`; `gh pr view 56 --json files` | §2 table — all match; PR #56 merged; docs-only delta |
| Source inspection | Direct reads of routes, handlers, boundary, auth, permissions, profiles, session, Supabase clients, cookie policy, proxy, env, db, taxonomy, queries, components, tests, scripts, workflows | §4, §5, §6 observations; no reliance on documentation alone |
| Read-only provisioning probes | `command -v`; `node/npm/python3/pip/gcc --version`; `npm view`; `curl` PyPI JSON; `npm pack @supabase/ssr@0.12.7` into `/tmp` (not committed); `curl -sI` GitHub release asset | §6.5 table; no install, no server, no database, no hosted access |
| Relative link / path validation | Scripted resolution of every relative Markdown link in this document against the filesystem (URL-decoding `%28admin%29`/`%5Bid%5D`, stripping `#` fragments) | All resolve (verified after writing; see PR validation note) |
| Documentation formatting | Repository convention: `docs` is listed in [.prettierignore](../../.prettierignore), so Markdown is outside Prettier's scope (as PR #56 §15 recorded). The plugin-bearing [.prettierrc.json](../../.prettierrc.json) also requires the full dev dependency tree, which this documentation-only audit did not install. Style matches neighbouring Phase 02 documents; heading hierarchy and table structure checked | Consistent with repo convention; no Prettier run claimed |
| Diff review | `git status`, `git diff --stat` | Only `docs/design/phase-02-authenticated-staff-evidence-feasibility-audit.md` added; no application code, configuration, token, test, workflow, or generated artifact changed |
| Secrets / real data | Manual review of the document and diff | No credentials, tokens, connection strings with real hosts, or real user data added; all examples are loopback/synthetic placeholders |
| CI | Workflow inspection | Documentation-only change triggers no PR CI job (path-filtered); **no CI ran and none is claimed** |

## 14. Governance and non-authorization statement

This document is a **documentation-only feasibility audit and implementation plan**. It:

- changes the status of **no** decision or evidence item: `E2`, `E2-Dark`, `E2-Light` remain **OPEN**; `E2-D-01` remains **DECIDED (method only)**; `E2-D-02`…`E2-D-07` remain **OPEN**; `E1` remains **COMPLETE-SCOPED**; `E3`–`E7` remain **OPEN**; `DEC-P02-01` remains **OPEN**; `DEC-P02-02` remains **OPEN / BLOCKED**; `DEC-P02-09` remains **OWNER-APPROVED** and untouched; `DEC-P02-10` remains **OWNER-AUTHORIZED** (direction only);
- selects or approves **nothing**: no hover value, carrier, token, CTA, screen, theme override, or toggle; `GAP-03` remains blocking and no primary-action context is invented;
- modifies **no** production code, CSS, token file, component, test, workflow, branch protection, CI configuration, database, migration, security policy, authentication, authorization, or deployment;
- accesses **no** production or staging data, service, or hosted configuration; provisions **no** environment; establishes **no** session; captures **no** screenshot;
- claims **no** WCAG conformance, measured visual result, cross-browser behavior, accessibility completion, or CI pass;
- grants **no production approval and no implementation authorization** to anyone. The next task (§10) is proposed only and begins solely after the §8.2 owner decisions are recorded.

**No production implementation or deployment occurred in the preparation of this audit.**

## 15. Source references

All paths verified at `origin/main` @ `68f46d65039197c91ba94be6128f1f6c4ed3fce5`. `(admin)` is URL-encoded as `%28admin%29` and `[id]` as `%5Bid%5D` in links.

| Area | References |
|---|---|
| Phase 02 evidence & governance | [staff-route rendered evidence](phase-02-staff-route-rendered-evidence.md); [real-screen/context inventory](phase-02-real-screen-context-inventory.md); [ST-3 surface mapping review](phase-02-st3-surface-mapping-review.md); [master owner decision pack](phase-02-owner-decision-pack.md); [E2 complete-layer owner pack](phase-02-e2-complete-layer-specification-owner-decision-pack.md); [E2-D-01 brief](phase-02-e2-d-01-surface-tier-mapping-owner-decision-brief.md); [E1–E7 evidence audit](phase-02-e1-e7-evidence-audit.md); [capture manifest](evidence/phase-02-staff-route-rendered/capture-manifest.json) |
| Staff routes & shell | [staff layout](../../app/%28admin%29/staff/layout.tsx); [list page](../../app/%28admin%29/staff/questions/page.tsx); [detail page](../../app/%28admin%29/staff/questions/%5Bid%5D/page.tsx) |
| Staff components | [question-bank-screen.tsx](../../components/staff-questions/question-bank-screen.tsx); [question-detail-screen.tsx](../../components/staff-questions/question-detail-screen.tsx); [question-card.tsx](../../components/staff-questions/question-card.tsx); [question-pagination.tsx](../../components/staff-questions/question-pagination.tsx); [question-search.tsx](../../components/staff-questions/question-search.tsx); [question-filters.tsx](../../components/staff-questions/question-filters.tsx); [badges.tsx](../../components/staff-questions/badges.tsx); [status-panels.tsx](../../components/staff-questions/status-panels.tsx); [skeletons.tsx](../../components/staff-questions/skeletons.tsx); [content-renderer.tsx](../../components/question/content-renderer.tsx) |
| API handlers & read model | [list route](../../app/api/v1/staff/questions/route.ts); [detail route](../../app/api/v1/staff/questions/%5Bid%5D/route.ts); [staff-boundary.ts](../../server/questions/staff-boundary.ts); [authoring/queries.ts](../../server/questions/authoring/queries.ts); [read-api/errors.ts](../../server/questions/read-api/errors.ts); [read-api/input.ts](../../server/questions/read-api/input.ts); [shared/http.ts](../../server/shared/http.ts); [browser api client](../../lib/staff-questions/api.ts); [query-state.ts](../../lib/staff-questions/query-state.ts) |
| Auth & authorization | [lib/auth/session.ts](../../lib/auth/session.ts); [server/auth/actor.ts](../../server/auth/actor.ts); [authorize.ts](../../server/auth/authorize.ts); [permissions.ts](../../server/auth/permissions.ts); [profiles.ts](../../server/auth/profiles.ts); [cookie-policy.ts](../../lib/supabase/cookie-policy.ts); [supabase/server.ts](../../lib/supabase/server.ts); [supabase/shared.ts](../../lib/supabase/shared.ts); [supabase/proxy.ts](../../lib/supabase/proxy.ts); [proxy.ts](../../proxy.ts) |
| Data & environment | [lib/db.ts](../../lib/db.ts); [lib/env.ts](../../lib/env.ts); [staff-taxonomy.ts](../../server/questions/staff-taxonomy.ts); [.env.example](../../.env.example); [prisma.config.ts](../../prisma.config.ts); [prisma/schema.prisma](../../prisma/schema.prisma); [database-migrations.md](../development/database-migrations.md); [deploy-gate.sh](../../scripts/db/deploy-gate.sh); [migrate-disabled.sh](../../scripts/db/migrate-disabled.sh); [bootstrap-super-admin.ts](../../scripts/db/bootstrap-super-admin.ts) |
| Tests & fixtures | [bank tests](../../tests/unit/staff-questions/question-bank-screen.test.tsx); [detail tests](../../tests/unit/staff-questions/question-detail-screen.test.tsx); [renderer tests](../../tests/unit/staff-questions/content-renderer.test.tsx); [api-client tests](../../tests/unit/staff-questions/api-client.test.ts); [read-api harness](../../tests/unit/questions/read-api/harness.ts); [staff-boundary integration](../../tests/integration/questions/staff-boundary.test.ts); [staff-list-filters integration](../../tests/integration/questions/staff-list-filters.test.ts); [staff-search integration](../../tests/integration/questions/staff-search.test.ts); [auth-fixtures.ts](../../tests/integration/auth-fixtures.ts); [publish-fixtures.ts](../../tests/fixtures/questions/publish-fixtures.ts); [purge.ts](../../tests/integration/purge.ts); [smoke.spec.ts](../../tests/e2e/smoke.spec.ts) |
| Browser/CI harness | [playwright.config.ts](../../playwright.config.ts); [vitest.integration.config.ts](../../vitest.integration.config.ts); [playwright-run-guard.mjs](../../scripts/ci/playwright-run-guard.mjs); [phase03 workflow](../../.github/workflows/phase03-application-build-e2e.yml); [phase04a-v45 workflow](../../.github/workflows/phase04a-v45-application.yml) |
| Policy docs | [authentication.md](../security/authentication.md); [authorization.md](../security/authorization.md); [environments.md](../deployment/environments.md); [testing-strategy.md](../development/testing-strategy.md); [.gitignore](../../.gitignore); [.prettierignore](../../.prettierignore); [.prettierrc.json](../../.prettierrc.json) |

---

*End of feasibility audit. Documentation only; no environment was provisioned, no authenticated state was rendered or captured, and no production code, style, token, database, security, deployment, CI, or owner-decision artifact is changed or authorized.*
