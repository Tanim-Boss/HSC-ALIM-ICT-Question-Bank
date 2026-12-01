# Phase 02 Detailed Brief — Foundations, Brand Approval & Dark Primary Button Contrast

- **Parent index:** [Phase 02 Owner Decision Pack](phase-02-owner-decision-pack.md)
- **Covers:** Decision 1 (`DEC-P02-01`) & Decision 2 (`DEC-P02-02`)
- **⚠️ Revision 4 supersession notice (2026-11-30):** The **teal-first** color direction documented here is **superseded as the proposed direction** by [`DEC-P02-10` (Reference-Led Color Foundation)](phase-02-reference-led-color-foundation-brief.md) — Linear-led near-black surfaces with an indigo accent family. Everything in this document describing teal as the proposed brand/primary-action direction (including the Option A/B/C recommendation) is **historical analysis of a superseded candidate set**. **`DEC-P02-02` remains `OPEN`/`BLOCKED`; `DEC-P02-01` remains `OPEN` pending re-scope against the reference-led palette; no value in this document is approved for implementation; the `BLOCKED (do not ship)` markers in `tokens.json` and `app/globals.css` remain verbatim.** Contrast arithmetic below remains arithmetically valid for the superseded hexes only.
- **Supporting decision brief:** [DEC-P02-02 Dark Primary Button Contrast — Owner Decision Brief](phase-02-dec-p02-02-dark-primary-button-contrast-decision-brief.md) (live-state verification, independent contrast re-verification, option analysis, separated owner-selection area; **`DEC-P02-02` remains `OPEN`/`BLOCKED` — no approval recorded**)
- **Status:** `OPEN` — No tokens, CSS, Tailwind config, or SVG assets were modified.

---

## 1. Foundations and Brand Approval (`DEC-P02-01`)

### Authoritative Evidence Inspected
- `docs/design/design-system.md` (§1 *Product identity*, §2 *Color and semantic tokens*, §3 *Theme architecture*, §7 *Review gate and unresolved decisions*): Explicitly marks Foundations as a **proposal for review** and `brand-mark.svg` as a **vector draft for review, not an approved final logo**.
- `docs/design/tokens.json`: DTCG-style machine mirror of `README.md` §§17.2–17.4, 17.10–17.12. Parity with `app/globals.css` and `tailwind.config.ts` is enforced by `tests/unit/token-parity.test.ts`.
- `docs/design/brand-mark.svg` & `components/brand-mark.tsx`: 24 × 24 flat geometric open-`A` monogram ("The Atlas Grid") with 1.75 px strokes, centered crossbar, upper-right locator circle, and `currentColor` inheritance (verified present in `app/page.tsx` and `app/(admin)/staff/layout.tsx`).

### Remaining Checks for Owner Review
1. Optical balance of `brand-mark.svg` at 16 px–24 px (small UI / favicon) and lockup pairing with Geist Sans `ICT Atlas` (`ICT` weight 600, `Atlas` weight 550/400).
2. Confirmation that Light (`#FAFAFA` / `#FFFFFF` / `#17191B` / `#16766B`) and Dark (`#090B0D` / `#111416` / `#1B2024` / `#F2F4F5` / `#55B8A5`) primitive palettes are final once `DEC-P02-02` resolves the Dark primary button foreground.
3. Confirmation of `app/icon.svg` favicon alignment with `brand-mark.svg`.

---

## 2. Dark Primary Button Contrast (`DEC-P02-02`)

> **2026-11-30:** A dedicated owner decision brief now accompanies this section — [DEC-P02-02 Dark Primary Button Contrast — Owner Decision Brief](phase-02-dec-p02-02-dark-primary-button-contrast-decision-brief.md) — with live repository-state verification, independently recomputed contrast ratios, normal-text vs non-text (SC 1.4.11) results, option-by-option design-system analysis, and a separated owner-selection area. **`DEC-P02-02` remains `OPEN`/`BLOCKED`; no approval is recorded anywhere in this document.**

### 2.1 Current Conflict & Exact WCAG 2.2 AA Contrast Calculations

Using the WCAG 2.2 relative luminance formula ($L = 0.2126 R + 0.7152 G + 0.0722 B$ after sRGB linearization; contrast ratio $= (L_1 + 0.05) / (L_2 + 0.05)$):

| Token Pair | Foreground | Background | Contrast Ratio | WCAG 2.2 AA (4.5:1 normal / 3.0:1 large & UI) | Status |
|---|---|---|---|---|---|
| **Current Dark Primary Button** (`README.md` §17.8, `tokens.json`) | Dark `Ink` `#F2F4F5` | Dark `Teal` `#55B8A5` | **2.17:1** | **FAILS** normal (4.5:1) & **FAILS** large (3.0:1) | **BLOCKED** |
| **Light Primary Button** (baseline reference) | Light `Surface` `#FFFFFF` | Light `Teal` `#16766B` | **5.47:1** | **PASSES** AA normal | Approved |
| **Dark Destructive Button** (existing precedent in `tokens.json`) | Dark `Canvas` `#090B0D` | Dark `Red` `#E0877F` | **7.73:1** *(re-verified 2026-11-30: **7.45:1** — see note below)* | **PASSES** AA & AAA | Approved in `tokens.json` |
| **Dark `Accent` text** (existing precedent in `tokens.json`) | Light `Ink` `#17191B` | Shared `Accent` `#D9E8AE` | **13.99:1** *(re-verified 2026-11-30: **13.52:1** — see note below)* | **PASSES** AA & AAA | Approved in `tokens.json` |

> **Re-verification note (2026-11-30, additive):** the two precedent figures above were recomputed from exact hex values (WCAG 2.2 relative-luminance formula, rounding as documented in the [DEC-P02-02 decision brief](phase-02-dec-p02-02-dark-primary-button-contrast-decision-brief.md) §3): `#090B0D` on `#E0877F` = **7.45:1** (documented 7.73:1) and `#17191B` on `#D9E8AE` = **13.52:1** (documented 13.99:1). Both still pass AA and AAA; only the quoted ratios differ. All decision-critical figures (`2.17`, `5.47`, `8.25`, `7.74`, `7.37`, `4.96`, `3.60`, `3.38`) verified exactly as documented. Original figures are retained above for traceability.

**Why it is blocked:** `tokens.json` (`color.semantic.dark.text.onPrimary`, `color.semantic.dark.action.primary.foreground`) and `app/globals.css` (dark block, `@media (prefers-color-scheme: dark)`: `--action-primary-foreground: var(--ink);` with the `BLOCKED (do not ship)` comment — currently lines 124–133) explicitly forbid any component from shipping Dark primary actions until the owner selects a compliant mapping.

### 2.2 Compliant Alternatives & Exact Token Changes

#### Option A (Recommended) — Dark `Canvas` (`#090B0D`) text on Dark `Teal` (`#55B8A5`)
- **Contrast:** `#090B0D` on `#55B8A5` = **8.25:1** (passes WCAG 2.2 AA & AAA).
- **Boundary contrast:** `#55B8A5` button fill against `#090B0D` Canvas = **8.25:1**; against `#111416` Surface = **7.74:1** (well above 3.0:1).
- **Exact token changes:**
  - `docs/design/tokens.json`: Change `color.semantic.dark.text.onPrimary.$value` and `color.semantic.dark.action.primary.foreground.$value` from `"{color.palette.dark.ink}"` to `"{color.palette.dark.canvas}"`; remove the `BLOCKED` description.
  - `app/globals.css` (`@media (prefers-color-scheme: dark)`): Change `--action-primary-foreground: var(--ink);` to `--action-primary-foreground: var(--canvas);` and remove the `BLOCKED` comment.
  - `README.md` §17.8 (Primary button row): Update `"Ink text on Teal in dark theme"` to `"Canvas (#090B0D) text on Teal in dark theme"`.
  - `docs/design/design-system.md` §2 & `docs/design/implementation-guidelines.md` §2: Remove the Dark primary-action blocker notes.
- **Light/Dark visual implications:**
  - **Light:** Unchanged (`#FFFFFF` text on `#16766B` fill, 5.47:1).
  - **Dark:** High-contrast dark ink on vibrant `#55B8A5` pill/button—matches `tokens.json`'s existing pattern for Dark Destructive (`#090B0D` on `#E0877F`) and Accent (`#17191B` on `#D9E8AE`), while keeping `#55B8A5` as the single Dark `Teal` across buttons, focus rings, active nav, and links.

#### Option B — Dark `Surface` (`#111416`) or Light `Ink` (`#17191B`) text on Dark `Teal` (`#55B8A5`)
- **Contrast:** `#111416` on `#55B8A5` = **7.74:1** (or `#17191B` on `#55B8A5` = **7.37:1**); both pass WCAG 2.2 AA & AAA.
- **Exact token changes:** Same files as Option A, setting `color.semantic.dark.text.onPrimary` and `color.semantic.dark.action.primary.foreground` to `"{color.palette.dark.surface}"` (`--action-primary-foreground: var(--surface);`) or `"{color.palette.light.ink}"`.
- **Light/Dark visual implications:** Visually nearly identical to Option A, slightly softer ink on `#55B8A5`, though less consistent than Option A with `action.destructive` (`dark.canvas`).

#### Option C — Keep Light Text (`#F2F4F5` or `#FFFFFF`) by Using Darker Fill (`#16766B`) for Dark Primary Button
- **Contrast:** `#F2F4F5` on `#16766B` = **4.96:1** (`#FFFFFF` on `#16766B` = **5.47:1**); passes WCAG 2.2 AA normal text (4.5:1).
- **Boundary contrast:** `#16766B` button fill against `#090B0D` Canvas = **3.60:1**; against `#111416` Surface = **3.38:1** (passes 3.0:1 UI boundary, but noticeably lower prominence than `#55B8A5`).
- **Exact token changes:**
  - `docs/design/tokens.json`: Change `color.semantic.dark.action.primary.background.$value` from `"{color.palette.dark.teal}"` to `"{color.palette.light.teal}"` (keeping `text.onPrimary` as `dark.ink` or `light.surface`).
  - `app/globals.css` (`@media (prefers-color-scheme: dark)`): Change `--action-primary-background: var(--teal);` to `--action-primary-background: 22 118 107;` (`#16766B`), and ensure primary buttons consume `bg-action-primary text-action-primary-foreground` (not `bg-teal`).
  - `README.md` §17.2 / §17.8 & `docs/design/design-system.md` §2: Document that Dark Primary Button uses `#16766B` instead of `dark.teal` (`#55B8A5`).
- **Light/Dark visual implications:**
  - **Light:** Unchanged.
  - **Dark:** Preserves white/off-white button text polarity across both themes, but splits the Teal identity in Dark mode (`#55B8A5` for focus/links/selected states vs `#16766B` for primary buttons) and yields lower figure-ground contrast on `#111416` surfaces (3.38:1 vs 7.74:1).

### 2.3 Contrast Verification of Remaining Semantic Pairs (Baseline Audit)

| Pair | Ratio | Rule in `design-system.md` / `tokens.json` |
|---|---|---|
| Light `Ink` `#17191B` on `Canvas` `#FAFAFA` | **16.89:1** | Compliant for all text |
| Dark `Ink` `#F2F4F5` on `Canvas` `#090B0D` | **17.87:1** | Compliant for all text |
| Light `Muted` `#777D83` on `#FFFFFF` | **4.16:1** | Restricted to qualifying large text (≥ 18 pt / 14 pt bold); normal body secondary copy **must** use `Muted Strong` `#6B7076` (**4.99:1**) |
| Dark `Muted` `#8B949C` on `Surface` `#111416` | **6.00:1** | Compliant for all text |
| Light `Amber` `#B77C2B` on `#FFFFFF` | **3.54:1** | Icons, badges, borders, qualifying large text only; body warning copy uses `Ink` |
| Dark `Amber` `#D9A857` on `Surface` `#111416` | **8.53:1** | Compliant for all text |
| Light `Red` `#B6534C` on `#FFFFFF` | **4.85:1** | Compliant for normal text |
| Dark `Red` `#E0877F` on `Surface` `#111416` | **6.99:1** | Compliant for normal text |
