# ICT Atlas — DEC-P02-01 Foundations & Brand Re-scope Brief (Decision Preparation — Not Approval)

- **Date:** 2026-12-01
- **Document type:** Owner decision brief — decision preparation only (**not** an approval, **not** an implementation)
- **Decision:** `DEC-P02-01` — Foundations and Brand (Phase 02, Group A)
- **Repository:** `Tanim-Boss/HSC-ALIM-ICT-Question-Bank`
- **Current branch:** `arena/eae209f8-hsc-alim-ict-question-bank` (branched from `2c787910e71c44548df3d5a54c918fbd8f7015fb`, merge of PR #40)
- **Verified `origin/main` HEAD (live, 2026-12-01):** `2c787910e71c44548df3d5a54c918fbd8f7015fb` — "Merge pull request #40 from Tanim-Boss/arena/0ba677fb-hsc-alim-ict-question-bank"
- **Parent index:** [Phase 02 Owner Decision Pack](phase-02-owner-decision-pack.md) · [DEC-P02-10 Reference-Led Color Foundation](phase-02-reference-led-color-foundation-brief.md) · [DEC-P02-02 Dark Primary Button Contrast](phase-02-dec-p02-02-dark-primary-button-contrast-decision-brief.md)

> # **DEC-P02-01 REMAINS `OPEN`.**
>
> This brief **re-scopes** Foundations and Brand against the owner-authorized reference-led direction (`DEC-P02-10`) so the owner can re-sign from evidence. It **does not approve** Foundations, any token value, any button pair, or any implementation. Every candidate below is a **recommendation** unless the text explicitly says otherwise. **No candidate is `OWNER-APPROVED`.**
>
> **`DEC-P02-02` REMAINS `OPEN`/`BLOCKED`.** Viable reference-consistent options with independent contrast calculations are provided in §6.1. **No option is selected on the owner's behalf.** The `BLOCKED (do not ship)` markers in `tokens.json` and `app/globals.css` remain verbatim.
>
> **`DEC-P02-09` (Theme Policy) is preserved verbatim** — system preference only, no manual toggle, no persistence or override, print/PDF theme-independent. **`DEC-P02-10` remains `OWNER-AUTHORIZED` (direction only).** `DEC-P02-03`…`DEC-P02-08` remain `OPEN`. Nothing in this brief changes any recorded status.
>
> **Required owner responses (future, not granted by this document):** (1) re-decision of `DEC-P02-02` (§6.1); (2) re-sign of `DEC-P02-01` Foundations against the re-scoped architecture (§4) or requested edits. Until then, implementation must not assume an answer.

---

## 1. Executive summary

**Purpose.** PR #40 / `DEC-P02-10` superseded the teal-first proposal as the proposed color direction (Linear-led near-black surfaces, indigo accent family, Geist semantic architecture) but did not re-sign Foundations. `DEC-P02-01` therefore cannot be signed against stale teal text (`design-system.md` §§1–2, `tokens.json`, `README.md` §17.2 tables, `app/icon.svg` teal dot). This brief re-scopes `DEC-P02-01` into a single decision-ready architecture the owner can approve, approve with edits, or reject — without duplicating the full `DEC-P02-10` provenance record, which remains the evidence base for every hex below.

**What the evidence supports (recommendations, all `OPEN`):**

1. **Brand:** retain the original Atlas Grid monogram (`currentColor`, monochrome path valid in both themes and print) and Geist Sans wordmark; re-scope the brand accent from Teal to the indigo family. The favicon's hardcoded teal dot is stale and must be re-scoped at implementation time (§4.1).
2. **Dark foundation:** `Canvas #08090A` · `Surface #0F1011` · `Elevated #191A1B` · `Hover #28282C` · tint `#18182F`; text `#F7F8F8` / `#D0D6E0` / `#8A8F98` / `#62666D` (quaternary restricted to large-text roles, banned on Hover); accent `#5E6AD2` (fills) / `#7170FF` (interactive text) / `#828FFF` (hover, focus, accent text). Every pair is computed in §5; the binding constraints are that `#5E6AD2` **fails normal-text AA on every dark surface** (max 4.24:1) and `#62666D` **fails normal-text AA everywhere** (max 3.45:1).
3. **Light foundation:** `Canvas #F7F8F8` (official Mercury White) · `Surface #FFFFFF` · elevation via border (no fill) · `Hover #F7F8F8`; text `#232326` (official Nordic Gray) / `#6B7076` / `#777D83` (large-text only); `#5E6AD2` normal-text links **only on `#FFFFFF`** (4.70:1; 4.42:1 on Canvas fails). `#7170FF` is large/icon-only on light; `#828FFF` **fails even large text and SC 1.4.11 on light** (2.87:1 max) and must not be used for text or meaningful icons in Light.
4. **DEC-P02-02:** three viable reference-consistent options are computed (§6.1): white-on-`#5E6AD2` (4.70:1, both themes), `#08090A`-on-`#7170FF` (5.18:1, dark), `#08090A`-on-`#828FFF` (6.95:1, dark). The naive white-on-violet pairs fail (3.84:1, 2.87:1) and are documented as rejected. **No selection is made here.**
5. **Status colors:** warning (`#D9A857` / `#B77C2B`) and error (`#E0877F` / `#B6534C`) ICT Atlas carry-overs recompute to AA on the new surfaces and are carried as candidates; **success green and info blue remain `PENDING`** (no verified source; teal reuse is superseded); info neutral-first is the verified fallback candidate. Light selected tint is also `PENDING` (no verified analog of `#18182F`; do not invent).
6. **Typography, motion, responsive, print, Figma:** the locked Geist Sans / Geist Mono / Bengali stack, 4 px grid, 320 px minimum, transform/opacity-only motion with `prefers-reduced-motion`, theme-independent ink-on-paper print, and the Figma Pages 00–02 gate are carried forward unchanged in substance; font licensing (`DEC-P02-07`) and the WCAG 2.2 AA verification gate (`DEC-P02-08`) remain `OPEN` and are restated as re-sign preconditions (§4.5, §4.12–§4.15, §5.7).

**Unresolved decisions the owner must still take:** `DEC-P02-02` pair (§6.1); `DEC-P02-01` re-sign (approve / approve with edits / reject, §6.2); plus the `PENDING` sub-questions (success/info hues, light tint, code surface, shared accent, quaternary rule, P3 policy) framed as sub-questions under `DEC-P02-01` — **no new decision IDs are created** (§6.4).

---

## 2. Verified repository baseline and source provenance

### 2.1 Preflight (mandatory — executed live 2026-12-01)

| # | Check | Expected | Verified result | Status |
|---|---|---|---|---|
| 1 | Repository | `Tanim-Boss/HSC-ALIM-ICT-Question-Bank` | `gh repo view` → `Tanim-Boss/HSC-ALIM-ICT-Question-Bank`, default branch `main` | ✅ Match |
| 2 | PR #40 | merged | `state: MERGED`, `mergedAt: 2026-12-01T10:24:20Z`, `baseRefName: main`, `headRefName: arena/0ba677fb-hsc-alim-ict-question-bank`, title "docs(design): record reference-led color foundation direction (DEC-P02-10)" | ✅ Match |
| 3 | PR #40 merge commit | `2c787910e71c44548df3d5a54c918fbd8f7015fb` | `mergeCommit.oid = 2c787910e71c44548df3d5a54c918fbd8f7015fb` | ✅ Match |
| 4 | `origin/main` | contains merge commit | `git rev-parse origin/main` = `2c787910e71c44548df3d5a54c918fbd8f7015fb`; `git merge-base --is-ancestor` → ancestor; `git diff HEAD origin/main` empty | ✅ Match |
| 5 | Local branch / HEAD | branched from verified `origin/main` | `arena/eae209f8-hsc-alim-ict-question-bank` @ `2c787910e71c44548df3d5a54c918fbd8f7015fb` | ✅ Match |
| 6 | Working tree | clean (previous session reported dirty copies) | `git status` → "nothing to commit, working tree clean"; `git stash list` empty; no uncommitted/untracked files | ✅ Clean — see note below |
| 7 | Runtime files at baseline | unchanged by PR #40 | `tokens.json` / `app/globals.css` still carry the teal palette and `BLOCKED (do not ship)` markers verbatim | ✅ Match |

**Previous-session discrepancy (resolved without modification):** the prior session reported uncommitted/untracked copies of PR #40's documentation changes in the local clone. On 2026-12-01 the workspace was inspected **before any action**: the tree is clean and `HEAD` equals `origin/main` exactly. No reset, clean, restore, delete, overwrite or reapply was performed or needed. Had the tree been dirty, work would have stopped here per the mandate. The clean state is recorded as evidence; no existing work was modified or destroyed.

### 2.2 Source documents inspected (actual `main` branch)

All read directly from the working tree at `2c78791` (no reliance on historical reports):

- `docs/design/phase-02-owner-decision-pack.md` (revision 4) — decision index, `DEC-P02-09` / `DEC-P02-10` records, sign-off template.
- `docs/design/phase-02-reference-led-color-foundation-brief.md` (`DEC-P02-10`) — reference hierarchy, provenance table (S1–S19), dark/light proposals, contrast matrix, downstream manifest.
- `docs/design/phase-02-contrast-and-foundations-brief.md` — teal-first historical analysis (superseded as direction; arithmetic retained for superseded hexes).
- `docs/design/phase-02-dec-p02-02-dark-primary-button-contrast-decision-brief.md` — teal Options A/B/C historical analysis (superseded as candidates).
- `docs/design/phase-02-typography-and-accessibility-brief.md` — `DEC-P02-07` licensing audit, `DEC-P02-08` verification gate.
- `docs/design/phase-02-components-and-open-decisions-brief.md` — `DEC-P02-03`…`DEC-P02-06`, `OD-*` matrix.
- `docs/design/design-system.md`, `docs/design/implementation-guidelines.md`, `docs/design/component-architecture.md`, `docs/design/typography.md` — Foundations contracts.
- `docs/design/tokens.json`, `app/globals.css` — locked teal palette, `BLOCKED` markers, print block, reduced-motion block.
- `docs/design/brand-mark.svg`, `components/brand-mark.tsx`, `app/icon.svg`, `app/page.tsx`, `components/staff-questions/*` (consumer scan) — brand and downstream impact.
- `README.md` §17 (esp. §17.2, §17.8, §17.10–§17.12, §17.15–§17.18) — governing specification (stale teal language reconciled in §2.4).

### 2.3 Reference provenance (live re-verification 2026-12-01)

Tags: **[OFFICIAL]** = vendor's own site/docs fetched this session; **[THIRD-PARTY]** = independent publication, treated as measurement not vendor token; **[OWNER-OBSERVED]** = owner-supplied observed value (DEC-P02-10 mandate), not vendor-published; **[ICT Atlas]** = pre-existing locked value re-used with contrast recomputed; **[COMPUTED]** = WCAG 2.2 derivation (§5.1); **[PENDING]** = not selectable until verified.

| Value | Tag | Live verification (2026-12-01) |
|---|---|---|
| `#F7F8F8` Mercury White, `#232326` Nordic Gray | **[OFFICIAL]** | `linear.app/brand` fetched verbatim: "Monochrome usage is preferred in Mercury White (#F7F8F8) or Nordic Gray (#232326)" — unchanged from DEC-P02-10 |
| Geist role architecture (Backgrounds 1/2; Color 1–3; 4–6; 7–8; 9–10; 10 scales; P3) | **[OFFICIAL]** | `vercel.com/geist/colors` fetched verbatim (chunk 1 of 2); architecture confirmed; **exact hex steps still not extractable** — all Geist hex remain `PENDING` |
| Geist typography classes (Heading/Button/Label/Copy) | **[OFFICIAL]** | `vercel.com/geist/typography` fetched; ICT Atlas keeps its own token scale (§4.5) — Geist classes are a consistency reference, not adopted values |
| `#08090A`, `#0F1011`, `#191A1B`, `#5E6AD2`, `#7170FF`, `#828FFF`, `#D0D6E0`, `#8A8F98` | **[THIRD-PARTY] + [OWNER-OBSERVED]** (consistent) | `linear.app/` product surfaces observed (near-black ground, tonal steps, restrained accent); third-party CSS measurements corroborate the same family (e.g. `--primary: #5e6ad2; --accent: #7170ff; --background: #08090a; --text: #f7f8f8`). **Not claimed as published Linear tokens** — Linear publishes brand assets/naming, not a full UI token set |
| `#28282C`, `#18182F`, `#62666D` | **[OWNER-OBSERVED]** | No primary source surfaced; consistent with the observed family; `PENDING` corroboration (carried from DEC-P02-10) |
| Raycast restraint, Framer restraint, Design+Code editorial | **[OFFICIAL]** (behavioral) | `raycast.com` (near-black ground, keycap-hint command chrome, no decorative color), `framer.com` (neutral canvas, typography-led hierarchy), `designcode.io` (numbered catalogue, meta lines) fetched; **no hex values adopted** from any of the three. Raycast homepage swatches (`#FF6363` etc.) are clipboard-demo imagery, not UI tokens |
| ICT Atlas carry-overs (`#17191B`, `#6B7076`, `#777D83`, `#B6534C`, `#B77C2B`, `#E0877F`, `#D9A857`, `#E8EAEC`, `#1B2024`, `#F2F4F5`, `#D9E8AE`) | **[ICT Atlas]** | Read from `tokens.json` / `README.md` §17.2; every pair recomputed on the new surfaces (§5) |
| `#FFFFFF` | **[COMPUTED/universal]** | Universal constant; Light surface / print sheet / button label candidate |

**Standing rule:** no hex appears in §4 unless listed above; anything not listed is `PENDING` and may not be used. Third-party conflicts (`#222326`, `#F4F5F8`) lose to the official `linear.app/brand` values (DEC-P02-10 D-R1/D-R2, carried forward). ACS and Udvash are excluded as references per the mandate (README §17.1 inspection table already records ACS as unavailable and Udvash as academic framing only, not a UI reference).

### 2.4 Stale-language reconciliation (normative)

Where any existing document still asserts teal-first brand/primary-action language, it is **stale pending the §7 manifest** and must not justify implementation. The contradiction is recorded, not left silent:

| Location | Stale assertion | Disposition |
|---|---|---|
| `README.md` §17.2 ("teal as the ICT Atlas identity color"), §17.2.1 tables, §17.8 ("Ink text on Teal in dark theme") | Teal identity + 2.17:1 pair | Stale as direction; `DEC-P02-02` question open against indigo (§6.1) |
| `docs/design/design-system.md` §1 ("approved brand Teal"), §2 (Teal tables, "success reuses teal", "no blue info hue") | Teal brand/success/info | Stale; success/info re-scoped in §4.9 (success `PENDING`, info neutral-first candidate) |
| `docs/design/tokens.json` (dark `teal`/`tealTint` mappings, `BLOCKED` descriptions) | Teal action/focus/selected | Unchanged verbatim; `BLOCKED` stands |
| `app/globals.css` (dark `--teal`, `BLOCKED` comment) | Teal action/focus/selected | Unchanged verbatim; `BLOCKED` stands |
| `app/icon.svg` (dot `#16766B` / `#55B8A5`) | Teal locator dot | Stale; re-scope with brand (§4.1) |
| `app/page.tsx` (Teal specimen rows), `components/staff-questions/*` (`text-teal`/`bg-teal`/`border-teal`) | Teal links/hover/selection | Non-button consumers; affected by palette change at §7 time, not now |
| `docs/design/implementation-guidelines.md` §2 (Ink-on-Teal blocker note) | Teal blocker | Stale wording; blocker itself stands until §6.1 is decided |

---

## 3. Reference-derived design principles

### 3.1 Hierarchy (normative for this re-scope)

| # | Reference | Role | What it governs in ICT Atlas |
|---|---|---|---|
| 1 | **Linear** | Primary product UI, typography, spacing, navigation, interaction | Near-black ground, tonal surface steps, dense rows, restrained indigo accent, off-white text, quiet chrome |
| 2 | **Vercel Geist** | Semantic architecture + consistency | Background 1/2; Color 1–3 component backgrounds; Color 4–6 borders; Color 7–8 high-contrast; Color 9–10 text/icons; status role mapping; "draw each border once"; gray vs gray-alpha rule |
| 3 | **Raycast** | Search/command interaction, restrained micro-interactions | Command palette anatomy (input, grouped results, keycap hints, `Esc` back-then-close), no decorative color, status by text + symbol |
| 4 | **Framer** | Responsive presentation, purposeful motion | Neutral canvas, typography-led hierarchy, composed emphasis, opacity/translate-only reveals |
| 5 | **Design+Code** | Educational content, course experience | Numbered sequence, editorial measure, meta lines, question/explanation presentation |

References define **direction and method**, not copyable assets. No vendor logo, proprietary source, private asset or brand identity is reproduced as ICT Atlas's own. The Atlas Grid remains the original identity. Where a reference offers a manual theme switch (all five do), ICT Atlas deliberately does **not** recreate it — `DEC-P02-09` (system preference only) is the documented adaptation.

### 3.2 Principles (each traceable to a reference + a repository rule)

- **P1 — Content outranks chrome.** Questions, explanations and results carry the visual weight; navigation and decoration stay quiet (Linear density; README §17.1 "Content first").
- **P2 — Tonal hierarchy before borders, borders before shadows.** Canvas → Surface → Elevated carries hierarchy; 1 px borders separate; shadows are reserved for popovers/dialogs/drag (Linear tonal steps; Geist Background 1/2; `design-system.md` §2).
- **P3 — One accent family, used deliberately.** Indigo identifies primary action, focus, selection and brand moments — never screen fills (Linear "keep the violet accent for emphasis"; README §17.2 usage rules, re-scoped to indigo).
- **P4 — Semantic roles, never raw hex.** Components consume semantic tokens (text/background/border/action/state) through CSS variables/Tailwind mappings; no component-local hex, no arbitrary Tailwind colors (`implementation-guidelines.md` §1).
- **P5 — Measured AA, not scale-step copying.** Every foreground/background pair is computed (§5); Geist step lightness ordering is not copied where measured pairing differs (e.g. ICT Atlas Color 9–10 mapping uses measured-AA text pairs).
- **P6 — Never color alone.** Status, selection, validity and correctness always pair color with text, icon, shape or `aria-*` (Geist status model; README §17.12; survives greyscale print and color-vision differences).
- **P7 — Bilingual by construction.** English in Geist Sans, Bengali in scoped SolaimanLipi/Noto Sans Bengali, code in Geist Mono, math in KaTeX — never a global Bengali face, never justified Bengali (§4.5).
- **P8 — Print is a separate, theme-independent surface.** Ink-on-paper Light regardless of OS preference (§4.14; `DEC-P02-09` #7).

---

## 4. Proposed semantic foundation architecture

> **Status of this section: RECOMMENDATIONS — all `OPEN`.** Hex values are the `DEC-P02-10` direction carried into Foundations shape. Contrast for every pair is computed in §5 (cross-referenced per table). **Nothing here is approved for implementation.**

### 4.1 Brand identity and visual direction

| Element | Proposed (recommendation) | Provenance / evidence |
|---|---|---|
| Product name | **ICT Atlas** — intact in English chrome; Bengali UI keeps the Latin wordmark unless a future localization decision approves otherwise | `design-system.md` §1 (unchanged) |
| Mark | **Atlas Grid** — open-`A` on 24×24 grid, 1.75 px `currentColor` strokes, centered crossbar, upper-right locator node; no gradient, mascot, 3D or app tile | `brand-mark.svg` + `components/brand-mark.tsx` (verified present) |
| Mark color | **Monochrome `currentColor` path is valid in both themes and print** — set to the active theme's primary text (or brand accent for the locator detail only). The "approved brand Teal" locator language is **stale**; re-scope the locator to the indigo family at re-sign | `design-system.md` §1 (stale — §2.4) |
| Wordmark | Geist Sans; `ICT` stronger weight, `Atlas` regular/medium; mark + live text lockup on one optical baseline (never an uneditable path) | `design-system.md` §1 (unchanged) |
| Brand accent | **Indigo family** (`#5E6AD2` brand / `#7170FF` interactive / `#828FFF` hover) replaces Teal as the locator/action color — subject to the per-theme constraints in §4.8 | `DEC-P02-10` direction; §5 |
| Favicon | `app/icon.svg` currently hardcodes a teal dot (`#16766B` / `#55B8A5`) — **stale**; re-scope to the indigo family (or monochrome) at §7 time. Optical balance at 16–24 px and favicon/mark alignment remain owner-review checks | Verified in repo; `phase-02-contrast-and-foundations-brief.md` §1 |
| Positioning | Premium, trustworthy study/examination workspace — intelligent, precise, academically serious, modern, approachable; not childish or ornamental | `design-system.md` §1 (unchanged) |

### 4.2 Dark foundation (proposed)

| Role | Hex | Provenance | Contrast (see §5.2) | Allowed use |
|---|---|---|---|---|
| Canvas (Background 1) | `#08090A` | [THIRD-PARTY + OWNER-OBSERVED] | — | Page background |
| Surface (Background 2 / Color 1) | `#0F1011` | [OWNER-OBSERVED — PENDING corroboration] | — | Cards, panels, forms, inputs |
| Elevated (Color 2) | `#191A1B` | [OWNER-OBSERVED — PENDING] | — | Popovers, dialogs, raised surfaces |
| Hover (Color 3 / active) | `#28282C` | [OWNER-OBSERVED — PENDING] | — | Hover fills for neutral controls |
| Accent tint | `#18182F` | [OWNER-OBSERVED — PENDING] | boundary 1.10:1 vs Surface (decorative-only) | Tinted fills for small accent-marked elements (badges, selection markers) — never a general surface; always paired with a non-color cue |
| Primary text | `#F7F8F8` | [OFFICIAL] | 18.73 / 17.90 / 16.38 / 13.80 ✅ normal (AAA) | Body, headings, labels |
| Secondary text | `#D0D6E0` | [OWNER-OBSERVED — PENDING] | 13.64 / 13.04 / 11.93 / 10.05 ✅ normal | Secondary copy, table text |
| Tertiary text | `#8A8F98` | [OWNER-OBSERVED — PENDING] | 6.13 / 5.86 / 5.36 / 4.52 ✅ normal (Hover tight) | Metadata, timestamps; on Hover prefer `#D0D6E0` |
| Quaternary text | `#62666D` | [OWNER-OBSERVED — PENDING] | 3.45 / 3.30 / 3.02 / 2.55 ❌ normal | **Restricted:** large-text only on Canvas/Surface/Elevated; **never on Hover**; never essential text |
| Brand Indigo (fills) | `#5E6AD2` | [THIRD-PARTY + OWNER-OBSERVED] | 4.24 / 4.05 / 3.71 / 3.12 — ❌ normal; ✅ large/icon | Fills only; never normal-size text on dark |
| Interactive accent | `#7170FF` | [THIRD-PARTY + OWNER-OBSERVED] | 5.18 / 4.96 / 4.53 / 3.82 — ✅ normal (first three) | Normal text/links on Canvas/Surface/Elevated; large/icon on Hover |
| Accent hover | `#828FFF` | [OWNER-OBSERVED — PENDING] | 6.95 / 6.64 / 6.08 / 5.12 ✅ normal (all) | Preferred accent text/link/focus candidate |
| Hairline border | `#28282C` | [OWNER-OBSERVED] | 1.30:1 vs Surface ❌ SC 1.4.11 | Passive separators only — never sole control identifier |
| Control boundary | `#8A8F98` | [OWNER-OBSERVED] | 5.86:1 vs Surface ✅ SC 1.4.11 | Accessible control boundary |
| Focus ring | `#828FFF` | [OWNER-OBSERVED — PENDING] | 6.64:1 vs Surface ✅ SC 1.4.11 | 2 px + 2 px offset (unchanged contract) |
| Selected border | `#7170FF` or `#828FFF` | [THIRD-PARTY/OWNER-OBSERVED] | 4.96 / 6.64 ✅ SC 1.4.11 | Paired with tinted fill + non-color cue |

### 4.3 Light foundation (proposed)

| Role | Hex | Provenance | Contrast (see §5.3) | Allowed use |
|---|---|---|---|---|
| Canvas (Background 1) | `#F7F8F8` | [OFFICIAL] | — | Page background |
| Surface (Background 2 / Color 1) | `#FFFFFF` | [COMPUTED/universal] | 1.06:1 vs Canvas (tonal step — borders required) | Cards, panels, forms, inputs |
| Elevated | none — elevation via 1 px border + tonal step | [ICT Atlas] | — | "Borders before shadows" retained; no light elevated fill |
| Hover surface | `#F7F8F8` | [OFFICIAL] (reuse) | — | Hover on white cards steps to Mercury White |
| Primary text | `#232326` | [OFFICIAL] | 14.73 / 15.67 ✅ normal | Body, headings, labels |
| Secondary text | `#6B7076` | [ICT Atlas] | 4.69 / 4.99 ✅ normal (Canvas tight) | Body-size secondary copy |
| Tertiary text | `#777D83` | [ICT Atlas] | 3.91 / 4.16 — large only | Large text/metadata only (unchanged restriction) |
| Brand Indigo | `#5E6AD2` | [THIRD-PARTY + OWNER-OBSERVED] | 4.42 ❌ / 4.70 ✅ | Normal text/links **only on `#FFFFFF`**; large/icon on Canvas |
| Interactive accent | `#7170FF` | [THIRD-PARTY + OWNER-OBSERVED] | 3.61 / 3.84 — large/icon only | Large text/icons only |
| Accent hover | `#828FFF` | [OWNER-OBSERVED — PENDING] | 2.70 / 2.87 ❌ | **Decorative only on light — never text or meaningful icons** |
| Hairline border | `#E8EAEC` | [ICT Atlas] | 1.21:1 vs Surface ❌ SC 1.4.11 | Passive separators only |
| Control boundary | `#6B7076` | [ICT Atlas] | 4.99:1 ✅ SC 1.4.11 | Accessible control boundary |
| Focus ring | `#5E6AD2` | [THIRD-PARTY + OWNER-OBSERVED] | 4.42 / 4.70 ✅ SC 1.4.11 | 2 px + 2 px offset |
| Selected tint | — | — | — | **`PENDING`** — no verified light analog of `#18182F`; do not invent (§6.2) |

### 4.4 Canvas, surface, elevated, hover and border roles (Geist mapping)

- **Background 1 ⇒ Canvas** (`#08090A` dark / `#F7F8F8` light): default element background; color sits on it.
- **Background 2 ⇒ Surface** (`#0F1011` / `#FFFFFF`): secondary, used sparingly for subtle differentiation; components sit on Surface with Canvas behind.
- **Color 1–3 ⇒ Surface → Elevated → Hover** (dark): component default → hover → active. Exact step assignment is fixed at token-implementation time with the P3 policy decision (§6.2); automated checks measure sRGB hex.
- **Color 4–6 ⇒ hairline → hover border → control boundary** (see §4.2/§4.3). Solid gray by default; gray-alpha only when the edge must blend (shadows/overlays). "Draw each border once" — alpha borders double-up at intersections and are avoided.
- **Color 7–8 ⇒ reserved** for a future high-contrast moment (e.g. active primary emphasis); not used by default; not approved for general use.
- **Color 9–10 ⇒ tertiary/secondary text → primary text** (measured-AA pairing, not scale-step copying).
- **Elevation:** dark elevation is tonal (Canvas → Surface → Elevated); light elevation is borders + restrained shadows for popovers/dialogs/drag only. No card shadow by default; no glow.

### 4.5 Typography hierarchy and font licensing

**Hierarchy (carried from `tokens.json` — unchanged in substance, `OPEN`):**

| Role | Size / weight / leading | Usage |
|---|---|---|
| Display | 64 px (clamp 40 px mobile), 450, 1.1, −0.03 em | Marketing hero only |
| H1 / H2 / H3 / H4 | 40 / 28 / 20 / 16 px, 550–600 | Page/section headings; one H1 per page, no skipped levels |
| H5 / H6 | 14 / 12 px (existing Body/Small sizes) | Derived levels; rare; never reading content |
| Body / Reading | 14 / 16 px, 400; Latin 1.5–1.6, Bengali ≥ 1.75 | UI copy / long-form questions & explanations |
| Small / Label / Button / Caption / Micro / Code | 12 / 12 / 14 / 12 / 11 / 13 px | Metadata, labels, buttons (14 px/500 = **normal text** for contrast), code (Geist Mono) |

**Font roles:** Geist Sans (English) · SolaimanLipi → Noto Sans Bengali (Bengali runs, scoped by `lang="bn"`, never global) · Geist Mono (code) · KaTeX stack (math). `font-display: swap`; preload only above-the-fold faces. Bengali line-height ≥ 1.75; never justify Bengali; never `word-break: break-all`; question text never below 14 px; mobile inputs ≥ 16 px (no iOS auto-zoom); tabular numerals only for aligned data/timers.

**Licensing (`DEC-P02-07` / `OD-25` — `OPEN`, restated as re-sign precondition):** no authoritative upstream Ekushey license file for SolaimanLipi could be established; third-party mirrors conflict (GPL v2 vs OFL). SolaimanLipi binaries must **not** be bundled until primary-source clearance is obtained. Verified `OFL-1.1` alternatives (Noto Sans Bengali, Hind Siliguri, Anek Bangla) are documented in the Typography & Accessibility Brief §1.2 with primary-source `OFL.txt` evidence. The re-scoped Foundations must record the owner's licensing choice (system-stack + self-hosted OFL vs clearance-first) before any font binary is vendored. Bengali shaping/print checks (`typography.md` fixture: `ক্ষ জ্ঞ ন্ত্র র্দ্ধ`, `৬৯`, `(ক)`, mixed-script, 320 px, 200% zoom) remain **unrun** and must not be reported as passed.

### 4.6 Semantic text roles and contrast requirements

| Semantic role | Dark (hex → surfaces) | Light (hex → surfaces) | Rule |
|---|---|---|---|
| `text.primary` | `#F7F8F8` → 18.73–13.80 ✅ | `#232326` → 14.73–15.67 ✅ | Body, headings, labels |
| `text.secondary` | `#D0D6E0` → 13.64–10.05 ✅ | `#6B7076` → 4.69–4.99 ✅ | Secondary body copy |
| `text.tertiary` | `#8A8F98` → 6.13–4.52 ✅ | `#777D83` → 3.91–4.16 (large only) | Metadata; light tertiary never normal-size body |
| `text.quaternary` | `#62666D` → 3.45–2.55 ❌ normal | — (no light quaternary proposed) | Large-text only (dark Canvas/Surface/Elevated); never on Hover; never essential |
| `text.onPrimary` | **depends on `DEC-P02-02` (§6.1)** | `#FFFFFF` on `#5E6AD2` → 4.70 ✅ (candidate) | Button labels are 14 px/500 = normal text (4.5:1) |
| `text.onDestructive` | `#08090A` on `#E0877F` → 7.54 ✅ (candidate) | `#FFFFFF` on `#B6534C` → 4.85 ✅ (candidate) | Destructive labels |
| `text.onAccent` | `#17191B` on `#D9E8AE` → 13.52 ✅ (shared accent, §6.2) | same | Editorial highlight only |
| `text.code` | `#F2F4F5` on `#1B2024` → 14.89 ✅ (current) | same (dark code surface both themes) | Code/terminal; see §6.2 code-surface choice |

All ratios are WCAG 2.2 AA (normal ≥ 4.5:1; large ≥ 3.0:1; non-text ≥ 3.0:1). Full evidence in §5.

### 4.7 Primary, secondary, tertiary and destructive action roles

| Action | Dark proposal (candidate) | Light proposal (candidate) | Notes |
|---|---|---|---|
| **Primary** | **Deferred to `DEC-P02-02` (§6.1)** — three computed options; none selected | `#FFFFFF` on `#5E6AD2` → 4.70 ✅ | One primary per decision context; never every link/control |
| **Secondary** | `#F7F8F8` on `#0F1011` → 17.90 ✅; border `#8A8F98` → 5.86 ✅ | `#232326` on `#FFFFFF` → 15.67 ✅; border `#6B7076` → 4.99 ✅ | Neutral surface/outline; hover is subtle tonal step |
| **Tertiary** | `#F7F8F8` on transparent → Canvas 18.73 ✅ | `#232326` on transparent → Canvas 14.73 ✅ | Text action; body links use Ink + underline (accent on hover per §4.8) |
| **Ghost** | `#F7F8F8` on transparent → 18.73 ✅; hover fill `#28282C` (text 13.80 ✅) | `#232326` on transparent → 14.73 ✅; hover fill `#F7F8F8` | Minimal chrome; hover never sole affordance |
| **Destructive** | `#08090A` on `#E0877F` → 7.54 ✅ (AAA) | `#FFFFFF` on `#B6534C` → 4.85 ✅ | Red reserved for destructive/error; irreversible ⇒ Confirmation Dialog; `#F7F8F8` on `#E0877F` (2.49 ❌) and `#08090A` on `#B6534C` (4.11 ❌) must not be paired |

Disabled primary (both themes, carried): `#8A8F98` on `#0F1011` → 5.86 (dark) / `#6B7076` on `#FFFFFF` → 4.99 (light). Disabled components are excepted from SC 1.4.3/1.4.11; values are reported for completeness and must remain perceivable (never opacity-only).

### 4.8 Indigo accent usage and accessibility constraints

| Accent | Dark rule | Light rule |
|---|---|---|
| `#5E6AD2` (Brand Indigo) | **Fills only.** Normal-size text fails AA on every dark surface (4.24 max). Large-text/icon use only (≥ 3.0 on Canvas/Surface/Elevated; Hover large-only). | Normal text/links **only on `#FFFFFF`** (4.70 ✅); on Canvas large/icon only (4.42 ❌ normal). AAA unreachable. |
| `#7170FF` (Interactive) | Normal text ✅ on Canvas/Surface/Elevated (5.18/4.96/4.53); large/icon-only on Hover (3.82). | Large/icon only (3.61/3.84). Never normal-size text. |
| `#828FFF` (Hover) | Normal text ✅ everywhere (6.95–5.12) — **preferred accent text/link/focus**. | **Decorative only** (2.70/2.87 ❌ even large + SC 1.4.11). Never text or meaningful icons. |
| `#18182F` (tint) | Tinted fills for small elements; text on tint: `#828FFF` 6.05 ✅, `#7170FF` 4.51 ✅, `#D0D6E0` 11.88 ✅, `#F7F8F8` 16.30 ✅; `#5E6AD2` 3.69 large-only. | No light analog proposed (`PENDING`, §6.2). |

**Default resolution (recommendation):** if the owner wants indigo-as-link on dark, use `#828FFF` (6.95 ✅) — recorded as the direction's default, subject to Foundations re-sign. White-on-violet fills are the documented trap: white on `#7170FF` (3.84 ❌) and white on `#828FFF` (2.87 ❌) must not be used for button labels (§5.4).

### 4.9 Success, warning, error, info and neutral status roles

Geist mapping: tint fill (Color 1–3) + border (Color 4–6) + text/icon (Color 9–10). **Never color alone** (icon + label everywhere).

| Status | Dark candidate | Light candidate | Status |
|---|---|---|---|
| **Success** | — | — | **`PENDING`** — no verified green; teal reuse superseded; select with re-sign (must compute on `#0F1011`/`#191A1B` + light surfaces) |
| **Warning** | `#D9A857` → 8.79 (`#0F1011`) ✅; body copy pairs primary text | `#B77C2B` → 3.54 (`#FFFFFF`) large/icon only; body copy pairs `#232326` | **Candidate** — ICT Atlas carry-over; re-sign |
| **Error** | `#E0877F` → 7.20 (`#0F1011`) ✅ | `#B6534C` → 4.85 (`#FFFFFF`) ✅ | **Candidate** — ICT Atlas carry-over; re-sign |
| **Info** | Neutral-first: `#8A8F98` icon (5.86 ✅) + `#D0D6E0`/`#F7F8F8` label (13.04/17.90 ✅) | Neutral-first: `#6B7076` icon (4.99 ✅) + `#232326` label (15.67 ✅) | **Candidate (neutral-first)**; Geist-blue alternative `PENDING` owner choice + source verification |
| **Neutral** | Tertiary/quaternary text + tint `#18182F` (`#8A8F98` 5.34 ✅ / `#F7F8F8` 16.30 ✅) | Tertiary text + hairline border | **Candidate** |

Tinted-fill background recipes (badge/alert fills per status, both themes) must be computed per recipe at token time — none are proposed here beyond the dark accent tint above.

### 4.10 Focus, selected, disabled and interactive states

- **Focus:** visible `:focus-visible` outline, **2 px + 2 px offset**, semantic Focus token (`#828FFF` dark 6.64 ✅ / `#5E6AD2` light 4.70 ✅ vs Surface). Never removed; DOM order matches visual order; focus is not removed when a control is selected. SC 2.4.13 (AAA) is not required by AA; SC 2.4.11 (occlusion) is satisfied by opaque fills + offset. Ring abuts the outer surface, never the fill (adjacency vs fill `#5E6AD2`/`#7170FF` is 1.64/1.34 — compliant in place, noted for specimen review).
- **Selected:** tinted fill + border + **non-color cue** (check, active bar, label, `aria-selected`/`aria-current`). Dark: tint `#18182F` + `#828FFF` text (6.05 ✅) / `#7170FF` text (4.51 ✅) + selected border (4.96/6.64 ✅). Light: `PENDING` tint (§6.2); selected border `#5E6AD2` (4.70 ✅) + non-color cue required regardless.
- **Disabled:** label + reason remain perceivable; never opacity-only; disabled pairs reported in §4.7 (excepted from SC 1.4.3/1.4.11).
- **Interactive (hover/active):** pointer-only enhancement, never sole affordance; hover is a subtle tonal step (120 ms), active/pressed ≤ 100 ms with stable width (README §17.8/§17.16). No hover/pressed **color** token exists for primary action today — any future hover fill must preserve ≥ 4.5:1 for the chosen label and ≥ 3.0:1 boundary and be re-measured at implementation time (headroom analysis in §6.1).

### 4.11 Form controls, navigation, tables, dialogs and other foundational UI

All map to existing semantic roles — **no new hex proposed**:

| Need | Dark role mapping | Light role mapping |
|---|---|---|
| **Form controls** (TextInput, SearchInput, Textarea, Select, Checkbox, Radio, Switch, DatePicker) | Input fill Surface `#0F1011`; text `#F7F8F8` (17.90 ✅); placeholder/tertiary `#8A8F98` (5.86 ✅); boundary `#8A8F98` (5.86 ✅); focus `#828FFF` (6.64 ✅); error text `#E0877F` (7.20 ✅) + `aria-describedby` | Input fill `#FFFFFF`; text `#232326` (15.67 ✅); secondary `#6B7076` (4.99 ✅); boundary `#6B7076` (4.99 ✅); focus `#5E6AD2` (4.70 ✅); error `#B6534C` (4.85 ✅) |
| **Navigation** (Header, Sidebar, Breadcrumb, Tabs, Pagination, MobileNav, CommandPalette) | Sidebar active: tint `#18182F` + `#828FFF` (6.05 ✅) + 3 px leading bar + `aria-current`; inactive `#D0D6E0` (13.04 ✅); palette surface Elevated `#191A1B` + input `#F7F8F8` (16.38 ✅) | Active: `#5E6AD2` text on `#FFFFFF` (4.70 ✅) + bar + `aria-current`; inactive `#232326` (15.67 ✅); palette `#FFFFFF` + `#232326` (15.67 ✅) |
| **Tables** (header, rows, sort, selection) | Header `#D0D6E0` (13.04 ✅); body `#F7F8F8` (17.90 ✅); hairline `#28282C` (1.30 passive); selected row tint `#18182F` + `#F7F8F8` (16.30 ✅) | Header `#6B7076` (4.99 ✅); body `#232326` (15.67 ✅); hairline `#E8EAEC` (1.21 passive); selected row `#5E6AD2` (4.70 ✅) + non-color cue |
| **Dialogs / Drawers / Popovers / Menus** | Surface Elevated `#191A1B`; text `#F7F8F8` (16.38 ✅); secondary `#D0D6E0` (11.93 ✅); boundary `#8A8F98` (5.36 ✅); shadow tonal (nearly invisible) | Surface `#FFFFFF`; text `#232326` (15.67 ✅); secondary `#6B7076` (4.99 ✅); boundary `#6B7076` (4.99 ✅); restrained shadow |
| **Badges / StatusIndicator / Avatar** | Tinted fill `#18182F` + `#828FFF` (6.05 ✅) / `#D0D6E0` (11.88 ✅); never dot-only | `#5E6AD2` on `#FFFFFF` (4.70 ✅) / `#6B7076` (4.99 ✅); never dot-only |
| **Toast / Alert** | Surface `#0F1011` + status icon/text per §4.9 + `aria-live="polite"` | `#FFFFFF` + status per §4.9 + `aria-live="polite"` |
| **Code / Math / Diagram** | Code surface `#1B2024` + `#F2F4F5` (14.89 ✅) — see §6.2; KaTeX metrics independent | Same dark code surface both themes; diagram labels never raster-only |
| **Progress / Skeleton** | Fill `#7170FF`/`#828FFF` vs Surface (4.96/6.64 ✅ SC 1.4.11); skeleton tonal, hidden from AT | Fill `#5E6AD2` vs `#FFFFFF` (4.70 ✅ SC 1.4.11); skeleton tonal, hidden from AT |

### 4.12 Responsive behavior and minimum viewport considerations

Carried unchanged (README §17.10; `design-system.md` §5; `component-architecture.md` §4):

| Range | Rule |
|---|---|
| **320–374 px (narrow mobile, minimum)** | 4-column grid, 16 px padding, 12 px gutter; **zero page-level horizontal overflow**; long Bengali compounds, math, tables and code get explicit overflow treatment (only code/table regions may scroll internally) |
| 375–767 px | Compact top bar, bottom nav (5 destinations), single-column reading, full-width primary actions, bottom-sheet filters |
| 768–1023 px | Icon rail, 8-column grid; preserve 2-column where useful, never squeeze reading text |
| 1024–1279 px | Desktop nav may return; retain max-width + density |
| 1280–1535 px | Persistent 248 px sidebar, 60 px top bar, 12-column grid |
| 1536 px+ | Cap shell (1440 px app / 1200 px public); outer whitespace, not stretched lines |

Mobile changes IA, not just width: tables → stacked labelled records; desktop hover actions → touch/keyboard equivalents; dialogs/drawers → safe-width/bottom-sheet. Reference character is preserved on resize (Linear rows stay rows; Raycast palette collapses to single column; Vercel numerics stay aligned until stacking is unavoidable). Reference frames: **1440×1000** and **390×844**; verification viewports **320×640, 390×844, 768×1024, 1440×1000** + 200% zoom (§5.7).

### 4.13 Motion principles and `prefers-reduced-motion`

Carried unchanged (README §17.11; `tokens.json` motion):

| Interaction | Duration |
|---|---|
| Hover | 120 ms |
| Button press | 100 ms |
| Dropdown | 150 ms |
| Dialog | 180 ms |
| Drawer | 200 ms |
| Page transitions | 150–200 ms (minimal or none) |

Principles: functional and restrained; **transform + opacity only** (never width/height/top/left); interruptible; no bounce/spring overshoot, no looping ambient motion, no parallax, no scroll-jacking, no load-time cascades; no motion on the exam timer; charts animate only on first render / explicit range change. **`prefers-reduced-motion: reduce`** removes transforms/autoplay, collapses durations to 0.01 ms, keeps only short opacity changes where they preserve meaning (`app/globals.css` block verified present). Reduced-motion behavior is part of the §5.7 gate.

### 4.14 Print/PDF theme independence

Preserved verbatim (`DEC-P02-09` #7; `app/globals.css` `@media print` block verified present after the dark query):

- Print/PDF always uses **ink-on-paper Light** (`#17191B`/`#232326` on `#FFFFFF`: 17.63/15.67 ✅; secondary `#6B7076` 4.99 ✅; error `#B6534C` 4.85 ✅; warning `#B77C2B` 3.54 large/icon only; indigo `#5E6AD2` 4.70 ✅) regardless of OS preference.
- Shadows suppressed; code stays on the dark code surface; Bengali text remains selectable vector text (no rasterization); status survives greyscale via text/icon/shape.
- Paper Studio paper preview and exported PDFs follow the same rule. The reference-led palette ships exclusively through `:root` / `@media (prefers-color-scheme: dark)` / `@media print` with `darkMode: 'media'` — no class toggle, no stored preference, no React theme context.

### 4.15 Figma approval gate and implementation dependencies (summary)

- **Gate (`DEC-P02-04` — `OPEN`):** Figma file `ICT Atlas — Design System & Product`, Pages **00 Cover & Brand Identity**, **01 Foundations** (variables Light/Dark equal coverage; `theme` is a **review-only specimen**, never a runtime switch), **02 Components** (slash naming, Auto Layout, named properties, both themes + English/Bengali specimens). Owner approves either strict Figma-first (Option A) or written-spec + interactive code specimen (Option B, recommended in the pack) — **not decided here**.
- **Dependencies:** `DEC-P02-02` → `DEC-P02-01` re-sign → token/CSS/README/design-system manifest (§7) → parity tests → Figma 00–02 → `components/ui/` (gated by `DEC-P02-03` architecture + `DEC-P02-05` inventory) → `DEC-P02-07` licensing + `DEC-P02-08` verification gate. Full sequence in §7.

---

## 5. Contrast and accessibility evidence

### 5.1 Method

WCAG 2.2 relative luminance: sRGB linearization (`0.04045` threshold; legacy `0.03928` cross-checked identical to 4 dp for every pair below), `L = 0.2126R + 0.7152G + 0.0722B`, ratio `(L₁+0.05)/(L₂+0.05)`. Computed at full double precision, reported rounded half-up to 2 decimals; compliance uses unrounded values. Engine: Python 3 script run 2026-12-01 (full sweep in §9). Thresholds: **normal text AA ≥ 4.5:1** (button labels 14 px/500 = normal); **large text AA ≥ 3.0:1** (≥ 24 px, or ≥ 18.66 px bold); **non-text SC 1.4.11 AA ≥ 3.0:1** (boundaries, focus, icons); AAA normal ≥ 7.0:1 (reported, not required). Text and non-text results are reported separately and never conflated. **No candidate in this section is approved.**

### 5.2 Dark theme (surfaces: Canvas `#08090A` · Surface `#0F1011` · Elevated `#191A1B` · Hover `#28282C` · Tint `#18182F`)

| Pair | Ratio (unrounded) | Normal (4.5) | Large (3.0) | Non-text (3.0) |
|---|---|---|---|---|
| `#F7F8F8` on Canvas / Surface / Elevated / Hover | 18.73 (18.7299) / 17.90 (17.9019) / 16.38 (16.3806) / 13.80 (13.8012) | ✅ all (AAA) | ✅ | ✅ |
| `#D0D6E0` on Canvas / Surface / Elevated / Hover | 13.64 (13.6432) / 13.04 (13.0401) / 11.93 (11.9319) / 10.05 (10.0531) | ✅ all | ✅ | ✅ |
| `#8A8F98` on Canvas / Surface / Elevated / Hover | 6.13 (6.1332) / 5.86 (5.8620) / 5.36 (5.3639) / 4.52 (4.5193) | ✅ all (Hover tight) | ✅ | ✅ |
| `#62666D` on Canvas / Surface / Elevated / Hover | 3.45 (3.4549) / 3.30 (3.3022) / 3.02 (3.0215) / 2.55 (2.5458) | ❌ all | ✅ first three; ❌ Hover | ✅ first three; ❌ Hover |
| `#5E6AD2` on Canvas / Surface / Elevated / Hover | 4.24 (4.2401) / 4.05 (4.0527) / 3.71 (3.7083) / 3.12 (3.1244) | ❌ all | ✅ all (Hover tight) | ✅ all |
| `#7170FF` on Canvas / Surface / Elevated / Hover | 5.18 (5.1850) / 4.96 (4.9557) / 4.53 (4.5346) / 3.82 (3.8206) | ✅ first three; ❌ Hover | ✅ all | ✅ all |
| `#828FFF` on Canvas / Surface / Elevated / Hover | 6.95 (6.9484) / 6.64 (6.6413) / 6.08 (6.0769) / 5.12 (5.1200) | ✅ all | ✅ | ✅ |
| `#828FFF` / `#7170FF` / `#5E6AD2` on Tint `#18182F` | 6.05 (6.0487) / 4.51 (4.5135) / 3.69 (3.6911) | ✅ / ✅ / ❌ | ✅ all | ✅ all |
| `#D0D6E0` / `#F7F8F8` / `#8A8F98` on Tint | 11.88 (11.8765) / 16.30 (16.3045) / 5.34 (5.3390) | ✅ all | ✅ | ✅ |
| `#E0877F` (error) on Canvas / Surface / Elevated / Hover | 7.54 (7.5362) / 7.20 (7.2030) / 6.59 (6.5909) / 5.55 (5.5531) | ✅ all | ✅ | ✅ |
| `#D9A857` (warning) on Canvas / Surface / Elevated / Hover | 9.19 (9.1945) / 8.79 (8.7880) / 8.04 (8.0412) / 6.78 (6.7750) | ✅ all | ✅ | ✅ |
| Hairline `#28282C` vs Canvas / Surface / Elevated | 1.36 (1.3571) / 1.30 (1.2971) / 1.19 (1.1869) | n/a | n/a | ❌ passive only |
| Tint `#18182F` vs Surface / Elevated | 1.10 (1.0980) / 1.00 (1.0047) | n/a | n/a | ❌ decorative only |
| Control `#8A8F98` vs Canvas / Surface | 6.13 / 5.86 | n/a | n/a | ✅ |
| Focus `#828FFF` vs Canvas / Surface / Elevated / Hover | 6.95 / 6.64 / 6.08 / 5.12 | n/a | n/a | ✅ all |
| Selected `#7170FF` / `#828FFF` vs Canvas / Surface | 5.18 / 4.96 · 6.95 / 6.64 | n/a | n/a | ✅ |

### 5.3 Light theme (Canvas `#F7F8F8` · Surface `#FFFFFF`)

| Pair | Ratio (unrounded) | Normal (4.5) | Large (3.0) | Non-text (3.0) |
|---|---|---|---|---|
| `#232326` on Canvas / Surface | 14.73 (14.7308) / 15.67 (15.6732) | ✅ | ✅ | ✅ |
| `#6B7076` on Canvas / Surface | 4.69 (4.6944) / 4.99 (4.9947) | ✅ (Canvas tight) | ✅ | ✅ |
| `#777D83` on Canvas / Surface | 3.91 (3.9118) / 4.16 (4.1621) | ❌ | ✅ | ✅ |
| `#17191B` (carry-over ink) on Canvas / Surface | 16.57 (16.5677) / 17.63 (17.6276) | ✅ | ✅ | ✅ |
| `#5E6AD2` on Canvas / Surface | 4.42 (4.4173) / 4.70 (4.6999) | ❌ / ✅ | ✅ | ✅ |
| `#7170FF` on Canvas / Surface | 3.61 (3.6124) / 3.84 (3.8435) | ❌ | ✅ | ✅ |
| `#828FFF` on Canvas / Surface | 2.70 (2.6956) / 2.87 (2.8680) | ❌ | ❌ | ❌ decorative only |
| `#B6534C` (error) on Canvas / Surface | 4.56 (4.5575) / 4.85 (4.8491) | ✅ | ✅ | ✅ |
| `#B77C2B` (warning) on Canvas / Surface | 3.33 (3.3276) / 3.54 (3.5405) | ❌ | ✅ | ✅ |
| Hairline `#E8EAEC` vs Canvas / Surface | 1.13 (1.1336) / 1.21 (1.2061) | n/a | n/a | ❌ passive only |
| Control `#6B7076` vs Canvas / Surface | 4.69 / 4.99 | n/a | n/a | ✅ |
| Focus `#5E6AD2` vs Canvas / Surface | 4.42 / 4.70 | n/a | n/a | ✅ |
| Canvas `#F7F8F8` vs Surface `#FFFFFF` | 1.06 (1.0640) | n/a | n/a | ❌ tonal step — borders required |

### 5.4 Filled-button candidates (decisive table — **no pair approved**)

| Fill | Label | Ratio (unrounded) | Normal (4.5) | Large (3.0) | Boundary vs surfaces (SC 1.4.11) |
|---|---|---|---|---|---|
| `#5E6AD2` | `#FFFFFF` | **4.70** (4.6999) | ✅ (AAA ❌) | ✅ | 4.24 / 4.05 / 3.71 / 3.12 ✅ all (Hover tight) |
| `#5E6AD2` | `#F7F8F8` | 4.42 (4.4173) | ❌ | ✅ | same fill |
| `#5E6AD2` | `#08090A` | 4.24 (4.2401) | ❌ | ✅ | same fill |
| `#7170FF` | `#FFFFFF` | 3.84 (3.8435) | ❌ | ✅ | 5.18 / 4.96 / 4.53 / 3.82 ✅ all |
| `#7170FF` | `#F7F8F8` | 3.61 (3.6124) | ❌ | ✅ | same fill |
| `#7170FF` | `#08090A` | **5.18** (5.1850) | ✅ | ✅ | same fill |
| `#828FFF` | `#FFFFFF` | 2.87 (2.8680) | ❌ | ❌ | 6.95 / 6.64 / 6.08 / 5.12 ✅ all |
| `#828FFF` | `#F7F8F8` | 2.70 (2.6956) | ❌ | ❌ | same fill |
| `#828FFF` | `#08090A` | **6.95** (6.9484) | ✅ (AAA ❌ by 0.05) | ✅ | same fill |

Light theme uses identical fill math (white backdrop): `#FFFFFF` on `#5E6AD2` = 4.70 ✅; on `#7170FF` = 3.84 ❌; `#828FFF` fill unusable on light for text/icons. **Rejected for normal-text labels:** `#F7F8F8` on `#5E6AD2`, white on `#7170FF`, white/`#F7F8F8` on `#828FFF`, `#08090A` on `#5E6AD2`.

### 5.5 Status, code, destructive, disabled and print evidence

| Pair | Ratio | Verdict |
|---|---|---|
| `#FFFFFF` on `#B6534C` (light destructive) | 4.85 (4.8491) | ✅ normal |
| `#08090A` on `#E0877F` (dark destructive) | 7.54 (7.5362) | ✅ normal (AAA) |
| `#F7F8F8` on `#E0877F` | 2.49 (2.4853) | ❌ — do not pair |
| `#08090A` on `#B6534C` | 4.11 (4.1097) | ❌ normal — do not pair |
| `#F2F4F5` on `#1B2024` (code, current) | 14.89 (14.8858) | ✅ normal |
| `#F7F8F8` on `#1B2024` (code, re-scoped alt) | 15.44 (15.4356) | ✅ normal |
| `#8A8F98` on `#0F1011` (dark disabled) | 5.86 (5.8620) | Excepted; reported ✅ |
| `#6B7076` on `#FFFFFF` (light disabled) | 4.99 (4.9947) | Excepted; reported ✅ |
| Print: `#17191B` / `#232326` / `#6B7076` / `#B6534C` / `#B77C2B` / `#5E6AD2` on `#FFFFFF` | 17.63 / 15.67 / 4.99 / 4.85 / 3.54 / 4.70 | ✅ normal except `#B77C2B` large-only |

### 5.6 Current (stale teal) baseline — for comparison only

| Pair | Ratio | Verdict |
|---|---|---|
| `#F2F4F5` on `#55B8A5` (current dark primary) | 2.17 (2.1665) | ❌ fails normal **and** large — the `BLOCKED` pair |
| `#FFFFFF` on `#16766B` (current light primary) | 5.47 (5.4719) | ✅ normal |
| `#090B0D` on `#55B8A5` (historical Option A) | 8.25 (8.2473) | ✅ normal (AAA) — superseded as candidate |
| `#111416` / `#17191B` on `#55B8A5` (historical Option B) | 7.74 (7.7375) / 7.37 (7.3749) | ✅ normal (AAA) — superseded |
| `#F2F4F5` on `#16766B` (historical Option C) | 4.96 (4.9597) | ✅ normal — superseded |
| `#16766B` boundary vs `#090B0D` / `#111416` / `#1B2024` | 3.60 (3.6026) / 3.38 (3.3799) / 3.00 (3.0014) | ✅ but Elevated at floor |
| `#55B8A5` boundary vs `#090B0D` / `#111416` / `#1B2024` | 8.25 / 7.74 / 6.87 (6.8710) | ✅ with margin |
| `#090B0D` on `#E0877F` (precedent, corrected) | 7.45 (7.4547) | ✅ (AAA) — prior doc said 7.73 |
| `#17191B` on `#D9E8AE` (precedent, corrected) | 13.52 (13.5180) | ✅ (AAA) — prior doc said 13.99 |
| `#55B8A5` vs `#16766B` (ring/fill seam) | 2.29 (2.2893) | Prior brief said 2.18 — recomputed 2.29; both < 3.0, conclusion unchanged |

### 5.7 Accessibility verification requirements (WCAG 2.2 AA — `DEC-P02-08` `OPEN`)

Re-signing `DEC-P02-01` must not be treated as passing accessibility. The following gate (Typography & Accessibility Brief §2) is restated as a **precondition** for any component sign-off:

1. **Token & theme guard (Vitest):** assert WCAG ratios for every semantic pair in `tokens.json` (Light & Dark); zero raw hex in `components/ui/`; zero `ThemeToggle`/`localStorage`/`matchMedia` theme scripts.
2. **Component accessibility (Vitest + RTL + `axe-core`):** every `components/ui/*` across Default/Focus/Selected/Disabled/Loading/Error/Success; keyboard (Enter/Space/Esc/arrows), ARIA, stable loading geometry; zero critical/serious violations.
3. **Browser checks (Playwright Chromium):** Light + Dark + live OS switch; `@media print` under dark OS; `reducedMotion: 'reduce'`; viewports 320×640 / 390×844 / 768×1024 / 1440×1000; `scrollWidth <= clientWidth`; hit areas ≥ 44×44 px; mobile input font ≥ 16 px; `@axe-core/playwright` zero critical/serious.
4. **Manual:** keyboard-only walkthrough (Dialog/Drawer/Menu/Popover/Tabs/CommandPalette/Select/Table); screen-reader spot check (NVDA/VoiceOver, English + `lang="bn"`); 200% zoom + greyscale print check on the Bengali fixture.

Criteria: normal text ≥ 4.5:1; large text + required boundaries/focus ≥ 3.0:1 in **both** themes; status/selection/validity never color-alone; 44×44 targets; 2 px focus + 2 px offset; logical Tab order; native semantics first; one H1; programmatic labels + `aria-describedby`; `aria-live="polite"` (never per-second timers); system-preference theming only; reduced motion honored; zero overflow at 320 px / 200% zoom.

---

## 6. Unresolved decisions and owner choices

### 6.1 `DEC-P02-02` — Dark Primary Button Contrast — REMAINS `OPEN`/`BLOCKED` (no selection made)

> **⚠️ 2026-12-02 pointer — the flat candidates below are superseded as primary-button fill candidates.** The owner's revised direction (Smoked Obsidian · Monochrome; violet/indigo retained as an accent role, **not** the primary button fill) supersedes the previous R-B primary-fill selection and excludes `R-A` (`#5E6AD2`), `R-B` (`#7170FF`) and `R-C` (`#828FFF`) as primary-button fills. The specimen name "Smoked Obsidian · Monochrome" was **not** found in the merged V3 artifact, so no specimen is adopted under it and none is invented or recreated. R-B is retained as an **accent-role reference only** — §4.8's accent rules are unchanged. The selection form in this section is retained verbatim, with every box blank, as historical record and must not be used to record an approval. `DEC-P02-02` remains `OPEN`/`BLOCKED`; **`DEC-P02-01` remains `OPEN` and this pointer changes no status.** Live decision brief: [DEC-P02-02 — Smoked Obsidian · Monochrome](phase-02-dec-p02-02-smoked-obsidian-monochrome-decision-brief.md).

**Question:** which compliant token mapping replaces `#F2F4F5` on `#55B8A5` (2.17:1 ❌)? The former teal Options A/B/C are **superseded as candidates** (historical analysis retained in the DEC-P02-02 brief). The live choices are the reference-consistent options below. **No option is `OWNER-APPROVED`; the `BLOCKED` markers remain until the owner explicitly selects a pair and `DEC-P02-01` is re-signed.**

| Option | Pair (dark) | Pair (light) | Normal-text ratio | Boundary (SC 1.4.11) | Character |
|---|---|---|---|---|---|
| **R-A — Single-fill parity** | `#FFFFFF` on `#5E6AD2` | `#FFFFFF` on `#5E6AD2` | **4.70** ✅ (AAA ❌) | 4.24 / 4.05 / 3.71 / 3.12 ✅ (Hover tight) | One fill, white polarity both themes; smallest mapping change; tightest boundary |
| **R-B — Dark-ink on interactive** | `#08090A` on `#7170FF` | `#FFFFFF` on `#5E6AD2` | **5.18** ✅ / 4.70 ✅ | 5.18 / 4.96 / 4.53 / 3.82 ✅ | Dark polarity in dark (matches destructive precedent); split fills |
| **R-C — Dark-ink on hover** | `#08090A` on `#828FFF` | `#FFFFFF` on `#5E6AD2` | **6.95** ✅ (AAA ❌ by 0.05) / 4.70 ✅ | 6.95 / 6.64 / 6.08 / 5.12 ✅ | Strongest dark contrast; brightest fill; most visually loud; split fills |

**Per-option analysis (appearance / hover / active / disabled / focus / icons / token consistency / global-change risk):**

- **R-A:** default = flat `#5E6AD2` + white label/icon (4.70 ✅). Hover/active: no hover color token exists today; any tonal step must keep ≥ 4.5:1 for white (fill may lighten only marginally before breaching — headroom is thin and must be measured at implementation time). Disabled unchanged (5.86 ✅). Focus `#828FFF` 2 px + 2 px offset abuts the outer surface (6.64 ✅), seam vs fill 1.64 (compliant in place). Icons inherit 4.70 ✅. Consistency: single `action.primary.background` value both themes; `text.onPrimary` = `#FFFFFF` both themes. Global-change risk: lowest (foreground + background refs only). Cost: thinnest margins (0.20 over AA; 3.12 boundary on Hover).
- **R-B:** default dark = `#7170FF` + `#08090A` label/icon (5.18 ✅); light = R-A light pair (4.70 ✅). Hover/active dark: dark-ink label tolerates fill darkening better than white (re-measure at implementation time); light hover same thin headroom as R-A. Disabled unchanged. Focus same as R-A (seam vs `#7170FF` 1.34). Icons inherit 5.18/4.70 ✅. Consistency: mirrors `action.destructive` (dark-ink on saturated fill) in dark; splits fills across themes (documented, precedented). Global-change risk: low (dark-only background + foreground refs). Cost: two fills to maintain; dark/light polarity diverges (precedented).
- **R-C:** default dark = `#828FFF` + `#08090A` (6.95 ✅, strongest); light = R-A light pair. Hover/active dark: brightest fill leaves the most darkening headroom for the dark-ink label; light same as R-A. Disabled unchanged. Focus: ring `#828FFF` on fill `#828FFF` with 2 px offset gap (same-hue seam, compliant via outer-surface adjacency 6.64 ✅). Icons inherit 6.95/4.70 ✅. Consistency: same split-fill story as R-B. Global-change risk: low. Cost: most visually loud dark button; `#828FFF` cannot be used as a light fill (2.87 ❌), so light must stay `#5E6AD2` regardless.

**Rejected (documented so they are not chosen by mistake):** `#F7F8F8` on `#5E6AD2` (4.42 ❌ normal); white on `#7170FF` (3.84 ❌); white/`#F7F8F8` on `#828FFF` (2.87/2.70 ❌ even large); `#08090A` on `#5E6AD2` (4.24 ❌ normal). Tint badges (`#7170FF`/`#828FFF` on `#18182F` = 4.51/6.05 ✅) are text-on-tint, not filled buttons.

**Owner selection area (owner — fill in; leaving all unchecked keeps `DEC-P02-02` `OPEN`/`BLOCKED`):**

```markdown
### DEC-P02-02 — Dark Primary Button Contrast — OWNER SELECTION (reference-led set)
- [ ] **R-A** — `#FFFFFF` on `#5E6AD2` both themes (4.70:1; single fill; thinnest margins)
- [ ] **R-B** — `#08090A` on `#7170FF` (dark, 5.18:1) + `#FFFFFF` on `#5E6AD2` (light, 4.70:1)
- [ ] **R-C** — `#08090A` on `#828FFF` (dark, 6.95:1) + `#FFFFFF` on `#5E6AD2` (light, 4.70:1)
- [ ] None of the above — different mapping: _______________________ (full hexes + computed ratio required)

Owner name: ______________________    Date: ____________
Signature/approval reference: ______________________
Scope acknowledged: docs-only change; implementation (tokens.json + globals.css + README §17.8 + parity re-verification) proceeds as a separate authorized change.
```

Any checked box constitutes owner approval of that option **for `DEC-P02-02` only** and must be mirrored into the Owner Decision Pack before any implementation branch opens. Absent that, nothing is authorized to change.

### 6.2 `DEC-P02-01` re-sign choices (approve / approve with edits / reject)

The owner is asked to **re-sign Foundations against §4** (or list required edits). Sub-questions that must be answered at re-sign (framed under `DEC-P02-01`, not new IDs — §6.4):

1. **Brand accent:** approve indigo-family re-scope (§4.1) including favicon dot + mark locator language? Or keep monochrome-only?
2. **Code surface:** retain current `#1B2024` + `#F2F4F5` (14.89 ✅) or align to Elevated `#191A1B` + `#F7F8F8` (16.38 ✅)? (Both pass; choice is consistency vs minimal change.)
3. **Shared accent `#D9E8AE`:** retain as rare editorial highlight (`#17191B` on it 13.52 ✅) or retire with teal? (Not in the reference-led palette; carry-over decision.)
4. **Light selected tint:** select a value with computed contrast (text-on-tint ≥ 4.5, border ≥ 3.0) or defer with an explicit interim rule? **Do not invent** — no value is proposed here.
5. **Success hue:** select a verified green with computed contrast on both themes, or approve interim "no success-state implementation until selected"? (Blocks success-state components only.)
6. **Info hue:** approve neutral-first (§4.9) or commission a verified Geist-blue step? (Neutral-first is verified today.)
7. **Quaternary rule:** approve the §4.2 restriction (large-only, Hover ban) as normative `implementation-guidelines.md` text?
8. **P3 policy:** ship sRGB-only (what axe measures) or dual P3/sRGB with sRGB fallback? (Geist uses P3; ICT Atlas automated checks measure sRGB.)
9. **Typography licensing:** record the `DEC-P02-07` choice (system-stack + OFL self-host vs clearance-first) as a re-sign precondition (§4.5).

### 6.3 Preserved decisions (unchanged by this brief)

| Decision | Status | Effect of this brief |
|---|---|---|
| `DEC-P02-09` Theme Policy | `OWNER-APPROVED` (2026-11-30) | Preserved verbatim; §4.14 restates it; no toggle introduced |
| `DEC-P02-10` Reference-Led Direction | `OWNER-AUTHORIZED` (direction only) | Carried as the evidence base; no implementation implied |
| `DEC-P02-02` Dark Primary Button | `OPEN`/`BLOCKED` | Options re-computed (§6.1); **no selection** |
| `DEC-P02-01` Foundations & Brand | `OPEN` | Re-scoped (§4); re-sign required |
| `DEC-P02-03`…`DEC-P02-08` | `OPEN` | Unchanged; §4.15/§5.7 restate gates as preconditions |
| All `OD-*` | `OPEN` (per pack triage) | Unchanged |

### 6.4 No new decision IDs

This brief creates **no new `DEC-*` or `OD-*` IDs**. The `PENDING` items in §6.2 (code surface, shared accent, light tint, success/info hues, quaternary rule, P3 policy) are **sub-questions under `DEC-P02-01`** to be answered at re-sign, not standalone decisions. If the owner prefers to track any of them as a separate decision, that ID must be proposed and recorded explicitly in the Owner Decision Pack — it must not be silently added here.

---

## 7. Dependencies and implementation sequence

**Sequence (post-approval only — NOT executed here):**

1. **Owner re-decides `DEC-P02-02`** (§6.1) and **re-signs `DEC-P02-01`** (§4 + §6.2) — in that order (button pair first, then Foundations).
2. **Token/CSS/spec manifest** (single authorized change, tokens + CSS landed together for parity): `README.md` §17.2/§17.8 tables; `tokens.json` (dark + light palettes, semantic mappings, `$description`s, re-resolve `tailwindClass: "bg-teal"` extensions); `app/globals.css` (`:root` + dark + print; remove `BLOCKED` only with the selected pair); `design-system.md` §1/§2/§7; `implementation-guidelines.md` §2; `brand-mark.svg` + `components/brand-mark.tsx` locator + `app/icon.svg` dot; `app/page.tsx` specimen rows; `components/staff-questions/*` teal consumers re-pointed to semantic accent roles.
3. **Parity + theme tests:** `tests/unit/token-parity.test.ts`, `tests/unit/system-theme.test.tsx`, `tests/e2e/smoke.spec.ts` expected-hex updates + full §5.7 gate (axe, Playwright Light/Dark/print/320 px/reduced-motion, manual AT).
4. **Figma Pages 00–02** (gated by `DEC-P02-04`): accent + palette variables, typography, spacing, both-theme specimens.
5. **`components/ui/`** (gated by `DEC-P02-03` architecture + `DEC-P02-05` inventory + `DEC-P02-07` licensing + `DEC-P02-08` gate): Primary Button first (unblocked by step 1), then Tier 1 primitives.

**Blocking rules:** nothing in steps 2–5 may start on assumed answers; `DEC-P02-02` blocks Primary Button + all primary CTAs in Dark; `DEC-P02-01` blocks `tokens.json` as source of truth; `DEC-P02-07` blocks font bundling; `DEC-P02-04` blocks code-vs-Figma ordering; `DEC-P02-08` blocks component sign-off. Group B `OD-*` block only their named components (pack §2).

---

## 8. Explicit non-authorization statement

This document is **documentation-only**. It does not authorize, perform, or imply:

- any change to `tokens.json`, `app/globals.css`, Tailwind configuration, React components or application code, tests or workflows, Figma files, database/schema/migrations, or production/deployment configuration;
- any implementation of the palette, any visual mockup or generated UI screenshot, or any theme toggle (prohibited by `DEC-P02-09`);
- any approval of `DEC-P02-01`, `DEC-P02-02`, `DEC-P02-03`…`DEC-P02-08`, or any `OD-*`; any promotion of a candidate value to approved status;
- any merge, approval, close, deploy, force-push, or history rewrite.

Scope restrictions honoured (verified against the diff in §9): only this brief (new) and the Owner Decision Pack (link + revision history + `DEC-P02-01` `OPEN` preserved) are changed. No extra decision IDs were created. No implementation, approval, merge or deployment occurred.

---

## 9. Verification log (2026-12-01)

| Step | Command / source | Result |
|---|---|---|
| PR #40 identity | `gh pr view 40 --json number,title,state,mergedAt,mergeCommit,headRefName,baseRefName,url` | `MERGED`, merge commit `2c787910e71c44548df3d5a54c918fbd8f7015fb`, merged 2026-12-01T10:24:20Z, base `main` |
| `origin/main` | `git fetch origin --prune`; `git rev-parse origin/main`; `git merge-base --is-ancestor 2c78791… origin/main` | `2c787910e71c44548df3d5a54c918fbd8f7015fb`; ancestor ✅; `git diff HEAD origin/main` empty |
| Branch / HEAD | `git rev-parse HEAD`; `git rev-parse --abbrev-ref HEAD` | `arena/eae209f8-hsc-alim-ict-question-bank` @ `2c787910e71c44548df3d5a54c918fbd8f7015fb` |
| Working tree | `git status --porcelain=v1 -b`; `git status`; `git stash list` | Clean ("nothing to commit, working tree clean"); stash empty — previous-session dirty report resolved without modification (§2.1) |
| Source docs | `read_file` on all §2.2 documents at `2c78791` | All present; `BLOCKED` markers verbatim in `tokens.json` (lines 164, 178) + `app/globals.css` (lines 127–133) |
| Consumer scan | `grep -rn "bg-teal\|text-teal\|border-teal\|bg-action-primary\|text-on-primary" app components lib server` | Zero primary-action consumers; `text-teal`/`bg-teal`/`border-teal` non-button usages in `components/staff-questions/*` + `app/page.tsx` specimen (listed §2.4) |
| Reference fetches | `fetch_page`: `linear.app/brand`, `vercel.com/geist/colors`, `linear.app/`, `raycast.com`, `framer.com`, `designcode.io`, `vercel.com/geist/typography` | All retrieved; official values + Geist architecture confirmed (§2.3); Geist hex still not extractable |
| Third-party corroboration | `web_search`: Linear brand colors | Independent CSS measurements corroborate `#5E6AD2` / `#7170FF` / `#08090A` / `#F7F8F8` family (treated as measurement, not vendor token) |
| Contrast engine | Python 3, WCAG 2.2 formula (sRGB `0.04045`; `0.03928` cross-check identical to 4 dp) | Tables §5.2–§5.6; key values: white-on-`#5E6AD2` = 4.70, `#08090A`-on-`#7170FF` = 5.18, `#08090A`-on-`#828FFF` = 6.95, white-on-`#7170FF` = 3.84 ❌, white-on-`#828FFF` = 2.87 ❌; one seam discrepancy flagged (§5.6: 2.29 vs prior 2.18) |
| Docs formatting | `npx prettier --check` on changed markdown files | See PR/commit report |
| Link validation | Internal links in new brief + pack edits checked | See PR/commit report |
| Unit tests | `npx vitest run tests/unit/token-parity.test.ts tests/unit/system-theme.test.tsx` | See PR/commit report (local only; no GitHub workflow run claimed) |
| Final diff | `git diff --stat origin/main...HEAD` | Docs-only (final stat reported in PR) |
| GitHub Actions | `gh pr checks 40` → "no checks reported" | CI status: **not run by GitHub for this branch** — local checks only; reported as such |

---

## 10. Cross-references

- Parent pack: [phase-02-owner-decision-pack.md](phase-02-owner-decision-pack.md) (revision 5 — this brief linked; `DEC-P02-01` `OPEN` preserved).
- Evidence base: [phase-02-reference-led-color-foundation-brief.md](phase-02-reference-led-color-foundation-brief.md) (`DEC-P02-10` provenance S1–S19, §§4–8).
- Historical teal analysis (retained, superseded as direction/candidates): [phase-02-contrast-and-foundations-brief.md](phase-02-contrast-and-foundations-brief.md) · [phase-02-dec-p02-02-dark-primary-button-contrast-decision-brief.md](phase-02-dec-p02-02-dark-primary-button-contrast-decision-brief.md).
- Typography & accessibility gates: [phase-02-typography-and-accessibility-brief.md](phase-02-typography-and-accessibility-brief.md) (`DEC-P02-07` / `DEC-P02-08`).
- Component contracts: [component-architecture.md](component-architecture.md) · [design-system.md](design-system.md) · [implementation-guidelines.md](implementation-guidelines.md) · [typography.md](typography.md) · [tokens.json](tokens.json).
- Theme policy record: pack §`DEC-P02-09` (preserved verbatim).

---

*End of brief. `DEC-P02-01` remains `OPEN` pending owner re-sign against §4. `DEC-P02-02` remains `OPEN`/`BLOCKED` pending explicit owner selection in §6.1. `DEC-P02-09` is preserved; `DEC-P02-10` remains direction-only. No implementation is authorized or performed.*
