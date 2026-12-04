# ICT Atlas — Phase 02: Staff-Route Rendered Evidence Capture

- **Artifact status:** Evidence-gathering documentation only. This is not a surface specification of record, not an owner decision, not an approval instrument, and it closes no evidence track.
- **Capture date:** 2026-12-04 (UTC) / 2026-12-04 16:33 Asia/Dhaka (final capture run; per-capture timestamps in the manifest, §6).
- **Verified baseline:** `origin/main` at `8be76d7c2d155cfd85efd843f9e5938acc3092ec` (merge of PR #55, *docs(design): Phase 02 ST-3 surface mapping review*). Fetched and verified fresh for this task (§2).
- **Work branch:** `arena/6c568ac4-hsc-alim-ict-question-bank` (the session branch for this task; the single PR for this work is opened from it).
- **Task source:** the recommended next evidence-gathering task in the [ST-3 surface mapping review](phase-02-st3-surface-mapping-review.md) §11 ("Staff route rendered-evidence capture"), executed at the scope this task defines.
- **Evidence artifacts:** 19 genuine browser screenshots plus `capture-manifest.json` under [evidence/phase-02-staff-route-rendered/](evidence/phase-02-staff-route-rendered/) (§6).
- **Scope boundary:** documentation and evidence only. No application component, CSS, token, layout, behavior, test, workflow, branch-protection, deployment, authentication, authorization, database, migration, RLS, or hosted-configuration change was made. No manual theme toggle or theme override was introduced; `DEC-P02-09` (system preference only) is preserved and was not exercised around. No primary CTA was invented for `GAP-03`. No staff, student, examination, or AI Tutor screen was fabricated. Every owner decision and open status is preserved (§13).

## 1. Executive verdict

**Verdict: PARTIAL — the capturable rendered evidence is COMPLETE and verified genuine; the data-dependent staff states remain BLOCKED by unavailable authentication and database prerequisites, recorded with exact blockers (§11).**

1. **Both staff product routes render genuinely.** `/staff/questions` and `/staff/questions/[id]` were served by a production build of this repository at the verified baseline and captured in a real Chromium browser (§4). 19 screenshots exist on disk, every one verified by SHA-256 against the capture manifest and by PNG signature/dimension inspection (§6, §7 of validation).
2. **The rendered states are exactly what this environment permits.** Without Supabase credentials and without a database, the application genuinely renders: the staff shell, the search toolbar, the filter panel in its taxonomy-degraded state, the 401 "Staff sign-in required" panel (with a live per-request reference id), the mobile filter disclosure open state, the sticky header over scrolled content, the focus-visible skip link, and print-media rendering. These are real renders of real branches — not mockups, not source-code descriptions.
3. **The data-dependent states could not be captured and are recorded as blocked, not substituted.** Populated question lists, cards, pagination, active-filter chips, empty/refresh states, the detail body (version tabs, MCQ keyed option, CQ nesting, answer key, aside panels), and the copied state all require an authenticated staff session against a database. No such session or database exists in this environment, and creating or faking one is out of scope (§5, §11). No screenshot was fabricated to fill those holes.
4. **Theme evidence is system-preference-only, as `DEC-P02-09` requires.** Light and Dark renders were produced by browser-emulated `prefers-color-scheme` — the only mechanism the application implements. No manual toggle exists in the rendered UI (observed: zero theme-control elements on every captured page; empty `localStorage` on every page). Print media rendered theme-independent Light (white canvas) under both emulated preferences (§8).
5. **Nothing was claimed beyond observation.** No pixel measurements, contrast ratios, WCAG conformance, keyboard-accessibility completion, screen-reader behavior, or cross-browser compatibility is claimed anywhere in this document (§10, §12).
6. **Governance is untouched.** `E2`, `E2-Dark`, `E2-Light`, `E2-D-02`…`E2-D-07`, `E3`–`E7`, `DEC-P02-01`, `DEC-P02-02` retain their existing statuses; `DEC-P02-09` is preserved; `GAP-03` remains blocking (§13). This capture does not close `E2` or any `E2` child track.

**Readiness verdict: READY FOR OWNER REVIEW** — for this evidence package, as partial rendered evidence with recorded blockers. The data-state subset of the capture task remains open pending an authorized environment (§14).

## 2. Verified repository baseline

All checks were executed before any capture. No discrepancy was found between the expected and actual state.

| Check | Command | Result |
|---|---|---|
| Latest `origin/main` | `git fetch origin main --prune` + `git rev-parse origin/main` | `8be76d7c2d155cfd85efd843f9e5938acc3092ec` — equals the expected baseline SHA |
| PR #55 state | `gh pr view 55 --json number,state,mergedAt,mergeCommit,baseRefName,title,url` | `MERGED`; base `main`; `mergeCommit.oid` = `8be76d7c2d155cfd85efd843f9e5938acc3092ec`; merged 2026-12-04T10:17:07Z; title "docs(design): Phase 02 ST-3 surface mapping review" |
| PR #55 in main ancestry | `git merge-base --is-ancestor origin/main HEAD` | True — the PR #55 merge commit is the baseline head and an ancestor of the work branch |
| Working tree at start | `git status` | Clean on `arena/6c568ac4-hsc-alim-ict-question-bank` at `8be76d7c…` |
| Actual base SHA recorded | every manifest record | `gitCommitSha: 8be76d7c2d155cfd85efd843f9e5938acc3092ec` on all 19 captures |

Authoritative documents read before capturing, per the task: the [real-screen/context inventory](phase-02-real-screen-context-inventory.md) (route register §3.1, context register §3.2, gap register §9.2), the [ST-3 surface mapping review](phase-02-st3-surface-mapping-review.md) (PR #55 deliverable), the [Phase 02 master owner decision pack](phase-02-owner-decision-pack.md) (`DEC-P02-09` theme policy record), and the [E2 complete-layer owner decision pack](phase-02-e2-complete-layer-specification-owner-decision-pack.md) (E2 scope/status). Development specimens and exploration HTML pages were treated as non-product, per the inventory's exclusion rules.

## 3. Exact staff routes selected and why

The inventory's exhaustive `app/**/page.tsx` scan (§3.1) and the PR #55 review (§4.2) establish exactly three route entries, of which two are product screens:

| Route | Inventory ID | Why selected |
|---|---|---|
| `/staff/questions` | `SCR-002` | Staff question-bank list route; a real product screen rendering the staff shell, search, filters, and the list/status region. |
| `/staff/questions/[id]` | `SCR-003` | Staff question-detail route; a real product screen rendering the back/copy chrome and the detail composition. |
| `/` | `SCR-001` | **Excluded.** The root page self-declares "TEMPORARY DEVELOPMENT SPECIMEN — not a product screen" ([app/page.tsx](../../app/page.tsx)); the inventory and review both exclude it from product mapping. Not captured as product evidence. |

No other `page.tsx` exists; `app/(student)` contains only `.gitkeep`. The API handlers under `app/api/v1/staff/questions/` are transport endpoints, not screens, and were not captured as routes (they are, however, the endpoints the screens call, and their 401 responses are observed indirectly in §7).

**Detail-route id note.** The detail captures use the locator id `00000000-0000-0000-0000-000000000000`. Per the route's own contract the id is a resource locator, not a credential; for an unauthenticated caller the API resolves identity first and answers 401 before any existence check. These captures therefore evidence the **unauthenticated detail surface**, not any particular question's data.

## 4. Browser and environment details

| Item | Value |
|---|---|
| Browser | HeadlessChrome/158.0.8127.0 (Chromium 158 build distributed by the `@sparticuz/chromium` 158.0.0 npm package, driven by `puppeteer-core`; tooling installed outside the repository, under `/tmp/evidence-tools`, never committed) |
| User agent (observed per capture) | `Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/158.0.8127.0 Safari/537.36` |
| Operating system | Debian GNU/Linux 12 (bookworm) userland on sandbox kernel `Linux 6.1.158+`, x86_64 |
| Node.js (tooling and app runtime) | v22.22.3 (repository engine requirement `>=20.9.0`) |
| Application server | Production build: `npm run build` (Next.js 16.4.6) then `npm run start -- -H 0.0.0.0 -p 3000`. Production mode was chosen deliberately so no development-mode overlay can contaminate the evidence. Both staff routes answered HTTP 200 by `curl` before capture. |
| Application commit | `8be76d7c2d155cfd85efd843f9e5938acc3092ec`, recorded in every manifest record |
| Viewports | 1440×900 (desktop), 768×1024 (tablet), 390×844 (mobile), 320×568 (narrow reflow); `deviceScaleFactor: 1`; `--force-color-profile=srgb` |
| Capture timestamps | Per capture: UTC ISO time plus Asia/Dhaka (UTC+6) in `capture-manifest.json` |
| Theme selection | Browser-emulated `prefers-color-scheme: light` / `dark` media features — the only theme mechanism the application implements (CSS-first `@media (prefers-color-scheme: dark)`; `tailwind.config.ts` `darkMode: 'media'`). One capture per route pair records the browser's **default, unemulated** preference. No manual toggle, no stored theme state, no override of any kind (§8). |
| Authentication prerequisite | None available: Supabase is not configured (`NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_ANON_KEY` unset; the server logs the documented "Supabase is not configured" warning per request). Consequently every staff API call answers 401 `UNAUTHENTICATED` — observed, not assumed. |
| Data prerequisite | None available: `DATABASE_URL` unset; the taxonomy loader fails soft and the server logs `staff_taxonomy.unavailable` with an `EnvValidationError` per request. This is the CTX-011 degraded state, rendered. |
| Environment prerequisites provisioned for the run (disclosed, none committed) | (a) Prisma client generation: `binaries.prisma.sh` is unreachable from this sandbox, so `prisma generate` was run with `PRISMA_SCHEMA_ENGINE_BINARY` pointing at a placeholder file. Prisma 7's `prisma-client` generator parses the schema in-process; the native-engine download is a provisioning side effect, not an input to generation. The generated client in `lib/generated/prisma` (git-ignored) is the genuine output of `prisma/schema.prisma`. With it present, `npm run typecheck` passes in this environment — the baseline limitation recorded in the inventory §11.6 does not apply here. (b) Chromium system libraries: `libnspr4.so`, `libnss3.so`, `libnssutil3.so` are absent from the sandbox and no package mirror is reachable, so NSPR (`mozilla/nspr`) and NSS (`nss-dev/nss`) were built from source with the sandbox gcc (optimized build; ninja/gyp from a local virtualenv) and supplied via `LD_LIBRARY_PATH`. (c) Bengali script: the application intentionally bundles no Bengali font (source comment cites the pending licence decision); the sandbox had no Bengali system font, so a preliminary run rendered Bengali runs as tofu boxes. The final run installed the Noto Sans Bengali variable TTF from the official `google/fonts` OFL directory into `~/.local/share/fonts`, exactly the family the application's CSS font stack names as fallback. Latin text is rendered with the app's self-hosted Geist faces in all runs. |
| Network posture | Only the npm registry and github.com were used (provisioning). No production or staging service, database, or hosted configuration was accessed or modified. |

## 5. Evidence capture matrix

19 capture slots: 18 captured, 1 recorded skip (the scroll step of `SRE-016` was not applicable — the detail route at 390×844 in the 401 state has no scrollable overflow; its viewport was still captured as-is and is recorded with that status). Full per-capture metadata — route, commit SHA, viewport, emulated preference, observed computed styles, rendered-state observations, console/page-error counts, file path, byte size, SHA-256 — is in [capture-manifest.json](evidence/phase-02-staff-route-rendered/capture-manifest.json).

| ID | Route | Theme preference | Viewport | Rendered state | Status | Screenshot | SHA-256 (prefix) |
|---|---|---|---|---|---|---|---|
| `SRE-001` | `/staff/questions` | light | 1440x900 | default unauthenticated state | captured | [sre-001-staff-questions-light-1440x900.png](evidence/phase-02-staff-route-rendered/sre-001-staff-questions-light-1440x900.png) | `918e7937ec6f…` |
| `SRE-002` | `/staff/questions` | dark | 1440x900 | default unauthenticated state | captured | [sre-002-staff-questions-dark-1440x900.png](evidence/phase-02-staff-route-rendered/sre-002-staff-questions-dark-1440x900.png) | `0b6e508a2e7c…` |
| `SRE-003` | `/staff/questions` | light | 390x844 | default unauthenticated state | captured | [sre-003-staff-questions-light-390x844.png](evidence/phase-02-staff-route-rendered/sre-003-staff-questions-light-390x844.png) | `cf1c7bde11e7…` |
| `SRE-004` | `/staff/questions` | dark | 390x844 | default unauthenticated state | captured | [sre-004-staff-questions-dark-390x844.png](evidence/phase-02-staff-route-rendered/sre-004-staff-questions-dark-390x844.png) | `b742ae409e26…` |
| `SRE-005` | `/staff/questions` | light | 320x568 | default unauthenticated state | captured | [sre-005-staff-questions-light-320x568.png](evidence/phase-02-staff-route-rendered/sre-005-staff-questions-light-320x568.png) | `3466bc2b0033…` |
| `SRE-006` | `/staff/questions` | dark | 320x568 | default unauthenticated state | captured | [sre-006-staff-questions-dark-320x568.png](evidence/phase-02-staff-route-rendered/sre-006-staff-questions-dark-320x568.png) | `9978dd292f4d…` |
| `SRE-007` | `/staff/questions` | light | 390x844 | filters disclosure open (`aria-expanded=true`) | captured | [sre-007-staff-questions-filters-open-light-390x844.png](evidence/phase-02-staff-route-rendered/sre-007-staff-questions-filters-open-light-390x844.png) | `9c6bb4de5eb7…` |
| `SRE-008` | `/staff/questions` | dark | 390x844 | filters disclosure open (`aria-expanded=true`) | captured | [sre-008-staff-questions-filters-open-dark-390x844.png](evidence/phase-02-staff-route-rendered/sre-008-staff-questions-filters-open-dark-390x844.png) | `af5c3757b742…` |
| `SRE-009` | `/staff/questions/[id]` | light | 1440x900 | default unauthenticated state | captured | [sre-009-staff-question-detail-light-1440x900.png](evidence/phase-02-staff-route-rendered/sre-009-staff-question-detail-light-1440x900.png) | `aa1aa95a67e3…` |
| `SRE-010` | `/staff/questions/[id]` | dark | 1440x900 | default unauthenticated state | captured | [sre-010-staff-question-detail-dark-1440x900.png](evidence/phase-02-staff-route-rendered/sre-010-staff-question-detail-dark-1440x900.png) | `7b99cde64cff…` |
| `SRE-011` | `/staff/questions/[id]` | light | 390x844 | default unauthenticated state | captured | [sre-011-staff-question-detail-light-390x844.png](evidence/phase-02-staff-route-rendered/sre-011-staff-question-detail-light-390x844.png) | `c5f5834f7a82…` |
| `SRE-012` | `/staff/questions/[id]` | dark | 390x844 | default unauthenticated state | captured | [sre-012-staff-question-detail-dark-390x844.png](evidence/phase-02-staff-route-rendered/sre-012-staff-question-detail-dark-390x844.png) | `4ce95b8e6b4b…` |
| `SRE-013` | `/staff/questions` | default (no emulation) | 1440x900 | browser-baseline preference recorded | captured | [sre-013-staff-questions-default-1440x900.png](evidence/phase-02-staff-route-rendered/sre-013-staff-questions-default-1440x900.png) | `1db36976237e…` |
| `SRE-014` | `/staff/questions/[id]` | light | 768x1024 | default unauthenticated state | captured | [sre-014-staff-question-detail-light-768x1024.png](evidence/phase-02-staff-route-rendered/sre-014-staff-question-detail-light-768x1024.png) | `542a0b102f3e…` |
| `SRE-015` | `/staff/questions` | light | 320x568 | scrolled 240 px under sticky header | captured | [sre-015-staff-questions-scrolled-sticky-header-light-320x568.png](evidence/phase-02-staff-route-rendered/sre-015-staff-questions-scrolled-sticky-header-light-320x568.png) | `08463ca89ea0…` |
| `SRE-016` | `/staff/questions/[id]` | light | 390x844 | scroll step not applicable — no scrollable overflow; viewport captured as-is | captured (scroll n/a) | [sre-016-staff-question-detail-scrolled-sticky-header-light-390x844.png](evidence/phase-02-staff-route-rendered/sre-016-staff-question-detail-scrolled-sticky-header-light-390x844.png) | `a1b06f6dccd1…` |
| `SRE-017` | `/staff/questions` | light | 1440x900 | print media emulated | captured | [sre-017-staff-questions-print-media-light-1440x900.png](evidence/phase-02-staff-route-rendered/sre-017-staff-questions-print-media-light-1440x900.png) | `81f880c6b026…` |
| `SRE-018` | `/staff/questions` | dark | 1440x900 | print media emulated under dark preference | captured | [sre-018-staff-questions-print-media-under-dark-preference-dark-1440x900.png](evidence/phase-02-staff-route-rendered/sre-018-staff-questions-print-media-under-dark-preference-dark-1440x900.png) | `2a99cb190ec4…` |
| `SRE-019` | `/staff/questions` | light | 1440x900 | skip link focused (first Tab press) | captured | [sre-019-staff-questions-skip-link-focus-light-1440x900.png](evidence/phase-02-staff-route-rendered/sre-019-staff-questions-skip-link-focus-light-1440x900.png) | `74c198216657…` |

Every capture waited for the client fetch lifecycle to settle (no element left in `aria-busy="true"`), for `document.fonts.ready`, and a fixed 1.2 s settle delay; the captured state is whatever genuinely rendered at that moment, including failure states.

## 6. Screenshot references and integrity

- **Directory:** [docs/design/evidence/phase-02-staff-route-rendered/](evidence/phase-02-staff-route-rendered/) — 19 PNG files plus `capture-manifest.json`. This directory is the new, task-scoped evidence location for this repository; the repository previously held no screenshot convention (its only binary design asset is `brand-mark.svg`), so the convention is established here: `docs/design/evidence/<task-slug>/` with `<evidence-id>-<slug>-<theme>-<W>x<H>.png` naming and a manifest beside the images.
- **Naming:** evidence id, screen slug, theme preference, and exact viewport dimensions, so any file can be tied to its matrix row without opening it.
- **Integrity verification performed after capture:** SHA-256 and byte length of every PNG re-hashed from disk and compared with the manifest — **19/19 match**; PNG signature (`89 50 4E 47 0D 0A 1A 0A`), `IHDR` chunk, and declared pixel dimensions verified for **19/19** files, all exactly equal to their matrix viewports.
- **Unmodified originals:** screenshots are direct browser PNG encodings of the rendered viewport. Nothing was cropped, retouched, recolored, annotated, composited, or synthesized. The only pixel differences between otherwise-identical captures (for example the two print captures) are the per-request 401 reference ids, which the application itself renders.
- **Manifest contents:** tool and browser version, environment note (font provisioning), base URL, capture timestamps (UTC and Asia/Dhaka), and per capture: evidence id, route, URL, commit SHA, timestamps, viewport, device scale factor, user agent, emulated preference, observed theme result, rendered-state observations (panel titles, `aria-expanded`, scroll applied, scroll height, horizontal-overflow flag, theme-toggle control hits, `localStorage` keys, console/page-error counts and samples), screenshot path, byte size, SHA-256.

## 7. Desktop and responsive observations (directly observed)

All statements below are observations from the captured renders and manifest measurements at the verified baseline; none is a design approval or a measurement claim.

**Desktop 1440×900 (`SRE-001`, `SRE-002`, `SRE-013`, `SRE-017`, `SRE-018`, `SRE-009`, `SRE-010`)**

- The staff shell renders as observed in the inventory: sticky header with brand mark, "ICT Atlas", "STAFF · স্টাফ" metadata and the READ-ONLY badge at the right; Canvas page host; bilingual page heading ("Question Bank প্রশ্ন ব্যাংক"); search field; an **inline expanded filter panel** (the desktop branch — no disclosure button at this width); the 401 status panel replacing the list region; the staff footer on the detail route ("ICT Atlas · staff workspace · read-only" left, "Answer keys are visible to authorized staff only" right).
- The filter panel shows three enabled enum selects (TYPE, DIFFICULTY, STATUS — each "All") and eight **disabled** taxonomy selects (EDUCATION LEVEL, SUBJECT, CHAPTER, TOPIC, BOARD, COLLEGE / INSTITUTION, EXAMINATION YEAR, TAG), each carrying the visible reason "Reference data unavailable — connect the database". This is the CTX-011 degraded state rendered, matching the fail-soft server log.
- The 401 panel renders a lock icon, the title "Staff sign-in required", the sign-in body copy, and a monospace "Reference: <uuid>" line — a live request id from the real API 401 response, distinct per capture.
- Measured: bank document scroll height 1034 px at 900 px viewport (page is scrollable); **no horizontal overflow** (`scrollWidth ≤ clientWidth`) in any capture.
- Header computed background: `rgba(255, 255, 255, 0.95)` in Light and `rgba(17, 20, 22, 0.95)` in Dark, `position: sticky` — observed computed values only; the composited appearance over scrolled content is discussed in §9 and is not measured.

**Tablet 768×1024 (`SRE-014`)**

- Detail route renders single-column: back/copy chrome row above the status panel; footer visible; no horizontal overflow.

**Mobile 390×844 (`SRE-003`, `SRE-004`, `SRE-007`, `SRE-008`, `SRE-011`, `SRE-012`, `SRE-016`)**

- The filter region collapses to a "Filters" disclosure button (closed state) — the below-`lg` branch. With the disclosure clicked (`SRE-007`, `SRE-008`), the panel opens beneath it as a two-column select grid and the button's `aria-expanded` is observed as `true`; the open panel shows the same enabled enum selects and disabled taxonomy selects with reasons.
- The detail route's back/copy chrome and status panel stack in one column; footer visible; the 401 state at this viewport has no scrollable overflow (hence the `SRE-016` scroll-step skip).

**Narrow reflow 320×568 (`SRE-005`, `SRE-006`, `SRE-015`)**

- The header hides its route metadata at this width (brand only); the bilingual heading wraps to two lines; the disclosure button, status panel and footer reflow with **no horizontal overflow** — the 320 px reflow behavior the implementation guidelines ask to be inspected is observed here for the unauthenticated state.
- With the page scrolled 240 px (`SRE-015`), the sticky header remains pinned at the top while content scrolls beneath it (§9).

**Interaction states observed**

- Focus-visible: the first Tab press moves focus to the skip link, which becomes visible (`position: absolute`, `visibility: visible`) with a 2 px outline (`SRE-019`, manifest `skipLinkFocusObservation`).
- Disclosure: `aria-expanded=true` after a real click (§7 mobile).
- No `active:`/pressed visual state, no hover delta, no selected-state capture was produced here; hover and pressed states remain unmeasured (§11, §12).

## 8. Observed theme results

`DEC-P02-09` (system preference only; no manual toggle) is preserved. The application implements themes solely through CSS media queries; this capture exercised exactly that mechanism and changed nothing about it.

| Observation | Evidence | Result |
|---|---|---|
| Light preference emulated | `SRE-001/003/005/009/011/014/019` | `matchMedia('(prefers-color-scheme: dark)').matches === false`; computed `body` background `rgb(250, 250, 250)`; root `color-scheme: light` |
| Dark preference emulated | `SRE-002/004/006/008/010/012` | `prefers-color-scheme: dark` matches; computed `body` background `rgb(9, 11, 13)`; root `color-scheme: dark` |
| Browser default, unemulated | `SRE-013` | The headless browser's baseline preference resolves to **Light**: `prefers-dark: false`, body `rgb(250, 250, 250)`. Recorded so the "system preference actually used" is explicit rather than assumed. |
| Print media, Light preference | `SRE-017` | Body background `rgb(255, 255, 255)`; root `color-scheme: light` |
| Print media under **Dark** preference | `SRE-018` | Body background still `rgb(255, 255, 255)`; root `color-scheme: light` despite `prefers-color-scheme: dark` matching — print renders theme-independent Light, as `DEC-P02-09` requires. Observed, not approved. |
| Manual toggle absence | every capture | Zero elements matching theme/dark-mode/light-mode/appearance/colour-scheme control text or labels on every captured page; `localStorage` empty on every page (no stored theme state) |

**Honesty boundaries.** Light and Dark are claimed **only** as observed results of emulated system preferences in this headless browser. No claim is made that any real user's OS preference, any other browser, or any print pipeline renders identically. No theme override, toggle, or production policy change was introduced at any point.

## 9. Nested-surface and sticky-element observations

What these renders genuinely show, versus what they cannot show:

- **Canvas page host with Surface panels above it (observed).** The bank and detail pages render panels (filter panel, status panel) as lighter/darker faces above the page canvas in both themes; the header is a translucent face (`rgba(…, 0.95)` observed computed values). The nesting relationships the inventory describes (Surface-on-Surface subquestions, Canvas-on-Surface answer-key region, aside panels) are **not visible in any capture here** because they are data-gated (§11) — they remain source-verified facts from the inventory, not rendered evidence.
- **Sticky header over scrolled content (observed, not measured).** `SRE-015` shows the header pinned at the top of the 320×568 viewport with the search field and panel scrolled beneath it. The composited face (alpha + backdrop blur over moving content) is visible in the image but **not measured**: no pixel sampling, no contrast ratio, no boundary claim is made. `GAP-15` therefore narrows to "measured composite evidence", not "does it happen".
- **Chrome adjacency (observed).** On the detail route the back link and copy control sit directly on the canvas above the status panel; the footer sits below the content; the header's READ-ONLY badge is at the header's right edge. These adjacency patterns match the inventory's CTX-003/CTX-012 descriptions at the chrome level.
- **No overlay surfaces (observed by absence).** No dialog, drawer, popover, menu, toast, or tooltip appears in any capture; the only focus-revealed overlay-like element is the skip link (`SRE-019`), consistent with `GAP-07`.
- **Skeleton/refresh states (not captured).** The Suspense fallback and client loading/refresh states were not captured: on a warm production server the fetch settled before capture, and artificially delaying the network to freeze a skeleton would misrepresent steady-state rendering. They remain unmeasured.

## 10. Direct observations versus interpretation

| Class | Examples from this capture |
|---|---|
| **Directly observed (rendered/measureable facts)** | 19 PNG files with verified SHA-256 and dimensions; HTTP 200 on both routes; computed backgrounds per theme and print; `position: sticky` header with observed alpha backgrounds; `aria-expanded=true` after click; skip-link focus geometry (absolute/visible/2 px outline); disabled taxonomy selects with visible reason text; 401 panel copy and per-request reference ids; zero theme-toggle controls; empty `localStorage`; one console error per page ("Failed to load resource: 401") and zero page errors; no horizontal overflow at any captured viewport; scroll heights. |
| **Source-code-derived explanations (not rendered evidence)** | Which component/branch renders each observed region (e.g. the disabled-select reason comes from the taxonomy-degradation branch; the panel copy comes from `StaffErrorPanel`'s 401 variant); the meaning of `aria-busy` lifecycle; the CSS mechanism (`prefers-color-scheme` media queries) behind the observed theme switch; the intent behind the font stack's Bengali fallbacks. |
| **Inferences (labeled as such)** | That the print captures' white canvas under dark preference reflects the `@media print` Light overrides in `app/globals.css` (consistent with observation, mechanism from source); that the tofu-box observation in the preliminary font-less run was caused by missing system Bengali glyphs (consistent with the app's documented no-bundled-font policy); that identical-layout captures differing only in reference ids indicate stable rendering across those runs. |
| **Unverified assumptions (explicitly not claimed)** | Appearance on provisioned user machines with different Bengali fonts or OS themes; behavior of hover/pressed/focus-visible on controls other than the skip link; keyboard traversal beyond the first Tab; any screen-reader behavior; behavior of the populated-data states; cross-browser parity beyond this Chromium build. |
| **Unavailable evidence (recorded, not fabricated)** | All data-dependent states (§11); hover/focus/pressed contrast measurements; assistive-technology audits; print of the detail route and of populated data; the E2-Dark primary-button context (`GAP-03`). |

## 11. Failed or unavailable captures and exact blockers

| Missing capture | Exact blocker | Disposition |
|---|---|---|
| Populated question list, cards, badges, pagination, active-filter chips (CTX-007/008/009) | The list API answers 401 `UNAUTHENTICATED` because no Supabase session exists (Supabase not configured) and no database exists (`DATABASE_URL` unset). Creating an account, seeding data, or stubbing the API is out of scope for this evidence task and would misrepresent the product. | **Blocked — recorded.** `GAP-02` remains open. |
| Detail body: version tabs, MCQ keyed option, CQ subquestion nesting, answer-key region, aside panels, copied state (CTX-012…CTX-018) | Same 401 blocker; the detail screen renders its error branch before any question data can load. The copied state additionally requires a successful fetch plus clipboard access. | **Blocked — recorded.** |
| Empty / filtered-empty / refresh / skeleton states (CTX-006/008/009) | Require either authorized data (above) or artificial network manipulation, which would not be genuine steady-state rendering. | **Blocked — recorded.** |
| Hover and pressed visual deltas | Not captured. A hover screenshot without a paired baseline and a measured delta would not be meaningful evidence; the ST-3 review assigns state-delta capture (with measurement) to the follow-up task. | **Not attempted — recorded.** Partial `GAP-11` progress only via the focus-visible skip-link capture. |
| Detail-route print render; populated-data print render | Bank print captured under both preferences; extending to detail/populated data requires the blocked authorized environment. | **Blocked — recorded.** |
| `SRE-016` scroll step | The detail route at 390×844 in the 401 state has no scrollable overflow (`scrollHeight ≤ innerHeight + 8`), so a scrolled capture would be a duplicate viewport shot. | **Recorded skip** (viewport captured as-is). |
| Any capture against production/staging | Explicitly out of scope; no hosted environment was accessed. | **Not attempted by design.** |

No screenshot was fabricated, substituted, or synthesized to cover any of the above.

## 12. Evidence limitations

1. **States captured are unauthenticated/degraded states only.** Everything in this package shows the staff shell and its 401/taxonomy-degraded branches. It is not evidence about populated screens.
2. **Emulated media features, not real OS settings.** `prefers-color-scheme` was set by the browser automation layer. That is the mechanism the app reads, but it is not a physical OS preference on a physical device.
3. **One browser, one version.** HeadlessChrome/158.0.8127.0 on Linux x86_64. No cross-browser or cross-OS claim is made.
4. **Viewport screenshots, fixed settle delay.** Captures show the viewport (not full-page documents); the scroll capture uses a fixed 240 px offset. Timing-dependent states (skeletons, refresh pulse) were deliberately not frozen by manipulating the network.
5. **No measurement claims.** No pixel measurements, contrast ratios, WCAG conformance, focus-ring geometry audits, keyboard-only traversal beyond the first Tab, zoom/reflow audits, or screen-reader runs are claimed. The observed computed styles are DOM measurements for recording theme/state facts, not design verification.
6. **Font environment.** Final captures use Noto Sans Bengali (variable) provisioned for the run plus the app's self-hosted Geist faces. A machine without any Bengali font renders Bengali runs as tofu boxes — observed in a preliminary run before provisioning. Other machines may substitute different Bengali faces, changing glyph shapes but not the layout facts recorded here.
7. **Per-request noise.** Each capture renders a different 401 reference id; two otherwise-identical captures will differ in those pixels. This is application-rendered content, not capture instability.
8. **Environment provisioning disclosed in §4** (Prisma generation workaround, source-built NSS/NSPR, font installation, out-of-repo capture tooling). None of it modified the repository, the product, or its policy; the repository diff contains only this document and the evidence artifacts.
9. **Baseline environment note carried forward:** the inventory §11.6 recorded that `npm run typecheck` could not resolve the generated Prisma client and that `db:generate` could not download engines. In this environment both were worked around as disclosed; typecheck now passes. That is an environment difference, not a product change.

## 13. Updated evidence-gap register (statuses only — no owner decision changed)

Owner decisions and track statuses are preserved exactly as of the verified baseline: `E2`, `E2-Dark`, `E2-Light`, `E3`–`E7` remain `OPEN`; `E2-D-01` remains `DECIDED (method only)`; `E2-D-02`…`E2-D-07` remain `OPEN`; `E1` remains `COMPLETE-SCOPED`; `DEC-P02-01` remains `OPEN`; `DEC-P02-02` remains `OPEN`/`BLOCKED`; `DEC-P02-09` remains `OWNER-APPROVED` and untouched; `DEC-P02-10` remains `OWNER-AUTHORIZED` (direction only). The register below updates **evidence status only**.

| Gap | Status after this capture | What changed / what did not |
|---|---|---|
| `GAP-01` browser-rendered staff route captures | **PARTIALLY ADDRESSED** | Rendered captures now exist for both staff routes in Light/Dark at four viewports, plus print media, focus-visible, disclosure-open and scrolled states. Populated/data states still absent. |
| `GAP-02` authorized staff UI against real API/identity/DB | **OPEN — unchanged** | The 401 path was observed end-to-end from a real browser through the real route handler; no authorized session or database was exercised. |
| `GAP-03` primary-action/CTA context | **OPEN — unchanged, still blocking** | No primary CTA was invented or captured; the E2-Dark primary-button mapping stays blocked. |
| `GAP-04` auth screens | **NOT FOUND — unchanged** | The 401 panel's missing sign-in destination remains as described; no auth surface was captured or created. |
| `GAP-05` student/examination/admin screens | **NOT FOUND — unchanged** | Not implemented; not captured; not invented. |
| `GAP-06` AI Tutor local-dark | **NOT FOUND — unchanged** | Unchanged. |
| `GAP-07` overlay contexts | **NOT FOUND — unchanged** | Observed absence of overlays in renders is consistent with the source finding; no overlay evidence created. |
| `GAP-08` custom route-level fallback UI | **NOT FOUND — unchanged** | Unchanged. |
| `GAP-09` staff Light/Dark + responsive visual matrix | **PARTIALLY ADDRESSED** | Light/Dark at 320/390/768/1440 captured for the unauthenticated state, including 320 px reflow and Bengali wrapping. Populated-data matrix and long-Bengali-content cases still missing. |
| `GAP-10` staff print rendering | **PARTIALLY ADDRESSED** | Bank print captured under both preferences; theme-independent Light canvas observed. Detail print and populated print still missing. |
| `GAP-11` rendered hover/focus/active/disabled contrast, keyboard, AT | **PARTIALLY ADDRESSED** | Focus-visible skip-link geometry captured; no-toggle observation recorded. Hover/pressed deltas, contrast measurements, keyboard traversal and AT audits still missing. No WCAG claim made. |
| `GAP-12` end-to-end taxonomy failure path | **PARTIALLY OBSERVED** | The degraded taxonomy UI rendered from a real fail-soft server path (logged `EnvValidationError`); a true database-failure injection was not performed. |
| `GAP-13` rich-block/data-empty fixture coverage | **OPEN — unchanged** | No populated content rendered; nothing exercised. |
| `GAP-14` list-vs-detail 404 copy role | **OPEN — unchanged** | Not a surface question; untouched. |
| `GAP-15` scrolled-under sticky-header composite | **PARTIALLY ADDRESSED** | A scrolled-under capture exists (`SRE-015`); the composite face remains unmeasured, so measurement is still required before any E3/E4/E7 use. |

## 14. Recommended next evidence task

**Recommended task (single, focused): "Authorized staff data-state capture + state-delta measurement."** Prerequisite: an owner-approved environment supplying a Supabase auth project and a database (development-grade is sufficient), or an explicitly owner-authorized fixture path. Scope, in order:

1. Capture the populated bank and detail states listed in §11 (list, cards, badges, pagination, chips, empty/filtered-empty, refresh, detail body, version tabs selected/unselected, MCQ keyed option, CQ nesting, answer-key region, aside panels, copied state) in both themes at the four viewports — completes `GAP-01`, `GAP-09`, most of `GAP-13`.
2. Capture paired baseline/hover and focus-visible states per the review's §6.1 host census and **measure** the deltas and adjacent-face values (this is where E3/E4/E7 prerequisites become measurable) — completes the state portion of `GAP-11`.
3. Keyboard-only traversal and a screen-reader pass over both routes, including the version tablist — completes `GAP-11` accessibility evidence. **No WCAG claim until this exists.**
4. Measure the scrolled-under sticky-header composite from rendered pixels in both themes — completes `GAP-15`.
5. Detail-route and populated-data print renders — completes `GAP-10`.

Sequencing notes: this task does **not** unblock the E2-Dark primary-button mapping (`GAP-03` needs a real action-primary context or an owner-supplied one — a separate product decision); student/examination/AI Tutor/auth/overlay contexts stay `NOT FOUND` until implemented; `E2-D-02` hover-literal reconciliation remains a separate owner decision, and the next capture task should record observed hover faces without selecting values.

## 15. Validation performed for this task

| Check | Command / method | Result |
|---|---|---|
| Baseline and PR verification | `git fetch origin main --prune`; `git rev-parse origin/main`; `git merge-base --is-ancestor`; `gh pr view 55 …` | §2 table — all match; no discrepancy |
| Dependency install | `npm ci` | 618 packages, exit 0 (peer-dependency warnings only, pre-existing) |
| Prisma client generation | `npm run db:generate` (with disclosed `PRISMA_SCHEMA_ENGINE_BINARY` workaround) | Generated to `lib/generated/prisma` (git-ignored) |
| Production build | `npm run build` | Success; route table lists `/staff/questions` and `/staff/questions/[id]` as dynamic |
| Serve + reachability | `npm run start -- -H 0.0.0.0 -p 3000`; `curl` both routes | HTTP 200 on both before capture |
| Capture run | `capture.mjs` (out-of-repo tooling) | 19/19 slots completed (18 captures + 1 recorded scroll-skip) |
| Screenshot integrity | SHA-256 + byte length re-hash vs manifest; PNG signature/IHDR/dimension parse | 19/19 match; dimensions exactly as declared |
| Typecheck | `npm run typecheck` | Pass (exit 0) |
| Lint | `npm run lint` | Pass (exit 0) |
| Documentation formatting | `npx prettier --check` | `docs` is listed in `.prettierignore`, so Markdown is outside Prettier's scope by repository convention; this document's style matches the neighbouring Phase 02 documents |
| Link/path validation | every relative link in this document resolved against the filesystem | All resolve (verified after writing) |
| Git hygiene | `git status`, `git diff --stat` | Only `docs/design/phase-02-staff-route-rendered-evidence.md` and `docs/design/evidence/phase-02-staff-route-rendered/` are added; no generated caches, browser profiles, credentials, or unrelated files |
| CI checks | repository workflow inspection | The only PR-triggered workflow (`phase03-application-build-e2e.yml`) is path-filtered to application paths; a docs/evidence-only change triggers **no** CI job. Reported honestly: there is no green CI run to cite for this PR. |

## 16. Governance and non-authorization statement

This document and its evidence artifacts are **documentation and evidence only**. They:

- change the status of **no** decision or evidence item and close **no** track (`E2` and all children remain `OPEN`; this capture does not complete `E2`, `E2-Dark`, `E2-Light`, `E3`, `E4`, `E5`, `E6`, or `E7`);
- select, approve, or invent **nothing**: no hover value, no carrier, no token, no CTA, no screen, no theme override, no toggle;
- modify **no** production code, CSS, token file, component, test, workflow, branch protection, CI configuration, database, migration, security policy, authentication, or deployment;
- access **no** production or staging data, service, or hosted configuration;
- claim **no** WCAG conformance, measured visual result, cross-browser behavior, or accessibility completion;
- grant **no** production approval or implementation authorization to anyone.

**No production implementation or deployment occurred in the preparation of this evidence package.**

---

*End of evidence document. Screenshot originals are stored unmodified beside this document; any re-verification should re-hash them against `capture-manifest.json` rather than editing them.*