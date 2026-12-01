# Design+Code Typography & Bengali Recommendations for ICT Atlas

- **Parent index:** [Design+Code Research Package](phase-02-designcode-research-index.md)
- **Deliverable:** 7 — Typography & Bengali recommendations
- **Date:** 2026-12-01
- **Status:** Recommendation only; no font, CSS, dependency or asset changes.

---

## 1. Official reference findings

| Finding | Evidence |
|---|---|
| Site root uses `Inter, sans-serif` | `[OFFICIAL-MEASURED]` `@font-face`/`:root` in archived official CSS |
| Heading role is `"Geist Sans", "Inter", sans-serif` | `[OFFICIAL-MEASURED]` |
| Terminal role is `"JetBrains Mono"` with system monospace fallbacks | `[OFFICIAL-MEASURED]` |
| Also includes `Parisienne` for decorative lettering | `[OFFICIAL-MEASURED]`; **not recommended** for ICT Atlas UI |
| Font weights fetched: Inter 300–800; Geist Sans 400; JetBrains Mono 400/700; Parisienne 400 | `[OFFICIAL-MEASURED]` (`font-display:swap`) |
| `h1–h6`: heading font, `font-weight:400`, `letter-spacing:-.035em` | `[OFFICIAL-MEASURED]` |
| Display headline: fluid `clamp()` up to `4.8rem`, weight 400, tracking `-.055em` | `[OFFICIAL-MEASURED]` |
| Modal heading: `clamp(1.55rem,2.4vw,2rem)`, weight 400, tracking `-.04em` | `[OFFICIAL-MEASURED]` |
| Course cards and metadata combine title, long description, lesson/hour facts, author name and date/media facts | `[OFFICIAL-OBSERVED]` |

**Why it matters:** the reference's polished hierarchy depends on **weight 400, large scale, tight tracking and short metadata**, not on heavy bold. ICT Atlas can borrow the typographic rhythm, but must prioritise its own English–Bangla readability, not imitate an English-only site.

---

## 2. Existing ICT Atlas requirements (preserve)

`[ICT-ATLAS]` — current `docs/design/typography.md` and implementation guidelines specify:

- English: Geist Sans.
- Bengali: scoped SolaimanLipi with Noto Sans Bengali fallback; do not apply Bengali fonts globally.
- Code: Geist Mono.
- Math: KaTeX's own stack.
- Bengali line-height ≥ 1.75; never justify Bengali; use `lang` on document and mixed-language runs; test fallback metrics and avoid breaking conjuncts.
- Keep form-control text ≥16 px on mobile.
- Do not ship font binaries until SolaimanLipi distribution licence, subset and glyph coverage are verified (`OD-25`).

These remain constraints, not newly approved font licensing decisions. `DEC-P02-07`/`OD-25` stays `OPEN`.

---

## 3. Proposed type role mapping

| Role | Proposed face / style | ICT Atlas use | Evidence, approval, authorization |
|---|---|---|---|
| Display | Geist Sans; weight 400; tracking `-.035em` to `-.055em`; fluid scale | Public hero, dashboard page titles, section titles | D+C measured; owner sign-off under `DEC-P02-01`; not authorized |
| Heading | Geist Sans; weight 400–500; tracking `-.02em` to `-.035em` | H1–H4, dialogs, question-panel titles | D+C measured for 400 / tracking; range is proposal; `DEC-P02-01`; not authorized |
| Body English | Inter or existing Geist Sans body role, 400–500; normal tracking | Instructions, help copy, question prose | Inter measured; existing repo currently uses `geist` via `next/font`; keeping/reassigning role needs review; `DEC-P02-01`; not authorized |
| Body Bangla | SolaimanLipi if installed; verified OFL alternative fallback | All Bangla UI/questions; scoped class/element | ICT Atlas existing requirement; legal status pending; `OD-25`; no bundled font authorized |
| Label / metadata | JetBrains Mono; 400; compact size but never below readable minimum | Exam timer, counts, IDs, status kicker, code facts | D+C measured; use sparingly; `DEC-P02-01`; not authorized |
| Code | Geist Mono (existing repo rule) or JetBrains Mono if owner approves; `pre/code` | Source code, SQL, ICT snippets | Current repo specifies Geist Mono; reference JetBrains Mono is a proposal only; `DEC-P02-01`; not authorized |
| Math | KaTeX stack | Formulae | Existing repo requirement; keep unchanged |

**No typeface change is approved.** Current `app/layout.tsx` uses `geist` via `next/font`; Design+Code's Inter/JetBrains Mono finding is reference evidence, not permission to replace or add fonts.

---

## 4. Mixed English–Bangla treatment

### 4.1 Script-specific layout

- `[PROPOSED]` Use one layout system and one semantic hierarchy for both scripts; do not create separate Bangla screens.
- `[PROPOSED]` Use script-scoped font declarations only. Font fallback must keep Bangla conjuncts connected and punctuation legible.
- `[ICT-ATLAS]` Set `lang="bn"` on Bangla-only runs and `lang="en"` on English runs; avoid assigning `lang="bn"` to a full mixed-language paragraph.
- `[ICT-ATLAS]` Bangla line-height minimum 1.75; English may use the approved body token. Never justify Bengali.
- `[PROPOSED]` Allow multi-line wrap in buttons/cards; do not shrink to force a one-line fit. Set min-width/width behavior intentionally for bilingual labels.
- `[PROPOSED]` Keep number formatting appropriate to locale and content; do not transliterate code, formulas or immutable IDs.

### 4.2 Content cases to verify

| Fixture | Required inspection |
|---|---|
| Bengali conjuncts, e.g. `ক্ষ`, `জ্ঞ`, `ত্র`, `শ্র` | glyph coverage, shaping, no clipping or broken join |
| Mixed English + Bangla labels | baseline alignment, punctuation, word-break, screen-reader language changes |
| Bengali digits (`০১২৩৪৫৬৭৮৯`) + ASCII digits | consistent timer/mark alignment, no semantic ambiguity |
| Long Bangla question text | 1.75 line-height, no justification, no 320 px horizontal overflow |
| C / HTML / SQL snippets amid Bangla prose | isolated code direction, copy, horizontal scroll without page overflow |
| KaTeX formula mixed with Bangla | baseline/line-height, accessible source/description |
| Long words / filenames | graceful wrapping, no clipped controls |

### 4.3 Licensing and alternatives

- Do **not** bundle SolaimanLipi binaries until `OD-25` confirms primary-source licensing, redistribution rights, subset and glyph coverage.
- The current owner-decision brief recommends keeping SolaimanLipi first in the system stack while evaluating verified `OFL-1.1` Noto Sans Bengali as guaranteed web fallback; this is a **recommendation, not an approval**.
- Candidate OFL alternatives must be independently verified at the upstream licence/source before adding; names in this document do not constitute licence verification.
- No font packages/dependencies were added in this task.

---

## 5. Responsive type proposals

| Context | Proposal | Why it matters | Approval / authorization |
|---|---|---|---|
| Desktop hero | `clamp(2.8rem, 7vw, 4.8rem)` in D+C style; Bangla tested at equivalent visual prominence | Preserve poster-scale hierarchy | Proposal; `DEC-P02-01`; not authorized |
| Page title | Fluid `clamp(2rem, 4vw, 3.5rem)` | Avoid abrupt breakpoints | Proposed range; not measured; `DEC-P02-01`; not authorized |
| Body | Keep current approved minimum; no shrink below existing tokens to fit | Academic readability | `DEC-P02-01`; not authorized |
| Mobile controls | 16 px+ form text | Avoid iOS zoom and improve legibility | Existing ICT Atlas rule; `DEC-P02-08`; not authorized by this research |
| Exam question | Never scale below body token; allow vertical scroll | Prevent information loss under timer pressure | Existing implementation guidelines; no visual implementation authorized |

---

## 6. Review gates

A typography direction may advance only after:

1. Owner re-signs `DEC-P02-01` for the reference-led system.
2. `OD-25` resolves the SolaimanLipi licence and guaranteed fallback strategy.
3. Light and Dark specimens in both English and Bangla pass the accessibility criteria, including 200% zoom and 320 px width.
4. `DEC-P02-04` determines whether Figma 00–02 or written specs + code specimen are the approval gate.

---

*End of typography and Bangla recommendations.*
