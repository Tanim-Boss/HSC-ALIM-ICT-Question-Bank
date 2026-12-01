# Design+Code — Light Mode Visual Analysis

- **Parent index:** [Design+Code Research Package](phase-02-designcode-research-index.md)
- **Deliverable:** 2 — Light Mode visual analysis
- **Date:** 2026-12-01
- **Status:** Research evidence only. **This document contains no verified live-site Light values** — see §1.

---

## 1. Critical limitation — read first

**The current live Design+Code production site was not found in a Light state.**

| Evidence | Tag |
|---|---|
| `:root` sets `color:#fff; background-color:#020202`; `body` sets `background:#020202; color:#fff` `[OFFICIAL-MEASURED]` | Verified |
| No `prefers-color-scheme` media rule was found in the sampled stylesheet (11/99 chunks of `index-*.css`, 4/24 of `App-*.css`) | `[OFFICIAL-MEASURED]`, **sampled** |
| No theme toggle, "Dark"/"Light" control, or theme menu appeared in the fetched text of any of the 8 pages | `[OFFICIAL-OBSERVED]` |
| No `.light`, `data-theme="light"`, or `html.light` selector was found in the sampled chunks | `[OFFICIAL-MEASURED]`, **sampled** |
| No Light-theme stylesheet file was found in the archived asset inventory | `[OFFICIAL-MEASURED]`, **sampled** |

**Consequence.** Every Light Mode finding below is **`[INFERRED]`**, **`[THIRD-PARTY]`**, or **`[OFFICIAL-GUIDANCE]`** (Design+Code's own published writing about light/dark design, not a measured live light theme). **No Light hex value in this document is presented as a measured Design+Code production value.** Where a Light value is needed for the ICT Atlas proposal, it is proposed from ICT Atlas's own existing light foundation or from the official guidance, and is tagged `[PROPOSED]`.

This gap is recorded, not hidden. It is an **owner decision input**: whether to (a) accept ICT Atlas's existing light foundation as the Light reference of record, (b) supply Light screenshots, or (c) treat Light as a from-principles derivation.

---

## 2. Official guidance on Light ↔ Dark (Design+Code's own words)

Source: `https://designcode.io/figma-handbook-dark-mode-switch` — "The Figma Handbook", lesson "Dark Mode Switch" `[OFFICIAL-OBSERVED]` / `[OFFICIAL-GUIDANCE]`.

> "The dark mode is a colour scheme that uses light-coloured text, icons, and graphical elements on a dark background. In UI design, dark mode is often used as an **alternative to the default, light-coloured theme**…"

> "**Avoid Pure Black.** …you should avoid pure black for the background, as the contrast between the content and the background might be too high. Dark gray gives the same look and feels as pure black. You can also go for dark purple or dark blue, which are also good choices, as they soften the contrast between the text and the background…"

> "**Avoid Pure White Fonts.** …Using a slightly off-white color for the text can help reduce this strain… The best way is to use white and play with the opacity; **high-emphasis text should have an opacity of 87%, medium-emphasis text should be applied at 60%, and Disabled text should use an opacity of 38%.**"

> "**Desaturated Colours.** …consider desaturating the primary colours in your design. It will make the text more legible and the overall design more cohesive."

> "**Shadows.** You don't need to use shadows when designing in dark mode… it's a good idea to use subtle shadows in a dark mode design to add depth and dimension."

> "**Contrast.** Make sure there is enough contrast in your colours to ensure that the text is easy to read."

**Why it matters for ICT Atlas.** This is the reference's *own* dual-theme doctrine, and it aligns almost exactly with the approved `DEC-P02-09` Theme Policy and with `DEC-P02-10` (Geist semantics). It gives us an authoritative, quotable basis for the Light side even without a live light capture.

| Official guidance | ICT Atlas translation `[PROPOSED]` |
|---|---|
| Light is the default; Dark is the alternative | Matches `DEC-P02-09`: both themes first-class, selected by OS only. **No toggle** — note the reference itself says users "can toggle between the two modes in the settings", but ICT Atlas policy forbids it. Policy wins. |
| Avoid pure black ground | ICT Atlas Dark ground should be a near-black (e.g. `#020202`–`#0a0a0a` ladder), not `#000`. |
| Avoid pure white text; use 87% / 60% / 38% opacity ramp | Adopt the **opacity ramp** as the semantic text model in both themes (see token spec). |
| Desaturate primary colours in dark | ICT Atlas Dark accent = desaturated indigo/violet; Light accent = fuller-saturation indigo. |
| Subtle shadows in dark | ICT Atlas: tonal layers + 1 px borders first, shadows reserved for overlays. |

---

## 3. What the Light side can be evidenced from

### 3.1 Third-party evidence of an earlier Light Design+Code `[THIRD-PARTY]`

Screenshots of a **pre-2026** DesignCode design show a light page with a violet/indigo hero. Programmatic dominant-colour analysis of the downloaded samples:

| Sample | Dominant colours | Note |
|---|---|---|
| Older homepage / pricing screenshots | light ground, dominant accent around `#4216DB`–`#4417DB` | violet/indigo accent on light — consistent with the current dark accent family |
| Older course content screenshots | light panels around `#EDF4FE`, dark text `#2C2C2C` | course-internal UI, not marketing chrome |
| One warm off-white cover `#E9E5DF` | first-party artwork | confirms the brand uses warm off-whites, not `#FFFFFF`, for light grounds |

**Weight:** low-to-moderate. It corroborates **hue family** (violet/indigo) and **restraint**, not exact values.

### 3.2 The current site's own "light-on-dark" constructs `[OFFICIAL-MEASURED]`

The site *does* use light surfaces and light text inside its dark UI, which is the closest thing to a measured light treatment:

- `.faq-*` editorial: light text `#f2f2ee` on `#050505` `[OFFICIAL-MEASURED]`
- `.footer-*` ink: `#eceae4` on `#030304` `[OFFICIAL-MEASURED]`
- Light "inverted" pills: `#080808` on `#f2f2ee` (i.e. a dark chip on a light fill) `[OFFICIAL-MEASURED]`
- Light "solid" button fills: `#dedede`, `#f2f2ee`, `#eceae4` with dark text `[OFFICIAL-MEASURED]`
- Light CTA band on the course page `[OFFICIAL-OBSERVED]`

These confirm the brand's **off-white text colour is `#f2f2ee` / `#eceae4`**, not `#ffffff`, and that **light fills pair with near-black text**. `[INFERRED]` extrapolation: the Light theme's text is likely a near-black warm grey on an off-white ground.

### 3.3 ICT Atlas's existing Light foundation `[ICT-ATLAS]`

The repository already specifies a Light base (`app/globals.css` `:root`, `tokens.json`). It is the only in-repo light source and is the natural Light anchor until the owner decides otherwise. Its values are recorded in the token specification, not repeated here.

---

## 4. Proposed Light Mode direction `[PROPOSED]`

**Owner approval required. Not implemented. Not authorised.**

| Aspect | Proposed Light direction | Evidence | Why it matters | Owner approval | Authorized now? |
|---|---|---|---|---|---|
| Ground | Off-white / near-white warm-neutral, **not** pure `#FFFFFF` | `[OFFICIAL-GUIDANCE]` avoid pure white; `[THIRD-PARTY]` warm off-white covers | A measured Light ground is unavailable; using a considered neutral avoids claiming a reference value | `DEC-P02-01` | **No** |
| Surface ladder | Light neutrals stepping down from ground (ground lightest, raised slightly darker or bordered) | `[INFERRED]` | Gives Light surfaces hierarchy without mechanically inverting the Dark ramp | `DEC-P02-01` | **No** |
| Text | Near-black warm grey; test a role-based opacity ramp, not a fixed ratio assumption | `[OFFICIAL-GUIDANCE]` gives 87% / 60% / 38% for Dark Mode; exact Light mapping is inferred | Preserves hierarchy while ensuring enabled copy still meets AA | `DEC-P02-01`, `DEC-P02-08` | **No** |
| Accent | Fuller-saturation indigo; `DEC-P02-02` R-A/R-B/R-C remain open | `[OFFICIAL-MEASURED]` dark accent family + `[OFFICIAL-GUIDANCE]` desaturate in dark | Maintains hue-family recognition while allowing theme-specific saturation | `DEC-P02-01`, `DEC-P02-02` | **No** |
| Borders | 1 px, low-alpha dark hairlines | `[INFERRED]` inverse-role adaptation of measured dark hairlines | Defines controls and grouping without heavy boxes | `DEC-P02-01`, `DEC-P02-08` | **No** |
| Shadows | Subtle, low-opacity; tonal layers preferred | `[OFFICIAL-GUIDANCE]` | Avoids muddy elevation on light surfaces | `DEC-P02-01` | **No** |
| Typography | Same Geist-style display face, weight 400, negative tracking | `[OFFICIAL-MEASURED]` theme-independent CSS | Retains reference hierarchy without copying brand assets | `DEC-P02-01` | **No** |
| Bangla | Scoped Bengali face; Light text and fallback must pass contrast/shaping checks | `[ICT-ATLAS]` typography rules | Preserves Bangla readability and licensing requirements | `DEC-P02-07`, `DEC-P02-08` | **No** |

**Do not** treat this table as a token spec. The numbers live in [Token Specification](phase-02-designcode-dual-theme-token-specification.md) and are all `[PROPOSED]`.

---

## 5. Open items this analysis cannot close

| # | Open item | Why | Who decides |
|---|---|---|---|
| L-1 | Exact Light ground / surface / text values | No live Light state found | Owner |
| L-2 | Whether Light or Dark is the visual "primary" | Reference is dark-first; ICT Atlas policy says neither is primary | Owner |
| L-3 | Whether to obtain Light screenshots from the owner | Would upgrade `[INFERRED]` → `[OFFICIAL-OBSERVED]` | Owner |
| L-4 | Light accent saturation level | `DEC-P02-02` unresolved | Owner |
| L-5 | Light Bangla type scale | No Bangla in the reference | Owner |

---

*End of Light Mode analysis. All Light values remain `[INFERRED]` / `[PROPOSED]` pending owner direction.*
