# Proposed Responsive Behaviour & Interaction/Motion Specification

- **Parent index:** [Design+Code Research Package](phase-02-designcode-research-index.md)
- **Deliverables:** 9 — Responsive behaviour; 10 — Interaction & motion
- **Date:** 2026-12-01
- **Status:** Recommendation only. No CSS, breakpoints, animations, or components implemented.

---

## 1. Evidence vocabulary

- `[OFFICIAL-MEASURED]` — CSS rules read from the archived official production stylesheet.
- `[OFFICIAL-OBSERVED]` — structure/content from the fetched public reference pages.
- `[PROPOSED]` — ICT Atlas adaptation awaiting approval.
- `[ICT-ATLAS]` — existing repository constraint.
- `[INFERRED]` — reasoned from CSS, not browser-rendered.

The stylesheet was read in sampled chunks; exact selector presence and breakpoints are evidence, but actual browser reflow was **not** observed. The rules below distinguish measurements from the ICT Atlas adaptation.

---

## 2. Reference responsive findings

### 2.1 Measured breakpoints `[OFFICIAL-MEASURED]`

The sampled stylesheets contain media/container breakpoints at `440, 520, 560, 600, 640, 680, 700, 720, 760, 767, 768, 820, 860, 980, 1024, 1080, 1140, 1200, 1279, 1280, 1400, 1440` px. Footer container queries include `1080`, `680`, and `440` px. The main nav/mobile-nav breakpoint is `1279px`.

**Do not copy all these breakpoints.** They are component-specific values in a complex production site, not a coherent ICT Atlas grid system.

### 2.2 Measured layout dimensions `[OFFICIAL-MEASURED]`

- Header: 72 px tall, 24 px horizontal padding.
- Page content shell: maximum width 1440 px; page padding 16 px.
- Editorial content gutters: `clamp(1.5rem,5.55vw,5rem)`.
- Footer: 4.3 cqw gutters capped at 92 px; five columns at wide layout; container queries at 1080 / 680 / 440 px.
- Mobile nav: trigger at 1279 px; panel duration .28 s and per-item .3 s staggered entry.
- Pricing/roadmap content uses a multi-column grid; specific narrow reflow was measured in CSS, not visually inspected.

### 2.3 Content-density patterns `[OFFICIAL-OBSERVED]`

Course list rows expose index, status, title, description, lesson/duration metadata, author and cover; pricing uses 3 plan cards plus a 16-row comparison table; affiliate page uses stat cards, numbered steps, a commission table and FAQ. These are dense multi-part structures. ICT Atlas's question list and results tables need mobile transformations that preserve the data, not simply shrink the desktop layout.

---

## 3. Proposed ICT Atlas responsive contract

| Viewport / layout mode | Proposed behavior | Acceptance check | Approval / authorization |
|---|---|---|---|
| 320–359 px narrow mobile | One column; compact but readable header; no essential horizontal page scroll; chips wrap/scroll within their own labeled region; tables transform to labeled cards or provide a deliberate local scroller | 320 px screenshot + keyboard/AT review; Bangla/English, longest labels and question text | `DEC-P02-04`, `DEC-P02-08`; not authorized |
| 360–479 px mobile | One column; mobile nav; full-width primary action where appropriate; form control ≥44×44; 16 px+ input text | 390×844 specimen, both themes, both scripts | `DEC-P02-04`, `DEC-P02-08`; not authorized |
| 480–767 px large mobile / small tablet | One or two columns only where content remains legible; avoid cramped two-column forms; filter and action toolbars wrap | 600 px and 767 px checks | Same; not authorized |
| 768–1023 px tablet | Two-column panels for suitable dashboard/course content; collapsible secondary nav; tables retain header relationships | 768 and 1024 px checks; focus order follows visual order | Same; not authorized |
| 1024–1279 px compact desktop | Desktop nav where it fits; content max-width and column count respond to available space, not device name | 1140/1279 px checks | Same; not authorized |
| ≥1280 px wide desktop | Full navigation, multi-column editorial sections, centered content max-width; avoid long line lengths | 1440×1000 reference frame and 1920 px overflow check | Same; not authorized |

**Breakpoints above are proposed test bands, not selected CSS media queries.** Owner/implementation approval is required before encoding them. The only exact reference breakpoint adopted as a candidate is the measured 1279 px nav transition; it remains a proposal until validated against ICT Atlas information architecture.

### 3.1 Specific screen adaptations `[PROPOSED]`

- **Public site:** full-width headline and CTA stack on mobile; logo/partner wall must not create page overflow; numbered rows keep index visible and move metadata below title.
- **Question bank:** filter chips wrap or use a contained, keyboard-scrollable filter strip; question counts remain visible; do not hide filters behind hover.
- **Online exam:** persistent timer/progress is available without sticky content obscuring questions; allow question area to scroll; do not compress question text or CQ answer area to fit a viewport.
- **Results:** stat tiles stack; charts (if later approved) get text/table equivalents and no new chart dependency is authorized here.
- **Admin/authoring:** tables use labelled mobile row/card presentation or explicit scroll region with accessible caption and clear scroll affordance.
- **Dialogs:** full-width or bottom sheet on narrow devices, safe-area padding, visible close action, focus trap and return focus; no glass blur dependency for legibility.
- **Bangla:** allow natural line breaks; no `word-break: break-all`; line-height ≥1.75; avoid fixed-height text cards.

### 3.2 Responsive layout acceptance

- No normal content horizontal overflow at 320 px; intentional horizontal code/table scrollers remain keyboard operable and localized.
- No text clipped by fixed heights; no control/action hidden on touch devices.
- A hover affordance has a focus and touch equivalent.
- Sticky header, timer and dialogs do not cover keyboard focus or anchored content (respect scroll offset).
- 200% zoom remains usable and does not reduce content/functionality.

---

## 4. Interaction model

### 4.1 Navigation and disclosure

- Use semantic links for navigation and buttons for state changes.
- Mobile nav opens from a button with accessible name and `aria-expanded`; Escape closes; focus enters/returns predictably; no hover-only menu.
- Tabs use the established keyboard model only if content panels genuinely form a tab set; otherwise use links/disclosure semantics.
- FAQ disclosure controls expose expanded state; content remains reachable without animation.
- Modal/drawer close action is reachable by keyboard and screen reader; focus stays inside while modal, returns to trigger on close.

### 4.2 Forms and async states

- Visible labels; hint/error associations; inline errors do not rely on color; success is explicit.
- Loading retains geometry; disable duplicate submission only when safe; do not treat disabled UI as authorization.
- Toast/status announcements use suitable live-region semantics and avoid repeated noisy announcements.
- Authentication, authorization, validation and backend behavior remain unchanged by visual redesign.

### 4.3 Academic/exam interactions

- Server is authoritative for exam timing, saved answers, scoring, answer-key visibility and expiry.
- A locally pending answer is **not** described as saved; show pending/saving/saved/failure distinctly.
- Timer values use tabular numerals; do not animate each second or announce every second.
- No decorative WebGL, cursor trails, load-time cascades or distracting motion during an active examination.
- Preserve keyboard-only operation and prevent command-palette conflicts with exam shortcuts per existing guidelines.

---

## 5. Motion evidence and proposals

### 5.1 Official measured motion `[OFFICIAL-MEASURED]`

- Durations sampled: `.12, .15, .16, .18, .20, .22, .24, .28, .30, .42, .50, .70, .76, .86, 1.2` seconds.
- Common easing: `cubic-bezier(.22,1,.36,1)` and `cubic-bezier(.16,1,.3,1)`.
- Mobile nav panel: `.28s cubic-bezier(.22,1,.36,1)`; items `.3s` with `70ms + index*26ms` delay.
- Common hover lift: `translateY(-2px)`; press: `translateY(1px) scale(.985)`; underline grow; blur reveal `blur(9px)→0`.
- `prefers-reduced-motion:reduce` collapses transitions/animations to `1ms` / `0.01ms`; some shader/cursor effects are hidden.

### 5.2 ICT Atlas motion proposal `[PROPOSED]`

| Token / behavior | Proposal | Rationale |
|---|---|---|
| `motion-fast` | 120–180 ms | Focus/hover/control feedback |
| `motion-standard` | 220–300 ms | Drawer/dialog/menu and small layout shifts |
| `motion-emphasis` | ≤500 ms, opt-in | Non-essential editorial reveal only |
| `ease-out` | `cubic-bezier(.22,1,.36,1)` | Measured reference easing; quick settle |
| Hover | At most 1–2 px lift; prefer color/border feedback | Avoid motion-heavy feedback on touch/motion sensitivity |
| Press | Subtle scale/position only if it remains stable | Clear interaction state without delaying input |
| Page entrance | No mandatory page-load animation; content renders immediately | Performance, motion comfort, exam integrity |
| Decorative blur/shader | Avoid by default; never required for comprehension | Cost, readability, reduced-motion complexity |
| Reduced motion | Remove non-functional movement and stagger; keep state changes immediate | Respect user preference |

**No numeric transition token is approved.** Timing scale is a recommendation for later owner review.

---

## 6. Recommendation traceability

| Recommendation | Evidence | Why it matters | Owner approval | Implementation authorized? |
|---|---|---|---|---|
| 72 px sticky header as starting candidate | D+C CSS measured | Stable cross-page navigation | `DEC-P02-01` / visual gate | No |
| 1279 px nav threshold as starting candidate | D+C CSS measured | Reference uses a wide breakpoint for its nav | `DEC-P02-04` and architecture | No |
| 320 px / 390 px / tablet / desktop test coverage | ICT Atlas requirements | Bilingual resilience and mobile reach | `DEC-P02-08` | No |
| ≤300 ms core interaction motion | D+C CSS measured | Responsive feedback without slow choreography | `DEC-P02-08` / motion approval | No |
| Exam-specific motion suppression | Existing ICT Atlas domain guidance | Avoid distraction and protect exam state | Existing product gates | No |
| `prefers-reduced-motion` support | D+C CSS measured + accessibility need | Avoid motion barriers | `DEC-P02-08` | No |

---

*End of responsive and motion specification.*
