# Design+Code Research — Owner Governance Package

- **Parent index:** [Design+Code Research Package](phase-02-designcode-research-index.md)
- **Deliverables:** 12 — Owner-decision dependency matrix; 13 — Recommended implementation sequence; 14 — Explicit owner approval checklist
- **Date:** 2026-12-01
- **Status:** Recommendations only. No owner decision has been selected or changed.

---

## 1. Existing decision status (source: Phase 02 Owner Decision Pack rev 5)

| Decision | Existing status | Scope relevant here | What this package does |
|---|---|---|---|
| `DEC-P02-01` Foundations & Brand | **OPEN** | Re-sign Foundations against reference-led direction | Provides evidence and proposals; does **not** approve/re-sign |
| `DEC-P02-02` Dark Primary Button contrast | **OPEN / BLOCKED** | Owner must select a compliant pair | Presents evidence; selects **no pair** |
| `DEC-P02-03` Component architecture | **OPEN** | Primitive strategy | Inventory only; does not choose a library |
| `DEC-P02-04` Figma 00–02 approval gate | **OPEN** | Figma vs spec/specimen gate | Does not bypass the gate |
| `DEC-P02-05` Component inventory boundary | **OPEN** | Tier and scope approval | Candidate inventory only |
| `DEC-P02-06` Open-decision triage | **OPEN** | ODs and dependent components | Dependency map only |
| `DEC-P02-07` Typography / `OD-25` | **OPEN** | Font licensing and stack | No font licence or binary approved |
| `DEC-P02-08` WCAG / `OD-26` | **OPEN** | Accessibility acceptance gate | Criteria proposed; gate not approved |
| `DEC-P02-09` Theme policy | **OWNER-APPROVED** (2026-11-30) | `prefers-color-scheme` only; no toggle/override/persistence; print/PDF independent Light | Preserved **verbatim in effect**; no change proposed |
| `DEC-P02-10` Reference-led Color Foundation | **OWNER-AUTHORIZED** (2026-11-30; direction only) | Prior Linear/Geist/Raycast/Framer color direction; exact tokens pending verification/re-sign | Design+Code evidence is presented for review; no exact values authorized |
| `OD-*` dependencies in existing briefs | **OPEN unless the source says otherwise** | Auth, exam, charts, content, media, upload, etc. | No OD is closed by this package |

**Theme policy (verbatim):** system/browser `prefers-color-scheme` only; no manual Light/Dark toggle; no user override; no `localStorage`/cookie/DB/query-param persistence; no hydration flash; print/PDF styled independently (ink-on-paper Light). No `ThemeToggle` or stored theme state may be introduced.

---

## 2. Dependency matrix

| Recommendation / workstream | Depends on | Owner decision required | Can proceed before? | Authorized now? |
|---|---|---|---|---|
| Adopt Design+Code as primary visual reference for both themes | Explicit task direction; formal recording may be needed in governance source | Owner may record/reconcile with `DEC-P02-10` | Research only can proceed | Research/spec only |
| Final Light palette | No Light CSS found; existing Light tokens are draft | `DEC-P02-01`; choose evidence source | Research can document gap | No |
| Final Dark palette | Official D+C dark CSS measured; exact ICT Atlas selection pending | `DEC-P02-01` | Research can measure | No |
| Primary button pair | Contrast calculations and candidate review | `DEC-P02-02` | Evidence can be prepared | **No — blocked** |
| Typography role mapping | Existing Geist/Bangla requirements; font legal status | `DEC-P02-01`, `DEC-P02-07` / `OD-25` | Recommendation can proceed | No |
| Shared component architecture | Existing architecture docs, no UI library installed | `DEC-P02-03` / `OD-31` primitives | Inventory can be proposed | No |
| Component inventory/boundary | `DEC-P02-03`, `DEC-P02-05`, domain ODs | `DEC-P02-05`; group-specific ODs | List candidates only | No |
| Responsive/motion spec | Design decision and accessibility gate | `DEC-P02-04`, `DEC-P02-08` | Evidence can be prepared | No |
| Accessibility acceptance tests | WCAG target and owner-approved verification gate | `DEC-P02-08` / `OD-26` | Criteria can be proposed | No |
| Figma/source of truth gate | Written spec and design workflow | `DEC-P02-04` | Evidence/spec docs can proceed | No implementation |
| Exam UI / answer states | Server-authoritative exam contracts, answer-key policy | Existing domain ODs; `DEC-P02-05` | Visual research only | No |
| Analytics charts | Chart library decision (`OD-31` part 2) | Owner decision before chart component | Stat cards can be discussed | No |
| Paper Studio / PDF | Print contract; paper output existing policy | Relevant product gates | Print principles can be documented | No |
| Admin & authoring | Authorization, validation, audit contracts | Existing architecture/product gates | Visual mapping only | No |

---

## 3. Proposed owner decision sequence

This sequence recommends **order**, not choices. It preserves the existing Phase 02 governance flow and adds no new approval status.

1. **Confirm the benchmark and evidence gap.** Confirm whether Design+Code is the primary benchmark for both themes, recognizing its current production build is dark-only and Light values are not verified. Decide whether the owner can supply Light-mode references or accepts a from-principles Light proposal.
2. **Re-scope and re-sign `DEC-P02-01`.** Review this package together with the existing Phase 02 re-scope brief. Approve, edit or reject the semantic token architecture, theme-specific surface directions, typography roles and original-brand adaptation. Existing `DEC-P02-10` remains direction-only until this is done.
3. **Resolve `DEC-P02-02` separately.** Review the already recorded candidates R-A/R-B/R-C and their computed ratios. Choose a pair or request new measurements. This package deliberately makes no choice; existing `BLOCKED (do not ship)` markers remain until owner approval and authorized update.
4. **Resolve typography/licensing `DEC-P02-07` / `OD-25`.** Confirm SolaimanLipi's redistribution status and the verified OFL fallback/stack before bundling any font.
5. **Resolve component/Figma gates `DEC-P02-03` and `DEC-P02-04`.** Choose architecture/primitive approach and whether Figma 00–02 or written specs + interactive specimen is the binding gate.
6. **Approve component scope `DEC-P02-05` and OD triage `DEC-P02-06`.** Gate only the components whose dependent ODs remain open; do not let a visual reference settle product/security decisions.
7. **Approve measurable accessibility gate `DEC-P02-08` / `OD-26`.** Define automated and manual verification, including both themes and Bangla.
8. **Only then plan the implementation phase.** Token changes, CSS, Figma components, React components, font assets and tests remain unauthorized until their respective gates are closed.

---

## 4. Recommendation register

| ID | Major recommendation | Official evidence | Why it matters | ICT Atlas translation | Owner approval | Implementation authorized? |
|---|---|---|---|---|---|---|
| R1 | Use quiet chrome and numbered editorial hierarchy | 72 px header, 1 px hairlines, numbered `01` course/principle index `[OFFICIAL-MEASURED]` / `[OFFICIAL-OBSERVED]` | Keeps content clear and gives visual structure | Original ICT Atlas numbered section/list markers; no copied copy/assets | `DEC-P02-01`, `DEC-P02-05` | **No** |
| R2 | Build Dark Mode from a tonal ladder | `#020202` root → `#0a0a0a` → `#141414` → `#1c1c1c` `[OFFICIAL-MEASURED]` | Layers without heavy card shadows | Semantic canvas/surface/raised roles | `DEC-P02-01` | **No** |
| R3 | Specify Light independently, not by inversion | No live Light CSS; official written guidance warns about pure white/black and opacity | Avoids a merely inverted dark palette | Use existing Light draft only as a candidate; owner supplies/accepts evidence source | `DEC-P02-01` | **No** |
| R4 | Use desaturated violet/indigo in Dark | `#a78bfa`, `#c4b5fd`, `#6366f1` `[OFFICIAL-MEASURED]` and Design+Code dark-theme guidance | Aligns with measured reference and authorized indigo direction | Evaluate as candidate family; no exact values final | `DEC-P02-01`, `DEC-P02-02` for buttons | **No** |
| R5 | Keep a role-based type system with light display weights | Inter, Geist Sans, JetBrains Mono; heading 400 / negative tracking `[OFFICIAL-MEASURED]` | Captures hierarchy without excessive bold | Consider role map while preserving Bangla licensing/readability | `DEC-P02-01`, `DEC-P02-07` | **No** |
| R6 | WCAG-gate all text/control pairs | D+C muted pairs 3.08 and 3.78 fail normal-text AA `[COMPUTED]` | Prevents copying inaccessible reference details | Contrast-test all components in both themes | `DEC-P02-08`; button pair `DEC-P02-02` | **No** |
| R7 | Respect reduced motion and suppress exam decoration | CSS reduced-motion rules and measured `.12–.3s` interactions `[OFFICIAL-MEASURED]` | Access and concentration | Reduced-motion support; no decorative movement during exams | `DEC-P02-08` and domain gates | **No** |
| R8 | Preserve OS-only theme resolution and print independence | `DEC-P02-09` `[OWNER-APPROVED]` | Avoids preference state/flash and preserves print | Keep policy verbatim | No new approval (policy already approved); visual tokens still gated | **No new implementation** |
| R9 | Use original ICT Atlas identity/content/assets | Owner's no-proprietary-copy constraint | Avoids affiliation/IP confusion | Build original brand, copy, illustrations and UI | Owner review as appropriate | **No** |

---

## 5. Explicit owner approval checklist

No check is presumed. Owner should explicitly answer each; blank means pending.

### A. Reference and evidence

- [ ] Confirm Design+Code as the primary visual benchmark for **both** Light and Dark ICT Atlas.
- [ ] Acknowledge the production reference presently exposes a dark-only CSS build; no current Light stylesheet was located.
- [ ] Choose Light evidence path: (a) owner supplies Light screenshots/frames; (b) accept current ICT Atlas Light draft as starting evidence; or (c) derive Light from principles and review a new specimen later.
- [ ] Confirm that older third-party Light screenshots are only low-weight corroboration, not official current styling.

### B. Foundations and color (`DEC-P02-01`, `DEC-P02-02`)

- [ ] Approve / edit / reject the proposed semantic token architecture.
- [ ] Approve / edit / reject the candidate Dark tonal ladder and violet/indigo accent family.
- [ ] Approve / edit / reject the proposed Light direction and its evidence source.
- [ ] Select a primary button background/foreground pair through `DEC-P02-02` — **no pair is selected in this package**.
- [ ] Confirm whether existing rejected/blocked teal values remain blocked until a separately recorded decision.
- [ ] Confirm whether the existing Light token values should remain candidates or be replaced in the future re-scope.

### C. Typography and Bangla (`DEC-P02-07` / `OD-25`)

- [ ] Confirm the proposed display/body/mono role mapping or request edits.
- [ ] Decide SolaimanLipi / OFL fallback policy only after authoritative license verification.
- [ ] Approve Bangla-first test fixtures (conjuncts, mixed-script forms, digits, code/math and 320 px).
- [ ] Confirm no font binaries are bundled before the license gate closes.

### D. Components and workflow (`DEC-P02-03`…`DEC-P02-06`)

- [ ] Choose the primitive architecture / dependency policy (`DEC-P02-03`).
- [ ] Choose Figma pages 00–02 gate vs written spec + interactive specimen (`DEC-P02-04`).
- [ ] Approve component scope and group boundaries (`DEC-P02-05`).
- [ ] Confirm owner decision triage and per-component OD dependencies (`DEC-P02-06`).
- [ ] Confirm this inventory does not authorize any `components/ui/` or product-screen implementation.

### E. Accessibility and validation (`DEC-P02-08` / `OD-26`)

- [ ] Approve WCAG 2.2 AA as the mandatory target and the stated contrast criteria.
- [ ] Approve a dual automated + manual accessibility gate, including screen reader and zoom checks.
- [ ] Approve 44×44 CSS px touch target target and 16 px+ mobile form text rule.
- [ ] Confirm the Design+Code low-contrast text examples must not be copied where they fail AA.
- [ ] Confirm no accessibility or visual test pass is claimed from research-only review.

### F. Scope and IP

- [ ] Confirm no Design+Code brand mark, logo, site copy, proprietary imagery or assets are to be copied.
- [ ] Confirm ICT Atlas will not imply affiliation with Design+Code.
- [ ] Confirm no API, DB, authorization, validation, security or business behavior is changed by the later visual phase.
- [ ] Confirm no new dependency is selected in this research task.

### G. Theme policy (`DEC-P02-09`, already approved)

- [x] **Preserve owner-approved policy verbatim:** system/browser `prefers-color-scheme` only; no manual Light/Dark toggle; no user override; no `localStorage`/cookie/DB/query-param persistence; no hydration flash; print/PDF styled independently (ink-on-paper Light). **No `ThemeToggle` or stored theme state.**

---

## 6. What approval would authorize (and what it would not)

A future owner approval should identify the decision ID, selected option, exact scope, date, files/values affected and any remaining conditions. An approval of the visual direction alone **does not** authorize code, token files, CSS, components, dependencies, database changes, API contracts, tests, deployments or production/staging changes unless it explicitly says so and closes the applicable existing gate.

The current task's only output is this research/specification package. It does not close or amend any decision.

---

*End of owner governance package.*
