# Design+Code — Dark Mode Visual Analysis

- **Parent index:** [Design+Code Research Package](phase-02-designcode-research-index.md)
- **Deliverable:** 3 — Dark Mode visual analysis
- **Date:** 2026-12-01
- **Status:** Research evidence only. Dark values here are **measured from the official stylesheet** unless tagged otherwise.

---

## 1. Summary

The live production site is **dark-only** `[OFFICIAL-MEASURED]`. Its Dark Mode is a **near-black tonal ladder with a violet/indigo accent family, light-weight tightly-tracked display type, quiet chrome, and tonal elevation**. This is the strongest evidence base in the package and the primary source for the ICT Atlas Dark proposal.

---

## 2. Ground & surfaces `[OFFICIAL-MEASURED]`

| Observed literal | Role | Contrast vs white `[COMPUTED]` |
|---|---|---|
| `#000` | Deepest scrim | 21.00 |
| `#020202` | Page ground (`body`, `:root`) | 20.75 |
| `#030304` | Footer ground | — |
| `#040406` | Backdrop | — |
| `#050505` | Section ground (FAQ editorial) | — |
| `#050506` | Hero band | — |
| `#070707` | Special hero | — |
| `#080808` | Pricing base | — |
| `#0a0a0a` | Default card surface | 19.80 |
| `#0b0814` | Discussion/violet-tinted surface | — |
| `#0c0c0c` | Raised surface | — |
| `#0d0d0d` | Raised surface | — |
| `#0d0d0f` | Raised surface (cool) | — |
| `#0d1117` | Code surface (hljs) | — |
| `#101010` | Raised | — |
| `#101012` | Hero raised | — |
| `#111` | Lesson raised | — |
| `#121212` | Footer chassis | — |
| `#141414` | Raised | — |
| `#171717` | Elevated / muted pair ground | — |
| `#181818` | Lesson control | — |
| `#1c1c1c` | Elevated | — |
| `#222` | Lesson control hover | — |
| `#2a2a2a` | Footer chassis | — |
| `#303000` → `#303030` | Lesson control active | — |
| `#484848` | Hero object | — |

**Reading `[INFERRED]`:** the ladder is **not** a single surface colour with shadows — it is a **continuous tonal ramp** from `#020202` to `#1c1c1c`+ used to separate planes without shadows. Elevation is expressed by *lighter* surfaces, not by drop shadows. This is the single most transferable idea for ICT Atlas.

---

## 3. Text ramp `[OFFICIAL-MEASURED]`

The site expresses emphasis with **white at decreasing alpha**, not with a grey scale:

| Literal | Alpha | Computed on `#0a0a0a` |
|---|---|---|
| `#fff` | 1.00 | 19.80 |
| `#ffffffeb` | .92 | — |
| `#ffffffe6` | .90 | — |
| `#ffffffdb` | .86 | — |
| `#ffffffd1` | .82 | — |
| `#ffffffc7` | .78 | — |
| `#ffffffb8` | .72 | 10.39 (on `#050505`) |
| `#ffffffb3` | .70 | 9.76 |
| `#ffffffad` | .68 | — |
| `#ffffff9e` | .62 | 7.79 (on `#050505`) |
| `#ffffff94` | .58 | — |
| `#ffffff8f` | .56 | — |
| `#ffffff8a` | .54 | 6.04 / 6.06 |
| `#ffffff85` | .52 | — |
| `#ffffff80` | .50 | — |
| `#ffffff6b` | .42 | 4.06 (on `#0a0a0a`) |
| `#ffffff61` | .38 | — |

Plus solid greys: `#a1a1aa` (7.72 on `#0a0a0a`), `#a3a3a3`, `#737373` (3.78 on `#171717` — **fails AA**), `#5d5c58` (3.08 on `#030304` — **fails AA**).

**Reading `[INFERRED]`:** the reference's own guidance (87% / 60% / 38%) is visible in the CSS as `.9e` (62%), `.8a` (54%), `.6b` (42%) — close to but not exactly the stated ramp. ICT Atlas should adopt a **tokenised opacity ramp** rather than copying the reference's ad-hoc alphas.

---

## 4. Accent family `[OFFICIAL-MEASURED]`

| Hue | Values |
|---|---|
| Violet | `#a78bfa`, `#c4b5fd`, `#9d7bff`, `#8253ff`, `#7e60ca` |
| Indigo | `#6366f1`, `#4338ca`, `#312e81`, `#a5b4fc` |
| Blue / cyan | `#8eb4ff`, `#75d9ff`, `#99ecff`, `#bed2ff`, `#d1e6ff`, `#edf0ff` |
| Violet tints | `rgba(167,139,250,.12/.14/.16/.18/.24/.34)`, `#a78bfa17`, `#a78bfa1f`, `#a78bfa14`, `#8253ff14`, `#7e60ca0f`, `#ddd6fe0f`, `#100b242e`, `#17112f`, `#2f2856` |
| Success | `#bdf5d7`, `#bfe1c9`, `rgba(122,232,178,.24)`, `#50c88c14` |
| Error | `#ff9d9d`, `#faa`, `#fecaca`, `#fee2e2` |
| Warning | `#eabd6f`, `#edce97`, `rgba(234,189,111,.24)` |

**Contrast of accents `[COMPUTED]`:** `#a78bfa` on `#0b0814` = **7.29**; `#c4b5fd` on `#0b0814` = **10.74**; `#9d7bff` on `#0a0a0a` = **6.33**; `#8eb4ff` on `#020202` = **10.00**; `#bdf5d7` on `#0b0814` = **16.25**; `#ff9d9d` on `#0b0814` = **9.97**; `#6366f1` on `#020202` = **4.64**.

**Reading `[INFERRED]`:** the accent is **desaturated violet** used for fills/glows, with **indigo reserved for focus rings and interactive glow**, and **blue/cyan for progress/loading/AI states**. Status colours are pastel-on-dark, not saturated.

---

## 5. Chrome & layout `[OFFICIAL-MEASURED]`

| Element | Measured |
|---|---|
| App shell | `width:min(1440px,100%)`, 1 px side borders `rgba(255,255,255,.03)`, top gradient `rgba(255,255,255,.02) → transparent 35%` |
| Background grid | 1 px `rgba(255,255,255,.02)`, size `12rem 24rem` |
| Header | `height:72px`, `padding:0 1.5rem`, sticky, `background:#020202eb`, `border-bottom:1px solid rgba(255,255,255,.05)` |
| Nav links | `.82rem`, `#fff9`, gap `1.5rem` |
| Nav CTA | height `34px`, radius `7px`, `.7rem` uppercase, `letter-spacing:.1em`, border `rgba(255,255,255,.16)` |
| Brand mark | `1.5rem` |
| Account avatar | `1.58rem` circle |
| Mobile breakpoint | `1279px` |
| Footer | `--fe-bg:#030304`, ink `#eceae4`, dim `#84837d`, dimmer `#5d5c58`, gutter `clamp(20px,4.3cqw,92px)`, top `clamp(88px,13vh,150px)`, cols `1.24fr repeat(4,1fr)`, container queries `1080/680/440px` |

**Reading `[INFERRED]`:** chrome is **deliberately quiet** — the header is a translucent near-black bar with a 1 px hairline; the nav CTA is an **outline** button, not a filled one; the brand mark is small. Content and imagery carry the visual weight.

---

## 6. Buttons & interactive elements `[OFFICIAL-MEASURED]`

**Primary CTA — `.space-launch-button`** (`SpaceLaunchButton-Fie0plG2.css`, read in full):

```css
.space-launch-button{
  position:relative; width:15.5rem; height:3.35rem; border-radius:14px;
  background:linear-gradient(124deg,#3a3d52,#15151f 55%,#262838);
  box-shadow:0 22px 44px #0f0c1859, 0 3px 10px #00000059, inset 0 1px #ffffff24;
  border:1px solid rgba(255,255,255,.1);
  ...
}
.space-launch-button .slb-inner{ ... background:#06050a; border-radius:10px; }
.space-launch-button .slb-label{ font-size:.78rem; letter-spacing:.28em; text-transform:uppercase;
  color:#eef2ff; text-shadow:0 0 14px rgba(129,140,248,.55); }
.space-launch-button:focus-visible{ outline:2px solid #6366f1; outline-offset:3px; }
```

**Reading `[INFERRED]`:** the "primary" button is a **dark glass button with a violet glow on the label**, not a solid accent fill. The accent is expressed through **glow and border**, not through a saturated background. Focus is a **2 px indigo ring with 3 px offset** — consistent with the ICT Atlas focus-ring rule.

**Other interactive tokens observed:** hover lift `translateY(-2px)`, press `translateY(1px) scale(.985)`, underline grow `scaleX(0)→1`, pill fill sweep `translate(-101%)→0`, blur-in reveal `blur(9px)→0`.

---

## 7. Elevation & depth `[OFFICIAL-MEASURED]`

- Shadows are **layered, low-opacity black**: `0 22px 44px #0f0c1859, 0 3px 10px #00000059`; `0 26px 60px #0009`; `0 24px 64px #00000057`; `0 1rem 2.5rem #00000038`; `0 5px 10px #0000000d, 0 15px 30px #00000026, 0 20px 40px #00000040`.
- **Tonal layers dominate**; shadows appear on hero objects, modals, and the primary CTA.
- **Glass** is used for overlays: `backdrop-filter:blur(52px) saturate(1.25)` (login modal), `.1` dot-grid overlay on pricing.
- Matches ICT Atlas guidance: *"Prefer 1 px borders and tonal layers. Shadows are reserved for popovers, dialogs and dragged items."*

---

## 8. Motion `[OFFICIAL-MEASURED]`

| Property | Values |
|---|---|
| Durations | `.12, .15, .16, .18, .2, .22, .24, .28, .3, .42, .5, .7, .76, .86, 1.2` s |
| Easings | `cubic-bezier(.22,1,.36,1)`, `(.16,1,.3,1)`, `(.34,1.4,.5,1)`, `(.65,0,.2,1)`, `(.4,0,.2,1)` |
| Mobile nav | `.28s cubic-bezier(.22,1,.36,1)`; item-in `.3s` with `70ms + index*26ms` stagger |
| Menu bars | `@property --menu-bar-y / --menu-bar-rotate`, `.15s` |
| Rail / tooltip | `.16–.26s` |
| Reduced motion | `prefers-reduced-motion:reduce` → `1ms`/`0.01ms` durations, decorative layers `display:none` |

**Reading `[INFERRED]`:** motion is **fast and restrained** (mostly ≤ .3 s), with **staggered reveals** for lists and **no long load-time cascades**. ICT Atlas's existing motion guidance aligns.

---

## 9. What ICT Atlas should NOT copy

| Reference behaviour | Why not | ICT Atlas rule |
|---|---|---|
| `#737373` on `#171717` (3.78:1) | Fails WCAG AA normal text | Enforce ≥ 4.5:1 in both themes (`DEC-P02-08`) |
| `#5d5c58` on `#030304` (3.08:1) | Fails WCAG AA normal text | Same |
| Pure `#000` grounds in places | Reference guidance says avoid pure black | Use near-black ladder |
| Decorative shader/cursor-trail layers | Performance, distraction, exam-mode risk | No decorative WebGL in exam/question contexts |
| Manual theme toggle | Forbidden by `DEC-P02-09` | OS `prefers-color-scheme` only |
| Fixed dark only | ICT Atlas needs both themes first-class | Dual-theme tokens |

---

### 9.1 ICT Atlas recommendation register

| Recommendation | Evidence | Why it matters | Owner approval | Authorized now? |
|---|---|---|---|---|
| Use a near-black multi-step tonal ladder, not one flat card color | `[OFFICIAL-MEASURED]` `#020202` → `#1c1c1c` | Establishes hierarchy without relying on large shadows | `DEC-P02-01` | **No** |
| Consider a desaturated violet/indigo family, with separate semantic roles | `[OFFICIAL-MEASURED]` `#a78bfa`, `#c4b5fd`, `#6366f1`; `[OFFICIAL-GUIDANCE]` desaturate Dark accents | Preserves reference hue family and permits theme-specific color tuning | `DEC-P02-01`; action pair also `DEC-P02-02` | **No** |
| Keep off-white emphasis and reject failing muted pairs | `[OFFICIAL-MEASURED]` + `[COMPUTED]` failures at 3.08:1 and 3.78:1 | Meaningful academic text must meet AA | `DEC-P02-01`, `DEC-P02-08` | **No** |
| Use quiet header chrome and short, restrained interactions | `[OFFICIAL-MEASURED]` 72 px header, 1 px hairlines, `.12–.3s` common interactions | Keeps navigation secondary and interaction feedback responsive | `DEC-P02-01`, `DEC-P02-08` | **No** |
| Do not use reference glows/shaders in exam contexts | Official CSS shows glow/decorative effects; ICT Atlas exam constraints govern | Avoids distraction and preserves focus/integrity | Existing exam gates; `DEC-P02-08` for accessibility | **No** |

## 10. Confidence statement

- **Ground, surfaces, text ramp, accents, chrome metrics, motion timings:** `[OFFICIAL-MEASURED]` — high confidence.
- **Compositional reading ("quiet chrome", "tonal elevation", "accent via glow"):** `[INFERRED]` — medium confidence, derived from the measured values.
- **Rendered appearance, hover states, responsive reflow:** not observed (no browser).

---

*End of Dark Mode analysis.*
