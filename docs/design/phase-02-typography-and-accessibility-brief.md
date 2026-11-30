# Phase 02 Detailed Brief — Typography Licensing (`OD-25`) & Accessibility Gate (`DEC-P02-08`)

- **Parent index:** [Phase 02 Owner Decision Pack](phase-02-owner-decision-pack.md)
- **Covers:** Decision 7 (`DEC-P02-07` / `OD-25`) & Decision 8 (`DEC-P02-08` / WCAG 2.2 AA verification)
- **Status:** `OPEN` — No font binaries added, no packages installed, no CSS modified.

---

## 1. Typography and Font Licensing (`DEC-P02-07` / `OD-25`)

### 1.1 SolaimanLipi Redistribution & Licensing Audit

**Repository evidence:**
- `docs/design/typography.md` (lines 5, 17, 97): *"Do not bundle font binaries until the SolaimanLipi licence is verified."* and *"actual SolaimanLipi/Noto Sans Bengali shaping, licensing, browser and print checks remain unrun."*
- `app/globals.css` (lines 96–98): *"No SolaimanLipi/Noto Sans Bengali binaries are bundled (OD-25: licence and glyph coverage unverified). The stack resolves to system-installed Bengali faces until self-hosting is approved."*

**External primary-source verification (checked 2026-11-30):**
- **No authoritative upstream Ekushey repository or canonical primary license file for `SolaimanLipi` could be established.** (`api.github.com/repos/ekushey/solaimanlipi` does not exist.)
- **Conflicting third-party redistribution claims exist across public mirrors:**
  - `cdn.msar.me/fonts/` and `onlinewebfonts.com` (SolaimanLipi 1.0, 2005, Solaiman Karim) state **GNU General Public License (GPL v2 or later)** without a documented font-embedding exception.
  - `github.com/Oblivion97/mvn-jasper-font-solaimanlipi` and `fonthubs.com` state **SIL Open Font License (OFL 1.0 or 1.1)**.
- **Governance conclusion:** Because GPL v2 (without a font exception) creates copyleft redistribution/embedding uncertainty for bundled web fonts and generated PDFs—and third-party mirrors disagree—**`SolaimanLipi` is NOT proven legally redistributable for bundling in this repository.** Do not vendor or serve `SolaimanLipi` binaries unless primary-source Ekushey license proof is obtained and cleared (`DEC-P02-07` Option C).

### 1.2 Libre Bengali Alternatives with Verifiable Primary Licence Evidence

All three candidates below have **primary-source `OFL.txt` (`SIL Open Font License, Version 1.1`)** verified directly in upstream GitHub repositories and `registry.npmjs.org` metadata (checked 2026-11-30):

| Font Family | Verified Licence | Primary Source Evidence | NPM / Self-Host Package (Uninstalled) | Suitability for ICT Atlas |
|---|---|---|---|---|
| **Noto Sans Bengali** | **SIL OFL 1.1** (`OFL-1.1`) | `github.com/notofonts/bengali/blob/main/OFL.txt` & `github.com/google/fonts/blob/main/ofl/notosansbengali/OFL.txt` (*Copyright 2022 The Noto Project Authors*) | `@fontsource/noto-sans-bengali` (`5.3.0`, `"license": "OFL-1.1"`) | **Already the approved fallback in `README.md` §17.3 & `tokens.json`**. Full Unicode Bengali coverage, variable/multiple weights, Google/Monotype hinting. |
| **Hind Siliguri** | **SIL OFL 1.1** (`OFL-1.1`) | `github.com/google/fonts/blob/main/ofl/hindsiliguri/OFL.txt` (*Copyright 2015 Indian Type Foundry*) | `@fontsource/hind-siliguri` (`5.3.0`, `"license": "OFL-1.1"`) | Clean UI-oriented Bengali sans designed to pair with geometric Latin UI fonts; requires conjunct/matra verification against `typography.md` fixture. |
| **Anek Bangla** | **SIL OFL 1.1** (`OFL-1.1`) | `github.com/google/fonts/blob/main/ofl/anekbangla/OFL.txt` (*Copyright 2021 The Anek Project Authors / EkType*) | `@fontsource/anek-bangla` (`5.3.0`, `"license": "OFL-1.1"`) | Modern multi-weight variable Bengali sans by EkType; requires conjunct/numeral/print shaping verification. |

*(English/code fonts already in `package.json`: `geist` `1.9.2` self-hosts `GeistSans` and `GeistMono` via `next/font` in `app/layout.tsx`.)*

### 1.3 Bengali / English Mixed-Script Specimen Tests

Every Bengali font option and every Phase 02 component supporting Bengali/mixed text must pass the canonical specimen in `docs/design/typography.md` before sign-off:

1. **Complex conjuncts & stacked matras:** `ক্ষ`, `জ্ঞ`, `ন্ত্র`, `র্দ্ধ` inside `বাংলা প্রশ্ন: একটি কম্পিউটার নেটওয়ার্কে তথ্য কীভাবে আদান-প্রদান হয়?` — zero tofu boxes (`□`), zero clipped ascenders/descenders, zero overlapping lines at `line-height >= 1.75`.
2. **Mixed-script inline flow:** `তথ্য ও যোগাযোগ প্রযুক্তির একটি গুরুত্বপূর্ণ ধারণা হলো computer network-এর topology। ... router, switch এবং protocol` — Latin runs render in `Geist Sans`, Bengali runs in scoped `:lang(bn)` / `.lang-bn` stack; global Latin body font is never switched to a Bengali face.
3. **Long Bengali compounds at narrow widths:** `প্রযুক্তিনির্ভরতা`, `আন্তঃসংযোগব্যবস্থা` tested at **320 px** viewport width and **200% browser zoom** — no page-level horizontal scroll, no mid-grapheme break (`word-break: break-all` prohibited), no `text-align: justify`.
4. **Numerals & subquestion labels:** `৬৯`, `১ + ২ + ৩`, `(ক)` — proper Bengali glyph rendering and alignment alongside tabular Latin digits (`0123456789`).
5. **Code & math isolation:** C/HTML/SQL blocks with Bengali comments (`/* মানটি এক ধাপ বাড়াও */`) render in `Geist Mono` on the `#1B2024` dark code surface with horizontal scroll only inside the code container; math expressions keep KaTeX metrics separate from Bengali UI line-height.
6. **Network & print resilience:** `font-display: swap` prevents invisible text on 3G throttling; `@media print` renders selectable vector Bengali text (no rasterization).

---

## 2. Accessibility & Verification Gate (`DEC-P02-08`)

### 2.1 Measurable WCAG 2.2 AA Acceptance Criteria (Phase 02 Core Components)

| Category | Measurable Criterion | Reference |
|---|---|---|
| **Color & Contrast** | Normal text ≥ **4.5:1**; large text (≥ 24 px regular or ≥ 18.66 px bold) and required UI component boundaries/focus rings ≥ **3.0:1** in **both** Light and Dark themes. Light `Muted` (`#777D83`, 4.16:1) and Light `Amber` (`#B77C2B`, 3.54:1) never used for normal-size body text on `#FFFFFF`. Status/selection/validity always pairs colour with text, icon, or semantic attribute. | `README.md` §§17.2, 17.12; `design-system.md` §2 |
| **Target Size & Mobile Inputs** | Every interactive control (`Button`, `IconButton`, `Checkbox`, `Radio`, `Switch`, `Pagination`, chip dismiss button, `Close` button) has at least **44 × 44 CSS px** interactive hit area (SC 2.5.8 exceeded to AAA-level 44 px target rule in `README.md` §17.12). Mobile `<input>`, `<select>`, and `<textarea>` compute to **≥ 16 px** font size to prevent iOS auto-zoom. | `README.md` §§17.4, 17.10, 17.12; `component-architecture.md` §1 |
| **Focus & Keyboard** | Visible `:focus-visible` outline (**2 px** solid `Focus` token `#16766B` light / `#55B8A5` dark, **2 px offset**). Logical Tab order matching visual order. Roving `tabindex` / arrow-key support on `Tabs`, `Radio` group, `DropdownMenu`; `aria-activedescendant` + `Esc` back-then-close on `CommandPalette`. Focus trap + trigger restoration on `Dialog` and modal `Drawer`. | `component-architecture.md` §3; `tokens.json` |
| **Semantics & Screen Readers** | Native HTML elements first (`<button>`, `<a>`, `<label>`, `<table>` with `scope`). One `<h1>` per page; no skipped heading levels. Every input has a programmatic `<label>`; helper and error messages linked via `aria-describedby`; errors use `role="alert"` or invalid announcement. Live updates (`Toast`, autosave, status) use `aria-live="polite"` (never per-second timer announcements). | `component-architecture.md` §§2–3; `README.md` §17.12 |
| **Theme & Motion** | Theme resolves solely via CSS `@media (prefers-color-scheme: dark)` + `color-scheme` declaration; zero manual toggle, zero `localStorage`/cookie persistence, zero hydration mismatch. `@media (prefers-reduced-motion: reduce)` removes transforms/autoplay and never animates timers. `@media print` forces ink-on-paper Light. | `README.md` §§17.2, 17.11; `tokens.json` |
| **Responsive & Reflow** | Zero page-level horizontal overflow at **320 px**, **390 × 844**, **768 px**, and **1440 × 1000**, and at **200% zoom**. Tables become stacked labelled records or contained scroll regions; desktop hover actions have touch/keyboard equivalents. | `README.md` §§17.10, 17.12; `typography.md` |

### 2.2 Proposed Automated & Manual Verification Plan

**Automated (required on every Phase 02 PR):**
1. **Token & Theme Guard (`Vitest`):** Extend `tests/unit/token-parity.test.ts` to compute and assert WCAG contrast ratios for every semantic foreground/background pair in `tokens.json` (Light & Dark), verify zero raw hex values in `components/ui/`, and verify zero `ThemeToggle`/`localStorage`/`matchMedia` theme scripts.
2. **Unit & Component Accessibility (`Vitest` + `React Testing Library` + `axe-core` / `vitest-axe`):** Every `components/ui/*` component tested across applicable states (`Default`, `Focus`, `Selected`, `Disabled`, `Loading`, `Error`, `Success`) with automated `axe` WCAG 2.2 AA scan, keyboard navigation (`Enter`/`Space`/`Esc`/arrows), ARIA attributes, and stable loading geometry.
3. **Browser Smoke & Responsive Checks (`Playwright` Chromium):** Run against the Phase 02 component specimen under:
   - `colorScheme: 'light'` and `colorScheme: 'dark'` + live OS switch
   - `emulateMedia({ media: 'print' })` under dark OS preference
   - `reducedMotion: 'reduce'`
   - Viewports `320 × 640`, `390 × 844`, `768 × 1024`, `1440 × 1000` asserting `scrollWidth <= clientWidth`, `getBoundingClientRect()` ≥ 44 × 44 px hit areas, mobile input `fontSize >= 16px`, and `@axe-core/playwright` zero critical/serious violations.

**Manual (required before Phase 02 component sign-off):**
1. **Keyboard-only walkthrough** of every Tier 1 interactive primitive (`Dialog`, `Drawer`, `DropdownMenu`, `Popover`, `Tabs`, `CommandPalette`, `Select`, `Table`) verifying focus order, focus visibility, and focus restoration.
2. **Screen-reader spot check** (NVDA on Windows or VoiceOver on macOS/iOS) on English + `lang="bn"` mixed-script controls, validation errors, `Toast` announcements, and `StatusIndicator` labels.
3. **200% zoom + greyscale print check** on the Bengali/English typography specimen (`docs/design/typography.md`) confirming non-colour status cues and zero clipped conjuncts.
