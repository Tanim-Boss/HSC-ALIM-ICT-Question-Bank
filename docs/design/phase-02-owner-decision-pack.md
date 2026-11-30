# ICT Atlas — Phase 02 Owner Decision & Design Approval Pack

- **Date:** 2026-11-30
- **Repository:** `Tanim-Boss/HSC-ALIM-ICT-Question-Bank`
- **Baseline (revision 1):** `origin/main` @ `dd15ace9c98a40ac04db3d317a6ba0701df4c174` (merge of PR #37, *Fix theme resolution to follow system preference*)
- **Branch (revision 1):** `arena/cd130aab-hsc-alim-ict-question-bank`
- **Baseline (revision 2):** `origin/main` @ `557d604e111a7b10e5cc8d73f185246b348efd70` (merge of PR #38, *Phase 02 Owner Decision & Design Approval Pack*)
- **Branch (revision 2):** `arena/073eafde-hsc-alim-ict-question-bank`
- **Baseline (revision 3):** `origin/main` @ `dd4a7d422582359d2f87fb9d2018eba5d24f59e5` (merge of PR #39, *docs(design): record owner-approved theme policy as DEC-P02-09*)
- **Branch (revision 3):** `arena/0ba677fb-hsc-alim-ict-question-bank`
- **Status:** **`DEC-P02-09` (Theme Policy) `OWNER-APPROVED`; ALL OTHER 8 DECISIONS `OPEN` — NO IMPLEMENTATION AUTHORIZED**

> **Purpose.** The Phase 02 Core Component Foundation Gate returned **BLOCKED**. This pack consolidates the minimum owner decisions required to unblock reusable Core Component implementation (`components/ui/`) without guessing, fabricating approvals, or delegating design authority to AI. **Recommendations below are proposals, not approvals.** Every decision remains `OPEN` until explicitly signed off by the project owner. The single exception is `DEC-P02-09`, which the owner explicitly approved on 2026-11-30; it authorizes no implementation and closes no other decision.
>
> **Status vocabulary:** `OPEN` = not approved, implementation must not assume an answer. `OWNER-APPROVED` = explicitly signed off by the project owner and recorded here with date and scope.

---

## 1. Verified Baseline Summary

- **`main` & PR #37 (`dd15ace9c98a40ac04db3d317a6ba0701df4c174`):** `app/globals.css`, `tailwind.config.ts` (`darkMode: 'media'`), and `app/layout.tsx` implement `README.md` §17.2 CSS-first `prefers-color-scheme` Light/Dark/print theming with zero manual toggle and zero stored theme state.
- **Design specifications (`docs/design/`):** `design-system.md`, `tokens.json`, `component-architecture.md`, `implementation-guidelines.md`, `typography.md`, and `brand-mark.svg` are explicitly marked as **proposals for review** (`design-system.md` §1, §7), not approved deliverables.
- **Existing components:** `components/ui/.gitkeep` is empty (zero shared UI primitives). `components/brand-mark.tsx`, `components/question/content-renderer.tsx` (`RichBlocks`), and 10 feature-scoped Phase 04H staff read components (`components/staff-questions/*`) exist.
- **Hard code/token blocker:** `tokens.json` and `app/globals.css` preserve a `BLOCKED (do not ship)` marker on the Dark Primary Button foreground (`Ink` `#F2F4F5` on `Teal` `#55B8A5` = **2.17:1**, failing WCAG 2.2 AA).
- **Revision 2 baseline (`557d604`, merge of PR #38):** PR #37's theme implementation is unchanged and remains the only theme mechanism in the application. No `components/theme-toggle.tsx`, no `ThemeToggle` import, no `themeInitScript`, and no stored theme key exists in `app/`, `components/`, `lib/` or `server/`; `tests/unit/token-parity.test.ts`, `tests/unit/system-theme.test.tsx` and `tests/e2e/smoke.spec.ts` assert their continued absence. This observation is recorded as evidence for `DEC-P02-09`; it is not an approval of any other decision.
- **Supporting detailed briefs:**
  - [Foundations, Brand & Dark Primary Button Contrast Brief](phase-02-contrast-and-foundations-brief.md)
  - [Core Components, Figma Gate & Open Decisions Brief](phase-02-components-and-open-decisions-brief.md)
  - [Typography Licensing & WCAG 2.2 AA Accessibility Brief](phase-02-typography-and-accessibility-brief.md)
  - [DEC-P02-02 Dark Primary Button Contrast — Owner Decision Brief](phase-02-dec-p02-02-dark-primary-button-contrast-decision-brief.md) (revision 3; decision preparation only — `DEC-P02-02` remains `OPEN`/`BLOCKED`; no approval recorded)

---

## 2. Priority Grouping (What Actually Blocks Phase 02)

### Closed — Owner Decision Recorded (Not Blocking, Not Part of the Original Triage)

| Decision | Topic | Status | Recorded |
|---|---|---|---|
| `DEC-P02-09` | Theme policy — system/browser colour-scheme preference only, no manual Light/Dark toggle | `OWNER-APPROVED` | 2026-11-30 ([record](#dec-p02-09--theme-policy-system-preference-only-no-manual-toggle-owner-approved)) |

`DEC-P02-09` was added in revision 2 after the owner approved the theme policy. It was never a Group A, B or C blocker, and recording it changes the status of **no** other decision — in particular `DEC-P02-01` (Foundations, which still needs sign-off for `design-system.md`, `tokens.json` and `brand-mark.svg`) and `DEC-P02-02` (Dark Primary Button contrast, still `BLOCKED`) remain `OPEN`.

### Group A — Required Before Any Phase 02 Implementation

Resolving these **7 decisions** unblocks pure shared UI primitives (Buttons, Inputs, Navigation chrome, Cards, Badges, Overlays/Feedback):

1. **`DEC-P02-02` — Dark Primary Button Contrast Fix** *(Hard WCAG AA blocker in `tokens.json` & `app/globals.css`)*
2. **`DEC-P02-01` — Foundations & Brand Approval** (`design-system.md`, `tokens.json`, `brand-mark.svg`)
3. **`DEC-P02-03` / `OD-31` (Primitives part) — Core Component Architecture** (custom React + Tailwind vs authorized primitive library)
4. **`DEC-P02-04` — Figma Pages 00–02 Approval Gate** (require Figma frames vs approve written specs + code specimen gate)
5. **`DEC-P02-05` — Core Component Inventory Boundary (Groups A–E Tier 1)**
6. **`DEC-P02-07` / `OD-25` — Bengali Font Licensing & Stack Policy** (system stack + OFL-1.1 Noto Sans Bengali vs SolaimanLipi clearance)
7. **`DEC-P02-08` / `OD-26` (UI subset) — Measurable WCAG 2.2 AA & Verification Gate**

### Group B — Required Only Before Specific Components

Do **not** block Groups A–E primitives on these; resolve each before building the named component:

| Decision | Components Blocked | Unblocked Until Needed |
|---|---|---|
| **`OD-07`** | `LanguageToggle` (if approved), localized `Sidebar` / `Topbar` / `CommandPalette` copy | English-first/bilingual structural primitives can proceed |
| **`OD-31` (Chart library)** | `Stat` trend charts, `BarChart`, `LineChart` (Group D analytics) | Buttons, forms, tables, cards, dialogs proceed |
| **`OD-33`** | Rich-text editor (`Tiptap`) & inline authoring affordances | Plain `Textarea`, `TextInput`, read-only `RichBlocks` proceed |
| **`OD-19`** | `FileUpload`, live `Image / Diagram Container` asset URLs | Placeholder asset notices & non-upload controls proceed |
| **`OD-13`** | `CQQuestionContainer` student answer input & self-assessment UI | Read-only CQ display & MCQ UI proceed |
| **`OD-14`** | `AnswerOption` review correctness states & `ExplanationPanel` key/rubric reveal | Active-exam key-free `AnswerOption` & `RichBlocks` proceed |

### Group C — Safely Deferred Beyond Phase 02 Core Components

These affect examination engine, database schema, AI Tutor, Paper Studio, or production deployment—not reusable Core Components:

- `OD-01` (CQ assessment workflow), `OD-02` (PDF worker host), `OD-03` (exam expiry/auto-submit), `OD-04` (guest practice), `OD-05` (AI-generated draft questions), `OD-06` (rate-limit store), `OD-08`–`OD-12` (schema/snapshots/grace/idempotency), `OD-15` (session TTL), `OD-16` (non-QB RBAC/RLS), `OD-17` (non-04G endpoints), `OD-20`–`OD-24` (privacy/scoring/SLOs/releases/AI-CQ conflict), `OD-27`–`OD-30`, `OD-32` (search/sampling), and Figma pages `03`–`10` (product screens).

---

## 3. Recommended Decision Order

1. **`DEC-P02-02` (Dark Primary Button Contrast)** — resolves the only hard technical WCAG AA failure in existing code/tokens.
2. **`DEC-P02-01` (Foundations & Brand Mark)** — locks `design-system.md`, `tokens.json`, and `brand-mark.svg` (or requests mark edits).
3. **`DEC-P02-07` / `OD-25` (Typography & Font Licensing)** — clears legal font-bundling rules so Phase 02 never ships unverified binaries.
4. **`DEC-P02-03` / `OD-31` (Component Architecture)** — decides whether `components/ui/` stays zero-dependency React + Tailwind or adopts an approved primitive/accessibility library.
5. **`DEC-P02-04` (Figma Pages 00–02 Gate)** — confirms whether Figma deliverables `00`–`02` must be signed off before code or whether written contracts + code specimen review suffices.
6. **`DEC-P02-05` & `DEC-P02-08` (Component Tier 1 Boundary + WCAG 2.2 AA Gate)** — authorizes building Group A–E Tier 1 components with enforceable test criteria.
7. **Group B ODs (`OD-07`, `OD-31` charts, `OD-33`, `OD-19`, `OD-13`, `OD-14`)** — resolved incrementally before each dependent component or Phase 04–08 feature slice.

---

## 4. Master Decision Index & Decision Records

| ID | Topic | Priority | Status | Recommended Option | Detailed Brief |
|---|---|---|---|---|---|
| `DEC-P02-01` | Foundations & Brand (`design-system.md`, `tokens.json`, `brand-mark.svg`) | Group A | `OPEN` | Approve Foundations + `brand-mark.svg` v1 contingent on `DEC-P02-02` | [Contrast & Foundations](phase-02-contrast-and-foundations-brief.md#1-foundations-and-brand-approval-dec-p02-01) |
| `DEC-P02-02` | Dark Primary Button Contrast (`Ink` on `Teal` 2.17:1) | Group A | `OPEN` | Option A: Dark `Canvas` (`#090B0D`) on Dark `Teal` (`#55B8A5`) = **8.25:1** | [Contrast & Foundations](phase-02-contrast-and-foundations-brief.md#2-dark-primary-button-contrast-dec-p02-02) · [Decision Brief](phase-02-dec-p02-02-dark-primary-button-contrast-decision-brief.md) |
| `DEC-P02-03` | Core Component Architecture (`OD-31` primitives) | Group A | `OPEN` | Option A: Custom React + Tailwind (`components/ui/`) first; defer external libs | [Components & ODs](phase-02-components-and-open-decisions-brief.md#1-core-component-architecture-dec-p02-03--od-31) |
| `DEC-P02-04` | Figma Pages `00`–`02` Approval Gate | Group A | `OPEN` | Option B: Written spec + interactive code specimen review (or Option A: strict Figma first) | [Components & ODs](phase-02-components-and-open-decisions-brief.md#2-figma-approval-gate-dec-p02-04) |
| `DEC-P02-05` | Component Inventory Scope (Groups A–F) | Group A | `OPEN` | Option A: Authorize Tier 1 (Groups A–E core); gate Group F & charts on Group B ODs | [Components & ODs](phase-02-components-and-open-decisions-brief.md#3-component-inventory-scope-groups-af--dec-p02-05) |
| `DEC-P02-06` | Open Decisions (`OD-07, 13, 14, 19, 25, 26, 31, 33`) | Mixed (A/B) | `OPEN` | Resolve `OD-25`, `OD-26` (UI), `OD-31` (primitives) now; gate `OD-07/13/14/19/33` | [Components & ODs](phase-02-components-and-open-decisions-brief.md#4-open-decisions-matrix-od-07-od-13-od-14-od-19-od-25-od-26-od-31-od-33) |
| `DEC-P02-07` | Typography & SolaimanLipi Licence (`OD-25`) | Group A | `OPEN` | Option A: System-installed SolaimanLipi + self-hosted `OFL-1.1` `Noto Sans Bengali` | [Typography & A11y](phase-02-typography-and-accessibility-brief.md#1-typography-and-font-licensing-dec-p02-07--od-25) |
| `DEC-P02-08` | WCAG 2.2 AA & Verification Gate (`OD-26` UI) | Group A | `OPEN` | Option A: Enforce automated (axe/token/Playwright) + manual checklist per component | [Typography & A11y](phase-02-typography-and-accessibility-brief.md#2-accessibility--verification-gate-dec-p02-08) |
| `DEC-P02-09` | Theme Policy — system preference only, no manual Light/Dark toggle | Closed | **`OWNER-APPROVED`** (2026-11-30) | As approved: follow `prefers-color-scheme`; no toggle, no override, no persistence; print/PDF theme-independent | [Decision record](#dec-p02-09--theme-policy-system-preference-only-no-manual-toggle-owner-approved) |

---

### `DEC-P02-01` — Foundations and Brand Approval (`OPEN`)

- **Exact question:** Do you approve `docs/design/design-system.md`, `docs/design/tokens.json` (subject to `DEC-P02-02`), and `docs/design/brand-mark.svg` (The Atlas Grid monogram + `ICT Atlas` Geist Sans lockup) as the locked Phase 02 Foundations baseline?
- **Recommended option & reasoning:** **Option A — Approve Foundations and `brand-mark.svg` v1** (contingent on `DEC-P02-02`). All Light/Dark tokens except the dark primary button foreground are contrast-checked and already parity-tested in `tests/unit/token-parity.test.ts`; the monogram uses `currentColor` and works in both themes and print without gradients or mascots.
- **Alternative options:**
  - **Option B:** Approve `design-system.md` and `tokens.json` (with `DEC-P02-02`), but keep `brand-mark.svg` in draft for a later visual revision.
  - **Option C:** Reject or revise specific tokens/radii/surfaces before approving Foundations.
- **Consequences:** Option A unlocks `tokens.json` as the single source of truth for `components/ui/`. Option B allows non-brand UI primitives to proceed while branding stays provisional. Option C requires re-checking `app/globals.css`, `tailwind.config.ts`, and `tests/unit/token-parity.test.ts`.
- **Required owner response:** State `APPROVE Option A (with DEC-P02-02)`, `APPROVE Option B`, or list required edits under `Option C`.
- **Downstream files affected:** `docs/design/design-system.md`, `docs/design/tokens.json`, `docs/design/brand-mark.svg`, `components/brand-mark.tsx`.

### `DEC-P02-02` — Dark Primary Button Contrast Resolution (`OPEN`)

- **Exact question:** `README.md` §17.8 places Dark `Ink` (`#F2F4F5`) on Dark `Teal` (`#55B8A5`) for primary buttons, yielding **2.17:1** (fails WCAG 2.2 AA 4.5:1 normal text and 3.0:1 large text). Which compliant token mapping should replace it?
- **Recommended option & reasoning:** **Option A — Dark `Canvas` (`#090B0D`) on Dark `Teal` (`#55B8A5`) = 8.25:1.** Uses an existing locked palette token, requires zero new hex values, matches `action.destructive` (`#090B0D` on `#E0877F` in `tokens.json`), and keeps `Teal` `#55B8A5` consistent across focus rings, active nav, and primary fills.
- **Alternative options:**
  - **Option B:** Dark `Surface` (`#111416`) on Dark `Teal` (`#55B8A5`) = **7.74:1** (or Light `Ink` `#17191B` on `#55B8A5` = **7.37:1**).
  - **Option C:** Dark `Ink` (`#F2F4F5`) on Light `Teal` (`#16766B`) = **4.96:1** (or `#FFFFFF` on `#16766B` = **5.47:1**), keeping white-like text on dark teal at the cost of splitting Dark `Teal` across surfaces.
- **Consequences:** Resolves the `BLOCKED (do not ship)` marker in `tokens.json` and `app/globals.css`, unblocking `Primary Button` and all primary CTAs in Dark mode. See [Contrast & Foundations Brief](phase-02-contrast-and-foundations-brief.md#2-dark-primary-button-contrast-dec-p02-02) for exact diffs.
- **Required owner response:** Select `Option A`, `Option B`, or `Option C`.
- **Downstream files affected:** `README.md` §17.2 / §17.8, `docs/design/design-system.md` §2, `docs/design/tokens.json`, `docs/design/implementation-guidelines.md` §2, `app/globals.css`, future `components/ui/button.tsx`, `tests/unit/token-parity.test.ts`.
- **Decision brief (revision 3, 2026-11-30):** [DEC-P02-02 Dark Primary Button Contrast — Owner Decision Brief](phase-02-dec-p02-02-dark-primary-button-contrast-decision-brief.md) — verifies live `main` (`dd4a7d4`, PR #39 merged), recomputes every documented contrast figure (decision-critical pairs confirmed exactly; two ancillary precedent figures corrected to **7.45:1** and **13.52:1**), separates normal-text from non-text (SC 1.4.11) results, analyzes all options across appearance/hover/active/disabled/focus/icon/token-consistency/global-change risk, and carries a dedicated owner-selection area. **`DEC-P02-02` remains `OPEN`/`BLOCKED`; the `BLOCKED (do not ship)` markers in `tokens.json` and `app/globals.css` are untouched; no option is `OWNER-APPROVED`.**

### `DEC-P02-03` — Core Component Architecture & Primitive Strategy (`OD-31`, `OPEN`)

- **Exact question:** Should Phase 02 Core Components be built as **zero-external-UI-dependency custom React + Tailwind primitives**, or should an external headless UI / `shadcn/ui` primitive layer be authorized (and if so, which)?
- **Recommended option & reasoning:** **Option A — Pure Custom React + Tailwind for Tier 1 (Buttons, Inputs, Badges, Cards, Alerts, Tables, Skeletons, Pagination, Breadcrumbs); re-evaluate headless primitives only for complex focus-managed overlays (`Dialog`, `Drawer`, `DropdownMenu`, `Popover`, `CommandPalette`) if needed.** Keeps bundle weight minimal for Bangladesh mobile 3G budgets (`README.md` §1.2 C5, §13 200 KB gzipped exam-route target), avoids unapproved dependencies, and preserves 100% control over `tokens.json` semantics.
- **Alternative options:**
  - **Option B:** Authorize `shadcn/ui` (Radix UI primitives styled with `tokens.json`) for all interactive overlays/menus/dialogs (`Dialog`, `Select`, `Popover`, `DropdownMenu`, `Command`).
  - **Option C:** Custom React + Tailwind for **all** Phase 02 components including overlays (native `<dialog>`, roving-tabindex hooks, custom listbox/combobox), zero headless UI packages.
- **Consequences:** Option A/C preserve zero UI framework lock-in and minimal JS bundle size, but Option C places focus-trap, ARIA, and portal maintenance on our codebase (`Dialog`, `Popover`, `CommandPalette`). Option B accelerates WAI-ARIA overlay compliance at the cost of adding `@radix-ui/*` / `cmdk` dependencies (~10–25 KB gzipped per route used) and wrapping them strictly in semantic tokens.
- **Required owner response:** Select `Option A`, `Option B (specify approved packages)`, or `Option C`. Also state whether chart library selection (`OD-31` Part 2) remains deferred to Group B.
- **Downstream files affected:** `package.json`, `docs/architecture/technology-decisions.md` (`OD-31`), `docs/design/implementation-guidelines.md` §4, `components/ui/*`.

### `DEC-P02-04` — Figma Pages 00–02 Approval Gate (`OPEN`)

- **Exact question:** Must the external Figma file (`ICT Atlas — Design System & Product`, pages `00 Cover & Brand Identity`, `01 Foundations`, `02 Components`) be completed and owner-approved before any React code is written in `components/ui/`, or can written specifications plus an interactive code specimen substitute for Figma?
- **Recommended option & reasoning:** **Option B — Approve written specs (`docs/design/*`) + an owner-reviewed interactive component specimen in code (`app/` specimen) as the Phase 02 gate**, while keeping Figma pages `00`–`02` synchronized as a design artifact rather than a hard coding blocker. Note: `README.md` §17.15 acknowledges Figma access may be unavailable and designates §17 as the binding specification over frames.
- **Alternative options:**
  - **Option A (Strict `README.md` §17.18 gate):** Block all React component coding until Figma pages `00`, `01`, and `02` are built, exported/linked with review evidence, and approved by the owner.
- **Consequences:** Option A enforces visual review in Figma before code, delaying Phase 02 coding until Figma artifacts exist and are audited. Option B unblocks Phase 02 React primitives immediately once Group A technical decisions close, using Playwright/browser Light & Dark visual review on the specimen instead of Figma screenshots.
- **Required owner response:** Select `Option A (require Figma 00–02 first)` or `Option B (approve written spec + interactive specimen review)`.
- **Downstream files affected:** `README.md` §17.18, `docs/design/design-system.md` §6–§7, `docs/design/implementation-guidelines.md` §6, `docs/development/roadmap.md`.

### `DEC-P02-05` — Core Component Inventory Boundary: Groups A–F (`OPEN`)

- **Exact question:** Should Phase 02 authorize **Tier 1 (Groups A–E domain-agnostic primitives)** now while holding **Group F (Academic/Question primitives)** and **Group D charts** until their dependent ODs resolve?
- **Recommended option & reasoning:** **Option A — Two-tier phased boundary.** Authorize Tier 1 (`Button`, `IconButton`, `ButtonGroup`, `TextInput`, `SearchInput`, `Textarea`, `Select`, `Checkbox`, `Radio`, `Switch`, `FormLabel`, `HelperText`, `ValidationMessage`, `ApplicationHeader`, `Sidebar`, `Breadcrumb`, `Tabs`, `Pagination`, `MobileNavigation`, `Card`, `Badge`, `StatusIndicator`, `Avatar`, `Tooltip`, `Table`, `EmptyState`, `Skeleton`, `ProgressIndicator`, `Dialog`, `ConfirmationDialog`, `Drawer`, `Toast`, `Alert`, `DropdownMenu`, `Popover`, `CommandPalette` shell) immediately once Group A closes. Keep Group F (`MCQQuestionContainer`, `CQQuestionContainer`, `AnswerOption`, `ExplanationPanel`, KaTeX/Shiki upgrades) and Group D charts gated on Group B ODs.
- **Alternative options:**
  - **Option B:** Hold **all** of Phase 02 until every Group B OD (`OD-07`, `OD-13`, `OD-14`, `OD-19`, `OD-31`, `OD-33`) is resolved.
  - **Option C:** Narrow Phase 02 further to strictly Groups A, B, D (non-chart), and E—deferring `Sidebar`, `CommandPalette`, and `MobileNavigation` until student/admin IA screens begin.
- **Consequences:** Option A avoids blocking core UI infrastructure on unrelated domain rules while preventing premature invention of exam/CQ/answer-key UI contracts.
- **Required owner response:** Select `Option A`, `Option B`, or `Option C`.
- **Downstream files affected:** `docs/design/component-architecture.md`, `components/ui/*`, `components/question/*`.

### `DEC-P02-06` — Open Decisions Triage (`OD-07, 13, 14, 19, 25, 26, 31, 33`) (`OPEN`)

- **Exact question:** Confirm the classification and resolution owners for the eight Open Decisions touching Phase 02 UI/UX (`OD-25`, `OD-26`, `OD-31` in Group A; `OD-07`, `OD-13`, `OD-14`, `OD-19`, `OD-33` in Group B), or supply explicit owner decisions for any of them now.
- **Recommended option & reasoning:** **Option A — Resolve `OD-25`, `OD-26` (UI checks), and `OD-31` (primitives) immediately in Group A; keep `OD-07`, `OD-13`, `OD-14`, `OD-19`, `OD-31` (charts), and `OD-33` in Group B.** Prevents unnecessary global deadlock while preserving domain boundaries.
- **Alternative options:** **Option B — Resolve one or more Group B ODs now** alongside Group A using the choices documented in [Components & Open Decisions Brief](phase-02-components-and-open-decisions-brief.md#4-open-decisions-matrix-od-07-od-13-od-14-od-19-od-25-od-26-od-31-od-33).
- **Consequences:** Each unresolved Group B OD blocks only its specific dependent components, never the shared design-system primitives.
- **Required owner response:** Confirm Group A/B triage (`Option A`) and provide answers for any Group B ODs you choose to close now.
- **Downstream files affected:** `docs/architecture/technology-decisions.md`, `docs/design/design-system.md`, `docs/design/component-architecture.md`.

### `DEC-P02-07` — Typography & SolaimanLipi Licence Resolution (`OD-25`, `OPEN`)

- **Exact question:** Authoritative upstream licence evidence for **SolaimanLipi** is conflicting across third-party mirrors (some distribute it under **GNU GPL v2**, others claim **SIL OFL 1.0/1.1**, with no verified primary Ekushey upstream license file). How should Phase 02 handle Bengali font delivery?
- **Recommended option & reasoning:** **Option A — Keep `SolaimanLipi` as a system/local-installed font name first in the CSS stack without bundling its binaries, and self-host verified `OFL-1.1` `Noto Sans Bengali` (`@fontsource/noto-sans-bengali` or Google Fonts `notofonts/bengali`) as the guaranteed webfont.** Ensures zero copyright/GPL-copyleft exposure, guarantees non-tofu rendering across Android/Linux/macOS/Windows via an `OFL-1.1`-verified font, and still honours `SolaimanLipi` when present on user systems.
- **Alternative options:**
  - **Option B:** Replace `SolaimanLipi` in the web stack entirely with verified `OFL-1.1` libre Bengali fonts (**Noto Sans Bengali**, **Hind Siliguri**, or **Anek Bangla**).
  - **Option C:** Obtain written primary-source Ekushey licence/redistribution clearance for `SolaimanLipi` (confirming OFL-1.1 or commercial-safe embedding, not copyleft GPL v2) before bundling `SolaimanLipi` binaries.
- **Consequences:** Option A/B immediately unblock `OD-25` legally and allow automated Playwright conjunct/320 px shaping tests (`docs/design/typography.md` fixture) to run deterministically in CI. Option C delays self-hosted SolaimanLipi bundling until legal provenance is documented.
- **Required owner response:** Select `Option A`, `Option B (name preferred OFL-1.1 face)`, or `Option C`.
- **Downstream files affected:** `README.md` §§4.5, 17.3, `docs/design/typography.md`, `docs/design/tokens.json`, `app/globals.css`, `app/layout.tsx`, `tailwind.config.ts`, `package.json` (if `@fontsource/noto-sans-bengali` is added later).

### `DEC-P02-08` — Accessibility & Verification Gate (`OD-26` UI subset, `OPEN`)

- **Exact question:** Do you approve the measurable WCAG 2.2 AA acceptance criteria and dual automated + manual verification gate in [Typography & Accessibility Brief](phase-02-typography-and-accessibility-brief.md#2-accessibility--verification-gate-dec-p02-08) as the mandatory definition of done for every Phase 02 Core Component?
- **Recommended option & reasoning:** **Option A — Approve the automated + manual verification gate** (Vitest + RTL + `axe-core` per component, token contrast parity script, Playwright Chromium Light/Dark/`@media print`/320 px/reduced-motion/keyboard checks, plus manual screen-reader & 200% zoom checklist). Turns `README.md` §17.12 and §17.17 from prose into enforceable pass/fail criteria.
- **Alternative options:**
  - **Option B:** Automated unit/axe + Playwright checks only; defer manual AT/screen-reader audit to Phase 10.
- **Consequences:** Option A ensures no Core Component ships with hidden keyboard traps, sub-44 px touch targets, or Light/Dark contrast regressions. Option B risks assistive-technology usability bugs surviving until Phase 10.
- **Required owner response:** Select `Option A` or `Option B`.
- **Downstream files affected:** `docs/development/testing-strategy.md`, `docs/design/implementation-guidelines.md` §7, `tests/unit/*`, `tests/e2e/*`, `.github/workflows/phase03-application-build-e2e.yml`.

### `DEC-P02-09` — Theme Policy: System Preference Only, No Manual Toggle (`OWNER-APPROVED`)

- **Status:** **`OWNER-APPROVED`** — recorded 2026-11-30 by explicit project-owner approval. Documentation only: this record creates no code, CSS, component or configuration change, and it does not implement anything.
- **Decision owner:** Project owner.
- **Exact question decided:** Should ICT Atlas expose a manual Light/Dark theme toggle with an application-level theme preference, or resolve the theme exclusively from the operating system / browser colour-scheme preference?

#### Owner-approved theme policy (normative)

1. **No manual Light/Dark theme toggle in the application UI.**
2. **The theme follows `prefers-color-scheme`.**
3. **OS/browser Light preference produces the Light theme.**
4. **OS/browser Dark preference produces the Dark theme.**
5. **No application-level theme preference persistence or manual override** — no `localStorage`, cookie, settings row, database column, query parameter or account profile field stores a theme, and no user-facing mechanism overrides the resolved theme.
6. **No theme toggle in navigation, settings, profile, or dashboard** — or on any other surface (auth, marketing, staff workspace, examination, results). No `ThemeToggle` component may be added to the component inventory under `DEC-P02-05`.
7. **Print/PDF presentation remains independently styled** — `@media print`, Paper Studio paper preview and exported PDFs use the ink-on-paper Light treatment and **must not depend on the user's screen theme**.
8. **Functional controls are unaffected** — the examination timer, filters, answer visibility, MCQ/CQ selection, disclosure rows, tabs and any other task-specific toggle remain normal interactive controls. This decision governs colour-scheme theming only and removes no functional control.

#### Rationale (owner-accepted)

- **Consistency with the already-merged implementation:** PR #37 (*Fix theme resolution to follow system preference*, merged 2026-11-30 at `dd15ace`) removed the class-based toggle and `localStorage` persistence and shipped CSS-first `prefers-color-scheme` theming. The policy records the product intent behind that shipped behaviour.
- **Avoid duplicate theme state and persistence complexity:** a second theme authority (class + stored key + media query) can disagree with itself, causes first-paint flash and hydration mismatch, and would need its own storage, migration and reset semantics.
- **Respect the user's system accessibility and display preference:** the OS/browser setting already carries the user's chosen contrast, low-light and accessibility intent; `color-scheme` also drives native controls and scrollbars consistently.
- **Keep the interface focused on academic tasks:** the product's value is question practice, examination and analytics; a theme control adds chrome and support surface without serving those tasks.

#### Scope boundary — what this decision does **not** approve

Recording `DEC-P02-09` closes **only** the theme-control question. Every other Phase 02 decision remains `OPEN` and unchanged:

| Decision | Topic (status unchanged) | Relationship to this decision |
|---|---|---|
| `DEC-P02-01` | Foundations & Brand (`design-system.md`, `tokens.json`, `brand-mark.svg`) | Not implied. `design-system.md` §3 already states the system-preference policy; its overall approval is separate and outstanding. |
| `DEC-P02-02` | Dark Primary Button contrast (`Ink` on `Teal` 2.17:1) | **Not resolved.** The Dark theme still carries the `BLOCKED (do not ship)` foreground marker in `tokens.json` and `app/globals.css`. Approving *that Dark theme is used* is not approving *any Dark contrast value*. |
| `DEC-P02-03` | Component architecture (`OD-31` primitives) | Not implied. |
| `DEC-P02-04` | Figma Pages `00`–`02` approval gate | Not implied. The Figma `theme` property remains a **review-only specimen** (`component-architecture.md` §5), never a runtime control. |
| `DEC-P02-05` | Component inventory scope (Groups A–F) | Constrained, not approved: the inventory must exclude any theme toggle. |
| `DEC-P02-06` | Open-decision triage | Unchanged. |
| `DEC-P02-07` | Typography & SolaimanLipi licence (`OD-25`) | Not implied. |
| `DEC-P02-08` | WCAG 2.2 AA & verification gate (`OD-26` UI) | Not implied. The decision's print/theme criteria are one input to that gate, not its approval. |

Contrast, typography, font licensing, component architecture, Figma workflow and accessibility decisions are therefore **not** approved by this record.

#### Evidence base (verified at revision-2 baseline `557d604`)

- `app/globals.css`: `:root` Light values with `color-scheme: light`, `@media (prefers-color-scheme: dark)` with `color-scheme: dark`, and a later `@media print` block forcing `color-scheme: light`.
- `tailwind.config.ts`: `darkMode: 'media'`; no class-driven dark strategy.
- `app/layout.tsx`: no theme bootstrap script, no `suppressHydrationWarning` theme workaround.
- Absent by design: `components/theme-toggle.tsx`; any `ThemeToggle` reference in `app/` or `components/`; any stored theme key.
- Tests asserting the policy: `tests/unit/token-parity.test.ts`, `tests/unit/system-theme.test.tsx`, `tests/e2e/smoke.spec.ts` (emulated Light/Dark, live OS switch without state loss, `@media print` under a dark OS preference, no storage or cookie persistence).
- Governing specification already in force: `README.md` §17.2; consumption rules in [design-system.md](design-system.md) §3, [implementation-guidelines.md](implementation-guidelines.md) §2 and [component-architecture.md](component-architecture.md) §§3, 5.

#### Downstream documents already consistent (no edit required by this record)

`README.md` §17.2, `docs/design/design-system.md` §3, `docs/design/implementation-guidelines.md` §2, `docs/design/component-architecture.md` §§3, 5 and the three Phase 02 briefs already state system-preference-only theming with no manual control. This record adds the missing **owner approval**, not new design guidance. If any future document proposes a toggle, it must be rejected against this record rather than re-litigated.

- **Required owner response:** **None** — the decision is recorded and closed. Reopening it requires a new, explicit owner decision, not an inference from another document.

---

## 5. Owner Sign-Off Template (Copy & Complete to Unblock)

```markdown
### Owner Decision Sign-Off — Phase 02 Core Components
- DEC-P02-01 (Foundations & Brand): [ ] Option A  [ ] Option B  [ ] Option C (notes: ___)
- DEC-P02-02 (Dark Primary Button Contrast): [ ] Option A (#090B0D)  [ ] Option B (#111416)  [ ] Option C (#16766B fill)
- DEC-P02-03 / OD-31 (Component Architecture): [ ] Option A (Custom first)  [ ] Option B (Radix/shadcn: ___)  [ ] Option C (100% Custom)
- DEC-P02-04 (Figma 00–02 Gate): [ ] Option A (Require Figma 00–02 first)  [ ] Option B (Spec + Code Specimen)
- DEC-P02-05 (Component Inventory): [ ] Option A (Tier 1 Groups A–E)  [ ] Option B (All ODs first)  [ ] Option C (Groups A/B/D/E only)
- DEC-P02-06 (OD Triage): [ ] Confirm Group A/B split  [ ] Also resolving now: ___
- DEC-P02-07 / OD-25 (Typography / Font Licence): [ ] Option A (System SolaimanLipi + OFL Noto Sans Bengali)  [ ] Option B (___)  [ ] Option C
- DEC-P02-08 / OD-26 (WCAG 2.2 AA Gate): [ ] Option A (Automated + Manual)  [ ] Option B (Automated now, Manual Phase 10)
- DEC-P02-09 (Theme Policy): **APPROVED 2026-11-30** — system/browser `prefers-color-scheme` only; no toggle, no override, no persistence; print/PDF theme-independent (no further signature required)
```

---

## 6. Decision History (append-only)

| Revision | Date | Change | Evidence |
|---|---|---|---|
| 1 | 2026-11-30 | Initial pack: `DEC-P02-01` … `DEC-P02-08` all recorded `OPEN`. | PR #38 |
| 2 | 2026-11-30 | `DEC-P02-09` (Theme Policy) added and recorded **`OWNER-APPROVED`**; all other decisions remain `OPEN`; no decision status outside `DEC-P02-09` changed. | This PR; PR #37 implementation, `origin/main` @ `557d604` |
| 3 | 2026-11-30 | `DEC-P02-02` decision-preparation brief added ([phase-02-dec-p02-02-dark-primary-button-contrast-decision-brief.md](phase-02-dec-p02-02-dark-primary-button-contrast-decision-brief.md)); live-state verification (`origin/main` @ `dd4a7d4`, PR #39 merged), independent WCAG 2.2 contrast re-verification (all decision-critical figures confirmed; two ancillary precedent figures annotated in [Contrast & Foundations Brief](phase-02-contrast-and-foundations-brief.md) §2.1). **No decision status changed** — `DEC-P02-09` remains `OWNER-APPROVED`; `DEC-P02-01`…`DEC-P02-08` remain `OPEN`; `DEC-P02-02` remains `OPEN`/`BLOCKED` and no option is approved. Documentation-only; no tokens, CSS, code, tests or workflows changed. | This PR; `origin/main` @ `dd4a7d4` |

No superseded or withdrawn decisions. Earlier status text (revision 1, "ALL DECISIONS `OPEN`") is retained here as history and is no longer the current status.
