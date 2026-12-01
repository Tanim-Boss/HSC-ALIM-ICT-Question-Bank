# Design+Code-Inspired ICT Atlas Component Inventory (Proposal)

- **Parent index:** [Design+Code Research Package](phase-02-designcode-research-index.md)
- **Deliverable:** 8 — Component inventory
- **Date:** 2026-12-01
- **Status:** **No component implementation authorized.** This is a visual research inventory, not a replacement for the governed `component-architecture.md` or a bypass of `DEC-P02-03`…`DEC-P02-08`.

---

## 1. Evidence and scope

The reference CSS/text yields measured/observed examples: sticky navigation, outline CTA, course/filter chips, numbered course rows, lesson cards, modal, FAQ, partner offer cards, download rows, discussion/homework panels, pricing comparison table, footer links and mobile navigation. `[OFFICIAL-MEASURED]` / `[OFFICIAL-OBSERVED]`

The table below maps these to **ICT Atlas component candidates**. Every ICT Atlas translation is `[PROPOSED]`. It does not assert that Design+Code implements ICT Atlas domain features; no proprietary reference logo, content, imagery or code is to be copied.

---

## 2. Inventory

| Group / component candidate | Reference evidence | ICT Atlas translation `[PROPOSED]` | Why it matters | Owner approval | Authorized now? |
|---|---|---|---|---|---|
| **A — Button / Primary, Secondary, Tertiary, Ghost** | Outline nav CTA; glass launch CTA; filled/inverted FAQ pills `[OFFICIAL-MEASURED]` | Preserve role/state contract; primary colors remain blocked until `DEC-P02-02`; no chosen pair | The reference has rich action treatments; ICT Atlas must still meet AA | `DEC-P02-01`, `DEC-P02-02`, `DEC-P02-03` | **No** |
| **A — IconButton** | Close button, mobile menu bars `[OFFICIAL-MEASURED]` | Accessible named icon control; ≥44×44 CSS px target | Small icon needs adequate hit-area and name | `DEC-P02-03`, `DEC-P02-08` | **No** |
| **A — TextInput / SearchInput / Textarea** | Terminal prompt input; login form implied by modal `[OFFICIAL-OBSERVED]` / CSS | Existing input contract; visible label, hint, error and success states | Student and staff forms need clear state/error communication | `DEC-P02-03`, `DEC-P02-08` | **No** |
| **A — Select / Checkbox / Radio / Switch** | Pricing period control, filters, lesson quiz content `[OFFICIAL-OBSERVED]` | Native semantics where possible; no theme switch | Avoid confusing functional controls with forbidden theme control | `DEC-P02-03`, `DEC-P02-09` | **No** |
| **A — Badge / StatusIndicator** | "New", "Early access", pro access, lesson status `[OFFICIAL-OBSERVED]` | Label + text/icon; never color alone | Status must survive grayscale and color-vision differences | `DEC-P02-03`, `DEC-P02-08` | **No** |
| **A — Card / Panel** | Lesson explainer, partner card, FAQ panels `[OFFICIAL-MEASURED]` | Semantic surface roles; light/dark parity; no blanket shadows | Tonal depth is a transferable pattern | `DEC-P02-01`, `DEC-P02-03` | **No** |
| **A — Table** | Pricing comparison, affiliate commission table `[OFFICIAL-OBSERVED]` | Responsive accessible table for marks, results, admin | High-density structured information | `DEC-P02-03`, `DEC-P02-08` | **No** |
| **A — Dialog / ConfirmationDialog** | Login modal, two-column visual + form panel `[OFFICIAL-MEASURED]` | Focus-trapped, labeled, escape/close behavior, return focus | Auth and destructive confirmation require robust dialog behavior | `DEC-P02-03`, `DEC-P02-04`, `DEC-P02-08` | **No** |
| **A — Drawer / DropdownMenu / Popover** | Mobile nav, account menu, FAQ disclosure `[OFFICIAL-MEASURED]` | Appropriate keyboard semantics; no hover-only actions | Navigation needs usable mobile alternative | `DEC-P02-03`, `DEC-P02-08` | **No** |
| **A — Toast / Alert / ValidationMessage** | Login, lesson/homework states inferred from app UI `[INFERRED]` | Non-color state icon+text, live region and persistent error visibility | Feedback must be announced and actionable | `DEC-P02-03`, `DEC-P02-08` | **No** |
| **A — Skeleton / EmptyState / ProgressIndicator** | Course-loading sections, progress ring `[OFFICIAL-MEASURED]` | Preserve layout, announce status appropriately, reduce motion | Prevents layout shift and provides understandable waiting state | `DEC-P02-03`, `DEC-P02-08` | **No** |
| **B — ApplicationHeader / MobileNavigation** | 72 px sticky header, mobile nav panel / menu animation `[OFFICIAL-MEASURED]` | ICT Atlas brand/navigation; do not copy D+C identity or nav text | High-traffic cross-screen navigation | `DEC-P02-01`, `DEC-P02-03`, `DEC-P02-04` | **No** |
| **B — Breadcrumb / Tabs / Pagination** | Course section/lesson navigation and filter chips `[OFFICIAL-OBSERVED]` | Domain-safe navigation primitives | Helps large catalogues and question collections | `DEC-P02-03`, `DEC-P02-05` | **No** |
| **B — FilterChip / FilterGroup** | Course catalogue tag/count chips `[OFFICIAL-OBSERVED]` | Subject/chapter/difficulty filters with count and selected state | Closest catalog-to-question-bank pattern | `DEC-P02-05`, `DEC-P02-08` | **No** |
| **B — NumberedEditorialRow** | Numbered `01+` course rows/principles `[OFFICIAL-OBSERVED]` | Question-bank list row with number, status, description, meta, open action | Distinctive reference hierarchy; adapts to ICT Atlas content | `DEC-P02-01`, `DEC-P02-05` | **No** |
| **C — Avatar / AvatarGroup** | Author and enrolment avatar clusters `[OFFICIAL-OBSERVED]` | Use only for legitimate ICT Atlas identities/consent; accessible names | Social proof or attribution; unnecessary if no real use | Owner content decision; `DEC-P02-05` | **No** |
| **C — Lesson / ExplainerCard** | Lesson explainer, downloads, sidebar `[OFFICIAL-MEASURED]` | Study resource metadata, download and progress | Focused reading pattern | `DEC-P02-05`, `OD-19` for files | **No** |
| **D — Question / MCQ / CQ containers** | No domain equivalent observed; reference quiz/knowledge check content exists `[OFFICIAL-OBSERVED]` | Use existing question rendering/architecture; no schema changes or answer-key leakage | Academic function must be authored from ICT Atlas contracts | `DEC-P02-05`, `OD-13`, `OD-14`, `OD-18` | **No** |
| **D — ExamTimer / AnswerSaveStatus** | Mono lesson metadata is analogous only `[INFERRED]` | Server-authoritative timer and explicit save/failure state; no animated countdown | Exam correctness/security is not a visual-reference decision | Existing exam gates; `DEC-P02-08` | **No** |
| **E — ResultStat / Chart** | Signals band, progress ring `[OFFICIAL-OBSERVED]` / `[OFFICIAL-MEASURED]` | Accessible stat cards; chart dependency remains deferred (`OD-31`) | Analytics need not introduce a new library now | `OD-31`, `DEC-P02-05` | **No** |
| **F — RichBlocks / Code / Math / Diagram** | Markdown stage, code/lesson pages `[OFFICIAL-MEASURED]` | Continue one safe structured renderer; preserve code, math, diagram accessibility | Avoid divergent content rendering/security | `OD-18`, `OD-19`, `OD-33` | **No** |
| **G — Footer / LinkList** | Four-column footer, prefix dash + underline reveal `[OFFICIAL-MEASURED]` | ICT Atlas own link groups; use reveal only if keyboard-visible and reduced-motion safe | Consistent site architecture | `DEC-P02-01`, `DEC-P02-05` | **No** |
| **X — ThemeToggle** | Not present in fetched page text; reference CSS dark-only | **Do not create** | Explicitly forbidden by approved theme policy | `DEC-P02-09` already approves its absence | **Never authorized** |

---

## 3. State coverage

The later approved component contract should specify only meaningful states for each component: default, hover, focus-visible, active/pressed, selected, disabled, loading, error and success as applicable. For data-bearing views, include loading, empty and error. This follows existing `implementation-guidelines.md`; it is not an implementation authorization.

### Cross-theme state rules `[PROPOSED]`

- Same dimensions, labels, keyboard behavior and state semantics in Light and Dark.
- Different semantic token values per theme; never component-specific inversion.
- Focus is visible in both themes and not represented by color alone.
- Disabled remains semantically disabled and is not used for authorization/security.
- Exam save state is explicit and must distinguish pending from server-confirmed.
- Error/success/warning includes text or icon; do not rely on hue.

---

## 4. Approval and implementation gates

1. `DEC-P02-01` Foundations & brand must be re-signed for reference-led tokens.
2. `DEC-P02-02` primary action pair must be selected by owner; **no pair is selected here**.
3. `DEC-P02-03` chooses component architecture / primitive strategy.
4. `DEC-P02-04` establishes Figma vs written spec + specimen gate.
5. `DEC-P02-05` approves component scope.
6. `DEC-P02-07`/`OD-25` resolves font delivery; `DEC-P02-08`/`OD-26` approves measurable accessibility gate.
7. Specific Group B decisions remain gates for their affected components.

---

*End of proposed component inventory.*
