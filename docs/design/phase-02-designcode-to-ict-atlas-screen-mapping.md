# Design+Code → ICT Atlas Screen Mapping

- **Parent index:** [Design+Code Research Package](phase-02-designcode-research-index.md)
- **Deliverable:** 5 — Design+Code → ICT Atlas screen mapping
- **Date:** 2026-12-01
- **Status:** Proposal for owner review. **No screen, route, component or token is implemented.**

---

## 0. How to read this document

For every ICT Atlas area (A–I) this document records:

1. **Reference pattern** — what Design+Code does, with its evidence tag.
2. **ICT Atlas translation** — what ICT Atlas should do, tagged `[PROPOSED]`.
3. **Owner approval** — whether a decision is required, and which `DEC-P02-*` / `OD-*` it touches.
4. **Implementation authorised?** — always **No** in this package.

**Tag reminder:** `[OFFICIAL-OBSERVED]` live text · `[OFFICIAL-MEASURED]` official CSS · `[INFERRED]` reasoned · `[PROPOSED]` ICT Atlas recommendation · `[ICT-ATLAS]` existing repo value.

---

## A. Public site

### A.1 Header / navigation

| | |
|---|---|
| **Reference** | 72 px sticky translucent bar; brand left, centred nav, "Login" + outline CTA right; nav links `.82rem` `#fff9`; CTA 34 px radius 7 px `.7rem` uppercase `letter-spacing:.1em`, border `rgba(255,255,255,.16)`; collapses at 1279 px `[OFFICIAL-MEASURED]` |
| **Why it matters** | Quiet chrome keeps attention on content; small uppercase mono-ish labels are the brand's signature |
| **ICT Atlas `[PROPOSED]`** | Keep a 72 px sticky header; use **outline** primary nav CTA rather than a saturated fill; meta labels in the terminal/mono face; mobile nav at ≤ 1279 px with the `.28s cubic-bezier(.22,1,.36,1)` panel transition |
| **Owner approval** | Yes — visual direction (new `DEC-P02-11` candidate) |
| **Authorised?** | **No** |

### A.2 Hero

| | |
|---|---|
| **Reference** | Two-line display headline, supporting paragraph, circular avatar cluster, enrolment count, primary + secondary CTA, repeated logo strip `[OFFICIAL-OBSERVED]`; hero type `clamp(2.8rem,7vw,4.8rem)` weight 400 `letter-spacing:-.055em` `[OFFICIAL-MEASURED]` |
| **Why it matters** | Establishes the "one assertion per band, poster scale" rhythm |
| **ICT Atlas `[PROPOSED]`** | ICT Atlas public hero: Bangla+English H1 at the display scale, one supporting line, primary CTA + secondary, trust row. **Do not** copy the reference's headline, avatars, logos or copy. |
| **Owner approval** | Yes — new public hero composition |
| **Authorised?** | **No** |

### A.3 Logo / social-proof walls

| | |
|---|---|
| **Reference** | Repeated monochrome logo strip + "Trusted by 120,000+ builders" grid `[OFFICIAL-OBSERVED]` |
| **ICT Atlas `[PROPOSED]`** | ICT Atlas may show its **own** institutional partners; no Design+Code logos or partner names may be used (proprietary/copy constraint). |
| **Owner approval** | Yes — which partners, and whether a wall exists at all |
| **Authorised?** | **No** |

### A.4 Numbered editorial index

| | |
|---|---|
| **Reference** | Numbered `01`–`10` testimonial index; numbered `01/02/03` principles; numbered course list `[OFFICIAL-OBSERVED]` |
| **Why it matters** | The numbered index is the reference's most distinctive compositional device |
| **ICT Atlas `[PROPOSED]`** | Use numbered section markers for ICT Atlas public sections (e.g. `01` Question Bank, `02` Online Exam, `03` AI Tutor, `04` Results). Original labels only. |
| **Owner approval** | Yes |
| **Authorised?** | **No** |

### A.5 AI / terminal band

| | |
|---|---|
| **Reference** | "DesignCode Terminal" block with `ASK ANYTHING`, `READY`, a prompt input and a Send control `[OFFICIAL-OBSERVED]`; terminal face JetBrains Mono `[OFFICIAL-MEASURED]` |
| **Why it matters** | Direct precedent for ICT Atlas's AI Tutor entry point |
| **ICT Atlas `[PROPOSED]`** | AI Tutor public teaser uses the same "prompt line + status + send" anatomy, in the mono face, with ICT Atlas wording. |
| **Owner approval** | Yes |
| **Authorised?** | **No** |

---

## B. Authentication

| | |
|---|---|
| **Reference** | Two-column modal: visual panel + glass content panel, `border-radius:1.65rem`, `border:1px solid rgba(255,255,255,.08)`, `backdrop-filter:blur(52px) saturate(1.25)`, 2 rem close button, heading `clamp(1.55rem,2.4vw,2rem)` weight 400 `letter-spacing:-.04em` `[OFFICIAL-MEASURED]` |
| **Why it matters** | Shows the reference's modal geometry and glass treatment |
| **ICT Atlas `[PROPOSED]`** | ICT Atlas sign-in/sign-up: single-column or two-column modal at `1.65rem` radius, glass scrim, same focus-ring rule (2 px, 3 px offset). **Must** keep Supabase Auth behaviour, error/success states, and password reset unchanged. |
| **Owner approval** | Yes — modal visual treatment |
| **Authorised?** | **No** |

---

## C. Student dashboard

| | |
|---|---|
| **Reference** | No public student dashboard was inspectable (member area requires auth) `[PENDING]` |
| **ICT Atlas `[PROPOSED]`** | Apply the reference's *lesson/card* language: `.lesson-explainer-card` `#0a0a0a` border `rgba(255,255,255,.07)` radius 1 rem `[OFFICIAL-MEASURED]`; stat tiles as tonal surfaces; mono meta labels. |
| **Owner approval** | Yes — dashboard composition |
| **Authorised?** | **No** |

---

## D. Question bank

| | |
|---|---|
| **Reference** | Course catalogue: filter chips with counts, numbered rows, long descriptions, `N lessons · X hours` meta, author avatar, cover, "Open …" link `[OFFICIAL-OBSERVED]`; catalogue hero `[OFFICIAL-MEASURED]` |
| **Why it matters** | Closest structural analogue to a question-bank listing |
| **ICT Atlas `[PROPOSED]`** | Question bank listing: filter chips (subject/chapter/difficulty) with counts; rows/cards with a mono meta line (`N questions · X marks`), a status flag, and an "Open …" link. Use the **existing** `content-renderer` for question bodies; no schema change. |
| **Owner approval** | Yes — listing anatomy |
| **Authorised?** | **No** |

---

## E. Online examination

| | |
|---|---|
| **Reference** | Lesson shell: mono tokens (`--lesson-mono-bg:#050505`, surface `#0a0a0a`, raised `#111`, control `#181818`, border `rgba(255,255,255,.06)`, text `rgba(255,255,255,.94)`, muted `.62`, dim `.42`, solid `#dedede`); lesson sidebar `[OFFICIAL-MEASURED]` |
| **Why it matters** | The lesson shell is the reference's "focused work surface" — the right analogue for an exam |
| **ICT Atlas `[PROPOSED]`** | Exam UI: keep the approved dark code/terminal surface for the question stage; mono meta for timer/progress; **no** decorative WebGL, **no** cursor trails, **no** route-scan animation during an active exam; preserve keyboard-only operation and server-authoritative timer. |
| **Owner approval** | Yes — exam visual treatment |
| **Authorised?** | **No** |

---

## F. Results & analytics

| | |
|---|---|
| **Reference** | "Signals" counters band (static HTML shows 0) `[OFFICIAL-OBSERVED]`; progress ring uses `#8eb4ff` `[OFFICIAL-MEASURED]` |
| **ICT Atlas `[PROPOSED]`** | Results/analytics: tonal stat tiles + a progress indicator in the blue/cyan accent; no chart library is currently installed — **do not add one** without a separate dependency decision. |
| **Owner approval** | Yes — analytics composition |
| **Authorised?** | **No** |

---

## G. AI Tutor

| | |
|---|---|
| **Reference** | Terminal block (see A.5); lesson explainers/downloads; discussion section with lavender tokens `#a78bfa`/`#c4b5fd` on `#0b0814`; homework panel `[OFFICIAL-MEASURED]` |
| **Why it matters** | The discussion/homework surfaces are the reference's "AI conversation" visual language |
| **ICT Atlas `[PROPOSED]`** | AI Tutor: a conversation surface in the violet-tinted family (`#0b0814`-like ground in Dark, tinted light in Light), mono prompt line, `READY`-style status. Keep the existing "AI Tutor local dark treatment uses the same semantic variables" rule. |
| **Owner approval** | Yes |
| **Authorised?** | **No** |

---

## H. Paper Studio

| | |
|---|---|
| **Reference** | Downloads / source-files pattern (`Member download` rows) `[OFFICIAL-OBSERVED]` |
| **ICT Atlas `[PROPOSED]`** | Paper Studio: a downloads/print list using the same row anatomy; print output stays ink-on-paper Light regardless of theme. |
| **Owner approval** | Yes |
| **Authorised?** | **No** |

---

## I. Admin & authoring

| | |
|---|---|
| **Reference** | Not publicly inspectable `[PENDING]` |
| **ICT Atlas `[PROPOSED]`** | Apply the reference's **quiet chrome + tonal surfaces + mono meta** language to admin tables/forms; no decorative effects. Keep all authorisation, validation and audit behaviour unchanged. |
| **Owner approval** | Yes |
| **Authorised?** | **No** |

---

## Cross-cutting constraints (apply to every area)

- **No proprietary copying** — no Design+Code logo, brand, copy, imagery or assets; ICT Atlas must not present itself as affiliated.
- **No schema/API/auth change** — all mappings are visual only.
- **No new dependencies** — no chart, icon, headless-UI or animation library is introduced by this mapping.
- **Bangla + English** — every screen must be specified in both scripts; the reference is English-only.
- **Both themes** — every screen above is specified for Light and Dark.
- **Accessibility** — every screen must pass the criteria in [Accessibility Evaluation](phase-02-designcode-accessibility-evaluation.md).

---

*End of screen mapping.*
