# ICT Atlas — DEC-P02-10 — Reference-Led Color Foundation (Owner-Authorized Direction)

- **Date:** 2026-11-30
- **Document type:** Reference-led color foundation brief + decision record (`DEC-P02-10`)
- **Decision:** `DEC-P02-10` — Color Foundation: Reference-Led Direction (Phase 02, Color)
- **Repository:** `Tanim-Boss/HSC-ALIM-ICT-Question-Bank`
- **Current branch:** `arena/0ba677fb-hsc-alim-ict-question-bank` (branched from `dd4a7d422582359d2f87fb9d2018eba5d24f59e5`, merge of PR #39)
- **Parent index:** [Phase 02 Owner Decision Pack](phase-02-owner-decision-pack.md) · [Contrast & Foundations Brief](phase-02-contrast-and-foundations-brief.md) · [DEC-P02-02 Owner Decision Brief](phase-02-dec-p02-02-dark-primary-button-contrast-decision-brief.md)

> # **DEC-P02-10 RECORDS A DIRECTION, NOT AN IMPLEMENTATION.**
>
> The project owner has authorized a **reference-led color direction**: Linear is the primary product-direction reference, Vercel Geist supplies the semantic color architecture and accessibility role model, and Raycast and Framer contribute restrained neutral execution. This document records that authorization, its evidence, its provenance, and its consequences. **It does not authorize any runtime change.** No file in `tokens.json`, `app/globals.css`, `tailwind.config.ts`, any component, test, workflow or database is modified by this document.
>
> **`DEC-P02-02` (Dark Primary Button) REMAINS `OPEN`.** The teal-first candidate set (Options A/B/C, `#55B8A5`/`#16766B`) is **superseded as the proposed direction**; no replacement token pair is approved by this document. The `BLOCKED (do not ship)` markers in `tokens.json` and `app/globals.css` remain verbatim.
>
> **`DEC-P02-09` (Theme Policy) is preserved unchanged** — system preference only, no manual toggle, no application-level persistence or override, print/PDF independently controlled.
>
> Every exact value in this brief carries a provenance tag. Items that could not be verified against a primary source are marked **PENDING** or **OWNER-OBSERVED / UNVERIFIED** and are not approved for implementation until verified and signed off.
>
> **Required owner responses (future, not granted by this document):** (1) re-decision of `DEC-P02-02` against this palette; (2) `DEC-P02-01` re-sign of Foundations against the revised (reference-led) `design-system.md` / `tokens.json` / `brand-mark.svg`.

---

## 0. Decision at a glance

| Field | Value |
|---|---|
| **Decision ID** | `DEC-P02-10` (new; no existing decision was renumbered or overwritten) |
| **Status** | **`OWNER-AUTHORIZED`** — scope-limited authorization of the *direction*; recorded 2026-11-30 per explicit project-owner instruction. Not `OWNER-APPROVED` in the implementation sense; the pack's implementation gate (`NO IMPLEMENTATION AUTHORIZED`) is unchanged. |
| **Scope authorized** | The reference hierarchy (§1.2); the Dark palette as the documented direction (§4); the Light palette as the documented, contrast-computed proposal (§5); Geist's semantic role architecture for success/warning/error/info/neutral (§6); supersession of the teal-first recommendation as the *proposed direction* (§7). |
| **Scope NOT authorized** | Any edit to `tokens.json`, `app/globals.css`, `tailwind.config.ts`, components, tests, workflows or databases; the dark primary-button token pair; the exact semantic success/info hex values; the Light theme's final sign-off and its selected/tint value; `brand-mark.svg` recolor; Figma Foundations pages; any Figma approval; deployment. |
| **Preserves** | `DEC-P02-09` (Theme Policy) verbatim; `DEC-P02-02`'s `OPEN` status; `DEC-P02-01`'s `OPEN` status; all other decisions (`DEC-P02-03`…`DEC-P02-08`) and every `OD-*` record; theme architecture, typography and font licensing, component architecture, print theme-independence. |
| **Supersedes** | The *teal-first* design recommendation as the proposed color direction (README §17.2/§17.8 dark teal `#55B8A5` primary-action pairing; `tokens.json` Dark `Teal` action mapping; `design-system.md` §1–§2 Teal brand-color language) **as proposals** — i.e., as candidates for the re-scoped Foundations. The documents themselves are annotated, not rewritten; they are stale pending §10's manifest. |
| **Documentation only** | Yes — this brief and the accompanying pack revision are the entire change set. |

---

## 1. Mandate, authority and verification basis

### 1.1 Mandate

On 2026-11-30 the project owner issued the reference-led color foundation mandate: Linear as the primary product color-direction reference; Vercel Geist for semantic color architecture and accessibility roles; Raycast and Framer for restrained neutral execution; a coherent Light theme developed from verified references; semantic colors per Geist's role architecture with exact values chosen only after source verification and WCAG testing; WCAG 2.2 AA as the floor; provenance recorded for every value; contradiction with existing decisions reconciled in writing. This document executes that mandate as documentation only.

### 1.2 Reference hierarchy (normative for this direction)

| # | Reference | URL | Role in this direction |
|---|---|---|---|
| 1 | **Linear** | https://linear.app/ · https://linear.app/brand · https://www.rainbrand.com/brand-guidelines/linear/ | **Primary product direction** — near-black ground, tonal surface steps, restrained indigo accent, off-white text, density, quiet chrome |
| 2 | **Vercel Geist** | https://vercel.com/geist/colors | **Semantic architecture & accessibility model** — Background 1/2; Color 1–3 component backgrounds; Color 4–6 borders; Color 7–8 high-contrast backgrounds; Color 9–10 text/icons; semantic status role mapping (§6) |
| 3 | **Raycast** | https://www.raycast.com/ | **Restraint check** — near-black ground, minimal surfaces, quiet secondary text; validates "no decorative color" discipline |
| 4 | **Framer** | https://www.framer.com/ | **Visual restraint check** — neutral surfaces, typography-led hierarchy, composed rather than colored emphasis |

These references define **direction and method**, not copyable brand assets. No Linear, Vercel, Raycast or Framer logo, proprietary source code, private asset or brand identity is reproduced as ICT Atlas's own (see `design-system.md` §1 "Reference integrity"). The ICT Atlas identity remains the original **Atlas Grid** monogram.

### 1.3 Source and verification table (provenance)

Tags: **[OFFICIAL]** = fetched from the vendor's own site/docs on 2026-11-30; **[THIRD-PARTY]** = independent third-party publication, not vendor-affiliated, treated as a measurement/observation not as an official token; **[OWNER-OBSERVED]** = value supplied by the project owner from direct observation of reference surfaces (this mandate); not published by the vendor as a token; **[ICT Atlas]** = pre-existing locked ICT Atlas specification value (README §17.2, `tokens.json`), re-used with contrast re-computed for the new surfaces; **[COMPUTED]** = value derived in this brief via the WCAG 2.2 formula (§8); **[PENDING]** = not yet selectable — required verification has not been completed.

| # | Value | Source (URL) | Tag | Verified how (2026-11-30) | Status |
|---|---|---|---|---|---|
| S1 | `#08090A` — website dark background ("Near-black") | https://www.rainbrand.com/brand-guidelines/linear/ · owner observation (§1.1) | [THIRD-PARTY] + [OWNER-OBSERVED] (consistent) | Fetched page lists it as "Near-black / Website dark background"; owner-observed as Linear canvas | **Adopted as direction** — dark Canvas. Not claimed as a published Linear token |
| S2 | `#0F1011` — panel | owner observation (this mandate) | [OWNER-OBSERVED] | No primary source surfaced via available channels; treated as observed, not vendor-published | **Adopted as direction — PENDING primary-source corroboration** |
| S3 | `#191A1B` — elevated surface | owner observation (this mandate) | [OWNER-OBSERVED] | Same as S2 | **Adopted as direction — PENDING corroboration** |
| S4 | `#28282C` — hover surface | owner observation (this mandate) | [OWNER-OBSERVED] | Same as S2 | **Adopted as direction — PENDING corroboration** |
| S5 | `#F7F8F8` — Mercury White | https://linear.app/brand ("Monochrome usage is preferred in Mercury White (#F7F8F8) or Nordic Gray (#232326)") | **[OFFICIAL]** — vendor's own brand page | Fetched verbatim 2026-11-30; also consistent with [THIRD-PARTY] "Off-white / Website text on dark" (same page family) | **Verified** — dark-theme primary text; also adopted as Light-theme Canvas candidate (§5) |
| S6 | `#232326` — Nordic Gray | https://linear.app/brand | **[OFFICIAL]** — vendor's own brand page | Fetched verbatim 2026-11-30 | **Verified** — Light-theme primary text candidate (§5) |
| S7 | `#222326` — Nordic Gray (third-party variant) | https://www.rainbrand.com/brand-guidelines/linear/ | [THIRD-PARTY] | Fetched verbatim 2026-11-30; one-code-unit conflict with S6 | **Discrepancy D-R1** — S6 (official) wins; S7 retained as observation only |
| S8 | `#F4F5F8` — "Mercury White" (third-party variant) | https://www.rainbrand.com/brand-guidelines/linear/ | [THIRD-PARTY] | Fetched verbatim 2026-11-30; conflicts with S5's official naming (#F7F8F8) | **Discrepancy D-R2** — S5 (official) wins; S8 retained as observation only |
| S9 | `#5E6AD2` — Brand Indigo | https://www.rainbrand.com/brand-guidelines/linear/ · owner observation (this mandate) | [THIRD-PARTY] + [OWNER-OBSERVED] (consistent) | Fetched verbatim ("Indigo / Primary brand color"); consistent with owner mandate | **Adopted as direction** — brand accent; NOT claimed as a published Linear token |
| S10 | `#7170FF` — Violet accent | https://www.rainbrand.com/brand-guidelines/linear/ · owner observation | [THIRD-PARTY] + [OWNER-OBSERVED] (consistent) | Fetched verbatim ("Violet accent / Website accent"); consistent with owner mandate | **Adopted as direction** — interactive accent |
| S11 | `#828FFF` — accent hover | owner observation (this mandate) | [OWNER-OBSERVED] | No primary source surfaced; consistent with the accent family's lightening progression | **Adopted as direction — PENDING corroboration** |
| S12 | `#18182F` — accent tint | owner observation (this mandate) | [OWNER-OBSERVED] | No primary source surfaced; low-chroma navy, consistent with tinted-fill usage | **Adopted as direction — PENDING corroboration** |
| S13 | `#D0D6E0` — secondary text | owner observation (this mandate) | [OWNER-OBSERVED] | None beyond owner observation | **Adopted as direction — PENDING corroboration** |
| S14 | `#8A8F98` — tertiary text | owner observation (this mandate) | [OWNER-OBSERVED] | None beyond owner observation; matches publicly visible Linear text-gray family | **Adopted as direction — PENDING corroboration** |
| S15 | `#62666D` — quaternary text | owner observation (this mandate) | [OWNER-OBSERVED] | None beyond owner observation; restricted to large-text/metadata roles (§4.2) | **Adopted as direction — PENDING corroboration** |
| S16 | Geist role architecture (Backgrounds 1/2; Color 1–3; 4–6; 7–8; 9–10; 10 scales; P3 note) | https://vercel.com/geist/colors | **[OFFICIAL]** — vendor's own docs (text extracted via page fetch 2026-11-30) | Fetched; architecture confirmed verbatim (§2.2) | **Architecture verified — exact hex NOT extractable via available channels; all Geist hex steps are PENDING (§2.2)** |
| S17 | ICT Atlas carry-overs: `#6B7076`, `#777D83`, `#B6534C`, `#B77C2B`, `#E0877F`, `#D9A857`, `#E8EAEC` | README §17.2; `docs/design/tokens.json` | [ICT Atlas] | Values read from repo; contrast re-computed on new surfaces (§8.6) | **Candidates** — require `DEC-P02-01` re-sign |
| S18 | `#FFFFFF` | universal constant | [COMPUTED/universal] | Not a vendor measurement; selected as Light surface/print sheet | **ICT Atlas decision** |
| S19 | White `#FFFFFF` on Indigo `#5E6AD2` ≈ 4.70:1 | owner example (this mandate) | [COMPUTED] | **Recomputed: 4.70:1 (exact 4.7007)** — see §8.5 | **Verified — passes AA normal; does NOT pass AAA** |

**Standing rule for this direction:** no hex appears in the adopted direction unless it is listed above; anything not listed is **PENDING** and may not be used. Exact Geist hex steps, a light-theme selected tint, a green success hue and a blue info hue are therefore all **PENDING**.

### 1.4 Explicit non-claims

- No value in §1.3 is claimed to be an **official Linear, Vercel, Raycast or Framer design token**, except the two values fetched from `linear.app/brand` (S5, S6). Rainbrand is a third-party publisher; Linear publishes brand *assets and naming*, not a full UI token set, at the public URLs available here.
- Raycast and Framer contribute **restraint**, not palette values. The hex swatches visible inside Raycast's homepage imagery (`#FF6363`, `#59D499`, `#56C2FF`, `#FFC531`) are clipboard-demo imagery contents, are **not** Raycast UI tokens, and are **not adopted**.
- Linear's official page naming conflict (S7/S8) is recorded, not papered over: S6/S5 (official `linear.app/brand`) take precedence over S7/S8 (third-party) wherever they overlap.
- ICT Atlas does not ship vendor identity assets; references govern direction and density only.

---

## 2. What each reference contributes (verified 2026-11-30)

### 2.1 Linear — primary product direction

Fetched: `https://linear.app/` (marketing/product surfaces; rendered UI shows the dark workspace: near-black background, hairline-to-subtle tonal separators, dense lists, restrained accent reserved for primary action and state) and `https://linear.app/brand` [OFFICIAL; S5, S6]. Brand-voice restraint documented by the reference: "keep the violet accent for emphasis," "prefer quieter structure," "don't let navigation or decoration compete with the main task" (Rainbrand summary of public Linear guidance; consistent with the site's observed density).

**Extracted direction:** dark near-black `Canvas` → tonal steps (`Surface` → `Elevated` → `Hover`) carry hierarchy with **no reliance on borders alone**; off-white primary text; gray family for secondary/tertiary/quaternary text; a single indigo accent family (`#5E6AD2` brand, `#7170FF` interactive, `#828FFF` hover) reserved for primary action/emphasis; low-chroma navy tint for tinted fills; white or near-black text on accent fills depending on the fill's lightness (verified in §8.5 — the naive "white on violet" assumption **fails** at `#7170FF`/`#828FFF`).

**Not adopted:** Linear logo files, Linear wordmark artwork, Linear marketing copy, or Linear's named enterprise/marketing layouts.

### 2.2 Vercel Geist — semantic color architecture (verified role model; hex pending)

Fetched: `https://vercel.com/geist/colors`, verbatim role architecture:

- **Two page/UI backgrounds:** Background 1 (default element background — default when color sits on it), Background 2 (secondary, "sparingly — subtle background differentiation").
- **Color 1–3 (component backgrounds):** 1 default background · 2 hover · 3 active. If a component's default background is Background 1, use Color 1 as hover and Color 2 as active. On smaller elements such as badges, use Color 2/3 as the background.
- **Color 4–6 (borders):** 4 default · 5 hover · 6 active. Solid gray by default; matching gray-alpha step only when the edge must blend (gray-alpha only when background shows through — shadows/overlays, not default borders). "Draw each border once"; alpha borders double-up at intersections — avoid.
- **Color 7–8 (high-contrast backgrounds):** 7 high-contrast background · 8 hover high-contrast — for the rare "make this pop" component background.
- **Color 9–10 (text and icons):** 9 secondary text/icons · 10 primary text/icons.
- **Scales:** 10 color scales (Gray, Gray alpha, Blue, Red, Amber, Green, Teal, Purple, Pink); P3 colors used on supported browsers/displays.
- Working rules observed on the page: keep translucent shadows translucent; material shadows (Background 2/1 usage) transparency guidance.

**ICT Atlas mapping (normative for this direction):**

- Background 1 ⇒ Dark `Canvas` `#08090A`; Background 2 ⇒ Dark `Surface` `#0F1011` (used sparingly; components sit on Surface with Canvas behind—mirrors "subtle differentiation").
- Color 1–3 ⇒ `Surface` (component default) → `Elevated` (hover) → `Hover` `#28282C` (active/press-adjacent fill) — exact step assignment to be fixed at token-implementation time with the P3 policy decision (see §8.7 WCAG note: hex sRGB is what automated checks measure).
- Color 4–6 ⇒ border roles: subtle hairline (see §4.4) → `Hover`-strength border → control-boundary (`#8A8F98`, 5.86:1) — final assignments PENDING `DEC-P02-01` re-sign.
- Color 7–8 ⇒ reserved for a future "high-contrast" moment (e.g., active primary emphasis); not used by default; not approved for general use.
- Color 9–10 ⇒ `Text secondary` `#8A8F98` / `Text primary` `#F7F8F8` (mapping role, per measured contrast in §8.1 — note this deviates from Geist's own step lightness ordering; ICT Atlas uses measured-AA pairing, not scale-step copying).
- Semantic status roles ⇒ §6 (exact hex PENDING except ICT Atlas carry-over candidates, computed).

**Verification limit:** the page exposes swatches and guidance; raw hex steps are not present in the text extraction, and Bash network access to `vercel.com` is blocked in this environment. **No Geist hex value may be documented as verified.** The architecture is verified; the values are not.

### 2.3 Raycast — restrained neutral interface

Fetched: `https://www.raycast.com/` — observed: near-black ground, extremely quiet surfaces, white text with muted gray secondary metadata, command-palette chrome with no decorative color, status conveyed by text + symbol (`esc`, `F1`… keycaps) rather than hue. Adoption: **restraint rule** — the palette gets no new hues; the light theme must read as equally quiet as the dark (§5). No values adopted from Raycast; the homepage imagery's swatch hexes are not UI tokens.

### 2.4 Framer — visual restraint and neutral surfaces

Fetched: `https://www.framer.com/` — observed: composed layouts, neutral canvas, large typography carrying hierarchy, color rare and functional. Adoption: **hierarchy rule** — carry emphasis with surface steps + type weight (Geist Sans weights, per the unchanged typography decisions), not additional accent hues. No values adopted from Framer.

---

## 3. Supersession summary (normative)

| Prior element (teal-first, 2026-11-30 revisions 1–3) | Disposition under `DEC-P02-10` |
|---|---|
| Teal `#55B8A5` as Dark primary-action fill / focus / selected brand accent | **Superseded as direction** — retained in documents as stale pending §10 manifest; `tokens.json`/`globals.css` unchanged (still `BLOCKED`) |
| `DEC-P02-02` Option A/B/C teal candidate set | **Superseded as candidates** — retained in the DEC-P02-02 brief as historical analysis; `DEC-P02-02` itself **remains `OPEN`** and is re-opened as a *new* exact-pair question against this palette (§7) |
| "Ink on Teal" `README.md` §17.8 dark primary row | **Stale** — pending §10 manifest rewrite; not edited by this brief |
| `design-system.md` §1 "approved brand Teal" (brand-mark locator) | **Stale** — brand accent re-scope is part of `DEC-P02-01`'s re-sign; monochrome `currentColor` path remains valid regardless |
| Light `Teal` `#16766B` `README` §17.2 primary row | **Stale as brand proposal** — light-accent candidate is now Brand Indigo `#5E6AD2` (4.70:1 on white, computed); pending `DEC-P02-01` re-sign |
| `DEC-P02-02` truncation marker `"2.17:1 fails AA"` | **Unchanged** — still true of the locked teal pair; still the reason implementation is blocked |
| `DEC-P02-09` Theme Policy | **Preserved verbatim** (§7.3) |
| Print/PDF ink-on-paper | **Preserved** — print stays Light, theme-independent (DEC-P02-09 #7) |

---

## 4. Dark theme — palette role tables (documented direction)

All contrasts below are computed with the method in §8. Surfaces are those named in each row. "Normal" = 4.5:1 required; "Large" = 3.0:1 (≥ 18 pt / 24 px, or ≥ 14 pt / 18.66 px bold); "Non-text" = 3.0:1 (SC 1.4.11). Button labels are 14 px/500 → **normal**.

### 4.1 Surfaces

| Role | Hex | Provenance | Notes |
|---|---|---|---|
| Canvas (Background 1) | `#08090A` | S1 [THIRD-PARTY + OWNER-OBSERVED] | Page background; matches `color-scheme: dark` root |
| Surface (Background 2 / Color 1) | `#0F1011` | S2 [OWNER-OBSERVED — PENDING corroboration] | Cards, panels, forms; inputs default here |
| Elevated (Color 2 / hover-tint surface) | `#191A1B` | S3 [OWNER-OBSERVED — PENDING] | Popovers, dialogs, code-ish raised surfaces |
| Hover (Color 3 / active) | `#28282C` | S4 [OWNER-OBSERVED — PENDING] | Hover fills for neutral controls; tertiary/quaternary text degrade here (§8.1) |
| Accent tint | `#18182F` | S12 [OWNER-OBSERVED — PENDING] | Tinted fills for accent-marked **small elements** (badges, selection markers) per Geist Color 2/3 guidance; **not** a general surface; vs Surface boundary is 1.10:1 (decorative-only, never sole selection cue) |
| Code surface / ink | **PENDING** | — | The shared dark `Elevated` `#1B2024` / code-ink decision is *not* carried forward automatically; re-decide with Foundations (§10). Do not edit now. |

### 4.2 Text (on the four surfaces)

| Role | Hex | on Canvas | on Surface | on Elevated | on Hover | AA normal (≥ 4.5) | Allowed use |
|---|---|---|---|---|---|---|---|
| Primary (S5) | `#F7F8F8` | **18.73** | **17.90** | **16.38** | **13.80** | ✅ all four | Body, headings, labels, button text on dark fills (ink-on-fill cases in §8.5) |
| Secondary | `#D0D6E0` | **13.64** | **13.04** | **11.93** | **10.05** | ✅ all four | Secondary body copy, table text, description |
| Tertiary | `#8A8F98` | **6.13** | **5.86** | **5.36** | **4.52** | ✅ all four (Hover is 4.52 — pass, no margin to spare) | Metadata, timestamps, tertiary labels; on Hover, prefer `#D0D6E0` |
| Quaternary | `#62666D` | **3.45** | **3.30** | **3.02** | **2.55** | ❌ fails everywhere (3.45/3.30/3.02 large-only; 2.55 fails even large) | **Restricted:** large-text (≥ 3.0) only on Canvas/Surface/Elevated; **never** on Hover surface; never essential text; decorative metadata only with a text/icon alternative |

### 4.3 Accent family

| Role | Hex | Provenance | on Canvas | on Surface | on Elevated | on Hover | Status |
|---|---|---|---|---|---|---|---|
| Brand Indigo | `#5E6AD2` | S9 [THIRD-PARTY + OWNER-OBSERVED] | 4.24 | 4.05 | 3.71 | 3.12 | **Fills only** — normal-size *text* in Indigo on dark surfaces **fails AA** (max 4.24 < 4.5); large-text/icon use only (≥ 3.0 on Canvas/Surface/Elevated); on Hover large-only |
| Interactive accent | `#7170FF` | S10 [THIRD-PARTY + OWNER-OBSERVED] | **5.18** | **4.96** | **4.53** | 3.82 | **Normal text ✅** on Canvas/Surface/Elevated; large/icon-only on Hover |
| Accent hover | `#828FFF` | S11 [OWNER-OBSERVED — PENDING] | **6.95** | **6.64** | **6.08** | **5.12** | **Normal text ✅ all four** — preferred accent-text/link/focus candidate |
| Accent tint | `#18182F` | S12 [OWNER-OBSERVED — PENDING] | — | boundary 1.10 | boundary 1.00 | — | Tinted fills only; text on tint: `#828FFF` 6.05 ✅ · `#7170FF` 4.51 ✅ · `#D0D6E0` 11.88 ✅ · `#F7F8F8` 16.30 ✅ · `#5E6AD2` 3.69 (large/icon only) |

### 4.4 Borders and control boundaries (dark)

| Role | Candidate | Provenance | vs Surface | vs Canvas | SC 1.4.11 | Status |
|---|---|---|---|---|---|---|
| Passive hairline | `#28282C` | S4 (as hover-surface hex re-used — owner-observed) | 1.30 | 1.36 (vs `#08090A`) | ❌ (hairline only — fine; subtle separators are not required to identify controls) | **Documented** — never sole control identifier |
| Hover border | `#28282C`-family step | S4 | 1.30 | — | ❌ same | **PENDING** exact step (unverifiable); keep at specimen review |
| Control boundary | `#8A8F98` | S14 (as boundary) | **5.86** | **6.13** | ✅ all tiers | **Candidate** — meets "accessible control boundary" role; final per Foundations |
| Focus ring | `#828FFF` | S11 | **6.64** | **6.95** | ✅ all tiers (Elevated 6.08, Hover 5.12) | **Candidate** — 2 px + 2 px offset (unchanged contract); final color confirmed at Foundations |
| Selected border | `#7170FF` or `#828FFF` | S10/S11 | **4.96** / **6.64** | **5.18** / **6.95** | ✅ | **PENDING** — paired with tinted fill + non-color cue (check/bar/label) |

---

## 5. Light theme — developed from verified references (documented proposal)

Constraints applied: (a) prefer values fetched from official sources or universal constants; (b) reuse locked ICT Atlas values with contrast re-computed on the new canvas; (c) never invert dark mechanically; (d) keep Raycast/Framer restraint — the light theme is equally quiet (near-white ground, tonal separation via borders, not color).

| Role | Hex | Provenance | on `Canvas #F7F8F8` | on `Surface #FFFFFF` | Status |
|---|---|---|---|---|---|
| Canvas (Background 1) | `#F7F8F8` | S5 [OFFICIAL — Linear Mercury White] | — | 1.06 (surface on canvas — near-invisible tonal step, see borders) | **Proposed** — `DEC-P02-01` re-sign |
| Surface (Background 2 / Color 1) | `#FFFFFF` | S18 [ICT Atlas reuse of light Surface; universal] | — | — | **Proposed** |
| Elevated | none — elevation via 1 px border (`#E8EAEC` hairline / `#6B7076` control) + page tonal step (ICT Atlas "borders before shadows", retained) | [ICT Atlas] | — | — | **Proposed** |
| Hover surface | `#F7F8F8` | S5 (reuse ICT Atlas surface-hover = canvas pattern) | n/a | n/a | **Proposed** — hover on white cards steps to Mercury White |
| Primary text | `#232326` | S6 [OFFICIAL — Linear Nordic Gray] | **14.73** | **15.67** | **Proposed — verified contrast** |
| Secondary text | `#6B7076` | S17 [ICT Atlas Muted Strong] | **4.69** | **4.99** | **Proposed — verified; canvas value tight (4.69)** |
| Tertiary text | `#777D83` | S17 [ICT Atlas Muted] | **3.91** | **4.16** | **Large text only** (unchanged restriction) |
| Brand Indigo (links/large) | `#5E6AD2` | S9 | **4.42** ❌ | **4.70** ✅ | **Restricted: normal-size Indigo text/links only on `#FFFFFF`; on Canvas large-text/icon only;** AAA not reachable |
| Interactive accent | `#7170FF` | S10 | **3.61** | **3.84** | **Large text/icons only** (both ≥ 3.0) |
| Accent hover | `#828FFF` | S11 | **2.70** | **2.87** | **Decorative/large-fill only — fails SC 1.4.11** for icons on light; do not use for text or meaningful icons in light |
| White on Brand Indigo (button candidate) | fill `#5E6AD2`, label `#FFFFFF` | S9 + S18 | — | **4.70** ✅ | **Verified candidate** for Light primary button; **not approved** — `DEC-P02-02` re-decision pending |
| White on Interactive accent | fill `#7170FF` | S10 | — | **3.84** ❌ | **Rejected for normal-text button labels**; large-text/icon-only fill |
| Ink on Accent hover | `#08090A` on `#828FFF` | S1 + S11 | — | **6.95** ✅ | Candidate dark-ink-on-accent-hover pairing for future high-contrast moment (Color 7/8 analog) |
| Warning text/icon | `#B77C2B` | S17 | **3.33** | **3.54** | Large/icon/badges only; body copy pairs `Ink` (ICT Atlas rule retained) |
| Error text | `#B6534C` | S17 | **4.56** | **4.85** | ✅ normal text |
| Success text | — | — | — | — | **PENDING** — no verified green adopted; ICT Atlas "success reuses teal" is superseded with teal; select with Foundations re-sign |
| Info | neutral-first (`#6B7076` icon + `Ink`/`#232326` label), or **PENDING** Geist Blue | S17 / S16 | **4.69/4.99** ✅ | **4.99** ✅ | **Pending owner choice** between neutral-first (verified) and a Geist blue step (unverifiable now) |
| Hairline border | `#E8EAEC` | S17 | 1.13 | 1.21 | Passive separators only |
| Control boundary | `#6B7076` | S17 | **4.99** | — | ✅ — meets identification boundary |
| Selected tint | — | — | — | — | **PENDING** — no verified light analog of `#18182F`; do not invent; select at Foundations re-sign with computed contrast |
| Focus ring | `#5E6AD2` | S9 | **4.42** (canvas) | **4.70** (white) | ✅ ≥ 3.0 all tiers — final focus color confirmed at Foundations |

**Light theme status:** documented proposal with computed contrast; **nothing in §5 is implemented or final** until `DEC-P02-01` is re-signed against the revised Foundations. The print theme is unaffected (stays paper Light regardless — `DEC-P02-09`).

---

## 6. Semantic status colors — Geist role architecture, exact values

Mapping to Geist Color 1–3 (tint/fill) · 4–6 (border) · 7–8 (high-contrast) · 9–10 (text/icon). "Never color alone" (icon + label) applies everywhere, unchanged.

| Role | Geist anchor (verified, S16) | ICT Atlas candidate (this direction) | Recomputed contrast | Status |
|---|---|---|---|---|
| Success | Green scale; tint fill + Color-10 text | **PENDING** — superseded teal cannot be reused by default; no green may be adopted until a source is verified and contrast computed on `#0F1011`/`#191A1B` | n/a | **PENDING** — blocks no Text-1 work; blocks success-state implementation |
| Warning | Amber scale; tint fill + amber icon, body copies Ink | `#D9A857` icon/large/badge on dark (**8.79** on `#0F1011`; 8.04 on `#191A1B`; 6.78 on hover) · `#B77C2B` on light (3.54 white / 3.33 canvas — large/icon only) | ✅ computed | **CANDIDATE** — ICT Atlas carry-over; `DEC-P02-01` re-sign |
| Error | Red scale; tint fill + red text/icon | `#E0877F` text/icon on dark (**7.20** `#0F1011`; 6.59 `#191A1B`; 5.55 hover) · `#B6534C` on light (**4.85** white; 4.56 canvas) | ✅ computed | **CANDIDATE** — ICT Atlas carry-over |
| Info | Blue scale, or ICT Atlas neutral-first | Neutral-first candidate: `#8A8F98` icon (**5.86**) + `#D0D6E0`/`#F7F8F8` label (**13.04/17.90**) on dark; `#6B7076` icon (**4.99**) + `#232326`/`#17191B` label on light | ✅ computed | **CANDIDATE (neutral-first)**; Geist-blue alternative **PENDING** owner choice + source verification |
| Neutral | Gray / gray-alpha scale | tertiary/quaternary text + neutral badges per §4.2; tint `#18182F` + `#8A8F98` 5.34 ✅ / `#F7F8F8` 16.30 ✅ on dark | ✅ computed | **CANDIDATE** |
| Destructive action (dark fill) | Red scale, Color 7/8 analog | fill `#E0877F` with label `#08090A`: **7.20** (as fill-vs-label computed against surface, needs fill-luminance math at token time) — **not verified as a fill**; light destructive `#B6534C` + white label **4.85** ✅ verified | partial | **PENDING** — dark destructive fill pair must be computed against its own luminance at token time, not assumed |
| Focus | Geist focus-ring role (ICT Atlas: 2 px + 2 px offset) | `#828FFF` on dark (**6.64** `#0F1011`; 5.12 hover) · `#5E6AD2` on light (**4.70** white; 4.42 canvas) | ✅ computed | **CANDIDATE** — final at Foundations |

**Rule restated:** exact success and info hues, all tinted-fill background recipes, and every Geist scale step remain **PENDING** until a primary source is inspected (e.g., live CSS at the token-implementation checkpoint, or a vendor-published token export) and every chosen pair is computed. No value may be copied from third-party blogs/gists into `tokens.json` without that verification.

---

## 7. Reconciliation with existing decisions (normative)

### 7.1 `DEC-P02-02` — Dark Primary Button Contrast — REMAINS `OPEN` (teal set superseded)

> **⚠️ 2026-12-02 pointer — the filled-button candidates below are superseded as primary-button fill candidates.** The owner's revised direction (Smoked Obsidian · Monochrome; violet/indigo retained as an accent role, **not** the primary button fill) supersedes the previous R-B primary-fill selection and excludes `R-A` (`#5E6AD2`), `R-B` (`#7170FF`) and `R-C` (`#828FFF`) as primary-button fills. The specimen name "Smoked Obsidian · Monochrome" was **not** found in the merged V3 artifact, so no specimen is adopted under it and none is invented or recreated. The arithmetic in this section and in §8.5 remains valid for the hex values it describes and is retained as reference; the accent family and its roles (§4.3) are unchanged, and R-B is retained as an **accent-role reference only**. `DEC-P02-02` remains `OPEN`/`BLOCKED`; **`DEC-P02-10` remains `OWNER-AUTHORIZED` (direction only) and this pointer changes no status.** Live decision brief: [DEC-P02-02 — Smoked Obsidian · Monochrome](phase-02-dec-p02-02-smoked-obsidian-monochrome-decision-brief.md).

Exactly one sentence the owner asked for, in full form:

> **The former teal-specific button contrast decision (`DEC-P02-02`, Options A/B/C on `#55B8A5`/`#16766B`) is SUPERSEDED AS THE PROPOSED DIRECTION — not replaced, not approved, and its underlying question remains OPEN.** Neither the teal options nor any new pair is an implementation authorization. The `BLOCKED (do not ship)` markers remain until the owner explicitly selects a replacement pair **and** Foundations (`DEC-P02-01`) is re-signed.

Verified candidate evidence now in play (documented, **not approved**):

| Button candidate | Pair | Ratio | AA normal? |
|---|---|---|---|
| Light theme (reference) | `#FFFFFF` on `#5E6AD2` | **4.70:1** | ✅ |
| Dark theme | `#FFFFFF` on `#5E6AD2` | **4.70:1** | ✅ (same hexes) |
| Dark theme | `#08090A` on `#7170FF` | **5.18:1** | ✅ |
| Dark theme | `#08090A` on `#828FFF` | **6.95:1** | ✅ |
| Dark theme | `#F7F8F8` on `#5E6AD2` | **4.42:1** | ❌ fails |
| Dark theme (the trap) | `#FFFFFF` on `#7170FF` | **3.84:1** | ❌ fails normal; large-icon-only |
| Dark theme | `#FFFFFF` on `#828FFF` | **2.87:1** | ❌ fails even large text (needs 3.0) |
| Dark theme | `#F7F8F8` on `#7170FF` / `#828FFF` | **3.61 / 2.70** | ❌ |
| Dark theme | `#08090A` on `#5E6AD2` | **4.24:1** | ❌ normal; large-only |

Failure modes recorded for the owner: white-on-violet fails at `#7170FF` and catastrophically at `#828FFF` — the single most likely wrong turn, now documented with numbers. Tint badges (`#7170FF`/`#828FFF` on `#18182F`) pass (4.51/6.05) but are **text-on-tint**, not filled buttons, and are still unapproved. **No pair is `OWNER-APPROVED`; `DEC-P02-02` stays `OPEN`/`BLOCKED`.**

### 7.2 `DEC-P02-01` — Foundations and Brand — remains `OPEN` (re-scope required before re-sign)

The palette authorization does **not** approve Foundations. Re-signing now would ratify stale teal (`design-system.md` §§1–2, `tokens.json`, `brand-mark.svg` teal locator, README §17.2 tables). Required before re-sign: revised `design-system.md` (brand accent language), revised `tokens.json` (dark + light palettes per §§4–5), revised `README` §17.2 tables, `implementation-guidelines.md` blocker notes, `brand-mark.svg` accent note, parity tests re-mapped. That work is post-decision implementation (§10), not part of this brief.

### 7.3 `DEC-P02-09` — Theme Policy — preserved (restated normative)

1. No manual Light/Dark theme toggle in the application UI.
2. The theme follows `prefers-color-scheme`.
3. OS/browser Light ⇒ Light theme; Dark ⇒ Dark theme.
4. No application-level theme preference persistence or manual override — no `localStorage`, cookie, settings row, database column, query parameter or account profile field; no user-facing override mechanism.
5. Print/PDF remains independently ink-on-paper Light, theme-independent.
6. Functional controls are unaffected; print is not gated on screen theme.

The reference-led palette **must ship through the same mechanism** (`:root` Light + `@media (prefers-color-scheme: dark)` + `@media print`, `darkMode: 'media'`). Nothing about `DEC-P02-10` implies a class toggle, a stored preference, or a React theme context, and none may be introduced.

### 7.4 Unaffected decisions

`DEC-P02-03` (component architecture), `DEC-P02-04` (Figma gate), `DEC-P02-05` (component inventory), `DEC-P02-06` (OD triage), `DEC-P02-07` (typography/font licensing), `DEC-P02-08` (verification gate), and all `OD-*` items — unchanged in status and substance. `DEC-P02-08`'s automated+manual gate is *strengthened* by this palette: its contrast checks will be re-pointed at the new matrix when tokens change.

---

## 8. Contrast verification matrix (computed 2026-11-30)

### 8.1 Method

WCAG 2.2 relative-luminance formula, identical method and cross-check as [`phase-02-dec-p02-02-dark-primary-button-contrast-decision-brief.md`](phase-02-dec-p02-02-dark-primary-button-contrast-decision-brief.md) §3.1 (sRGB `0.04045` linearization; legacy `0.03928` cut-off produced identical results to 4 decimals; reporting rounds half-up to 2 decimals; compliance uses unrounded values). Engine: Python 3 script run 2026-11-30; full sweep reproduced in §11. Button labels = 14 px/500 ⇒ **normal text**.

### 8.2 Dark text series (unrounded in parentheses)

| Pair | Ratio | Verdict |
|---|---|---|
| `#F7F8F8` on `#08090A` | **18.73** (18.7299) | ✅ Normal (AAA) |
| `#F7F8F8` on `#0F1011` | **17.90** (17.9019) | ✅ Normal |
| `#F7F8F8` on `#191A1B` | **16.38** (16.3806) | ✅ Normal |
| `#F7F8F8` on `#28282C` | **13.80** (13.8012) | ✅ Normal |
| `#D0D6E0` on `#08090A` / `#0F1011` / `#191A1B` / `#28282C` | **13.64 / 13.04 / 11.93 / 10.05** | ✅ Normal |
| `#8A8F98` on `#08090A` / `#0F1011` / `#191A1B` / `#28282C` | **6.13 / 5.86 / 5.36 / 4.52** (6.1332/5.8620/5.3639/4.5193) | ✅ Normal (Hover 4.52 — pass, zero headroom) |
| `#62666D` on `#08090A` / `#0F1011` / `#191A1B` / `#28282C` | **3.45 / 3.30 / 3.02 / 2.55** (3.4549/3.3022/3.0215/2.5458) | ❌ Normal everywhere; large-only on Canvas/Surface/Elevated; **unusable on Hover** |

### 8.3 Dark accent series

| Pair | Ratio | Verdict |
|---|---|---|
| `#5E6AD2` on `#08090A` / `#0F1011` / `#191A1B` / `#28282C` | **4.24 / 4.05 / 3.71 / 3.12** | ❌ Normal everywhere; large-text/icon (≥ 3.0) on Canvas/Surface/Elevated only |
| `#7170FF` on `#08090A` / `#0F1011` / `#191A1B` / `#28282C` | **5.18 / 4.96 / 4.53 / 3.82** | ✅ Normal on Canvas/Surface/Elevated; large/icon-only on Hover |
| `#828FFF` on `#08090A` / `#0F1011` / `#191A1B` / `#28282C` | **6.95 / 6.64 / 6.08 / 5.12** | ✅ Normal everywhere — preferred accent text / focus candidate |
| `#7170FF` on tint `#18182F` | **4.51** | ✅ Normal on tint (badges only) |
| `#828FFF` on tint `#18182F` | **6.05** | ✅ Normal on tint |
| `#5E6AD2` on tint `#18182F` | **3.69** | Large/icon-only on tint |
| `#D0D6E0` / `#F7F8F8` on tint `#18182F` | **11.88 / 16.30** | ✅ Normal |
| `#8A8F98` on tint `#18182F` | **5.34** | ✅ Normal |

### 8.4 Non-text / boundaries (dark)

| Pair | Ratio | SC 1.4.11 |
|---|---|---|
| Hairline `#28282C` vs `#0F1011` / `#191A1B` | **1.30 / 1.19** | ❌ — documented as passive separator only |
| Hairline `#28282C` vs `#08090A` | **1.36** | ❌ same |
| Tint `#18182F` vs `#0F1011` / `#191A1B` | **1.10 / 1.00** | ❌ — tint is decorative fill; selection always pairs a non-color cue |
| Focus candidate `#828FFF` vs Canvas / Surface / Elevated / Hover | **6.95 / 6.64 / 6.08 / 5.12** | ✅ |
| Control-boundary candidate `#8A8F98` vs Surface / Canvas | **5.86 / 6.13** | ✅ |
| Focus candidate adjacency vs fill `#5E6AD2` / `#7170FF` | **1.64 / 1.34** | n/a — ring abuts outer surface (2 px offset), not the fill (unchanged contract) |
| Disabled candidate `#8A8F98` on `#0F1011` | **5.86** | ✅ (disabled is excepted from SC 1.4.3/1.4.11; reported) |

### 8.5 Filled-button candidates (dark & light) — the decisive table

| Fill | Label | Ratio | Verdict |
|---|---|---|---|
| `#5E6AD2` | `#FFFFFF` | **4.70** (4.7007) | ✅ AA normal (owner's cited ≈ 4.70 confirmed) |
| `#5E6AD2` | `#F7F8F8` | **4.42** | ❌ fails normal — do not pair |
| `#5E6AD2` | `#08090A` | **4.24** | ❌ normal; large-only |
| `#7170FF` | `#FFFFFF` | **3.84** | ❌ fails normal; large-icon-only |
| `#7170FF` | `#F7F8F8` | **3.61** | ❌ fails normal |
| `#7170FF` | `#08090A` | **5.18** | ✅ AA normal |
| `#828FFF` | `#FFFFFF` | **2.87** | ❌ fails even large (needs 3.0) |
| `#828FFF` | `#F7F8F8` | **2.70** | ❌ |
| `#828FFF` | `#08090A` | **6.95** | ✅ AA normal |

Light theme uses the identical fill math (white surface backdrop): `#FFFFFF` on `#5E6AD2` = **4.70** ✅; on `#7170FF` = **3.84** ❌; `#828FFF` fill is unusable on light for text/icons.

**No button pair in §8.5 is approved by this brief.** The table exists so the owner's re-decision of `DEC-P02-02` is made with numbers in view (§7.1).

### 8.6 Semantic carry-over candidates recomputed on the new dark surfaces

| Pair | `#08090A` | `#0F1011` | `#191A1B` | `#28282C` | Verdict (normal) |
|---|---|---|---|---|---|
| `#E0877F` (dark red) | **7.54** | **7.20** | **6.59** | **5.55** | ✅ all surfaces |
| `#D9A857` (dark amber) | **9.19** | **8.79** | **8.04** | **6.78** | ✅ all surfaces |
| `#55B8A5` (superseded teal, reference only) | **8.34** | **7.97** | **7.29** | **6.14** | ✅ — retained solely to show the superseded option was also AA-compliant; not a candidate |

### 8.7 Light theme recomputation summary

| Pair | `#F7F8F8` canvas | `#FFFFFF` surface | Verdict |
|---|---|---|---|
| `#232326` ink | **14.73** | **15.67** | ✅ |
| `#6B7076` | **4.69** | **4.99** | ✅ (canvas tight) |
| `#777D83` | **3.91** | **4.16** | Large only |
| `#5E6AD2` | **4.42** ❌ | **4.70** ✅ | Normal text only on white; large/icon on canvas |
| `#7170FF` | **3.61** | **3.84** | Large/icon only |
| `#828FFF` | **2.70** | **2.87** | ❌ — decorative only on light |
| `#B6534C` | **4.56** | **4.85** | ✅ |
| `#B77C2B` | **3.33** | **3.54** | Large/icon/badge only |
| `#E8EAEC` hairline | **1.13** | **1.21** | Passive only |
| `#F4F5F8` vs `#FFFFFF` | — | **1.09** | Near-invisible tonal step (S8 observation) — borders required |
| `#F7F8F8` vs `#FFFFFF` | — | **1.06** | Same conclusion for the adopted pair |

---

## 9. Unresolved pairs (explicitly outstanding)

1. **Dark primary button pair** — `DEC-P02-02` re-decision pending (§7.1). Candidates documented; none approved.
2. **Success hue** — no verified green adopted; ICT Atlas teal reuse is superseded; Geist Green steps unverifiable now. Needed before any success-state implementation.
3. **Info hue** — neutral-first candidate (verified) vs Geist Blue (unverifiable); owner choice pending.
4. **Tinted-fill recipes** — exact background/text recipes for success/warning/error badges on dark and light (Color 2/3 analog); must be computed per recipe.
5. **Accent tint light analog** — `#18182F` is dark-only; light selected/tint requires owner-selected value with computed contrast; **do not invent**.
6. **Code surface / code ink** — carried-over shared `Elevated #1B2024` + `#F2F4F5` code ink is **not** auto-adopted into the reference-led palette; re-decide at Foundations.
7. **Focus ring final (both themes)** — candidates computed (§4.4, §5); final hex locked at Foundations.
8. **P3 policy** — Geist uses P3 with sRGB fallbacks; ICT Atlas automated checks (axe) measure sRGB; the policy decision (ship sRGB-only vs dual) belongs to Foundations/token implementation.
9. **Quaternary text policy** — `#62666D` usable only ≥ 3.0 large on Canvas/Surface/Elevated; hover-surface ban; final rule text belongs in `implementation-guidelines.md` at §10 time.
10. **Primary-button disabled/loading pairs** — unchanged tokens on record (`#8A8F98` on surface-family, 5.86 ✅); behavior contract unchanged; re-verify after re-decision.
11. **Geist exact hex** — the entire Geist step table (Colors 1–10 × 10 scales), if ICT Atlas ever wants verbatim usage instead of measured-AA mapping, requires a verifiable primary source; currently **PENDING**.
12. **Brand Indigo as normal-size text on dark** — currently fails AA (max 4.24). If the owner wants Indigo-as-link on dark, the fix is to use `#828FFF` (6.95 ✅) per §4.3 — recorded as the direction's default resolution, subject to Foundations.

---

## 10. Downstream change manifest (post-approval only — NOT executed here)

1. `README.md` §17.2 color tables (dark + light) — replace teal-first values; §17.8 primary-button row.
2. `docs/design/tokens.json` — dark + light palette; semantic mappings; `$description`s; re-resolve `tailwindClass: "bg-teal"` extensions; keep parity with CSS.
3. `app/globals.css` — `:root` + dark block + print block (print stays Light); remove/replace BLOCKED marker only with owner-selected pair.
4. `docs/design/design-system.md` §1 (brand accent language, mark locator note), §2 (color tables, semantic roles), §7 (unresolved list).
5. `docs/design/implementation-guidelines.md` §2 — blocker note replacement; quaternary-text rule.
6. `docs/design/brand-mark.svg` + `components/brand-mark.tsx` — locator accent only after Foundations re-sign (monochrome path avoids the question entirely).
7. `docs/design/phase-02-contrast-and-foundations-brief.md` — teal sections marked superseded (done by this revision).
8. `docs/design/phase-02-dec-p02-02-dark-primary-button-contrast-decision-brief.md` — supersession banner (done by this revision).
9. `tests/unit/token-parity.test.ts`, `tests/unit/system-theme.test.tsx`, `tests/e2e/smoke.spec.ts` — expected-hex updates only after tokens land.
10. Figma Foundations page — accent + palette variables; print specimen unchanged.
11. Axe/automation re-run; visual specimen review in both themes at 320 px / reduced motion.

**None of the above is authorized, started, or implied by this brief.**

---

## 11. Verification log (2026-11-30)

| Step | Command / source | Result |
|---|---|---|
| PR #40 identity re-check | `gh pr view 40 --json …` + `gh api …/pulls/40` | `OPEN`, `mergedAt: null`, base `main` @ `dd4a7d4…`, head `arena/0ba677fb-…` @ `7cf7487…` — **matches the mandated preconditions exactly** |
| Branch identity | `git branch --show-current`, `git rev-parse HEAD` | `arena/0ba677fb-hsc-alim-ict-question-bank` @ `7cf7487633ecd06c747f6ced48e91dcb94b4170c` — matches |
| Reference fetches | `fetch_page`: linear.app, linear.app/brand, rainbrand.com linear, vercel.com/geist/colors (2 chunks), raycast.com, framer.com | All retrieved; contents quoted in §2; Geist hex not extractable (§2.2) |
| Bash egress to reference sites | `curl -I https://vercel.com/` and `https://linear.app/` | `000` — blocked; only `fetch_page` used |
| Contrast engine | Python 3, WCAG 2.2 formula; thresholds 0.04045 and 0.03928 cross-checked (identical to 4 dp) | Tables §8; full sweep printed; key values: white-on-`#5E6AD2` = 4.70, on `#7170FF` = 3.84, on `#828FFF` = 2.87 |
| Unit tests (pre-change) | `npx vitest run tests/unit/token-parity.test.ts tests/unit/system-theme.test.tsx` | 38/38 passed at `7cf7487` (run before this edit) |
| Docs formatting | `npx prettier --check` on changed files | See PR/commit report |
| Final diff | `git diff --stat origin/main...HEAD` | Docs-only (final stat reported in PR) |
| GitHub Actions | PR #40 has **no checks reported** (`gh pr checks 40` → none) | CI status: **not run by GitHub for this branch** — local checks only; reported as such |

## 12. Cross-references

- Parent pack: [phase-02-owner-decision-pack.md](phase-02-owner-decision-pack.md) (revision 4, DEC-P02-10 record + sign-off template).
- Historical teal analysis (retained): [phase-02-contrast-and-foundations-brief.md](phase-02-contrast-and-foundations-brief.md) · [phase-02-dec-p02-02-dark-primary-button-contrast-decision-brief.md](phase-02-dec-p02-02-dark-primary-button-contrast-decision-brief.md).
- Theme policy record: pack §`DEC-P02-09` (preserved verbatim).
- Typography & accessibility gates: [phase-02-typography-and-accessibility-brief.md](phase-02-typography-and-accessibility-brief.md) (unchanged; `DEC-P02-08` strengthened by §8 matrix at token time).

---

*End of brief. `DEC-P02-10` records the owner-authorized reference-led color direction and nothing else. `DEC-P02-02` remains `OPEN`/`BLOCKED`; `DEC-P02-01` remains `OPEN` pending re-scope; `DEC-P02-09` is preserved. No implementation is authorized or performed.*
