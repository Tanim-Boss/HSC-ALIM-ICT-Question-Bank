# ICT Atlas — Phase 02 Owner Decision & Design Approval Pack

- **Date:** 2026-11-30
- **Repository:** `Tanim-Boss/HSC-ALIM-ICT-Question-Bank`
- **Baseline (revision 1):** `origin/main` @ `dd15ace9c98a40ac04db3d317a6ba0701df4c174` (merge of PR #37, *Fix theme resolution to follow system preference*)
- **Branch (revision 1):** `arena/cd130aab-hsc-alim-ict-question-bank`
- **Baseline (revision 2):** `origin/main` @ `557d604e111a7b10e5cc8d73f185246b348efd70` (merge of PR #38, *Phase 02 Owner Decision & Design Approval Pack*)
- **Branch (revision 2):** `arena/073eafde-hsc-alim-ict-question-bank`
- **Baseline (revision 3):** `origin/main` @ `dd4a7d422582359d2f87fb9d2018eba5d24f59e5` (merge of PR #39, *docs(design): record owner-approved theme policy as DEC-P02-09*)
- **Branch (revision 3):** `arena/0ba677fb-hsc-alim-ict-question-bank`
- **Baseline (revision 4):** `origin/main` @ `dd4a7d422582359d2f87fb9d2018eba5d24f59e5` (unchanged — revision 4 adds the DEC-P02-10 reference-led color foundation record on top of revision 3's branch; PR #40)
- **Branch (revision 4):** `arena/0ba677fb-hsc-alim-ict-question-bank`
- **Baseline (revision 5):** `origin/main` @ `2c787910e71c44548df3d5a54c918fbd8f7015fb` (merge of PR #40, *docs(design): record reference-led color foundation direction (DEC-P02-10)*)
- **Branch (revision 5):** `arena/eae209f8-hsc-alim-ict-question-bank`
- **Baseline (revision 7):** `origin/main` @ `bca5f9da959a045ec118e20f773a8416b123f3cd` (merge of PR #44, *docs(design): DEC-P02-02 Owner Decision Brief V2 (V3 study + recalculated R-A/R-B/R-C)*)
- **Branch (revision 7):** `arena/00650080-hsc-alim-ict-question-bank`
- **Status:** **`DEC-P02-09` (Theme Policy) `OWNER-APPROVED`; `DEC-P02-10` (Reference-Led Color Foundation) `OWNER-AUTHORIZED` (direction only — implementation pending); `DEC-P02-01`…`DEC-P02-08` `OPEN` — NO IMPLEMENTATION AUTHORIZED.** Revision 7 additionally records the owner's 2026-12-02 revised Dark primary-button direction (**Smoked Obsidian · Monochrome**) and the supersession of the previous R-B primary-fill selection; **`DEC-P02-02` remains `OPEN`/`BLOCKED` and no decision status changed.**

> **Purpose.** The Phase 02 Core Component Foundation Gate returned **BLOCKED**. This pack consolidates the minimum owner decisions required to unblock reusable Core Component implementation (`components/ui/`) without guessing, fabricating approvals, or delegating design authority to AI. **Recommendations below are proposals, not approvals.** Every decision remains `OPEN` until explicitly signed off by the project owner. Two scope-limited exceptions exist: `DEC-P02-09` (explicitly approved 2026-11-30) and `DEC-P02-10` (reference-led color **direction** explicitly authorized 2026-11-30) — neither authorizes implementation and neither closes any other decision.
>
> **Status vocabulary:** `OPEN` = not approved, implementation must not assume an answer. `OWNER-APPROVED` = explicitly signed off by the project owner and recorded here with date and scope. `OWNER-AUTHORIZED` (introduced at revision 4 for `DEC-P02-10`) = explicitly authorized by the project owner as a limited-scope direction; it authorizes no implementation, no token/CSS/component change, and no approval of any exact value still marked pending verification; it closes nothing else.

---

## 1. Verified Baseline Summary

- **`main` & PR #37 (`dd15ace9c98a40ac04db3d317a6ba0701df4c174`):** `app/globals.css`, `tailwind.config.ts` (`darkMode: 'media'`), and `app/layout.tsx` implement `README.md` §17.2 CSS-first `prefers-color-scheme` Light/Dark/print theming with zero manual toggle and zero stored theme state.
- **Design specifications (`docs/design/`):** `design-system.md`, `tokens.json`, `component-architecture.md`, `implementation-guidelines.md`, `typography.md`, and `brand-mark.svg` are explicitly marked as **proposals for review** (`design-system.md` §1, §7), not approved deliverables.
- **Existing components:** `components/ui/.gitkeep` is empty (zero shared UI primitives). `components/brand-mark.tsx`, `components/question/content-renderer.tsx` (`RichBlocks`), and 10 feature-scoped Phase 04H staff read components (`components/staff-questions/*`) exist.
- **Hard code/token blocker:** `tokens.json` and `app/globals.css` preserve a `BLOCKED (do not ship)` marker on the Dark Primary Button foreground (`Ink` `#F2F4F5` on `Teal` `#55B8A5` = **2.17:1**, failing WCAG 2.2 AA). *(Revision 4 note: the blocker stands; `DEC-P02-10` supersedes the teal-first proposal as the direction — the eventual fix will be recorded against the reference-led palette and is **not** approved.)*
- **Revision 2 baseline (`557d604`, merge of PR #38):** PR #37's theme implementation is unchanged and remains the only theme mechanism in the application. No `components/theme-toggle.tsx`, no `ThemeToggle` import, no `themeInitScript`, and no stored theme key exists in `app/`, `components/`, `lib/` or `server/`; `tests/unit/token-parity.test.ts`, `tests/unit/system-theme.test.tsx` and `tests/e2e/smoke.spec.ts` assert their continued absence. This observation is recorded as evidence for `DEC-P02-09`; it is not an approval of any other decision.
- **Revision 4 baseline (`dd4a7d4`, PR #40):** Revision 3 is unchanged in code/tokens; `DEC-P02-10` (Reference-Led Color Foundation) is recorded as **`OWNER-AUTHORIZED` (direction only)** — teal-first superseded as the proposed direction; `DEC-P02-02` remains `OPEN`/`BLOCKED` pending re-decision against the reference-led palette; `DEC-P02-01` requires re-scope before re-sign; `DEC-P02-09` preserved verbatim. No runtime file changed at revision 4. This observation is recorded as scope context for `DEC-P02-10`; it is not an approval of any token value.
- **Revision 7 baseline (`bca5f9d`, PR #44):** PR #44 (`MERGED` 2026-12-02T13:17:20Z) merged the `DEC-P02-02` brief V2 revision and its pack reconciliation; both are documentation-only and no runtime file changed. On 2026-12-02 the owner revised the Dark primary-button direction to **Smoked Obsidian · Monochrome** (black/near-black canvas; smoked monochrome glass surface; restrained glow and layered depth; monochrome primary-button treatment; violet/indigo retained as an accent role, not the primary button fill), conditioned on the exact specimen name being verified in the merged V3 artifact. **Verification result: the name is not present in the merged artifact** (0 matches for `smoked`, `obsidian`, `monochrome`; blob `a5fd7fe0455dfa7048f608b4f6729b0ed5232bf9`), so no specimen is adopted under that name and none is invented or recreated. The previous R-B primary-fill selection is **superseded**; R-B is an **accent-role reference only**; `R-A`/`R-B`/`R-C` are superseded as primary-button fill candidates; no R-B owner-selection record exists in the repository, its history, or on GitHub. `DEC-P02-02` remains `OPEN`/`BLOCKED`; `DEC-P02-01` remains `OPEN`; `DEC-P02-09` and `DEC-P02-10` are preserved verbatim; no other status changed. This observation records the owner's direction and the verification result; it is not an approval of any treatment, pair, specimen or token value.
- **Supporting detailed briefs:**
  - [Foundations, Brand & Dark Primary Button Contrast Brief](phase-02-contrast-and-foundations-brief.md)
  - [Core Components, Figma Gate & Open Decisions Brief](phase-02-components-and-open-decisions-brief.md)
  - [Typography Licensing & WCAG 2.2 AA Accessibility Brief](phase-02-typography-and-accessibility-brief.md)
  - [DEC-P02-02 Dark Primary Button Contrast — Owner Decision Brief](phase-02-dec-p02-02-dark-primary-button-contrast-decision-brief.md) (revision 3; V2 revision 2026-12-01 — decision preparation only — `DEC-P02-02` remains `OPEN`/`BLOCKED`; no approval recorded; live owner selection in brief §V2.7)
  - [Premium Button Study V3](explorations/phase-02-premium-button-study.html) (merged via PR #43 at `330b1cd`; standalone visual specimen — Premium Glass / Glow, Outline / Ghost, and Solid Accent families across the six ICT Atlas workflow contexts; evidence only — selects no candidate, approves no pair, and changes no decision status)
  - [DEC-P02-10 Reference-Led Color Foundation Brief](phase-02-reference-led-color-foundation-brief.md) (revision 4; owner-authorized reference-led direction — implementation pending verification and re-sign; no approval of any exact token pair recorded)
  - [DEC-P02-01 Foundations & Brand Re-scope Brief](phase-02-dec-p02-01-foundations-brand-rescope-brief.md) (revision 5; decision preparation only — `DEC-P02-01` remains `OPEN`; all §4 architecture is recommendations, not approvals; `DEC-P02-02` remains `OPEN`/`BLOCKED` with no selection made)
  - [DEC-P02-02 — Smoked Obsidian · Monochrome Decision Brief](phase-02-dec-p02-02-smoked-obsidian-monochrome-decision-brief.md) (revision 7; decision preparation only — records the owner's 2026-12-02 revised direction, the specimen-name verification result (name **not** present in the merged V3 artifact), the supersession of the previous R-B primary-fill selection, R-B as accent-role reference only, and the evidence required before `DEC-P02-02` can close; **approval pending** — no specimen adopted, invented or recreated; no claim that any glass specimen has passed complete contrast verification; `DEC-P02-02` remains `OPEN`/`BLOCKED`)

---

## 2. Priority Grouping (What Actually Blocks Phase 02)

### Closed / Authorized — Owner Decision Recorded (Not Blocking, Not Part of the Original Triage)

| Decision | Topic | Status | Recorded |
|---|---|---|---|
| `DEC-P02-09` | Theme policy — system/browser colour-scheme preference only, no manual Light/Dark toggle | `OWNER-APPROVED` | 2026-11-30 ([record](#dec-p02-09--theme-policy-system-preference-only-no-manual-toggle-owner-approved)) |
| `DEC-P02-10` | Reference-led color foundation — Linear primary reference, Geist semantic architecture, Raycast/Framer restraint; teal-first **superseded as proposed direction** | **`OWNER-AUTHORIZED`** (direction only; implementation pending) | 2026-11-30 ([record](#dec-p02-10--color-foundation-reference-led-direction-owner-authorized)) |

`DEC-P02-09` was added in revision 2 after the owner approved the theme policy. It was never a Group A, B or C blocker, and recording it changes the status of **no** other decision — in particular `DEC-P02-01` (Foundations, which still needs sign-off for `design-system.md`, `tokens.json` and `brand-mark.svg`) and `DEC-P02-02` (Dark Primary Button contrast, still `BLOCKED`) remain `OPEN`.

`DEC-P02-10` (revision 4) records the owner's reference-led color **direction** authorization. It supersedes the teal-first **recommendation** as the proposed color direction; it is **not** a token implementation approval, it does **not** re-sign Foundations, it does **not** approve any exact button pair, and it changes the status of no other decision: `DEC-P02-01` remains `OPEN` pending re-scope against the reference-led palette; `DEC-P02-02` remains `OPEN`/`BLOCKED` with its teal candidate set superseded as candidates (§`DEC-P02-02` record); `DEC-P02-09` is preserved verbatim. Nothing in this table authorizes changes to `tokens.json`, `app/globals.css`, components, tests or workflows.

### Group A — Required Before Any Phase 02 Implementation

Resolving these **7 decisions** unblocks pure shared UI primitives (Buttons, Inputs, Navigation chrome, Cards, Badges, Overlays/Feedback):

1. **`DEC-P02-02` — Dark Primary Button Contrast Fix** *(Hard WCAG AA blocker in `tokens.json` & `app/globals.css`; revision 4: re-decide against the reference-led palette — teal options superseded as candidates, see `DEC-P02-10`)*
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

1. **`DEC-P02-02` (Dark Primary Button Contrast)** — resolves the only hard technical WCAG AA failure in existing code/tokens. *(Revision 4: resolved only by an owner re-decision against the reference-led palette — `DEC-P02-10` — or by an explicit owner re-confirmation of a historical teal option as a conscious exception. Do not treat any teal option as still "recommended".)*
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
| `DEC-P02-01` | Foundations & Brand (`design-system.md`, `tokens.json`, `brand-mark.svg`) | Group A | `OPEN` | Approve Foundations + `brand-mark.svg` v1 contingent on `DEC-P02-02`; **superseded teal-first language is stale — re-scope against `DEC-P02-10` reference-led palette before re-sign** (revision 4); **re-scoped architecture proposed in the revision 5 brief — recommendations only, re-sign required** | [Contrast & Foundations](phase-02-contrast-and-foundations-brief.md#1-foundations-and-brand-approval-dec-p02-01) · [DEC-P02-10](phase-02-reference-led-color-foundation-brief.md) · [Re-scope Brief (rev 5)](phase-02-dec-p02-01-foundations-brand-rescope-brief.md) |
| `DEC-P02-02` | Dark Primary Button Contrast (`Ink` on `Teal` 2.17:1) | Group A | `OPEN` | ~~Option A (teal)~~ **Superseded as candidates by `DEC-P02-10` (revision 4)** — ~~re-decide against reference-led palette~~ **Revision 7 (2026-12-02): the flat `R-A`/`R-B`/`R-C` candidates are superseded as primary-button fill candidates by the owner's Smoked Obsidian · Monochrome direction; R-B is retained as an accent-role reference only; no pair, treatment or specimen is approved** | [Contrast & Foundations](phase-02-contrast-and-foundations-brief.md#2-dark-primary-button-contrast-dec-p02-02) · [Decision Brief V2](phase-02-dec-p02-02-dark-primary-button-contrast-decision-brief.md) · [Smoked Obsidian · Monochrome Brief (rev 7)](phase-02-dec-p02-02-smoked-obsidian-monochrome-decision-brief.md) · [DEC-P02-10](phase-02-reference-led-color-foundation-brief.md) |
| `DEC-P02-03` | Core Component Architecture (`OD-31` primitives) | Group A | `OPEN` | Option A: Custom React + Tailwind (`components/ui/`) first; defer external libs | [Components & ODs](phase-02-components-and-open-decisions-brief.md#1-core-component-architecture-dec-p02-03--od-31) |
| `DEC-P02-04` | Figma Pages `00`–`02` Approval Gate | Group A | `OPEN` | Option B: Written spec + interactive code specimen review (or Option A: strict Figma first) | [Components & ODs](phase-02-components-and-open-decisions-brief.md#2-figma-approval-gate-dec-p02-04) |
| `DEC-P02-05` | Component Inventory Scope (Groups A–F) | Group A | `OPEN` | Option A: Authorize Tier 1 (Groups A–E core); gate Group F & charts on Group B ODs | [Components & ODs](phase-02-components-and-open-decisions-brief.md#3-component-inventory-scope-groups-af--dec-p02-05) |
| `DEC-P02-06` | Open Decisions (`OD-07, 13, 14, 19, 25, 26, 31, 33`) | Mixed (A/B) | `OPEN` | Resolve `OD-25`, `OD-26` (UI), `OD-31` (primitives) now; gate `OD-07/13/14/19/33` | [Components & ODs](phase-02-components-and-open-decisions-brief.md#4-open-decisions-matrix-od-07-od-13-od-14-od-19-od-25-od-26-od-31-od-33) |
| `DEC-P02-07` | Typography & SolaimanLipi Licence (`OD-25`) | Group A | `OPEN` | Option A: System-installed SolaimanLipi + self-hosted `OFL-1.1` `Noto Sans Bengali` | [Typography & A11y](phase-02-typography-and-accessibility-brief.md#1-typography-and-font-licensing-dec-p02-07--od-25) |
| `DEC-P02-08` | WCAG 2.2 AA & Verification Gate (`OD-26` UI) | Group A | `OPEN` | Option A: Enforce automated (axe/token/Playwright) + manual checklist per component | [Typography & A11y](phase-02-typography-and-accessibility-brief.md#2-accessibility--verification-gate-dec-p02-08) |
| `DEC-P02-09` | Theme Policy — system preference only, no manual Light/Dark toggle | Closed | **`OWNER-APPROVED`** (2026-11-30) | As approved: follow `prefers-color-scheme`; no toggle, no override, no persistence; print/PDF theme-independent | [Decision record](#dec-p02-09--theme-policy-system-preference-only-no-manual-toggle-owner-approved) |
| `DEC-P02-10` | Reference-Led Color Foundation (Linear · Geist · Raycast · Framer; supersedes teal-first as proposed direction) | Authorized (direction) | **`OWNER-AUTHORIZED`** (2026-11-30; implementation pending verification/re-sign) | Linear-led reference-led direction: near-black dark surfaces (`#08090A`/`#0F1011`/`#191A1B`/`#28282C`), off-white text, indigo accent family (`#5E6AD2`/`#7170FF`/`#828FFF`/`#18182F`); Light theme proposed from verified references; Geist role architecture for semantic status | [Color Foundation](phase-02-reference-led-color-foundation-brief.md) · [Decision record](#dec-p02-10--color-foundation-reference-led-direction-owner-authorized) |

---

### `DEC-P02-01` — Foundations and Brand Approval (`OPEN`)

- **Exact question:** Do you approve `docs/design/design-system.md`, `docs/design/tokens.json` (subject to `DEC-P02-02`), and `docs/design/brand-mark.svg` (The Atlas Grid monogram + `ICT Atlas` Geist Sans lockup) as the locked Phase 02 Foundations baseline?
- **Recommended option & reasoning:** **Option A — Approve Foundations and `brand-mark.svg` v1** (contingent on `DEC-P02-02`). All Light/Dark tokens except the dark primary button foreground are contrast-checked and already parity-tested in `tests/unit/token-parity.test.ts`; the monogram uses `currentColor` and works in both themes and print without gradients or mascots.
- **Alternative options:**
  - **Option B:** Approve `design-system.md` and `tokens.json` (with `DEC-P02-02`), but keep `brand-mark.svg` in draft for a later visual revision.
  - **Option C:** Reject or revise specific tokens/radii/surfaces before approving Foundations.
- **Consequences:** Option A unlocks `tokens.json` as the single source of truth for `components/ui/`. Option B allows non-brand UI primitives to proceed while branding stays provisional. Option C requires re-checking `app/globals.css`, `tailwind.config.ts`, and `tests/unit/token-parity.test.ts`.
- **Required owner response:** State `APPROVE Option A (with DEC-P02-02)`, `APPROVE Option B`, or list required edits under `Option C`.
- **Revision 4 reconciliation (2026-11-30):** `DEC-P02-10` (reference-led color foundation) supersedes the teal-first proposal as the direction; Foundations cannot be re-signed against teal-first text. Before re-signing, the Foundations documents must be revised to the reference-led palette (brief §10 manifest) and the brand-mark "approved brand Teal" language re-scoped (the mark's `currentColor`/monochrome path remains valid). Re-signing stays **required and outstanding**; this note does not approve anything.
- **Revision 5 re-scope (2026-12-01):** [DEC-P02-01 Foundations & Brand Re-scope Brief](phase-02-dec-p02-01-foundations-brand-rescope-brief.md) re-scopes Foundations against `DEC-P02-10` (brand accent → indigo family; dark/light semantic architecture; typography, status, focus/selected/disabled, responsive, motion, print and Figma-gate restatements; every pair contrast-computed; `DEC-P02-02` options R-A/R-B/R-C computed with **no selection**). **All §4 architecture is recommendations — `DEC-P02-01` remains `OPEN`; no candidate is approved.** Re-signing stays **required and outstanding**; this note does not approve anything. `DEC-P02-09` and `DEC-P02-10` are unchanged.
- **Downstream files affected:** `docs/design/design-system.md`, `docs/design/tokens.json`, `docs/design/brand-mark.svg`, `components/brand-mark.tsx`.

### `DEC-P02-02` — Dark Primary Button Contrast Resolution (`OPEN`)

- **Exact question:** `README.md` §17.8 places Dark `Ink` (`#F2F4F5`) on Dark `Teal` (`#55B8A5`) for primary buttons, yielding **2.17:1** (fails WCAG 2.2 AA 4.5:1 normal text and 3.0:1 large text). Which compliant token mapping should replace it?
- **Recommended option & reasoning:** ~~Option A — Dark `Canvas` (`#090B0D`) on Dark `Teal` (`#55B8A5`) = 8.25:1.~~ *(Revision 4: the teal-first recommendation is superseded as the proposed direction by `DEC-P02-10`; the options remain recorded below as historical analysis. The re-decision will be made against the reference-led palette — verified candidates include white-on-`#5E6AD2` = **4.70:1** and `#08090A`-on-`#7170FF` = **5.18:1** — see [DEC-P02-10 brief](phase-02-reference-led-color-foundation-brief.md) §7.1. No pair is approved.)*
- **Alternative options (historical, teal-first — superseded as candidates):**
  - **Option B:** Dark `Surface` (`#111416`) on Dark `Teal` (`#55B8A5`) = **7.74:1** (or Light `Ink` `#17191B` on `#55B8A5` = **7.37:1**).
  - **Option C:** Dark `Ink` (`#F2F4F5`) on Light `Teal` (`#16766B`) = **4.96:1** (or `#FFFFFF` on `#16766B` = **5.47:1**), keeping white-like text on dark teal at the cost of splitting Dark `Teal` across surfaces.
- **Consequences:** Resolves the `BLOCKED (do not ship)` marker in `tokens.json` and `app/globals.css`, unblocking `Primary Button` and all primary CTAs in Dark mode. See [Contrast & Foundations Brief](phase-02-contrast-and-foundations-brief.md#2-dark-primary-button-contrast-dec-p02-02) for exact diffs. *(Revision 4: the marker remains; the resolution will be recorded against the reference-led palette per `DEC-P02-10` — the downstream file list is unchanged, and its contents will be superseded teal → reference-led values at that time.)*
- **Required owner response:** Make the live selection in the [DEC-P02-02 brief §V2.7 owner decision area](phase-02-dec-p02-02-dark-primary-button-contrast-decision-brief.md#v27-owner-decision--select-one-owner--fill-in) — the current choices are `SELECT R-A`, `SELECT R-B`, `SELECT R-C`, or `REQUEST REVISION / NONE` (each shown there with its exact Dark and Light foreground/background values and contrast ratios; all boxes blank, none preselected). The historical teal `Option A`/`Option B`/`Option C` set is **retired as the live candidate set** (superseded as candidates by `DEC-P02-10`, revision 4) and remains recorded below as historical analysis only; it may be revived only by an explicit owner exception recorded as such, not by selecting a teal label. Selecting a candidate resolves only `DEC-P02-02`; `DEC-P02-01` still requires a separate Foundations re-sign. *(Revision 7, 2026-12-02: **superseded** — the §V2.7 form is no longer the live instrument and must not be used to record an approval. See the Revision 7 bullet below; the live owner decision area is §9 of the [Smoked Obsidian · Monochrome brief](phase-02-dec-p02-02-smoked-obsidian-monochrome-decision-brief.md).)*
- **Downstream files affected:** `README.md` §17.2 / §17.8, `docs/design/design-system.md` §2, `docs/design/tokens.json`, `docs/design/implementation-guidelines.md` §2, `app/globals.css`, future `components/ui/button.tsx`, `tests/unit/token-parity.test.ts`.
- **Decision brief (revision 3, 2026-11-30; V2 revision 2026-12-01):** [DEC-P02-02 Dark Primary Button Contrast — Owner Decision Brief](phase-02-dec-p02-02-dark-primary-button-contrast-decision-brief.md) (V2 adds the merged [Premium Button Study V3](explorations/phase-02-premium-button-study.html) as visual evidence, independently recalculates `R-A`/`R-B`/`R-C` at full precision, and presents the blank `SELECT R-A` / `SELECT R-B` / `SELECT R-C` / `REQUEST REVISION / NONE` owner selection in brief §V2.7 — no selection made). **Verification provenance — two distinct baselines, do not conflate:** the original revision-3 brief (§§1–8, historical teal analysis) was verified against live `main` at `dd4a7d422582359d2f87fb9d2018eba5d24f59e5` (PR #39 merged) and recomputed every documented teal-era contrast figure (decision-critical pairs confirmed exactly; two ancillary precedent figures corrected to **7.45:1** and **13.52:1**), separating normal-text from non-text (SC 1.4.11) results and analyzing all historical options across appearance/hover/active/disabled/focus/icon/token-consistency/global-change risk; **V2's authoritative verification is brief §V2.1, executed against `origin/main` @ `330b1cd1b28b6834c0e60434a9f1087cdfd838c4` (PR #43 merged, merge commit = `main` HEAD, V3 artifact verified present on `main`)** — the `dd4a7d4` / PR #39 reference is historical revision-3 provenance only and is not the current `main` SHA. **`DEC-P02-02` remains `OPEN`/`BLOCKED`; the `BLOCKED (do not ship)` markers in `tokens.json` and `app/globals.css` are untouched; no option is `OWNER-APPROVED`.**
- **Revision 4 reconciliation (2026-11-30):** superseded as the proposed direction by [`DEC-P02-10`](phase-02-reference-led-color-foundation-brief.md) (§7.1) — teal candidate set retired as candidates; question open against the reference-led palette; no pair approved. This decision is **not** renumbered, closed, or re-optioned without an explicit owner selection.
- **Revision 7 — owner revised direction (2026-12-02):** the owner revised the Dark primary-button direction to **Smoked Obsidian · Monochrome** — black/near-black canvas; smoked monochrome glass surface; restrained glow and layered depth; monochrome primary-button treatment; violet/indigo retained as an accent role, **not** the primary button fill — and instructed that the existing V3 specimen be used with that exact name **only if verified in the merged artifact**, with no invention or recreation of a different specimen. Verified against `origin/main` @ `bca5f9da959a045ec118e20f773a8416b123f3cd` (PR #44 `MERGED`): the merged V3 artifact (blob `a5fd7fe0455dfa7048f608b4f6729b0ed5232bf9`) contains the specimens `Outline / Ghost`, `Premium Glass / Glow`, `Solid Accent · R-A`, `Solid Accent · R-B`, `Solid Accent · R-C`, and **zero** occurrences of `smoked`, `obsidian` or `monochrome`; the same words are absent from all 256 commits of repository history. **Consequences recorded:** (1) no specimen is adopted under the name "Smoked Obsidian · Monochrome", and none is invented, recreated, renamed or edited — specimen identity is an unresolved prerequisite; (2) **the previous R-B primary-fill selection is superseded** and R-B is documented **as an accent-role reference only** (`#7170FF` keeps its `DEC-P02-10` §4.3 interactive-accent role; R-B's 5.18:1 / 4.70:1 arithmetic is retained as reference calculation only); (3) no R-B owner-selection record exists in the repository, its history, PR #44 discussion, repository issues or remote branches, so the supersession is recorded on the owner's instruction without creating or implying a prior approval record — R-B was never `OWNER-APPROVED` and is not `OWNER-APPROVED` now; (4) `R-A`, `R-B` and `R-C` are all indigo/violet fills and are superseded **as primary-button fill candidates**; (5) the existing framework cannot represent a multi-layer monochrome glass treatment as a flat pair, so a new decision brief was prepared with **approval pending**. **`DEC-P02-02` remains `OPEN`/`BLOCKED`** until specimen identity is resolved, a complete accessible contrast specification exists (text ≥ 4.5:1 for normal text over the composited surface, boundary ≥ 3.0:1 per surface tier, monochrome differentiability, accent-role separation, focus-indicator resolution), and explicit owner approval is recorded; `DEC-P02-01` re-sign remains separate and outstanding. **No claim is made that any glass specimen has passed complete contrast verification.** The `BLOCKED (do not ship)` markers in `tokens.json` and `app/globals.css` remain verbatim. Full brief: [DEC-P02-02 — Smoked Obsidian · Monochrome](phase-02-dec-p02-02-smoked-obsidian-monochrome-decision-brief.md).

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

### `DEC-P02-10` — Color Foundation: Reference-Led Direction (`OWNER-AUTHORIZED`)

- **Status:** **`OWNER-AUTHORIZED`** — recorded 2026-11-30 by explicit project-owner instruction. Documentation only: this record creates no code, CSS, component, token or configuration change, and it does not implement anything. It authorizes a **design direction**, not a palette rollout. `OWNER-AUTHORIZED` is a new scope-limited status introduced by this record; it closes nothing else.
- **Decision owner:** Project owner.
- **Exact question authorized:** Should Phase 02 adopt a **reference-led** color foundation — Linear as the primary product-direction reference, Vercel Geist for semantic architecture and accessibility roles, and Raycast and Framer for restrained neutral execution — superseding the teal-first proposal as the proposed direction?
- **Answer (owner-authorized):** **Yes — as the direction of record.** Linear's observed near-black system (owner-observed + third-party-measured) with off-white text and an indigo accent family is the proposed product direction; Geist's role architecture governs semantic status color structure; Raycast/Framer govern restraint. Full detail, provenance and computations: [Reference-Led Color Foundation Brief](phase-02-reference-led-color-foundation-brief.md).
- **Approved scope (direction only):**
  1. The reference hierarchy: Linear primary; Geist (architecture + a11y role model); Raycast and Framer (restraint references; no values adopted).
  2. The Dark-theme **documented direction**: `Canvas #08090A` · `Surface #0F1011` · `Elevated #191A1B` · `Hover #28282C` · `Accent tint #18182F`; text `#F7F8F8` / `#D0D6E0` / `#8A8F98` / `#62666D` (quaternary restricted to large-text roles); accent family `#5E6AD2` (brand) · `#7170FF` (interactive) · `#828FFF` (hover) · `#18182F` (tint) — all computed against the surfaces (see brief §4, §8).
  3. The Light theme as the **documented, contrast-computed proposal** (brief §5) from verified references (official Mercury White `#F7F8F8`, official Nordic Gray `#232326`, universal `#FFFFFF`, ICT Atlas carry-overs recomputed) — not yet owner-signed; requires `DEC-P02-01` re-sign.
  4. Geist's semantic role architecture (Backgrounds 1/2; Color 1–3 component backgrounds; Color 4–6 borders; Color 7–8 high-contrast; Color 9–10 text/icons) for success/warning/error/info/neutral — exact success/info hex values remain **PENDING** verification; ICT Atlas carry-over candidates (`#E0877F`, `#D9A857`, neutral-first info) are documented with computed contrast and require re-sign.
  5. Supersession of the **teal-first recommendation** (`#55B8A5` Dark Teal primary-action proposal; `README` §17.2/§17.8; `tokens.json` Dark teal mappings; `design-system.md` Teal brand-color language) **as the proposed direction**.
- **Explicitly NOT approved / NOT authorized:**
  1. No implementation of any kind — `tokens.json`, `app/globals.css`, `tailwind.config.ts`, components, tests, workflows, database and deployment are all untouched; the `BLOCKED (do not ship)` markers remain verbatim.
  2. **No exact button pair is approved** — `DEC-P02-02` remains `OPEN`/`BLOCKED`; its teal options are superseded **as candidates**; the replacement pair (verified candidates incl. white-on-`#5E6AD2` = **4.70:1**; `#08090A`-on-`#7170FF` = **5.18:1**; `#08090A`-on-`#828FFF` = **6.95:1**) awaits the owner's explicit re-decision. White-on-`#7170FF` (**3.84:1**) and white-on-`#828FFF` (**2.87:1**) are recorded as failing pairs — do not use.
  3. No final Light-theme sign-off, no selected/tint value for light, no success/info hue selection, no Geist hex adoption, no code-surface change, no brand-mark recolor, no Figma approval.
  4. No status change to any other decision: `DEC-P02-01` (`OPEN`, re-scope required), `DEC-P02-02` (`OPEN`), `DEC-P02-03`…`DEC-P02-08` (`OPEN`), `DEC-P02-09` (`OWNER-APPROVED`, preserved verbatim), all `OD-*`.
- **Reconciliation rule:** where any existing document still asserts teal-first brand/primary-action language, it is **stale pending the downstream manifest** (brief §10) and must not be used to justify implementation. The contradiction is recorded, not left silent.
- **Preserved normative policy:** `DEC-P02-09` — system preference only; no toggle; no persistence or override; print/PDF theme-independent; functional controls unaffected. The reference-led palette ships exclusively through the unchanged `:root` / `@media (prefers-color-scheme: dark)` / `@media print` mechanism with `darkMode: 'media'`.
- **Provenance discipline:** every value is tagged in the brief (official vendor source / third-party measurement / owner-observed-unverified / ICT Atlas carry-over / computed / pending). Values not fetched from a primary source are never presented as vendor tokens. Verified facts: official brand values `#F7F8F8` (Mercury White) and `#232326` (Nordic Gray) from `linear.app/brand`; Geist role architecture from `vercel.com/geist/colors` (exact hex unextractable — all Geist steps PENDING). Third-party conflicts (`#222326`, `#F4F5F8`) are recorded and lose to the official source.
- **Evidence base:** brief §§1–11; live verification of branch/PR identity (PR #40, `dd4a7d4` base); WCAG 2.2 re-computation of every cited pair; zero changes to runtime files (verified via diff).
- **Required owner response:** **None** for the direction — it is recorded. Future required responses (separately gated): (1) re-decision of `DEC-P02-02` (dark primary-button pair, against the reference-led palette); (2) re-sign of `DEC-P02-01` Foundations against the revised palette.

---

## 5. Owner Sign-Off Template (Copy & Complete to Unblock)

```markdown
### Owner Decision Sign-Off — Phase 02 Core Components
- DEC-P02-01 (Foundations & Brand): [ ] Approve  [ ] Approve with edits (requested edits: ___)  [ ] Reject — per the revision 5 re-scope brief ([phase-02-dec-p02-01-foundations-brand-rescope-brief.md](phase-02-dec-p02-01-foundations-brand-rescope-brief.md)) §6.2; all §4 architecture is recommendations, `DEC-P02-01` remains `OPEN` until explicit owner sign-off; Reject leaves the decision `OPEN` or requires a separately recorded owner disposition; no choice is preselected. `DEC-P02-02` is a separate decision with its own R-A/R-B/R-C choices and remains `OPEN`/`BLOCKED` (see next line).
- DEC-P02-02 (Dark Primary Button Contrast): ~~Option A (#090B0D)  Option B (#111416)  Option C (#16766B fill)~~ — **superseded as candidates by DEC-P02-10 (revision 4)**; ~~record the re-decision against the reference-led palette instead (e.g. [ ] White on `#5E6AD2` (4.70:1)  [ ] `#08090A` on `#7170FF` (5.18:1)  [ ] `#08090A` on `#828FFF` (6.95:1)  [ ] Other proposed pair (full hexes + computed ratio required): ___)~~ — **revision 7 (2026-12-02): the flat `R-A`/`R-B`/`R-C` candidates are superseded as primary-button fill candidates by the owner's Smoked Obsidian · Monochrome direction; the previous R-B primary-fill selection is superseded and R-B is an accent-role reference only. Record the decision in §9 of the [Smoked Obsidian · Monochrome brief](phase-02-dec-p02-02-smoked-obsidian-monochrome-decision-brief.md) (D1 specimen identity · D2 scope · D3 hierarchy · D4 evidence gate · D5 supersession confirmation) — every box blank; approval pending; no pair, treatment or specimen is approved; no pair is approved by DEC-P02-10**
- DEC-P02-03 / OD-31 (Component Architecture): [ ] Option A (Custom first)  [ ] Option B (Radix/shadcn: ___)  [ ] Option C (100% Custom)
- DEC-P02-04 (Figma 00–02 Gate): [ ] Option A (Require Figma 00–02 first)  [ ] Option B (Spec + Code Specimen)
- DEC-P02-05 (Component Inventory): [ ] Option A (Tier 1 Groups A–E)  [ ] Option B (All ODs first)  [ ] Option C (Groups A/B/D/E only)
- DEC-P02-06 (OD Triage): [ ] Confirm Group A/B split  [ ] Also resolving now: ___
- DEC-P02-07 / OD-25 (Typography / Font Licence): [ ] Option A (System SolaimanLipi + OFL Noto Sans Bengali)  [ ] Option B (___)  [ ] Option C
- DEC-P02-08 / OD-26 (WCAG 2.2 AA Gate): [ ] Option A (Automated + Manual)  [ ] Option B (Automated now, Manual Phase 10)
- DEC-P02-09 (Theme Policy): **APPROVED 2026-11-30** — system/browser `prefers-color-scheme` only; no toggle, no override, no persistence; print/PDF theme-independent (no further signature required)
- DEC-P02-10 (Reference-Led Color Foundation): **RECORDED 2026-11-30 (owner-authorized direction)** — Linear-led reference-led palette direction; teal-first superseded as proposed direction. Direction only: [x] recorded — **no implementation, token, CSS, component or exact button-pair approval is implied** (no signature required for the direction; `DEC-P02-01` re-sign and `DEC-P02-02` re-decision remain outstanding)
```

---

## 6. Decision History (append-only)

| Revision | Date | Change | Evidence |
|---|---|---|---|
| 1 | 2026-11-30 | Initial pack: `DEC-P02-01` … `DEC-P02-08` all recorded `OPEN`. | PR #38 |
| 2 | 2026-11-30 | `DEC-P02-09` (Theme Policy) added and recorded **`OWNER-APPROVED`**; all other decisions remain `OPEN`; no decision status outside `DEC-P02-09` changed. | This PR; PR #37 implementation, `origin/main` @ `557d604` |
| 3 | 2026-11-30 | `DEC-P02-02` decision-preparation brief added ([phase-02-dec-p02-02-dark-primary-button-contrast-decision-brief.md](phase-02-dec-p02-02-dark-primary-button-contrast-decision-brief.md)); live-state verification (`origin/main` @ `dd4a7d4`, PR #39 merged), independent WCAG 2.2 contrast re-verification (all decision-critical figures confirmed; two ancillary precedent figures annotated in [Contrast & Foundations Brief](phase-02-contrast-and-foundations-brief.md) §2.1). **No decision status changed** — `DEC-P02-09` remains `OWNER-APPROVED`; `DEC-P02-01`…`DEC-P02-08` remain `OPEN`; `DEC-P02-02` remains `OPEN`/`BLOCKED` and no option is approved. Documentation-only; no tokens, CSS, code, tests or workflows changed. | This PR; `origin/main` @ `dd4a7d4` |
| 4 | 2026-11-30 | `DEC-P02-10` (Reference-Led Color Foundation) added and recorded **`OWNER-AUTHORIZED` (direction only)** — Linear primary reference, Geist semantic architecture, Raycast/Framer restraint; teal-first superseded **as the proposed direction** (not as implemented values — none implemented); `DEC-P02-02` remains `OPEN`/`BLOCKED` with its teal options superseded **as candidates**; `DEC-P02-01` re-scope required before re-sign; `DEC-P02-09` preserved verbatim; every exact value provenance-tagged (official / third-party / owner-observed-unverified / ICT Atlas carry-over / computed / pending); all cited contrast ratios independently recomputed (white-on-`#5E6AD2` = **4.70:1**; white-on-`#7170FF` = **3.84:1** ❌; white-on-`#828FFF` = **2.87:1** ❌); Geist exact hex steps recorded as `PENDING` (architecture verified, values not extractable). **No status of any existing decision changed** (`DEC-P02-01`…`DEC-P02-08` `OPEN`; `DEC-P02-09` `OWNER-APPROVED`). Documentation-only; PR #40 updated; no tokens, CSS, code, tests or workflows changed; no PR merged/closed. | This PR; owner instruction 2026-11-30; live verification of branch/PR identity (PR #40, `dd4a7d4`) |
| 5 | 2026-12-01 | `DEC-P02-01` Foundations & Brand **re-scope brief** added ([phase-02-dec-p02-01-foundations-brand-rescope-brief.md](phase-02-dec-p02-01-foundations-brand-rescope-brief.md)) — decision preparation only: reference-derived principles, re-scoped semantic architecture (brand accent → indigo family; dark/light roles; typography, status, focus/selected/disabled, responsive, motion, print, Figma gate), every proposed pair independently contrast-computed, `DEC-P02-02` options R-A/R-B/R-C computed with **no selection**. **No decision status changed** — `DEC-P02-09` remains `OWNER-APPROVED`; `DEC-P02-10` remains `OWNER-AUTHORIZED` (direction only); `DEC-P02-01`…`DEC-P02-08` remain `OPEN`; `DEC-P02-02` remains `OPEN`/`BLOCKED` and no option is approved. Documentation-only; no tokens, CSS, code, tests or workflows changed; no PR merged/closed. | This PR; live verification of branch/PR identity (PR #40, `2c78791`) |
| 6 | 2026-12-01 | `DEC-P02-02` decision brief **V2 revision** ([phase-02-dec-p02-02-dark-primary-button-contrast-decision-brief.md](phase-02-dec-p02-02-dark-primary-button-contrast-decision-brief.md) §V2) — incorporates the merged [Premium Button Study V3](explorations/phase-02-premium-button-study.html) (PR #43, `origin/main` @ `330b1cd`) as visual evidence (Premium Glass / Glow · Outline / Ghost · Solid Accent families; six workflow contexts), independently recalculates `R-A` (4.6999 → 4.70:1), `R-B` Dark (5.1850 → 5.18:1), and `R-C` Dark (6.9484 → 6.95:1) with Light `#FFFFFF` on `#5E6AD2` (4.70:1) for all three, and presents a blank V2 owner selection (`SELECT R-A` / `SELECT R-B` / `SELECT R-C` / `REQUEST REVISION / NONE`). **No decision status changed** — `DEC-P02-09` remains `OWNER-APPROVED`; `DEC-P02-10` remains `OWNER-AUTHORIZED` (direction only); `DEC-P02-01`…`DEC-P02-08` remain `OPEN`; `DEC-P02-02` remains `OPEN`/`BLOCKED` and no candidate is selected or approved. Documentation-only; no tokens, CSS, code, tests or workflows changed; no PR merged/closed. | This PR; live verification (PR #43 `MERGED`, merge commit `330b1cd` = `origin/main` HEAD; V3 artifact present on `main`) |
| 7 | 2026-12-02 | `DEC-P02-02` **Smoked Obsidian · Monochrome decision brief** added ([phase-02-dec-p02-02-smoked-obsidian-monochrome-decision-brief.md](phase-02-dec-p02-02-smoked-obsidian-monochrome-decision-brief.md)) — records the owner's revised Dark primary-button direction (black/near-black canvas; smoked monochrome glass surface; restrained glow and layered depth; monochrome primary-button treatment; violet/indigo retained as accent role, not the primary button fill) and the owner's condition that the existing V3 specimen be used with that exact name only if verified in the merged artifact, with no invention or recreation. **Specimen-name verification: negative** — the merged V3 artifact (blob `a5fd7fe0455dfa7048f608b4f6729b0ed5232bf9`) contains `Outline / Ghost`, `Premium Glass / Glow`, `Solid Accent · R-A/R-B/R-C` and zero occurrences of `smoked`/`obsidian`/`monochrome`; the words are absent from all 256 commits of history. **Previous R-B primary-fill selection recorded as superseded; R-B documented as accent-role reference only; `R-A`/`R-B`/`R-C` superseded as primary-button fill candidates; no R-B owner-selection record found in the repository, its history, PR #44 discussion, issues or remote branches.** The existing framework cannot represent a multi-layer monochrome glass treatment as a flat pair, so the brief is prepared with **approval pending** and lists the required contrast/accessibility evidence (E1–E16). **No decision status changed** — `DEC-P02-09` remains `OWNER-APPROVED`; `DEC-P02-10` remains `OWNER-AUTHORIZED` (direction only); `DEC-P02-01`…`DEC-P02-08` remain `OPEN`; `DEC-P02-02` remains `OPEN`/`BLOCKED`; no specimen adopted, invented, recreated or edited; no claim that any glass specimen has passed complete contrast verification. Documentation-only; no tokens, CSS, code, tests or workflows changed; no PR merged/closed. | This PR; live verification (`origin/main` @ `bca5f9da959a045ec118e20f773a8416b123f3cd`, PR #44 `MERGED` 2026-12-02T13:17:20Z; V3 artifact blob verified three ways; name grep 0 matches) |

No decision has been withdrawn, renumbered, or overwritten. Revision 4 supersedes the teal-first **proposed direction** (a recommendation, not a decision) via `DEC-P02-10`; every recorded decision's status is explicitly unchanged. Earlier status text (revision 1, "ALL DECISIONS `OPEN`") is retained here as history and is no longer the current status. Revision 5 adds the `DEC-P02-01` re-scope brief as recommendations only; it changes no status and approves nothing. Revision 7 records the owner's 2026-12-02 revised Dark primary-button direction and the supersession of the previous R-B primary-fill selection; it supersedes the flat `R-A`/`R-B`/`R-C` set **as primary-button fill candidates** and the §V2.7 selection form **as a live instrument**, creates no specimen, approves nothing, and changes no status — `DEC-P02-02` remains `OPEN`/`BLOCKED` with approval pending.
