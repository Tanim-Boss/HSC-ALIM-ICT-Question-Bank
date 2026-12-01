# Proposed ICT Atlas Dual-Theme Token Specification

- **Parent index:** [Design+Code Research Package](phase-02-designcode-research-index.md)
- **Deliverable:** 6 — Proposed dual-theme token specification
- **Date:** 2026-12-01
- **Status:** **Proposal only. No token file, CSS variable, Tailwind config or app code has changed.**

> **Governance notice.** `DEC-P02-01` and `DEC-P02-02` remain `OPEN`; `DEC-P02-03`…`DEC-P02-08` remain `OPEN`; `DEC-P02-09` remains `OWNER-APPROVED`; `DEC-P02-10` remains `OWNER-AUTHORIZED` for direction only. Every color below is either an official measured reference value, an existing draft ICT Atlas value, or an unapproved illustrative proposal. **No button background/foreground pair is selected. Do not implement this specification.**

---

## 1. Design intent and reference basis

**[OFFICIAL-MEASURED]** Design+Code's sampled production CSS uses `#020202` page ground, near-black tonal surfaces up through `#1c1c1c`, off-white/white text, violet accent `#a78bfa`, indigo focus `#6366f1`, subtle white hairlines and low-opacity text. **[OFFICIAL-GUIDANCE]** Its Figma Handbook says: avoid pure black, avoid pure white text, use opacity to establish emphasis (87% / 60% / 38%), desaturate primary colours in Dark Mode and keep shadows subtle.

**[ICT-ATLAS]** The current machine mirror (`tokens.json`) already contains a proposed Light set (`#FAFAFA`, `#FFFFFF`, `#17191B`, etc.) and Dark set (`#090B0D`, `#111416`, `#F2F4F5`, etc.) with a teal family that is explicitly marked `BLOCKED (do not ship)` for the Dark primary action. That is *existing draft material*, not approved palette.

**[PROPOSED]** Keep a stable semantic token vocabulary across both themes; specify each theme independently; derive neither palette by inversion. Preserve the repo's CSS-first `prefers-color-scheme` behaviour. Use the reference's dark tonal ladder and violet/indigo family as evidence, while protecting WCAG AA, Bangla readability and the unresolved owner decisions.

---

## 2. Semantic token architecture (proposed)

These roles are proposed irrespective of eventual numeric values. Components consume semantic roles, never a reference hex directly.

| Semantic role | Meaning | Both themes? |
|---|---|---|
| `canvas` | App/page ground | Yes |
| `surface` | Standard card, form, panel | Yes |
| `surface-raised` | Popover/dialog/raised card | Yes |
| `surface-selected` | Selected row, chip, tab | Yes |
| `surface-hover` | Hover/pressed neutral fill | Yes |
| `ink` | Primary text/icon | Yes |
| `ink-secondary` | Secondary body copy | Yes |
| `ink-muted` | Metadata and supporting labels | Yes; must pass AA where meaningful |
| `ink-disabled` | Genuinely disabled control text | Yes; WCAG disabled-control exception only |
| `border-subtle` | Passive separators | Yes |
| `border-control` | Visible form/control boundary | Yes; ≥3:1 against adjacent surface where required |
| `border-selected` | Selected state boundary | Yes |
| `focus-ring` | Keyboard focus indicator | Yes; ≥3:1 boundary against adjacent pixels |
| `accent` / `accent-strong` | Brand and selected/active accents | Yes, theme-specific saturation permitted |
| `action-primary-background` / `action-primary-foreground` | Primary action pair | Yes — **blocked pending `DEC-P02-02`; no selection** |
| `state-success`, `state-warning`, `state-error`, `state-info` | Status text, icon, fill and border | Yes; never color-only |
| `code-surface` / `code-ink` | Code and terminal | Yes; stays intentionally dark in Light per current repo rule |
| `selection` | Text selection | Yes |
| `scrim` | Modal/drawer backdrop | Yes |

**[PROPOSED]** Token build architecture: semantic tokens → CSS custom properties at `:root` and `@media (prefers-color-scheme: dark)` → alpha-aware Tailwind mapping. This matches the existing implementation guidelines but is not authorization to edit them.

---

## 3. Draft palette (not approved)

### 3.1 Light candidate set

| Token | Candidate value | Provenance / status |
|---|---|---|
| `canvas` | `#FAFAFA` | `[ICT-ATLAS]` existing draft; Light site reference unavailable |
| `surface` | `#FFFFFF` | `[ICT-ATLAS]` existing draft; not Design+Code measurement |
| `ink` | `#17191B` | `[ICT-ATLAS]` existing draft |
| `ink-secondary` | `#6B7076` | `[ICT-ATLAS]` existing draft `mutedStrong`; contrast must be revalidated |
| `ink-muted` | `#777D83` | `[ICT-ATLAS]` existing draft `muted`; existing JSON warns use only if pair passes |
| `border-subtle` | `#E8EAEC` | `[ICT-ATLAS]` existing draft; decorative separator only unless tested |
| `accent` | **`[PENDING]`** | `DEC-P02-02` open; do not reuse teal or select indigo candidate |
| `state-warning` | `#B77C2B` | `[ICT-ATLAS]` existing draft |
| `state-error` | `#B6534C` | `[ICT-ATLAS]` existing draft |
| `selected-fill` | `#E7F3EF` | `[ICT-ATLAS]` existing draft teal tint; must be re-specified if direction changes |

### 3.2 Dark candidate set

| Token | Candidate value | Provenance / status |
|---|---|---|
| `canvas` | `#020202` | `[OFFICIAL-MEASURED]` Design+Code page root; `[PROPOSED]` ICT Atlas candidate, not final |
| `surface` | `#0A0A0A` | `[OFFICIAL-MEASURED]` lesson/partner surfaces; `[PROPOSED]` ICT Atlas candidate |
| `surface-raised` | `#141414` | `[OFFICIAL-MEASURED]` reference ramp; `[PROPOSED]` candidate |
| `surface-selected` | `#17112F` | `[OFFICIAL-MEASURED]` violet-tinted selected treatment; `[PROPOSED]` candidate |
| `ink` | `#F2F2EE` | `[OFFICIAL-MEASURED]` editorial off-white, not general body value; `[PROPOSED]` candidate |
| `ink-secondary` | `#FFFFFFB8` (~72%) | `[OFFICIAL-MEASURED]` literal in CSS; `[PROPOSED]` semantic mapping |
| `ink-muted` | `#FFFFFF8A` (~54%) | `[OFFICIAL-MEASURED]` literal; test against every surface before use |
| `ink-disabled` | `#FFFFFF61` (~38%) | `[OFFICIAL-MEASURED]` near reference guidance; disabled-only proposal |
| `border-subtle` | `rgba(255,255,255,.06)` | `[OFFICIAL-MEASURED]` lesson border range; `[PROPOSED]` candidate |
| `border-control` | `rgba(255,255,255,.16)` | `[OFFICIAL-MEASURED]` nav CTA border; `[PROPOSED]` candidate |
| `focus-ring` | `#6366F1` | `[OFFICIAL-MEASURED]` reference focus/button ring; contrast on `#020202` = 4.64:1 `[COMPUTED]`; still needs ICT Atlas testing |
| `accent` | `#A78BFA` | `[OFFICIAL-MEASURED]` lavender/violet; contrast on `#0B0814` = 7.29:1 `[COMPUTED]`; `[PROPOSED]` candidate |
| `accent-strong` | `#9D7BFF` | `[OFFICIAL-MEASURED]`; contrast on `#0A0A0A` = 6.33:1 `[COMPUTED]`; `[PROPOSED]` candidate |
| `state-success` | `#BDF5D7` | `[OFFICIAL-MEASURED]` pastel; 16.25:1 on `#0B0814` `[COMPUTED]` |
| `state-warning` | `#EABD6F` | `[OFFICIAL-MEASURED]`; text contrast still needs computation |
| `state-error` | `#FF9D9D` | `[OFFICIAL-MEASURED]`; 9.97:1 on `#0B0814` `[COMPUTED]` |
| `code-surface` | `#0D1117` | `[OFFICIAL-MEASURED]` hljs; `[PROPOSED]` candidate |
| `code-ink` | `#F2F2EE` | `[PROPOSED]` from measured editorial off-white |

**Important:** these are a *candidate palette*, not a chosen color system. The hue family is compatible with the `DEC-P02-10` authorized indigo direction but does not replace the authority source or sign off any exact value. Do not infer that any existing teal component should change now.

---

## 4. Action pairs and the open button decision

**No button pair is selected.** This document deliberately leaves the primary-action pair unbound. The current teal values remain `BLOCKED (do not ship)` exactly as currently marked. The prior `DEC-P02-02` candidate set remains open; this package neither promotes nor replaces its options.

Reference measurements provide *contrast examples*, not owner selections:

| Pair | Ratio | Status |
|---|---:|---|
| `#FFFFFF` / `#5E6AD2` | 4.70:1 | Existing `DEC-P02-02` candidate; **unapproved** |
| `#08090A` / `#7170FF` | 5.18:1 | Existing `DEC-P02-02` candidate; **unapproved** |
| `#08090A` / `#828FFF` | 6.95:1 | Existing `DEC-P02-02` candidate; **unapproved** |
| `#FFFFFF` / `#A78BFA` | **not computed here** | Must not be assumed compliant |
| `#F2F2EE` / `#A78BFA` | **not computed here** | Must not be assumed compliant |

**Recommendation `[PROPOSED]`:** owner reviews the existing `DEC-P02-02` R-A/R-B/R-C candidate set against the newly measured D+C accent, then selects or requests a new pair. The owner—not this research package—chooses.

---

## 5. Contrast gates and known failures

WCAG 2.2 AA targets: normal text ≥4.5:1; large text ≥3:1; non-text control boundaries/focus indicators ≥3:1 where SC 1.4.11 applies. The package's contrast script used WCAG 2.x relative luminance on the supplied literals.

### 5.1 Official reference pairs that fail

| Pair | Ratio | Result |
|---|---:|---|
| `#737373` / `#171717` | 3.78:1 | Fails normal text; passes large text |
| `#5D5C58` / `#030304` | 3.08:1 | Fails normal text; just passes large text threshold |
| `rgba(255,255,255,.42)` over `#0A0A0A` | 4.06:1 | Fails normal text |

### 5.2 Computed reference pairs that pass

| Pair | Ratio | Result |
|---|---:|---|
| `#FFFFFF` / `#020202` | 20.75:1 | Pass |
| `#FFFFFF` / `#0A0A0A` | 19.80:1 | Pass |
| `#A1A1AA` / `#0A0A0A` | 7.72:1 | Pass |
| `#84837D` / `#030304` | 5.42:1 | Pass |
| `#ECEAE4` / `#030304` | 17.14:1 | Pass |
| `#A78BFA` / `#0B0814` | 7.29:1 | Pass |
| `#C4B5FD` / `#0B0814` | 10.74:1 | Pass |
| `#6366F1` / `#020202` | 4.64:1 | Pass, narrow |

**Rule `[PROPOSED]`:** test rendered alpha composites against the actual token background, not the source colour alone. Do not copy the reference's low-contrast dimmer text for meaningful ICT Atlas content. A role called `muted` is not exempt from contrast.

---

## 6. Typography, geometry, motion tokens

These are proposed role architecture, not numerical final approvals. See [Typography & Bengali](phase-02-designcode-typography-and-bengali.md) and [Responsive & Motion](phase-02-designcode-responsive-and-motion-specification.md).

| Token family | Proposal | Reference evidence |
|---|---|---|
| `font.display` | Geist Sans; weight 400; tracking `-.035em` to `-.055em` | `[OFFICIAL-MEASURED]` |
| `font.body` | Inter; weight 400; ICT Atlas Bengali face scoped separately | `[OFFICIAL-MEASURED]` Latin; Bangla is `[ICT-ATLAS]` |
| `font.code` | JetBrains Mono | `[OFFICIAL-MEASURED]` |
| `space.*` | Preserve existing spacing contract pending owner approval; use named values only | Existing guidelines |
| `radius.control` | Candidate 7–10 px; `radius.card` 12–16 px; `radius.modal` 1.65 rem | `[OFFICIAL-MEASURED]` variety; simplified mapping is `[PROPOSED]` |
| `motion.fast` | 120–180 ms | `[OFFICIAL-MEASURED]` range |
| `motion.standard` | 220–300 ms | `[OFFICIAL-MEASURED]` range |
| `motion.ease-out` | `cubic-bezier(.22,1,.36,1)` | `[OFFICIAL-MEASURED]` |
| `focus.width/offset` | 2 px / 2–3 px | `[OFFICIAL-MEASURED]` button 2 px / 3 px; repo contract 2 px / 2 px |

---

## 7. Owner approvals and implementation gate

| Recommendation | Why it matters | Approval needed | Implementation authorized now? |
|---|---|---|---|
| Adopt D+C dark surface ladder | Tonal depth is a distinctive measured pattern | `DEC-P02-01` | **No** |
| Adopt violet/indigo accent family | Reference-led hue matches authorized direction | `DEC-P02-01`, `DEC-P02-02` for action pair | **No** |
| Keep current Light draft until owner selects a Light evidence source | No current Light reference exists | `DEC-P02-01` | **No** |
| Use semantic token architecture across both themes | Prevents component-level raw hex and accidental inversion | `DEC-P02-01`, `DEC-P02-03` | **No** |
| Preserve code surface in Light and Dark | Academic code remains legible and consistent | No new theme-policy approval; visual sign-off still gated | **No** |
| Replace low-contrast muted values | Meets WCAG 2.2 AA | `DEC-P02-08` plus token approval | **No** |
| Keep CSS `prefers-color-scheme` only | Prevents flash and stored override | Already authorized by `DEC-P02-09`; implementation unchanged | **No new changes** |

---

*End of proposed token specification. Do not ship these candidate values.*
