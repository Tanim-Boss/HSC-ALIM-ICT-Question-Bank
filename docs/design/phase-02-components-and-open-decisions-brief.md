# Phase 02 Detailed Brief — Core Components, Figma Gate & Open Decisions

- **Parent index:** [Phase 02 Owner Decision Pack](phase-02-owner-decision-pack.md)
- **Covers:** Decisions 3, 4, 5, 6 (`DEC-P02-03` .. `DEC-P02-06`) & Open Decisions `OD-07`, `OD-13`, `OD-14`, `OD-19`, `OD-25`, `OD-26`, `OD-31`, `OD-33`
- **Status:** `OPEN` — No components implemented, no dependencies installed, no Figma frames created.

---

## 1. Core Component Architecture (`DEC-P02-03` / `OD-31`)

### Current Repository Evidence
- `package.json` contains **zero** UI component or headless primitive packages (no `@radix-ui/*`, `@base-ui/*`, `cmdk`, `recharts`, `lucide-react`, `class-variance-authority`, or `tailwind-merge`).
- `README.md` §17.16 permits *"A custom component system, optionally using shadcn/ui primitives — a convenience layer over the tokens, never a replacement for them"* and *"A suitable chart library for analytics (line/bar only)"*.
- `docs/architecture/technology-decisions.md` (`OD-31`): *"neither is selected and both must preserve tokens and accessibility."*
- `README.md` §13 sets a mobile-network performance budget of **≤ ~200 KB gzipped initial JS** on the exam route (C5 constraint, Bangladesh mobile networks).

### Options Comparison

| Dimension | Option A (Recommended): Custom React + Tailwind first; selectively review overlay primitives | Option B: `shadcn/ui` (Radix UI primitives) for `components/ui/` | Option C: 100% Zero-dependency Custom React + Tailwind |
|---|---|---|---|
| **Dependencies** | Zero for Groups A/B/D/E-simple; optional targeted Radix/headless only if approved for `Dialog`/`Popover`/`Menu` | Adds `@radix-ui/react-*` + `lucide-react` / `clsx` / `tailwind-merge` (or `cmdk` for palette) | Zero runtime UI dependencies beyond `react` + `react-dom` |
| **Bundle Size (C5)** | Minimal (< 10 KB for core controls); keeps exam route lean | ~15–35 KB gzipped per overlay/combobox primitive tree-shaken | Minimal (~5–15 KB total across all Tier 1 components) |
| **Accessibility Maintenance** | Low risk on native controls (`<button>`, `<input>`, `<select>`); moderate on portals/focus traps if custom | High out-of-the-box WAI-ARIA compliance for `Dialog`, `DropdownMenu`, `Popover`, `Tabs`, `Tooltip` | Highest engineering burden: team owns focus-trap, portal stacking, roving tabindex, `aria-activedescendant`, screen-reader edge cases |
| **Token Fidelity** | 100% native CSS variables from `tokens.json` | Requires wrapping/stripping default `shadcn` classes so zero non-token colours leak | 100% native CSS variables from `tokens.json` |
| **Theme Compliance (`prefers-color-scheme`)** | CSS-first `media` works natively | Must verify no `.dark` class assumption leaks from Radix/shadcn snippets | CSS-first `media` works natively |

---

## 2. Figma Approval Gate (`DEC-P02-04`)

### Authoritative Requirements (`README.md` §§17.15, 17.17, 17.18; `design-system.md` §6; `component-architecture.md` §5)
- **Figma File:** `ICT Atlas — Design System & Product`
- **Required Phase 02 Pages:**
  - **Page 00 — Cover & Brand Identity:** Atlas Grid mark construction, `ICT Atlas` Geist Sans lockup, minimum sizes (16–24 px), monochrome usage, palette references.
  - **Page 01 — Foundations:** Figma Variables for Light and Dark modes matching `tokens.json` 1:1 (`theme` as a **review-only specimen mode**, never an in-app switch); Geist Sans / Geist Mono / Bengali typography styles; 4 px spacing & 4/8/12-col grids; radii, borders, elevation; 1440 × 1000 & 390 × 844 frames; real Bengali typography specimen (`typography.md`).
  - **Page 02 — Components:** Auto Layout components with named properties (`variant`, `size`, `state`, `theme`, `locale`) and slash naming (`Button/Primary/Default`, `Form/TextInput/Error`, `Navigation/Sidebar/Active`, `Feedback/Dialog/Open`, `Question/MCQ/Default`). Equal Light & Dark and English/Bengali coverage, including `hover`, `focus`, `disabled`, `loading`, `error`, `empty`, and `success` states.
- **Explicit Gate Rule (`README.md` §17.18):** *"do not start Phase 3 until Foundations and Core Components are approved."*

### What Evidence Constitutes Owner Approval
Because `README.md` §17.15 notes that the Figma file requires sign-in and treats §17 as the governing authority when frames are inaccessible, owner approval requires **one** of:
1. **Option A (Figma-first):** Owner links/attaches reviewed exports or node links for Figma pages `00`, `01`, and `02`, confirms §17.17 checklist completion in both Light and Dark, and signs off `APPROVE`.
2. **Option B (Spec + Code Specimen Waiver, Recommended if Figma frames are not built yet):** Owner explicitly waives pre-code Figma pages `00`–`02` and authorizes building `components/ui/` directly from `docs/design/*`, gated by an interactive Light/Dark/320 px code specimen review before any Phase 03 product screens begin.

*No Figma frames were inspected, created, or claimed in this repository.*

---

## 3. Component Inventory Scope (Groups A–F — `DEC-P02-05`)

Based on `docs/design/component-architecture.md` §2 and `README.md` §17.8:

| Group | Can Be Approved Independently Now (Tier 1 — after Group A decisions) | Dependent on Unresolved ODs (Tier 2 — gated on Group B) |
|---|---|---|
| **A. Actions** | `PrimaryButton` *(unblocked by `DEC-P02-02`)*, `SecondaryButton`, `TertiaryButton`, `GhostButton`, `DestructiveButton`, `IconButton` (44 × 44 px hit area), `ButtonGroup` | None |
| **B. Form Elements** | `FormLabel`, `HelperText`, `ValidationMessage`, `TextInput`, `SearchInput`, `Textarea`, `Select`, `MultiSelect`, `Checkbox`, `Radio`, `Switch`, `DatePicker` *(pure UI control)* | `RichTextEditor` (`Tiptap`, **OD-33**), `FileUpload` (**OD-19**) |
| **C. Navigation** | `ApplicationHeader`, `Sidebar` (Linear collapsible grouped sections, 3 px Teal active bar), `SidebarNavigationItem`, `Breadcrumb`, `Tabs`, `Pagination`, `MobileNavigation` (5-item bottom bar), `CommandPalette` + `ActionBar` (Raycast/Linear nesting, exam-suppressible hook) | Chrome language toggle / localized label switching (**OD-07**) |
| **D. Data Display** | `Card`, `Badge`, `StatusIndicator` (no dot-only state), `Avatar`, `Tooltip`, `Table` (sticky header, `aria-sort`, mobile stacked rows), `EmptyState`, `Skeleton`, `ProgressIndicator`, `DisclosureRow`, `PeekPanel`, `InlinePropertyMenu`, `BulkActionBar`, `FilterChipRow` | `Stat` / `BarChart` / `LineChart` (**OD-31** chart library; **OD-21** metric definitions; **OD-13** `AUTO` vs `SELF_ASSESSED` visual separation), `QuestionSourceBadge` full provenance (**OD-08** for student/public beyond staff) |
| **E. Feedback & Overlays** | `Dialog`, `ConfirmationDialog`, `Drawer` (side panel / mobile bottom sheet), `Toast`, `Alert`, `DropdownMenu`, `Popover`, `LoadingState`, `ErrorState` | None |
| **F. Academic & Question Content** | Shared read-only `RichBlocks` improvements (`CodeBlock` copy button + dark surface polish), `ChapterTopicTag` (display only) | `MCQQuestionContainer` / `AnswerOption` correctness/review states (**OD-14**), `CQQuestionContainer` input/rubric (**OD-13**, **OD-14**), `ExplanationPanel` (**OD-14**), `Math` KaTeX bundling (**OD-25**/bundle), `ImageDiagramContainer` live asset URLs/zoom (**OD-19**) |

---

## 4. Open Decisions Matrix (`OD-07`, `OD-13`, `OD-14`, `OD-19`, `OD-25`, `OD-26`, `OD-31`, `OD-33`)

### `OD-07` — Default UI Language & Chrome Localization
- **Existing authoritative evidence:** `README.md` §4.4 `O7` (suggests per-user toggle: Bangla-first student content, English admin/technical metadata), §17.5 (*"never mix languages within one navigation menu"*); `docs/architecture/technology-decisions.md` (`OD-07`: *"Before localized UI"*).
- **Exact unresolved question:** What is the default UI chrome language per surface (Student vs Admin), is there a user-facing language switcher, and where is any preference stored?
- **Available choices:** (1) English-first UI chrome with `lang="bn"` academic content; (2) Per-user Bangla/English chrome toggle (session/DB/cookie); (3) Bangla-first student chrome + English-first admin chrome without a runtime toggle.
- **Technical consequences:** Dictates whether `ApplicationHeader`/profile menu includes a `LanguageToggle`, whether `Sidebar`/`CommandPalette` need a full bilingual i18n dictionary, and SSR `lang` attribute resolution.
- **Dependencies:** `OD-15` (profile preference persistence if stored), `OD-25` (Bengali UI font readiness).
- **Phase 02 scope:** **Group B** — blocks only localized chrome switching and a `LanguageToggle` component, not underlying primitives.

### `OD-13` — CQ Input Modality & Result Provenance Representation
- **Existing authoritative evidence:** `README.md` §1.2 `C4`, §7.2.5 (paper answers + rubric reveal + `SELF_ASSESSED` slider) conflicts with §7.2.4 / §17.7.5 (rich-text CQ answer editor in browser); `docs/architecture/technology-decisions.md` (`OD-13`: *"Before CQ exams"*); `docs/modules/examination-engine.md` (lines 30–31).
- **Exact unresolved question:** Are CQ exams answered on paper (with post-exam rubric self-assessment), typed in a browser rich-text editor, or both—and how are mixed MCQ/CQ results and teacher-review overrides represented?
- **Available choices:** (1) Paper-only + post-exam rubric self-assessment (`v2`) and later teacher review (`v3`); (2) In-browser typed CQ response + manual/teacher review; (3) Hybrid per-exam modality.
- **Technical consequences:** Determines whether `CQQuestionContainer` needs a Tiptap/textarea answer control during exams, a self-assessment mark slider on results, or both.
- **Dependencies:** `OD-01`, `OD-14`, `OD-24`, `OD-33`.
- **Phase 02 scope:** **Group B** — blocks only `CQQuestionContainer` interactive input/scoring variants.

### `OD-14` — Post-Finalization Answer Key, Rubric & Explanation Release Policy
- **Existing authoritative evidence:** `docs/api/api-architecture.md` (lines 16–17) & `docs/api/api-contracts.md` (line 7) strictly prohibit answer keys, correct option IDs, and rubrics in **all** student-facing exam APIs (including results); `README.md` §7.2.5 / §17.7.6 requests post-exam review; `docs/architecture/technology-decisions.md` (`OD-14`: *"Before answer review"*).
- **Exact unresolved question:** Through what authorized non-exam channel/timing—if any—may a student view correct answers, rubrics, and explanations after an exam, while mitigating overlapping attempts and question-reuse leakage?
- **Available choices:** (1) Strict permanent key withholding on exam endpoints + separate authorized learning/review endpoint gated on attempt/window closure; (2) Release explanations/rubrics only after global exam window closes; (3) No student-facing key/rubric release in v1.
- **Technical consequences:** Controls `AnswerOption` review/correctness states, `ExplanationPanel` key visibility, and `QuestionDetail` withheld-key messaging.
- **Dependencies:** `OD-04` (guest access), `OD-10` (versioning), `OD-29` (AI Tutor cache).
- **Phase 02 scope:** **Group B** — blocks only review-mode correctness/rubric UI states in Group F.

### `OD-19` — Asset Types, Size Limits, SVG Safety & Storage Access Policy
- **Existing authoritative evidence:** `README.md` §7.7, §9.2, §17.9; `components/question/content-renderer.tsx` (lines 201–258, currently renders image/flowchart placeholders because no asset URL/storage endpoint exists); `docs/architecture/technology-decisions.md` (`OD-19`: *"Before uploads/exports"*).
- **Exact unresolved question:** What file formats (WebP/PNG/JPEG/sanitized SVG?), byte limits, malware/magic-byte scanning, and public vs signed private URL policies govern question diagrams and uploads?
- **Available choices:** (1) Raster-only (`WebP`/`PNG`/`JPEG`, e.g., ≤ 2 MB) via private bucket + short-lived signed URLs; (2) Raster + strictly sanitized static SVG; (3) Public CDN for published question assets + signed private URLs for drafts/student uploads.
- **Technical consequences:** Determines `FileUpload` validation, `Image / Diagram Container` zoom/loading/fallback behaviour, and CSP `img-src` rules.
- **Dependencies:** `OD-16` (staff/student asset authorization), `OD-18` (`image`/`flowchart` block schema).
- **Phase 02 scope:** **Group B** — blocks only `FileUpload` and live media fetching inside `Image / Diagram Container`.

### `OD-25` — Font Redistribution Licence, Mixed-Script Shaping & Contrast Compliance
- **Existing authoritative evidence:** `README.md` §§4.5, 17.2, 17.3; `docs/design/typography.md`; `docs/design/design-system.md` §2; `app/globals.css` (line 96: *"No SolaimanLipi/Noto Sans Bengali binaries are bundled (OD-25)"*); `docs/architecture/technology-decisions.md` (`OD-25`: *"Before design implementation"*).
- **Exact unresolved question:** (1) Which legally cleared Bengali webfont(s) may be bundled/self-hosted given conflicting GPL v2 vs OFL claims on SolaimanLipi? (2) Has the mixed-script specimen (`ক্ষ, জ্ঞ, ন্ত্র, র্দ্ধ, ৬৯, (ক)`) passed real browser/print rendering? (3) Resolution of Dark primary button contrast (`DEC-P02-02`) and `Muted` contrast rules.
- **Available choices:** See `DEC-P02-02` and `DEC-P02-07` in the Master Decision Pack.
- **Technical consequences:** Prevents copyright/GPL violations and guarantees zero tofu boxes at 320 px and in print PDFs.
- **Dependencies:** `DEC-P02-02`, `DEC-P02-07`, `OD-26` (browser font checks).
- **Phase 02 scope:** **Group A** — must be settled before Phase 02 component implementation/font bundling begins.

### `OD-26` — CI Provider, Required Checks, Visual/Accessibility Verification & Budgets
- **Existing authoritative evidence:** `.github/workflows/phase03-application-build-e2e.yml` (`next build` + `tests/e2e/smoke.spec.ts`), `.github/workflows/phase04a-v45-application.yml` (unit + integration); `docs/development/testing-strategy.md` (`OD-26-1` required branch checks, `OD-26-3` 200 KB JS budget); `docs/architecture/technology-decisions.md` (`OD-26`: *"Before implementation"*).
- **Exact unresolved question:** Which automated accessibility, token-parity, bundle-size, and visual/browser checks are required merge gates for UI PRs, and what manual accessibility sign-off is required?
- **Available choices:** See `DEC-P02-08` (Vitest + `axe-core` + Playwright Light/Dark/320 px/reduced-motion + manual AT checklist vs automated-only in Phase 02).
- **Technical consequences:** Defines CI runtime, test dependencies (`jest-axe` / `@axe-core/playwright`), and PR merge criteria for `components/ui/`.
- **Dependencies:** `OD-25` (font checks), `OD-31` (tested component primitives).
- **Phase 02 scope:** **Group A (UI verification subset)** — baseline Component test/a11y rules needed before merging Phase 02 components; `200 KB` exam-route bundle enforcement applies at Phase 05.

### `OD-31` — UI Primitives & Chart Library Selection
- **Existing authoritative evidence:** `README.md` §17.16; `docs/design/implementation-guidelines.md` §4 (*"Optional shadcn/ui primitives remain unselected under OD-31"*); `docs/architecture/technology-decisions.md` (`OD-31`: *"Before UI implementation"*).
- **Exact unresolved question:** (1) Custom React + Tailwind vs authorized headless/`shadcn/ui` primitives? (2) Which accessible, Light/Dark-token-compatible chart library (line/bar only) for analytics?
- **Available choices:** Part 1: see `DEC-P02-03` (Custom first vs Radix/`shadcn/ui`). Part 2 (charts): Custom accessible SVG line/bar components vs lightweight library (`recharts` / `visx` / `uplot`) wrapped in semantic tokens with table fallback.
- **Technical consequences:** Directly sets `package.json` dependencies, bundle footprint, and ARIA/keyboard complexity.
- **Dependencies:** `DEC-P02-02`, `DEC-P02-08`, `README.md` §13 mobile JS budget.
- **Phase 02 scope:** **Part 1 (Primitives) = Group A**; **Part 2 (Charts) = Group B** (blocks only `Stat`/chart analytics components).

### `OD-33` — Allowed Authoring Editor Features
- **Existing authoritative evidence:** `docs/architecture/technology-decisions.md` (`OD-33`: explicitly separated from approved `OD-18` schema; *"Before editor implementation"*); `README.md` §6.4 (`Tiptap`, `KaTeX`, `Shiki`).
- **Exact unresolved question:** Which of the ten approved `OD-18` block types (`paragraph`, `heading`, `list`, `table`, `image`, `math`, `code`, `flowchart`, `callout`, `subquestion`) are exposed in the first authoring UI release, and what inline formatting/editing affordances are allowed?
- **Available choices:** (1) MVP block subset (`paragraph`, `heading`, `list`, `code`, `math`, `image`, `subquestion`) first, deferring `table`/`flowchart`/`callout` UI builders; (2) All 10 block types in v1; (3) JSON/structured-form hybrid before full Tiptap canvas.
- **Technical consequences:** Determines Tiptap extensions, toolbar complexity, and bundle size for the admin authoring UI.
- **Dependencies:** `OD-18` (approved schema), `OD-19` (image/flowchart asset uploads), `OD-31`.
- **Phase 02 scope:** **Group B** — blocks only the rich-text editor component, not standard form controls (`Input`, `Textarea`, `Select`).
