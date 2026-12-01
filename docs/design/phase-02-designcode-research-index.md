# ICT Atlas — Design+Code Dual-Theme Research Package (Index & Method)

- **Date:** 2026-12-01
- **Repository:** `Tanim-Boss/HSC-ALIM-ICT-Question-Bank`
- **Branch:** `arena/bf062345-hsc-alim-ict-question-bank`
- **Base:** `b193694c2443c2125367c80a9dd68ec01c42a25d` (`main`, merge of PR #41)
- **Document type:** Design research & specification — **no application implementation, no token/CSS/component change, no decision-status change**
- **Primary reference:** `https://designcode.io/` (owner-approved primary visual reference and dual-theme direction, per the task brief)

> **Status.** This package is **evidence and recommendation only**. It does **not** approve `DEC-P02-01`, `DEC-P02-02`, `DEC-P02-03`…`DEC-P02-08`, any `OD-*`, any token value, or any implementation. `DEC-P02-09` (Theme Policy) is preserved verbatim. `DEC-P02-10` remains `OWNER-AUTHORIZED` (direction only) and is **not** modified. Every recommendation is tagged **`[PROPOSED]`** unless the text says otherwise.

---

## 1. Why this package exists

The owner approved **Design+Code as the primary visual reference** for ICT Atlas in **both Light and Dark Mode**, replacing all previous primary-reference assumptions. The previous Phase 02 evidence base (`DEC-P02-10`) was built on Linear/Geist/Raycast/Framer. This package therefore:

1. inspects the actual Design+Code website — its rendered content **and its published stylesheet**;
2. records what was **observed**, what was **measured**, what was **inferred**, and what remains **uncertain**;
3. translates the observed design language into ICT Atlas screen mappings and a proposed dual-theme token architecture;
4. attaches every recommendation to the existing owner-decision governance so the owner can approve, edit or reject it.

---

## 2. Deliverable map

| # | Deliverable | Document |
|---|---|---|
| 1 | Official reference inspection report | [Reference Inspection Report](phase-02-designcode-reference-inspection-report.md) |
| 2 | Light Mode visual analysis | [Light Mode Analysis](phase-02-designcode-light-mode-analysis.md) |
| 3 | Dark Mode visual analysis | [Dark Mode Analysis](phase-02-designcode-dark-mode-analysis.md) |
| 4 | Side-by-side theme comparison | [Theme Comparison](phase-02-designcode-theme-comparison.md) |
| 5 | Design+Code → ICT Atlas screen mapping | [Screen Mapping](phase-02-designcode-to-ict-atlas-screen-mapping.md) |
| 6 | Proposed dual-theme design token specification | [Token Specification](phase-02-designcode-dual-theme-token-specification.md) |
| 7 | Typography & Bengali recommendations | [Typography & Bengali](phase-02-designcode-typography-and-bengali.md) |
| 8 | Component inventory | [Component Inventory](phase-02-designcode-component-inventory.md) |
| 9 | Responsive behaviour specification | [Responsive & Motion](phase-02-designcode-responsive-and-motion-specification.md) |
| 10 | Interaction & motion specification | [Responsive & Motion](phase-02-designcode-responsive-and-motion-specification.md) |
| 11 | Accessibility evaluation criteria | [Accessibility Evaluation](phase-02-designcode-accessibility-evaluation.md) |
| 12 | Owner-decision dependency matrix | [Owner Governance Package](phase-02-designcode-owner-governance-package.md) |
| 13 | Recommended implementation sequence | [Owner Governance Package](phase-02-designcode-owner-governance-package.md) |
| 14 | Explicit owner approval checklist | [Owner Governance Package](phase-02-designcode-owner-governance-package.md) |

---

## 3. Evidence & provenance vocabulary (normative for this package)

Every value in this package carries exactly one tag. No value is presented as verified when it is not.

| Tag | Meaning |
|---|---|
| **`[OFFICIAL-OBSERVED]`** | Read directly from the live official site's rendered content (text, structure, labels, section order) on 2026-12-01. |
| **`[OFFICIAL-MEASURED]`** | Numeric value extracted from the official site's own published stylesheet (`designcode.io/assets/*.css`), retrieved from the Internet Archive's capture of the live asset. |
| **`[OFFICIAL-ARCHIVE]`** | Same stylesheet, retrieved via `web.archive.org` `id_` replay; the live host is not reachable from the sandbox. |
| **`[THIRD-PARTY]`** | Independent publication/screenshot. Treated as **measurement of an artefact**, never as a vendor token. |
| **`[ICT-ATLAS]`** | Pre-existing repository value (`tokens.json`, `app/globals.css`, `README.md` §17). |
| **`[COMPUTED]`** | Derived by calculation (WCAG 2.2 contrast, arithmetic) from the above. |
| **`[INFERRED]`** | Reasoned from observed patterns; **not** directly observed. Flagged so it is never mistaken for evidence. |
| **`[PROPOSED]`** | ICT Atlas recommendation awaiting owner approval. |
| **`[PENDING]`** | Cannot be selected until a source is verified or the owner decides. |

### 3.1 Inspection limitation (must be read)

The sandbox has **no headless browser**, **no `node_modules`**, **no vision capability**, and **no direct outbound HTTP** to `designcode.io` (`curl` returns `000`; only `github.com`, `codeload.github.com`, `api.github.com`, `registry.npmjs.org`, `pypi.org`, `files.pythonhosted.org` are reachable). Consequently:

- **Could not** render the reference in a browser, toggle a theme, or hover/interact with it.
- **Could not** view screenshots (no vision); third-party screenshots were analysed **programmatically** (Pillow colour histograms) and are tagged `[THIRD-PARTY]`.
- **Could** read the official rendered text of **9 content pages** (homepage, pricing, product-pass, courses, course detail, articles, affiliates, Figma Handbook dark-mode lesson, iOS Design Handbook) plus `robots.txt` and `sitemap.xml` via the fetch tool.
- **Could** retrieve the official production stylesheet via the Internet Archive's `id_` replay of `designcode.io/assets/*.css`, which yields the **verbatim CSS**. This is the strongest evidence in the package and is tagged `[OFFICIAL-MEASURED]` / `[OFFICIAL-ARCHIVE]`.
- The stylesheet was sampled at **11 of 99 chunks** of `index-*.css` and **4 of 24** of `App-*.css`, plus **8 specialised component stylesheets in full**. Statements about "no light theme" are **high-confidence but not exhaustive** (see [Light Mode Analysis](phase-02-designcode-light-mode-analysis.md) §1).

---

## 4. Headline findings (summary)

1. **Design+Code's current production site is dark-only.** `:root` and `body` hard-code `background:#020202` / `color:#fff`; no `prefers-color-scheme` rule and no theme control were found in the inspected stylesheet portions `[OFFICIAL-MEASURED]`. The "Light Mode" half of the brief therefore has **no live reference state to inspect** — a material limitation, recorded rather than papered over.
2. **The observed dark palette is a near-black tonal ladder** (`#020202` → `#050505` → `#0a0a0a` → `#101010` → `#141414` → `#1c1c1c`) with a **violet/indigo accent family** (`#a78bfa`, `#9d7bff`, `#6366f1`, `#8eb4ff`) `[OFFICIAL-MEASURED]`. This is **consistent in spirit** with the owner-authorized `DEC-P02-10` indigo direction (`#5E6AD2`/`#7170FF`/`#828FFF`) — the two references agree on hue family and near-black ground.
3. **Typography is light-weight and tightly tracked**, not bold: headings `font-weight:400` (sometimes `300`), `letter-spacing:-.035em` to `-.055em`, fluid `clamp()` sizes up to `4.8rem` `[OFFICIAL-MEASURED]`.
4. **Chrome is quiet; content is loud.** 72 px sticky header, 34 px outline nav CTAs, 1 px `rgba(255,255,255,.05)` dividers, 4 px-ish spacing rhythm `[OFFICIAL-MEASURED]`.
5. **The reference itself has AA failures** (`#737373` on `#171717` = **3.78:1**; `#5d5c58` on `#030304` = **3.08:1**) `[COMPUTED]`. ICT Atlas must **not** copy those; the WCAG 2.2 AA gate (`DEC-P02-08`, `OPEN`) still binds.
6. **Governance is unchanged.** This package recommends; it does not approve. `DEC-P02-02` (dark primary button pair) and `DEC-P02-01` (Foundations) remain `OPEN`.

---

## 5. Reading order for the owner

1. [Theme Comparison](phase-02-designcode-theme-comparison.md) — the shortest path to the dual-theme conclusion.
2. [Token Specification](phase-02-designcode-dual-theme-token-specification.md) — the proposed values, each tagged with provenance.
3. [Owner Governance Package](phase-02-designcode-owner-governance-package.md) — the decision matrix and the approval checklist.
4. The remaining documents for evidence depth.

---

## 6. Related specifications (unchanged)

[Phase 02 Owner Decision Pack](phase-02-owner-decision-pack.md) · [DEC-P02-10 Reference-Led Color Foundation](phase-02-reference-led-color-foundation-brief.md) · [DEC-P02-01 Re-scope Brief](phase-02-dec-p02-01-foundations-brand-rescope-brief.md) · [Design system](design-system.md) · [Tokens](tokens.json) · [Typography](typography.md) · [Component architecture](component-architecture.md) · [Implementation guidelines](implementation-guidelines.md)

---

*End of index. No decision status is changed by this document.*
