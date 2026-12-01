# Accessibility Evaluation Criteria — ICT Atlas Dual Theme

- **Parent index:** [Design+Code Research Package](phase-02-designcode-research-index.md)
- **Deliverable:** 11 — Accessibility evaluation criteria
- **Date:** 2026-12-01
- **Target:** WCAG 2.2 AA
- **Status:** Evaluation plan/recommendations only. No tests run against the application in this research pass; `DEC-P02-08` remains `OPEN`.

---

## 1. Evidence and conclusion

### 1.1 Contrast measurements from the official reference

The official archived CSS contains pairs that pass and pairs that fail WCAG 2.2 AA thresholds. Computed with WCAG relative luminance:

| Pair | Ratio | Result |
|---|---:|---|
| White `#FFF` on `#020202` | 20.75:1 | Pass normal text |
| White `#FFF` on `#0A0A0A` | 19.80:1 | Pass normal text |
| `#A1A1AA` on `#0A0A0A` | 7.72:1 | Pass normal text |
| `#84837D` on `#030304` | 5.42:1 | Pass normal text |
| `#5D5C58` on `#030304` | **3.08:1** | **Fail normal text**; passes large-text threshold narrowly |
| `#737373` on `#171717` | **3.78:1** | **Fail normal text** |
| White at 42% alpha over `#0A0A0A` | **4.06:1** | **Fail normal text** |
| `#6366F1` on `#020202` | 4.64:1 | Pass normal text, narrow margin |
| `#A78BFA` on `#0B0814` | 7.29:1 | Pass normal text |

**Finding:** Design+Code is a *visual* reference, not an accessibility authority. ICT Atlas must not reproduce the failed muted text pairings. All ICT Atlas contrasts must be computed against the actual composited background in both themes.

### 1.2 Confidence / limitation

Measurements were computed from literal official stylesheet values and alpha-composite calculations; not from a browser screenshot or an automated accessibility scan. No app components were implemented or tested. The Light Mode reference gap remains. Every criterion below is a **future acceptance criterion**, not a claim of conformance.

---

## 2. Contrast and visual information

### 2.1 Required thresholds

- Normal text: ≥4.5:1.
- Large text: ≥3:1 (only when WCAG's size/weight definition is met).
- Non-text control boundaries, states, focus indicators: ≥3:1 against adjacent colors where required by SC 1.4.11.
- Verify every semantic text/control/status pair in both Light and Dark, including alpha compositing and hover/selected/disabled states.
- Color is never the only cue for correctness, status, selected choice, errors, warnings, answer save, source or navigation state.

### 2.2 Contrast test matrix

| Surface/state | Light | Dark | Evidence / gate |
|---|---|---|---|
| Body text / canvas | Measure | Measure | `DEC-P02-08` OPEN |
| Secondary and muted copy | Measure separately; avoid existing `#777D83` unless pair passes | Measure rendered alpha; do not copy D+C failures | `DEC-P02-08` OPEN |
| Primary button text + fill | **No pair selected** | **No pair selected; `DEC-P02-02` OPEN/BLOCKED** | Owner must decide |
| Focus ring vs adjacent surface | ≥3:1 | ≥3:1 | `DEC-P02-08` OPEN |
| Input boundary vs surface | ≥3:1 where boundary conveys control | ≥3:1 where boundary conveys control | `DEC-P02-08` OPEN |
| Selected row/chip | Text + border + icon/state marker | Text + border + icon/state marker | `DEC-P02-08` OPEN |
| Error/success/warning states | Text/icon visible and distinguishable | Text/icon visible and distinguishable | `DEC-P02-08` OPEN |
| Code and math | Dark code surface in Light and Dark; verify both | Measure actual code ink/background | Existing semantic token policy |
| Disabled | Confirm truly disabled semantic state; exception is narrow | Same | Don't apply muted disabled style to enabled content |

---

## 3. Keyboard, focus and semantics

Acceptance criteria for each interactive component:

- All functionality available by keyboard only; logical source/visual focus order.
- Visible `:focus-visible` indicator with at least 2 px outline and offset per existing ICT Atlas guideline; no outline removal without equivalent.
- Focus indicator not clipped by overflow, sticky header, modal edge or scroll container.
- Native semantic HTML preferred; buttons trigger actions, links navigate, headings are ordered, tables have captions/headers.
- Dialog/drawer/popover: accessible name, focus management, Escape behavior where appropriate, focus return and no keyboard trap after close.
- Tabs and menu patterns follow their appropriate ARIA keyboard interaction; do not use ARIA roles without required keyboard behavior.
- Form labels are visible; descriptions and errors are programmatically associated; required/invalid state is announced.
- Status updates (save, loading, result) use appropriate live-region politeness; avoid announcing a timer every second.
- Meaning is not communicated only by hover, sound, hue or animation.

---

## 4. Touch, responsive and zoom

- Interactive target ≥44×44 CSS px as the ICT Atlas target; where WCAG exceptions apply, document them and increase spacing to avoid accidental activation.
- Mobile form text ≥16 px.
- Verify 320 px wide layout and 200% zoom; no content loss or page-level horizontal scroll (intentional code/table scrollers are local and operable).
- Mobile navigation has a touch/keyboard equivalent and does not require hover.
- Sticky header/timer does not obscure focus or anchored content.
- At text resize, bilingual labels and Bangla questions can grow vertically; avoid fixed-height clipping.

---

## 5. Motion, flashing and sensory load

- Honor `prefers-reduced-motion: reduce`; remove parallax, stagger, blur-in, scale and nonessential animated transitions.
- Keep essential state changes immediate and understandable without animation.
- No flashing content or fast repeated motion; no decorative effects in active examination.
- Do not autoplay audio/video; provide controls/captions/transcripts if future media is added.
- Avoid relying on color temperature or glow alone for state.
- Motion spec may adopt measured D+C 120–300 ms interaction timing as a starting recommendation, but values remain unapproved.

---

## 6. Language, typography and academic content

- Test English and Bangla in both themes.
- Apply correct `lang` to document and mixed-language spans; screen readers should pronounce script changes appropriately.
- Bengali line-height ≥1.75; do not justify Bengali; ensure conjunct shaping and font fallback; no forced break within grapheme sequences.
- Verify SolaimanLipi legal provenance before bundling; preserve OFL alternative review (`OD-25`, `OPEN`).
- Keep mobile controls ≥16 px; question content is not shrunk to fit a viewport.
- Math: provide accessible speech/text alternatives; diagrams: meaningful alt text or long description; charts: data table/text summary.
- Code: language labels, horizontal-scroll region with keyboard access, copy action with announced status.
- Timers: tabular numerals, clear time remaining, no color-only warning and no per-second screen-reader announcement.

---

## 7. State and error completeness

For applicable components/screens, test:

- default, hover, focus-visible, active/pressed, selected, disabled, loading, error, success;
- data-bearing loading, empty, stale, permission-denied and retryable-error states;
- validation summary and inline errors; focus moves to or announces the summary appropriately;
- form success confirmation and next step;
- exam answer states: not answered, pending, saved by server, save failure, submitted, expired (domain gates still apply);
- contrast, semantics and keyboard behavior in Light and Dark.

The set is not a mandate to invent meaningless states on static content.

---

## 8. Recommended verification plan (future; not run here)

### Automated (subject to `DEC-P02-08` approval)

1. Token pair contrast script for all Light/Dark semantic pairs, with alpha composition.
2. Unit/component tests for keyboard, focus, visible labels, state changes and reduced motion.
3. Axe-core or equivalent automated DOM checks on representative component specimens and screens.
4. Browser tests for system Light/Dark preference, no theme persistence/toggle, no hydration flash, print appearance, 320 px, 200% zoom and reduced motion.
5. Visual regression specimens: desktop 1440×1000, tablet, mobile 390×844 and 320 px; English and Bangla; both themes.

### Manual

- Keyboard-only pass and focus order.
- Screen-reader pass on primary flows (NVDA/Firefox or Chrome; VoiceOver/Safari; TalkBack/Chrome as available).
- 200% and 400% zoom/reflow checks.
- Color-vision / grayscale check.
- Bangla typography and screen-reader language-switch check.
- Exam flow under reduced motion and network/save-failure states.

**No browser, axe scan, screen-reader audit or visual-regression test was performed in this research pass.**

---

## 9. Owner approval and authorization status

| Recommendation | Why it matters | Owner approval needed | Authorized? |
|---|---|---|---|
| WCAG 2.2 AA as required target | Defines minimum contrast, focus, semantics | `DEC-P02-08` still `OPEN` | No |
| Contrast-check all rendered pairs in both themes | Avoids D+C's observed muted-text failures | `DEC-P02-08`, `DEC-P02-01` | No |
| 44×44 touch target and 16 px input text | Mobile reach/readability | `DEC-P02-08` | No |
| Bengali shaping/licensing fixture | Preserves Bangla and legal gate | `DEC-P02-07` / `OD-25` | No |
| Reduced-motion tests and exam suppression | Avoids motion barrier/distraction | `DEC-P02-08` | No |
| Automated + manual verification gate | Detects visual and interaction regressions | `DEC-P02-08` | No |
| Select primary-button color pair | Governance requires owner selection | `DEC-P02-02` | **No; blocked** |

---

*End of accessibility evaluation criteria. This is not a conformance claim.*
