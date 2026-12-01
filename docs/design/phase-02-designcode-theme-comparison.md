# Design+Code — Side-by-Side Theme Comparison

- **Parent index:** [Design+Code Research Package](phase-02-designcode-research-index.md)
- **Deliverable:** 4 — Side-by-side theme comparison
- **Date:** 2026-12-01
- **Status:** Research evidence + proposal. No approval, no implementation.

---

## 1. The honest headline

| | Light Mode | Dark Mode |
|---|---|---|
| **Live reference state** | **Not found** | **Found and measured** |
| **Evidence strength** | `[INFERRED]` / `[THIRD-PARTY]` / `[OFFICIAL-GUIDANCE]` | `[OFFICIAL-MEASURED]` |
| **Can ICT Atlas copy values?** | No — must derive | Yes, with AA enforcement |

The reference's own doctrine (Figma Handbook, "Dark Mode Switch") states dark is **"an alternative to the default, light-coloured theme"** `[OFFICIAL-GUIDANCE]`. The production build has only implemented the dark side. ICT Atlas therefore cannot treat the reference as a ready-made dual-theme spec; it can treat it as **a measured Dark theme plus a written doctrine for pairing**.

---

## 2. Comparison table

| Dimension | Light Mode | Dark Mode | ICT Atlas position |
|---|---|---|---|
| **Ground** | Off-white / near-white, not pure white `[INFERRED]` | `#020202` page; ladder to `#1c1c1c` `[OFFICIAL-MEASURED]` | `[PROPOSED]` near-black ladder + off-white light ground |
| **Surface separation** | Tonal steps down + 1 px hairline `[INFERRED]` | Tonal steps up + 1 px `rgba(255,255,255,.03–.09)` `[OFFICIAL-MEASURED]` | Same semantic roles, mirrored values |
| **Text emphasis** | Near-black at 87/60/38% `[OFFICIAL-GUIDANCE]` | White at 100→42% `[OFFICIAL-MEASURED]` | Adopt a **shared opacity ramp** |
| **Accent hue** | Fuller-saturation indigo `[INFERRED]` | Desaturated violet `#a78bfa` / indigo `#6366f1` `[OFFICIAL-MEASURED]` | Same hue family, different saturation |
| **Accent expression** | Filled button `[INFERRED]` | Dark glass button + violet label glow `[OFFICIAL-MEASURED]` | `[PROPOSED]` filled in Light, tonal/glow in Dark |
| **Borders** | Low-alpha dark hairlines `[INFERRED]` | Low-alpha white hairlines `[OFFICIAL-MEASURED]` | Mirrored |
| **Shadows** | Subtle, low-opacity `[OFFICIAL-GUIDANCE]` | Layered low-opacity black `[OFFICIAL-MEASURED]` | Reserved for overlays in both |
| **Chrome weight** | Quiet `[INFERRED]` | Quiet: 72 px translucent header, 1 px hairline, outline CTA `[OFFICIAL-MEASURED]` | Quiet chrome both themes |
| **Typography** | Display, weight 400, negative tracking `[OFFICIAL-MEASURED]` (theme-independent) | Same | Same tokens both themes |
| **Motion** | Same `[OFFICIAL-MEASURED]` | Same | Same tokens both themes |
| **Code/terminal** | Dark code surface in both themes `[ICT-ATLAS]` | `#0d1117` `[OFFICIAL-MEASURED]` | Keep approved dark code surface |
| **Print** | Ink-on-paper Light, theme-independent `[ICT-ATLAS]` | — | Unchanged |

---

## 3. The "not an inversion" argument

A naive dark mode is `light colours → dark colours`. The reference does **not** do that, and ICT Atlas must not either. Evidence:

1. **Ground is not inverted white.** Light ground would be `#FFFFFF`; the dark ground is `#020202`, a **near-black with a slight lift**, and the ladder tops out at `#1c1c1c` — nowhere near `#FFFFFF`. `[OFFICIAL-MEASURED]`
2. **Text is not inverted black.** Light text would be `#000000`; the dark text is `#ffffff` at **reduced alpha** (down to 42%), and the guidance explicitly says avoid pure white. `[OFFICIAL-MEASURED]` + `[OFFICIAL-GUIDANCE]`
3. **Accent is desaturated, not inverted.** The dark accent `#a78bfa` is a *softened* violet; inverting a light indigo would give a muddy colour. `[OFFICIAL-GUIDANCE]` "desaturating the primary colours".
4. **Elevation inverts direction.** In light mode, raised surfaces are *lighter* than the ground; in dark mode they are *lighter* too (dark ladder goes up) — but the **border alpha** and **shadow** roles differ. `[INFERRED]`
5. **Shadows are not portable.** The reference's dark shadows (`#00000059`, `#0009`) are meaningless on a light ground. `[OFFICIAL-MEASURED]`

**ICT Atlas rule `[PROPOSED]`:** both themes are specified **independently at the semantic-token level**, then bound to the same component contracts. Neither theme is derived by a colour transform from the other.

---

## 4. Proposed ICT Atlas dual-theme skeleton `[PROPOSED]`

All values below are proposals; the full token list with provenance is in [Token Specification](phase-02-designcode-dual-theme-token-specification.md).

| Semantic token | Light `[PROPOSED]` | Dark `[PROPOSED]` | Reference basis | Owner approval | Authorized now? |
|---|---|---|---|---|---|
| `canvas` | off-white | `#020202` | `[OFFICIAL-MEASURED]` dark; Light inferred | `DEC-P02-01` | **No** |
| `surface` | white / near-white | `#0a0a0a` | `[OFFICIAL-MEASURED]` dark; Light inferred | `DEC-P02-01` | **No** |
| `elevated` | light grey | `#141414` | `[OFFICIAL-MEASURED]` dark; Light inferred | `DEC-P02-01` | **No** |
| `ink` | near-black | `#ffffff` (100%) | `[OFFICIAL-MEASURED]` dark; Light inferred | `DEC-P02-01`, `DEC-P02-08` | **No** |
| `ink-secondary` | near-black @ ~72% | `#ffffff` @ ~72% | `[OFFICIAL-MEASURED]` dark; Light inferred | `DEC-P02-01`, `DEC-P02-08` | **No** |
| `ink-muted` | near-black @ ~54% | `#ffffff` @ ~54% | `[OFFICIAL-MEASURED]` dark; Light inferred | `DEC-P02-01`, `DEC-P02-08` | **No** |
| `ink-faint` | near-black @ ~38% | `#ffffff` @ ~38% | `[OFFICIAL-GUIDANCE]` 38% disabled | `DEC-P02-01`, `DEC-P02-08` | **No** |
| `border-subtle` | black @ 6% | white @ 6% | `[OFFICIAL-MEASURED]` dark; Light inferred | `DEC-P02-01` | **No** |
| `border-strong` | black @ 12% | white @ 12% | `[OFFICIAL-MEASURED]` dark; Light inferred | `DEC-P02-01`, `DEC-P02-08` | **No** |
| `accent` | indigo (open) | `#a78bfa` / `#9d7bff` | `[OFFICIAL-MEASURED]` Dark; Light inferred | `DEC-P02-01`, `DEC-P02-02` for actions | **No** |
| `accent-strong` | indigo (open) | `#6366f1` | `[OFFICIAL-MEASURED]` dark; Light inferred | `DEC-P02-01`, `DEC-P02-02` for actions | **No** |
| `focus` | `#6366f1` | `#6366f1` | `[OFFICIAL-MEASURED]` dark; Light contrast pending | `DEC-P02-01`, `DEC-P02-08` | **No** |
| `success` | pastel green | `#bdf5d7` | `[OFFICIAL-MEASURED]` dark; Light inferred | `DEC-P02-01`, `DEC-P02-08` | **No** |
| `error` | pastel red | `#ff9d9d` | `[OFFICIAL-MEASURED]` dark; Light inferred | `DEC-P02-01`, `DEC-P02-08` | **No** |
| `warning` | pastel amber | `#eabd6f` | `[OFFICIAL-MEASURED]` dark; Light inferred | `DEC-P02-01`, `DEC-P02-08` | **No** |

**Note on accent:** the Light accent is **not** a measured reference value; `DEC-P02-02` is unresolved. Do not treat `#5E6AD2` or any candidate as approved.

---

## 5. Perceived contrast parity

A useful check: the reference's dark text ramp is **white at alpha over `#020202`–`#0a0a0a`**. ICT Atlas Light should use **near-black at the same alpha over the light ground**, so that a given emphasis level reads with comparable contrast in both themes. `[PROPOSED]`

| Emphasis | Dark (measured) | Light (proposed) | Target ratio |
|---|---|---|---|
| High | `#fff` @ 100% on `#020202` = 20.75 | near-black @ 100% on off-white | ≥ 4.5 (aim 12+) |
| Medium | `#fff` @ 72% ≈ 10.4 | near-black @ 72% | ≥ 4.5 |
| Muted | `#fff` @ 54% ≈ 6.0 | near-black @ 54% | ≥ 4.5 |
| Faint / disabled | `#fff` @ 38–42% ≈ 4.1–4.4 | near-black @ 38% | **≥ 4.5 required** — reference itself fails here |

**Finding `[COMPUTED]`:** the reference's faint/disabled level (~4.06:1) **fails AA**. ICT Atlas must either raise the faint alpha or accept that disabled text is exempt (WCAG exempts disabled controls). Recommend: keep faint ≥ 4.5:1 for *enabled* text; rely on the disabled exemption only for genuinely disabled controls. `[PROPOSED]`

---

## 6. Decision inputs for the owner

| # | Question | Options |
|---|---|---|
| T-1 | Is ICT Atlas's existing light foundation the Light reference of record? | (a) Yes, adopt as base; (b) derive from Design+Code doctrine; (c) owner supplies Light screenshots |
| T-2 | Should the Dark accent be the reference's `#a78bfa` family or the `DEC-P02-10` indigo family? | (a) Reference violet; (b) `DEC-P02-10` indigo; (c) hybrid |
| T-3 | Should the primary CTA be a filled accent (ICT Atlas norm) or a dark glass + glow button (reference norm)? | (a) Filled; (b) glass+glow; (c) per-theme |
| T-4 | Is a light-on-dark "code surface" kept in Light Mode? | Yes (recommended) / No |

---

*End of theme comparison.*
