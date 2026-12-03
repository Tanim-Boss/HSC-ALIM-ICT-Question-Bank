# ICT Atlas — E2 Owner Decision Pack: Complete Layer Specification

**Decision:** `DEC-P02-02` — Dark Primary Button Contrast (Phase 02, Group A; hard WCAG 2.2 AA blocker)
**Evidence item:** `E2` — Complete layer specification (**aggregate parent**); independently tracked child evidence items `E2-Dark` and `E2-Light`
**Artifact status:** **DRAFT — NOT OWNER APPROVED**
**Decision status:** `DEC-P02-02` remains **`OPEN` / `BLOCKED`**; `E2`, `E2-Dark`, and `E2-Light` remain **`OPEN`**
**Scope:** `E2-SCOPE-01` = **B-3** (owner-selected scope decision). `E2-Dark` covers the Dark-theme layer specification and preserves `D2-a`; `E2-Light` covers the Light-theme layer specification and remains coordinated with `DEC-P02-01` / `E14`. The two tracks have independent evidence, review, and completion records; aggregate parent `E2` completes only when both child tracks satisfy their respective acceptance criteria.
**Repository:** `Tanim-Boss/HSC-ALIM-ICT-Question-Bank`
**Verified baseline:** `origin/main` @ `1d4508353e5bac3445ea66e311d9b12a182b0348` (merge of PR #50; prior pack baseline `7e70303` was the merge of PR #49)
**Branch:** `arena/ba3c86da-hsc-alim-ict-question-bank`
**Date:** 2026-12-02
**Prepared by:** Lead design-systems engineering review (decision preparation only; no design authority)

> # **DRAFT — NOT OWNER APPROVED**
>
> This pack does **not** select, approve, or authorise any design value, layer, token, component, or theme treatment. `E2-D-01` records the owner-selected **ST-3 + HT-3** method; `E2-D-02`…`E2-D-07` remain **OPEN**. The owner decisions recorded in this pack are the `E2-SCOPE-01` = **B-3** scope decision and the `E2-D-01` = **ST-3 + HT-3** tier/hover method decision. The candidate specification structure in Part D is a review scaffold with explicit placeholders, not a specification of record. `E2` (aggregate parent), `E2-Dark`, and `E2-Light` remain **`OPEN`**; `E1` remains **`COMPLETE-SCOPED`** (specimen identity only); `E3`–`E7` remain **`OPEN`**; `DEC-P02-01` remains **`OPEN`**; `DEC-P02-09` remains **`OWNER-APPROVED`**; `DEC-P02-10` remains **`OWNER-AUTHORIZED`** (direction only); `E8`–`E16` remain under their existing `DEC-P02-08` schedule. `D1`–`D5` are unchanged, including **`D2-a` — Dark theme only**. The `BLOCKED (do not ship)` markers in `app/globals.css:126–133` and `docs/design/tokens.json:164,178` are preserved verbatim. No production implementation, CSS, token, component, Figma, screenshot, database, migration, or deployment change is made or authorised.

---

## 0. Purpose, authority, and reading rules

### 0.1 Why this pack exists

The [E1–E7 evidence audit](phase-02-e1-e7-evidence-audit.md) §6.2 defines `E2` as:

> All required layers and states defined sufficiently for real product surfaces: base surface, rim and border, inset layers, glow, shadow, label and icon, interactive states, surface tiers and contextual usage.

The audit's acceptance criterion `AC-2` requires a **governed specification artifact** that, for every one of the three roles × seven states, declares base fill, rim/edge, inset layers, glow, shadow, label and icon colour — **mapped explicitly onto approved contract tokens** — and states, per surface tier, **which layer carries component identification**. It also requires one resolved value per hover-surface literal and an explicit statement of Light-theme scope. At the earlier audit baseline, the audit recorded `E2` as **`OPEN`** because the study's tiers were not the product's tiers, the identification-carrier rule was unstated, competing hover literals remained unresolved, no governed specification artifact existed, and the Light-theme scope statement was unresolved. Those Dark-evidence defects remain relevant to `E2-Dark`. Amendment 2 / **B-3** now resolves the scope structure by creating `E2-Dark` and `E2-Light`; it does not create a governed Light-theme specification artifact or Light evidence. A governed Light-theme specification artifact and its evidence still do not exist, so `E2-Light` remains **`OPEN`**; aggregate `E2` remains **`OPEN`** until both child tracks independently satisfy their acceptance criteria.

Under `E2-SCOPE-01` = **B-3**, `AC-2` is applied independently to each child track: `AC-2-Dark` for the `DEC-P02-02` Dark artifact and `AC-2-Light` for the Light artifact governed by `DEC-P02-01` / `E14`. Aggregate `E2` completion requires both child acceptance records. This pack records the scope decision only; it completes neither child track nor the parent.

This pack therefore does three things, and only three things:

1. **Part A** reconciles the current Dark study evidence against the current token/contract baseline, item by item, without inventing missing values.
2. **Part B** records the owner-selected resolution of the Dark-only versus two-theme scope ambiguity as **B-3**, without altering `D2-a`.
3. **Parts C and D** preserve the owner-decision record and the candidate specification structure so that the governed `E2-Dark` artifact — and, separately, the `E2-Light` artifact — can be authored after the remaining owner decisions. `E2-D-01` is recorded as the owner-selected **ST-3 + HT-3** method; `E2-D-02`…`E2-D-07` remain **OPEN** owner decisions; and Part D remains a placeholder-only candidate specification structure, not a specification of record.

This pack does **not** close `E2`, `E2-Dark`, or `E2-Light`. It is decision preparation, not the governed specification, not owner approval, and not rendered, assistive-technology, or human-perceptual evidence. The audit's position that `E2`–`E7` cannot be closed by documentation alone is preserved.

### 0.2 Evidence vocabulary

| Label | Meaning in this pack |
| --- | --- |
| `SOURCE` | Directly present in a current repository file, with a path and line/section reference. |
| `COMPUTED` | Independently re-derived for this pack from exact sRGB literals using the WCAG 2.2 relative-luminance formula (`0.04045` threshold). Arithmetic only; not a rendered measurement. |
| `CONTRACT` | Present in the current token/design-system baseline. "Contract" does not mean owner-approved Smoked Obsidian: `DEC-P02-01` re-sign remains `OPEN`. |
| `EXPLORATORY` | A study literal or behaviour. It is evidence for a decision, not an approved value. |
| `EXTERNAL` | Requires evidence that does not exist in this repository/environment (rendered captures, AT, human review). Not simulated here. |
| `OPEN` | An owner decision that is not made. No option in this pack is preselected. |

### 0.3 Mandatory sources inspected and cross-checked

| # | Current source | What this pack takes from it |
| --- | --- | --- |
| 1 | [E1–E7 evidence audit](phase-02-e1-e7-evidence-audit.md) | Aggregate `E2` requirement and `AC-2`; child-track acceptance `AC-2-Dark` / `AC-2-Light`; findings `F-2.1`–`F-2.7`; missing evidence `M-11`–`M-13`; owner decisions `O-4`, `O-5`, `O-8`; `E1` `COMPLETE-SCOPED` amendment. |
| 2 | [Smoked Obsidian · Monochrome decision brief](phase-02-dec-p02-02-smoked-obsidian-monochrome-decision-brief.md) | `D1-b`, **`D2-a`**, `D3-a`, `D4-a`, `D5-a`; `E2` parent / `E2-Dark` / `E14` (`E2-Light` coordination) ledger rows; §4.5 identification-carrier rationale; `E1`–`E16` schedule. |
| 3 | [Phase 02 owner decision pack](phase-02-owner-decision-pack.md) | Master status index; `DEC-P02-02` `OPEN` / `BLOCKED`; `DEC-P02-01` `OPEN`; `DEC-P02-09` approved; `DEC-P02-10` direction-only. |
| 4 | [Smoked Obsidian · Monochrome study](explorations/phase-02-smoked-obsidian-monochrome-study.html) | Exact exploratory tier, layer, state, role, focus-face, context, motion, and reduced-motion literals/behaviours. |
| 5 | [Premium Button Study V3](explorations/phase-02-premium-button-study.html) | Distinct, non-selected reference; its Glass / Ghost / Solid families, Light proposal, 2 px / 4 px focus geometry, and layered-surface evidence limits. Not a source of approved values. |
| 6 | [tokens.json](tokens.json) | Current palette, semantic action/state/border/text tokens, elevation, motion, geometry, and accessibility contracts; blocked Dark primary foreground. |
| 7 | [design-system.md](design-system.md) | Semantic usage, "borders before shadows", tonal Dark elevation, both-themes-first-class rule, token authority/mirror relationship, proposal-for-review status. |
| 8 | [app/globals.css](../../app/globals.css) | Implemented Light/Dark/print theme architecture; Dark primary `BLOCKED (do not ship)` marker; global 2 px / 2 px Teal focus rule; reduced-motion implementation. |
| 9 | [README.md](../../README.md) §§17.2, 17.8, 17.13–17.17 | Locked theme policy and token authority; button variants/states; theme-parity rule; one-primary-per-context and verification expectations. |

Supporting cross-check: [component-architecture.md](component-architecture.md) lines 23–27 and 47–52 (state vocabulary; Primary/Secondary/Tertiary state sets; error/success via result feedback; loading geometry). It is used as contract context, not as approval of any value.

---

## 1. Governance snapshot — statuses preserved; scope structure recorded

| Item | Current state at baseline `1d45083` | State after this pack |
| --- | --- | --- |
| `E1` | **`COMPLETE-SCOPED`** — specimen identity only, attributable to GitHub account `Tanim-Boss` (audit Amendment 1) | **Unchanged.** No accessibility or approval scope added. |
| `E2` | **`OPEN`** — aggregate parent | **`OPEN`.** B-3 defines the parent/child model; the parent completes only when both children satisfy their acceptance criteria. |
| `E2-Dark` | **`OPEN`** — child track formalised by B-3 | **`OPEN`.** Dark-theme layer specification under `DEC-P02-02`, preserving `D2-a`; no evidence completed by this pack. |
| `E2-Light` | **`OPEN`** — child track formalised by B-3 | **`OPEN`.** Light-theme layer specification under `DEC-P02-01` / `E14`; no Light values, evidence, or acceptance created. |
| `E2-SCOPE-01` | **`OPEN`** | **DECIDED — B-3** (owner-selected scope decision). No owner name, signature, approval reference, or owner-decision date supplied; none invented. |
| `E2-D-01` | **`OPEN`** | **DECIDED — ST-3 + HT-3** (owner-selected method only). A real-screen/context inventory remains a prerequisite; no final mapping, value, or evidence is approved. |
| `E2-D-02`…`E2-D-07` | **`OPEN`** | **`OPEN`.** No option selected or approved. |
| `E3`–`E7` | **`OPEN`** | **`OPEN`.** No evidence item is advanced. |
| `DEC-P02-02` | **`OPEN` / `BLOCKED`** | **`OPEN` / `BLOCKED`.** |
| `DEC-P02-01` | **`OPEN`** | **`OPEN`.** Light primary and Foundations re-sign remain separate. |
| `D1`–`D5` | `D1-b`, `D2-a`, `D3-a`, `D4-a`, `D5-a` recorded as direction/evidence-gate choices only | **Unchanged.** `D2-a` remains Dark theme only. |
| `DEC-P02-09` | **`OWNER-APPROVED`** — system preference only, no manual theme control | **Unchanged.** |
| `DEC-P02-10` | **`OWNER-AUTHORIZED`** — reference-led colour direction only | **Unchanged.** Violet/indigo remains an accent role, not the primary fill. |
| `E8`–`E16` | Scheduled under `DEC-P02-08`; not assessed here | **Unchanged.** |
| `BLOCKED (do not ship)` | `app/globals.css:126–133`; blocking descriptions at `docs/design/tokens.json:164,178` | **Byte-identical. Not removed, softened, or relocated.** |
| Production implementation | Prohibited | **None.** No CSS, token, component, Figma, screenshot, database, migration, or deployment change. |

---

# Part A — `E2-Dark` evidence reconciliation (Dark child track of aggregate `E2`)

## A.0 How to read the matrices

**Track scope.** Part A reconciles the Dark study evidence for the `E2-Dark` child track. In Part A, an unqualified `E2` refers to that Dark child-track work unless the aggregate parent is named explicitly. `E2-Light` has no study evidence in this pack and remains separately `OPEN` under `DEC-P02-01` / `E14`; nothing in Part A completes either child track or the parent.

Each row records, in order: **(1)** the current study value/behaviour, **(2)** the existing approved token/contract value where one exists, **(3)** whether they agree, **(4)** whether the value is exploratory or approved, and **(5)** the missing evidence or unresolved owner decision. "No counterpart" is a finding, not an invitation to invent a value.

The "approved token/contract" column describes the **current governed baseline** (`README.md` §17 → `tokens.json` → `design-system.md` / `component-architecture.md`). It does not mean that the Smoked Obsidian treatment is approved, and it does not re-sign `DEC-P02-01`.

## A.1 Core visual-layer matrix

| Layer | (1) Existing study value / behaviour | (2) Existing token / contract value | (3) Agree? | (4) Exploratory or approved? | (5) Missing evidence / unresolved owner decision |
| --- | --- | --- | --- | --- | --- |
| **Base surface and gradient stops** | **Primary:** opaque `linear-gradient(180deg in srgb, #303236 0%, #242629 52%, #191B1E 100%)` over `background-color: #191B1E` (study `.cta--primary`, lines 674–690; §01 value grid). **Secondary:** `#26282B 0% → #202225 54% → #191B1E 100%` (lines 695–710). **Tertiary:** flat `#191A1B` plate, no gradient (lines 714–726). No translucent face. | No Smoked Obsidian fill token. `action.primary.background` = `{color.palette.dark.teal}` (`#55B8A5`), with the Dark primary foreground **blocked**. `action.secondary.background` = `dark.surface` (`#111416`); `action.secondary.border` = `dark.border` (`#293137`); `action.tertiary.background` and `action.ghost.background` = `transparent`. | **No.** Flat teal/neutral contract versus achromatic multi-stop study fills; tertiary contract is transparent while the study uses an opaque plate. | Study values are **EXPLORATORY**. Contract values are **CONTRACT**, but the Dark primary pair is blocked and `DEC-P02-01` re-sign is open. | **E2-D-01 method decided (ST-3); E2-D-03 OPEN.** Produce the per-context map after the real-screen/context inventory; declare whether fill is an identification carrier; produce a governed layer specification. No approved gradient-stop tokens exist. |
| **Rim and border** | **Primary:** 1 px solid `#9A9DA3` rest; `#BEC0C5` hover; `#82868C` active; `#777B81` disabled, dashed (lines 674–687, 734–741, 773–780, 822–831). **Secondary:** `#8A8E94` rest; `#BEC0C5` hover; `#82868C` active; `#777B81` disabled, dashed (lines 695–708, 749–756, 786–793, 835–844). **Tertiary:** `--contrast-edge: none`, `border-color: transparent` (lines 714–726). | `border.subtle` = `dark.border` (`#293137`) — passive separators only, explicitly not sufficient alone to identify a control. `border.control` = `dark.muted` (`#8B949C`) — accessible control boundary. `action.secondary.border` = `#293137`. No per-state primary rim tokens. | **No direct mapping.** None of the study rim literals is the contract `border.control` value; the contract's accessible boundary role is not used by the study. | Study rims are **EXPLORATORY**. `border.*` values are **CONTRACT**. | **OPEN — E2-D-03 / E2-D-04.** Declare the rim a non-negotiable identification carrier or define another carrier; decide tertiary boundary scope; specify per-state rim semantics and token mapping. |
| **Inset highlight** | **Primary:** `inset 0 1px 0 rgba(247,248,248,0.18)` rest; `0.22` hover; `0.08` active; `0.10` disabled (lines 688–694, 742–748, 781–785, 822–831). **Secondary:** `0.12` rest; `0.17` hover; `0.08` active and disabled (lines 709–713, 757–761, 794–798, 835–844). **Tertiary:** none. | **No counterpart.** No inset-highlight token or component contract exists. | **N/A — no approved counterpart.** | **EXPLORATORY** only. | **OPEN — E2-D-03 / E2-D-07.** State whether this layer is required for identification or decorative, its compositing position, and its per-state values; verify the claim that it touches only the 1 px rim. |
| **Inset contour** | **Primary:** `inset 0 0 0 1px rgba(247,248,248,0.035)` rest; `0.045` hover; absent in active and disabled (lines 688–694, 742–748, 781–785, 822–831). **Secondary / tertiary:** none in any state. | **No counterpart.** No inset-contour token exists. | **N/A — no approved counterpart.** | **EXPLORATORY** only. | **OPEN — E2-D-03 / E2-D-07.** Declare its identification role and whether its removal in active/disabled is intentional and perceptible. |
| **Glow** | **Primary:** `0 0 18px rgba(247,248,248,0.045)` rest; `0 0 22px rgba(247,248,248,0.06)` hover; none active/disabled (lines 688–694, 742–748, 781–785, 822–831). **Secondary / tertiary:** none. Study §01 calls it "decorative only, never a recognition cue". | **No counterpart.** No button-glow token. The recorded Smoked Obsidian direction calls for restrained glow and layered depth but authorises no value; `DEC-P02-10` authorises colour direction only. | **N/A — no approved counterpart.** | **EXPLORATORY** only. | **OPEN — E2-D-03 / E2-D-07.** Record the decorative classification normatively so glow is never relied on for SC 1.4.11; decide whether glow belongs in the governed treatment at all. |
| **Shadow** | **Primary:** `0 12px 28px rgba(0,0,0,0.38)` rest; `0 16px 32px rgba(0,0,0,0.42)` hover; `0 1px 2px rgba(0,0,0,0.24)` active; none disabled (lines 688–694, 742–748, 781–785, 822–831). **Secondary:** `0 5px 14px rgba(0,0,0,0.28)` rest; `0 11px 22px rgba(0,0,0,0.34)` hover; `0 1px 2px rgba(0,0,0,0.24)` active; none disabled (lines 709–713, 757–761, 794–798, 835–844). **Tertiary:** `box-shadow: none`. | No button-shadow token. `elevation.principle`: "Borders before shadows … dark elevation is primarily tonal." `design-system.md` §4 reserves shadows for popovers, dialogs, and dragged objects. `elevation.shadow.popoverDark` / `dialogDark` / `dragDark` exist only for those roles. | **No.** The study gives buttons a dedicated depth shadow; the contract's elevation roles do not include buttons. | Study shadows are **EXPLORATORY**. Elevation tokens are **CONTRACT** for non-button roles. | **OPEN — E2-D-03 / E2-D-07.** Reconcile button depth with the elevation contract; declare whether shadow is decorative or an identification carrier; supply per-state token references or approved literals. |
| **Label and icon** | **Primary / secondary label:** `#F7F8F8`; **tertiary label:** `#E5E7EA`; **disabled label (all roles):** `#B9BDC3` (lines 627–650, 674–679, 695–700, 714–719, 822–852; §01 value grid). Icons/spinner/success mark use `currentColor`, so they inherit the label colour (lines 860–899). Type: 14 px / 590 / 1.32; large 16 px (lines 643–671). | `text.primary` = `dark.ink` (`#F2F4F5`); `text.onPrimary` and `action.primary.foreground` = `#F2F4F5`, the latter **blocked** at ≈2.17:1 on Teal. `action.primary.disabledForeground` = `dark.muted` (`#8B949C`). `typography.scale.button` = 14 px / 500 / 1.4. No button-icon colour token. | **No.** `#F7F8F8` ≠ `#F2F4F5` (1.037:1); `#B9BDC3` ≠ `#8B949C` (1.633:1); weight 590 ≠ 500; line-height 1.32 ≠ 1.4. `currentColor` inheritance is consistent with token-driven icon practice, but no icon token exists. | Study colours/metrics are **EXPLORATORY**. Token values are **CONTRACT**; the Dark primary foreground is blocked. | **OPEN — E2-D-07.** Map label/icon/type to approved tokens or obtain approval for new ones; verify Bangla shaping/font substitution and long-label behaviour; no icon-specific token exists. |

**Computed observation (not a pass/fail claim).** On the study's own Elevated stage `#191A1B`, the primary fill stops measure: top `#303236` **1.357:1**, mid `#242629` **1.149:1**, bottom `#191B1E` **1.010:1**. Against the study Canvas `#08090A` the same stops measure **1.552:1**, **1.314:1**, and **1.155:1**. The base fill therefore cannot be assumed to identify the control against its stage; this is the structural fact behind `E2-D-03`.

## A.2 Interaction-state matrix

### A.2.1 Primary role — seven states

| State | (1) Study value / behaviour | Layers that remain stable in the study | (2) Existing token / contract | (3) Agree? (4) Status | (5) Missing evidence / unresolved owner decision |
| --- | --- | --- | --- | --- | --- |
| **Rest / default** | Gradient `#303236 → #242629 → #191B1E`; rim `#9A9DA3`; inset highlight `0.18`; inset contour `0.035`; glow `0 0 18px …0.045`; shadow `0 12px 28px …0.38`; label `#F7F8F8` (lines 674–690). | Baseline for all other states. | Flat Teal primary (`action.primary.background`), blocked Dark foreground; no layered rest treatment. | **No.** **EXPLORATORY** versus **CONTRACT/BLOCKED**. | Governed rest-layer set and token mapping (**E2-D-01 method decided; E2-D-03/07 OPEN**). |
| **Hover** | Stops become `#34363A / #282A2D / #202225`; rim `#BEC0C5`; highlight `0.22`; contour `0.045`; shadow `0 16px 32px …0.42`; glow `0 0 22px …0.06`; `translateY(-1px)` (lines 734–748). | Label colour and gradient geometry (180° sRGB, stop positions) remain; role remains primary. | `action.secondary.hoverBackground` / `surface.hover` = `shared.elevated` (`#1B2024`) exist for neutral surfaces; **no primary hover token** exists because the Dark primary is blocked. | **No.** **EXPLORATORY**. | **OPEN — E2-D-02/03/05.** Resolve the `#282A2D` mid-stop against the hover-tier literals; declare hover identification carrier and reduced-motion cue. |
| **Active / pressed** | Stops `#1D1F22 / #17191B / #121416`; rim `#82868C`; highlight `0.08`; contour and glow removed; shadow reduced to `0 1px 2px …0.24`; `translateY(1px)` (lines 773–785). | Label colour; 1 px rim remains present (darker); gradient geometry. | No primary active/pressed token. `motion.duration.buttonPress` = `100ms`; `motion.easing.standard` = `ease-out`. Study transition is 150 ms `cubic-bezier(0.22,1,0.36,1)` plus `ease` components. | **No.** **EXPLORATORY**; motion also differs from **CONTRACT**. | **OPEN — E2-D-05.** Confirm intentional contour/glow removal and pressed-state identification; reconcile motion tokens. |
| **Disabled** | Stops `#2C2E31 / #25272A / #1E2023`; rim `#777B81` **dashed**; highlight `0.10`; contour/glow/shadow removed; label `#B9BDC3`; `cursor: not-allowed`; **no opacity filter** (lines 822–831). | 1 px border box and gradient structure remain; native `disabled` semantics. | `action.primary.disabledBackground` = `dark.surface` (`#111416`); `disabledForeground` = `dark.muted` (`#8B949C`). | **No.** **EXPLORATORY** versus **CONTRACT**. | **OPEN — E2-D-05.** Map disabled layers; retain explicit non-opacity treatment; explanatory/prerequisite behaviour belongs to `E8` under `DEC-P02-08`. |
| **Loading** | **No face/rim/shadow override.** Adds a 14 px decorative spinner (`1.5px` `currentColor` border, 800 ms linear infinite rotation), `aria-busy="true"`, and visible text (e.g. "Submitting answer…" / "উত্তর জমা হচ্ছে…") (lines 860–893, 1684–1687). | **All visual layers remain at rest values.** No fixed-width/stable-geometry rule or activation guard is declared in the study CSS/specimen. | `component-architecture.md`: loading = stable geometry, meaningful progress, duplicate-submission prevention where appropriate; Primary Button state set includes `L`. `README.md` §17.8: loading must not change width; reserve spinner slot. | **Partial behaviour, no layer values.** **EXPLORATORY**. | **OPEN — E2-D-05.** Specify fixed geometry, duplicate-activation prevention, `aria-busy`/disabled semantics, spinner reduced-motion behaviour, and whether any face change is required (none exists). |
| **Success** | **No face/rim/shadow override.** Adds a `✓` mark in a 1 px `currentColor` circle and visible outcome text (e.g. "Answer submitted" / "উত্তর জমা হয়েছে") (lines 871–899, 1692–1695). | **All visual layers remain at rest values.** | `component-architecture.md`: Primary Button `E/OK via result feedback`; success state must use text/icon, not colour alone. `state.success` tokens are Teal/Teal Tint for feedback roles, not a button-face approval. | **Partial behaviour, no layer values.** **EXPLORATORY**. | **OPEN — E2-D-05.** Decide whether success is face-stable with result feedback or requires a distinct face; specify announcement, persistence, and return behaviour. |
| **Error** | **No error-state specimen, selector, or layer semantics exist** in the study. The only case-insensitive `error` match is the JavaScript `throw new Error(...)` guard at line 2102, which is unrelated to button states. | N/A — no study baseline. | `README.md` §17.8 requires error states where relevant. `component-architecture.md` line 47 assigns Primary Button `E/OK via result feedback`, "not by permanently mutating the trigger button". `state.error` = Red/Surface/Ink for feedback roles. | **No study value to compare.** **EXTERNAL/OPEN**. | **OPEN — E2-D-05.** Owner must decide whether error is associated result feedback (no face change) or a button-level visual state. If the latter, no values exist and new design evidence is required. |

### A.2.2 Secondary role — seven states

| State | (1) Study value / behaviour | Layers that remain stable in the study | (2) Existing token / contract | (3) Agree? (4) Status | (5) Missing evidence / unresolved owner decision |
| --- | --- | --- | --- | --- | --- |
| **Rest / default** | Gradient `#26282B → #202225 (54%) → #191B1E`; rim `#8A8E94`; highlight `0.12`; shadow `0 5px 14px …0.28`; no contour or glow; label `#F7F8F8` (lines 695–713). | Baseline. | `action.secondary.background` = `dark.surface` (`#111416`); `foreground` = `dark.ink` (`#F2F4F5`); `border` = `dark.border` (`#293137`). | **No.** **EXPLORATORY** versus **CONTRACT**. | Governed secondary layer set and token mapping (**E2-D-01 method decided; E2-D-03/07 OPEN**). |
| **Hover** | Stops `#303236 / #282A2D / #222427`; rim `#BEC0C5`; highlight `0.17`; shadow `0 11px 22px …0.34`; `translateY(-1px)` (lines 749–761). | Label; gradient geometry; no contour/glow. | `action.secondary.hoverBackground` = `shared.elevated` (`#1B2024`). | **No.** **EXPLORATORY**. | **OPEN — E2-D-02/03/05.** Same hover-literal and carrier decisions as primary. |
| **Active / pressed** | Stops `#181A1D / #141619 / #101214`; rim `#82868C`; highlight `0.08`; shadow `0 1px 2px …0.24`; `translateY(1px)` (lines 786–798). | Label; 1 px rim; no contour/glow. | No secondary active token. | **No.** **EXPLORATORY**. | **OPEN — E2-D-05.** Pressed-state carrier and motion mapping. |
| **Disabled** | Stops `#242629 / #202225 / #191B1E`; rim `#777B81` dashed; highlight `0.08`; no contour/glow/shadow; label `#B9BDC3`; native disabled (lines 835–844). | Gradient structure; 1 px dashed border box. | `action.primary.disabled*` values are the only explicit disabled action tokens; there is no secondary-specific disabled token set. | **No.** **EXPLORATORY**. | **OPEN — E2-D-05/07.** Decide whether secondary disabled reuses primary disabled tokens or requires its own approved mapping. |
| **Loading** | **No layer override.** Spinner + `aria-busy="true"` + visible text ("Saving draft…" / "খসড়া সংরক্ষণ হচ্ছে…") (lines 1754–1757). | All rest layers. | Same component-architecture loading contract as primary. | **Partial behaviour, no layer values.** **EXPLORATORY**. | **OPEN — E2-D-05.** Same geometry/duplicate-prevention/AT decisions as primary. |
| **Success** | **No layer override.** `✓` + text ("Draft saved" / "খসড়া সংরক্ষিত হয়েছে") (lines 1762–1765). | All rest layers. | `component-architecture.md`: Secondary `E/OK via result feedback`. | **Partial behaviour, no layer values.** **EXPLORATORY**. | **OPEN — E2-D-05.** Same outcome-semantics decision as primary. |
| **Error** | **No error state exists** in the study. | N/A. | Same as primary: error via associated result feedback is the documented component contract. | **No study value.** **EXTERNAL/OPEN**. | **OPEN — E2-D-05.** Same error-scope decision as primary. |

### A.2.3 Tertiary role — seven states

| State | (1) Study value / behaviour | Layers that remain stable in the study | (2) Existing token / contract | (3) Agree? (4) Status | (5) Missing evidence / unresolved owner decision |
| --- | --- | --- | --- | --- | --- |
| **Rest / default** | Flat plate `#191A1B`; transparent border; `box-shadow: none`; label `#E5E7EA`; **1 px `currentColor` underline, 5 px offset** (lines 714–727). | Baseline. | `action.tertiary.background` = `transparent`; `foreground` = `dark.ink` (`#F2F4F5`); `hoverBackground` = `shared.elevated`. `design-system.md`: body links use Ink underline and Teal hover, but a tertiary button is not a body link. | **Partial concept only.** Low emphasis agrees; opaque plate and exact label do not. **EXPLORATORY**. | **OPEN — E2-D-04.** Record text-plus-underline affordance and whether it is outside boundary-contrast scope; reconcile plate with transparent token. |
| **Hover** | Plate and all three stops become `#27292C`; label `#F7F8F8`; underline thickens to **2 px**; `translateY(-1px)` (lines 762–770). | Transparent border; no shadow; underline remains `currentColor`. | `action.tertiary.hoverBackground` = `shared.elevated` (`#1B2024`). | **No.** **EXPLORATORY**. | **OPEN — E2-D-02/04/05.** Resolve `#27292C`; decide whether hover plate is a boundary or decorative; reduced-motion cue. |
| **Active / pressed** | Plate `#111315`; label `#F7F8F8`; underline 2 px; `translateY(1px)`; `box-shadow: none` (lines 799–808). | Transparent border; underline. | No tertiary active token. | **No.** **EXPLORATORY**. | **OPEN — E2-D-04/05.** Pressed affordance and boundary scope. |
| **Disabled** | Plate returns to `#191A1B`; label `#B9BDC3`; **dashed 2 px underline**; native disabled; no shadow (lines 848–856). | Transparent border; underline affordance. | No tertiary disabled token; generic disabled action tokens exist only under `action.primary.*`. | **No.** **EXPLORATORY**. | **OPEN — E2-D-04/05/07.** Disabled tertiary token mapping and non-colour affordance. |
| **Loading** | **No layer override.** Spinner + `aria-busy="true"` + visible text ("Opening report…" / "প্রতিবেদন খোলা হচ্ছে…") (lines 1824–1827). | Rest plate, underline, and label colour. | Same loading contract; spinner uses `currentColor`. | **Partial behaviour, no layer values.** **EXPLORATORY**. | **OPEN — E2-D-05.** Same geometry/duplicate-prevention/AT decisions. |
| **Success** | **No layer override.** `✓` + text ("Report ready" / "প্রতিবেদন প্রস্তুত") (lines 1832–1835). | Rest layers. | `component-architecture.md`: Tertiary state set is `D/H/F/A/X/L`; it does **not** list `E/OK` for the tertiary trigger. | **Unclear / partial.** **EXPLORATORY**. | **OPEN — E2-D-05.** Decide whether tertiary success belongs on the trigger at all or must be external feedback. |
| **Error** | **No error state exists** in the study. | N/A. | Tertiary state set excludes `E/OK`; feedback components own error semantics. | **No study value.** **EXTERNAL/OPEN**. | **OPEN — E2-D-05.** Confirm error is external to the tertiary trigger. |

### A.2.4 State-layer stability summary (derived from the study, not approved)

| State | Face / gradient | Rim / border | Inset highlight / contour | Glow / exterior shadow | Label / icon | Position | Semantics / content |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Rest | Baseline | Baseline | Baseline | Baseline | Baseline | `none` | Native button |
| Hover | **Changes** | **Changes** | **Changes** | **Changes** | Stable | `translateY(-1px)` | Native button |
| Active | **Changes** | **Changes** | Highlight changes; contour removed (primary) | Glow removed (primary); shadow reduced | Stable | `translateY(1px)` | Native button |
| Disabled | **Changes** | **Changes + dashed** | Highlight changes; contour removed | Removed | **Changes** | `none` | Native `disabled`, `not-allowed` cursor |
| Loading | **Stable** | **Stable** | **Stable** | **Stable** | Text changes; decorative spinner added | Stable | `aria-busy="true"`; activation guard **unspecified** |
| Success | **Stable** | **Stable** | **Stable** | **Stable** | Text changes; `✓` added | Stable | Announcement/persistence **unspecified** |
| Error | **No study state** | **No study state** | **No study state** | **No study state** | **No study state** | **No study state** | Owner decision required |
| Focus-visible | **Stable** | **Stable** | **Stable** | **Stable** | Stable | Stable | `outline` only; see A.6 |

## A.3 Primary / secondary / tertiary hierarchy matrix

| Role | (1) Study usage and differentiation | (2) Existing token / contract | (3) Agree? (4) Status | (5) Missing evidence / unresolved owner decision |
| --- | --- | --- | --- | --- |
| **Primary** | High-priority actions: begin practice, submit an answer, publish a reviewed set. Brightest achromatic gradient, strongest rim, glow and deepest shadow (study §02–§03). `D3-a` retires Solid Accent as the primary family for Submit Answer and Publish Question. | `action.primary.*`: Teal fill / Ink foreground, **blocked**; one primary per decision context (`design-system.md` §2; `component-architecture.md` line 47). | **No.** Treatment family differs. **EXPLORATORY** direction only; `D3-a` is a recorded hierarchy choice, not a layer approval. | **OPEN — E2-D-03/05/07.** Role separation, identification, state semantics, and governed values. Grayscale/product-context hierarchy evidence is `E5` (`EXTERNAL`). |
| **Secondary** | "A lower, quieter face than the primary CTA" (line 1717): dimmer gradient and rim, smaller shadow, no glow/contour. Used for Save Draft alongside the primary publish action. | `action.secondary.*`: `dark.surface` fill, `dark.ink` label, `dark.border` border, `shared.elevated` hover. | **No.** **EXPLORATORY** versus **CONTRACT**. | **E2-D-01 method decided (ST-3); E2-D-03/07 OPEN.** Role separation is not yet evidenced in a real hierarchy; see computed separations below. |
| **Tertiary** | Low-priority text action ("View report") with persistent underline, transparent border, no shadow; hover adds an opaque plate and 2 px underline (lines 714–731, 1784–1795). | `action.tertiary.*`: transparent background, `dark.ink` label, `shared.elevated` hover. Also a distinct `action.ghost.*` role exists in tokens; the study has no Ghost specimen. | **Partial concept only.** **EXPLORATORY**. | **OPEN — E2-D-04.** Boundary exemption/underline scope; token mapping; do not silently merge Tertiary and Ghost roles. |

**Computed role/state separations (independently re-derived; not conformance results):**

| Comparison | Ratio | Why it matters to E2 |
| --- | --- | --- |
| Primary top `#303236` vs secondary top `#26282B` | **1.151:1** | Fill alone barely separates the two principal roles. |
| Primary rim `#9A9DA3` vs secondary rim `#8A8E94` | **1.211:1** | Rim alone also provides little role separation. |
| Primary bottom `#191B1E` vs secondary bottom `#191B1E` | **1.000:1** | The two roles share an identical bottom-stop literal. |
| Primary rest top `#303236` vs primary disabled top `#2C2E31` | **1.060:1** | Disabled/enabled face separation is minimal; rim (1.566:1), dashed style, and label carry more of the distinction. |
| Primary rest top `#303236` vs primary hover top `#34363A` | **1.061:1** | Hover recognition leans on rim change and 1 px translation; translation disappears under reduced motion. |
| Primary rest top `#303236` vs primary active top `#1D1F22` | **1.286:1** | Pressed has a larger face change than hover, but still requires non-colour cues. |
| Tertiary rest/hover plate vs its `#191A1B` stage | **1.000:1** rest; **1.195:1** hover; **1.068:1** active | The tertiary role cannot rely on its plate as a boundary. |

These are separation figures, not SC 1.4.11 conformance figures. They show why the specification must name the identification carrier per role/tier/state rather than assuming the fill provides it.

## A.4 Surface-tier mapping matrix

| Study tier (study §01, lines 1477–1489) | Study value | (2) Approved contract tier | Contract value | (3) Agreement / `COMPUTED` delta | (4) Status | (5) Missing evidence / unresolved owner decision |
| --- | --- | --- | --- | --- | --- | --- |
| Canvas | `#08090A` | `color.palette.dark.canvas` / `background.canvas` | `#090B0D` | **Different literals; 1.011:1.** Same nominal role. | Study tier **EXPLORATORY**; token **CONTRACT**. | **E2-D-01 = ST-3 (owner-selected); O-4 method authorised, M-11 mapping/evidence OPEN.** Produce the per-context mapping after the real-screen/context inventory; recompute every dependent ratio against the real tier. |
| Surface | `#0F1011` | `color.palette.dark.surface` / `background.surface` / `surface.default` | `#111416` | **Different literals; 1.030:1.** Same nominal role. | Study **EXPLORATORY**; token **CONTRACT**. | **E2-D-01 = ST-3 (owner-selected).** Same as above. |
| Elevated · CTA stage | `#191A1B` | `color.palette.shared.elevated` / `background.elevated` | `#1B2024` | **Different literals; 1.061:1.** Same nominal role. | Study **EXPLORATORY**; token **CONTRACT**. | **E2-D-01 = ST-3 (owner-selected).** Same as above. Note `shared.elevated` is also the Dark `surface.hover`; under HT-3 it remains a state alias, not a distinct hover tier. |
| Hover surface tier | `#28282C` | **No approved counterpart.** Dark `surface.hover` resolves to `shared.elevated` (`#1B2024`), not to a fourth tier. | — | **No mapping exists.** | Study **EXPLORATORY**; **no approved fourth tier**. | **E2-D-01 = HT-3 (owner-selected); E2-D-02 OPEN.** Hover is a component state on its approved host surface, not a fourth tier. The study literals remain unresolved under E2-D-02. |

**Consequence recorded by the audit (`F-2.1`):** three study tiers differ from the contract and the fourth has no counterpart. All study edge/focus tables are therefore computed against non-product surfaces. The deltas are small (≤1.061:1), but "likely small" is not evidence; `E4` and `E7` cannot be accepted until the ST-3 per-context mapping is produced from the real-screen/context inventory and the measurements are repeated against real tiers. The method decision alone does not satisfy this requirement.

## A.5 Contextual-usage matrix

| Context | (1) Existing study behaviour | (2) Existing contract / requirement | (3) Agreement and (4) status | (5) Missing evidence / unresolved owner decision |
| --- | --- | --- | --- | --- |
| Student · study | "Chapter practice" card; primary "Start chapter practice" on a controlled dark stage (lines 1600–1605). | One primary action per decision context; both themes must be reviewed (`design-system.md` §§1–3; `README.md` §17.13). | Context intent agrees; no real screen. **EXPLORATORY**. | **OPEN — E2-D-07.** Map the treatment to actual student surfaces and adjacent content; Light and real-layout evidence remain absent. |
| Exam · response | "Answer submission" card; primary "Submit answer"; loading/success specimens use visible text and `aria-busy` (lines 1606–1611, 1684–1695). | Examination mode prioritises readability; no decorative motion; loading must preserve width and prevent duplicate submission; no correctness feedback in an active exam (`component-architecture.md`; `README.md` §§17.7.5, 17.8). | Intent agrees; behaviour is specimen-only. **EXPLORATORY**. | **OPEN — E2-D-05.** Submission/duplicate-prevention/announcement semantics and exam-context motion rules require specification and later `E8`–`E10` verification. |
| Staff · authoring | "Question-set publishing" card pairs a secondary Save Draft with primary Publish (lines 1612–1618). | Primary/secondary hierarchy; destructive/publish prerequisites explained; admin surfaces use quiet borders and both themes (`design-system.md` §§1–2). | Pairing intent agrees; no real admin layout. **EXPLORATORY**. | **OPEN — E2-D-07.** Real admin context, adjacent tables/dividers, disabled-prerequisite explanation, and role separation remain unverified (`E4`/`E5`). |
| Language and wrapping | English and Bangla short labels plus long stress labels at 44 px and 56 px minimum heights; `overflow-wrap: anywhere` (lines 1844–1883). | Bengali line-height ≥1.75, scoped Bengali font, no justification; 44 × 44 px targets; mobile inputs ≥16 px (`tokens.json` typography/accessibility; `typography.md`). | Coverage intent agrees. Study CTA line-height is 1.32 and no `@font-face`/webfont is declared; Bangla renders through system fallback. **EXPLORATORY**. | **OPEN — E2-D-07.** Reconcile CTA metrics with Bengali line-height rules; obtain shaping/font-substitution evidence (`E3`, `X-8`). |
| Tiered contrast stage | Four opaque stages with per-tier edge/focus arithmetic (lines 1477–1489, 1920–1960). | Real product tiers are `dark.canvas` / `dark.surface` / `shared.elevated`; `surface.hover` is not a fourth tier (A.4). | **No.** **EXPLORATORY** tiers. | **E2-D-01 = ST-3 + HT-3 (owner-selected).** Recompute against the inventoried real host tiers before any contextual measurement. |
| Motion and reduced motion | 150 ms transform/background/border/shadow transitions; 800 ms spinner; `@media (prefers-reduced-motion: reduce)` removes transforms and spinner rotation while keeping text (lines 655–659, 860–893, 1368–1395). | `motion.duration.hover` = 120 ms; `buttonPress` = 100 ms; `easing.standard` = `ease-out`; reduced motion removes transforms/autoplay and never animates the exam timer. | **No exact mapping.** **EXPLORATORY** versus **CONTRACT**. | **OPEN — E2-D-05/07.** Map durations/easings or obtain approved exceptions; verify state recognition with reduced motion (`E5`, `E10`). |
| Print / local dark surfaces | Study's print block sets `color-scheme: light` and exact print colour adjustment on selected containers (lines 1400–1418); it does not specify a Light button or a complete print button treatment. AI Tutor local-dark context is not exercised. | Print is theme-independent ink-on-paper Light (`DEC-P02-09`); AI Tutor may use a local dark surface in either global theme (`design-system.md` §3). | **Not covered for the button.** **EXPLORATORY/EXTERNAL**. | **OPEN — E2-D-07.** `E2-SCOPE-01` = B-3 is decided; assign print/local-dark button treatment to `E2-Dark` and/or `E2-Light` as applicable, or separately track it (`E13`/`E14`). |
| Real product surfaces | Three controlled workflow cards and a state matrix; no production screen, sticky header, translucent panel, table, or adjacent divider. | `E2` requires sufficiency for **real product surfaces**; `E4`/`E5`/`E7` require real-layout/context evidence. | **No.** **EXTERNAL**. | **OPEN — E2-D-07.** Produce a context inventory and later rendered evidence at 320/390/768/1024/1440 px, 200% zoom, Light and Dark as applicable. |

## A.6 Focus-state face semantics (`E2-Dark` only; ring geometry and colour belong to E7)

| Aspect | (1) Existing study behaviour | (2) Existing token / contract | (3) Agreement and (4) status | (5) Missing evidence / unresolved owner decision |
| --- | --- | --- | --- | --- |
| **Button face on focus** | `:focus-visible` / `.state-focus` sets only `z-index: 2`, `outline: 2px solid #D8DADE`, and `outline-offset: 3px` (lines 811–819). It does **not** alter gradient, rim, insets, glow, shadow, label, or transform. The §01 overlay ledger explicitly groups "Default / Focus / Loading / Success" under the same face values. | No focus-face token. `accessibility.focus` = 2 px outline, 2 px offset, `semantic.border.focus`; `app/globals.css:250–256` implements 2 px / 2 px Teal with 2 px radius. | **Face semantics agree with a ring-only model; ring geometry/colour do not match** (3 px vs 2 px offset; `#D8DADE` vs Teal). Those differences are **E7**, not decided here. Study **EXPLORATORY**; focus tokens **CONTRACT**. | **OPEN — E2-D-06 (F-2.6).** Owner must state whether focus changes the face, the ring only, or both. The study behaviour is ring-only, but it is not owner-approved. Because the face can approach 1.010:1 against its stage, the specification must not imply that the face supplies focus identification. |

## A.7 What Part A establishes

1. The study contains a genuinely complete **candidate Dark literal set** for the three roles and for rest/hover/active/disabled/loading/success, plus a ring-only focus behaviour. It contains **no error-state treatment** and **no Light-theme treatment**.
2. **No Smoked Obsidian layer is approved.** The only approved/contract values are the existing flat action, border, text, elevation, motion, and focus tokens; the Dark primary action itself remains blocked.
3. The study's four tiers do not equal the product's tiers, and the fourth has no approved counterpart. All dependent arithmetic must therefore be re-based after the **E2-D-01** ST-3 per-context mapping is produced from the real-screen/context inventory; the method decision alone does not re-base it.
4. The base fill is not a dependable identification carrier on the study's own stages. The specification must name the carrier per role/tier/state (**E2-D-03**), including the tertiary role's text-plus-underline model (**E2-D-04**).
5. The study is not a governed specification artifact. A token-referenced, owner-decided artifact is still required (**E2-D-07 / M-13 / O-8**).

---

# Part B — Resolve the Dark / Light scope ambiguity for owner review

## B.1 The ambiguity, stated without resolving it

Current sources pull in different directions:

| Source | Exact position | Consequence for E2 |
| --- | --- | --- |
| **`D2-a`** (Smoked Obsidian brief §9, line 335; owner decision pack `DEC-P02-02` record) | "**Dark theme only; the Light primary button stays a separate open item under `DEC-P02-01`**." | `E2` for `DEC-P02-02` may be scoped to Dark, provided Light remains separately tracked. `D2-a` is preserved and is **not reopened** by this pack. |
| **`E14`** (Smoked Obsidian brief §8.2, line 313) | "Light-theme counterpart — Owner decision on the Light primary button under the revised direction … Owner decision + `DEC-P02-01` re-sign — **Unresolved**." | Light has its own evidence item and authority path; it is not silently part of the Dark direction. |
| **Audit `F-2.5` / `AC-2`** (evidence audit §6.2 and §10) | The study is `color-scheme: dark` only; the product ships both themes; "**E2 therefore cannot be complete for a two-theme product**, regardless of study quality." `AC-2` nevertheless requires "an explicit statement of light-theme scope". | A Dark-only artifact may be complete **for `DEC-P02-02`** only if the Light scope is explicitly stated and separately governed; otherwise `E2` remains product-incomplete. |
| **Product theme contract** (`README.md` §§17.2, 17.13; `design-system.md` §3; `app/globals.css`) | Light and Dark are both first-class; every screen, component, state, and surface is reviewed in both; theme is selected only by `prefers-color-scheme`. | A Dark-only E2 cannot be represented as product-wide button completion. |
| **Study guardrail** (study hero, lines 1451–1455) | "One dark action candidate. This specimen is not a product-wide dark-only decision." | The study itself disclaims product-wide scope; it cannot be used to imply Light coverage. |

The ambiguity is therefore **not** whether `D2-a` means Dark only — it does. The ambiguity is what "E2 complete" is allowed to mean for a decision that is deliberately Dark-only inside a two-theme product.

**Reading note after B-3.** In the historical table above, "E2 for `DEC-P02-02`" now maps to the `E2-Dark` child track, and "product-complete E2" maps to aggregate parent `E2`. The quoted findings are preserved as the pre-decision record; the operative parent/child model is the one recorded in §B.3.

## B.2 What each scope must cover

| Scope | What the track must contain | What remains separately tracked |
| --- | --- | --- |
| **`E2-Dark` — `DEC-P02-02` child track (selected by B-3)** | All three roles × seven states; every visual layer and compositing order; Dark surface-tier mapping onto `dark.canvas` / `dark.surface` / `shared.elevated`; the hover-tier decision; identification carrier per tier/state; tertiary scope; label/icon treatment; contextual/responsive usage; motion/reduced motion; token references versus study-only literals; evidence/verification requirements; an explicit `E2-Light` scope cross-reference. | `E2-Light` Light primary layer specification and owner decision under `DEC-P02-01` / `E14`; Light token mapping and re-sign; Light rendered evidence. Also `E3`–`E7` rendered/AT/perceptual evidence and `E8`–`E16` schedule. |
| **Aggregate `E2` — product-complete parent (B-3)** | Everything in **both** child tracks: the complete `E2-Dark` specification and acceptance record **plus** the complete `E2-Light` specification and acceptance record, each with its own tier mapping, state/role matrices, identification rules, and verification. | Any Light values still requiring `DEC-P02-01` re-sign; implementation remains blocked until all applicable gates close. Parent completion cannot be inferred from either child alone. |
| **Split-scope model — selected (`E2-SCOPE-01` = B-3)** | `E2-Dark` closes only the `DEC-P02-02` Dark treatment; `E2-Light` is a separately identified requirement under `DEC-P02-01` / `E14`; each has its own artifact, status, acceptance record, and closure record; aggregate `E2` completes only when both children complete. | Cross-reference and naming governance; no implication that one track closes the other; parent completion requires both child acceptance records. |

## B.3 Owner decision item — `E2-SCOPE-01` — **DECIDED: B-3 (owner-selected scope decision)**

**Question for the owner:** For `DEC-P02-02`, may `E2` be marked complete on a Dark-only layer specification with an explicit Light cross-reference, or must `E2` remain open until the Light primary treatment is also specified?

| Option | What it means | Trade-offs |
| --- | --- | --- |
| **B-1 — Decision-scoped Dark closure** | `E2` can close for `DEC-P02-02` when the Dark artifact is complete and explicitly states that Light is out of scope and governed by `DEC-P02-01` / `E14`. | Preserves `D2-a` and the separation the owner chose; allows the Dark evidence programme to proceed on its own merits. **Risk:** conflicts with the audit's literal statement that E2 cannot be complete for a two-theme product unless `AC-2`/the E2 ledger is clarified; a reader could mistake Dark E2 closure for product button completion. |
| **B-2 — Two-theme E2 closure** | `E2` remains open until the Light primary treatment is also specified and mapped; `DEC-P02-02` remains blocked until then. | Satisfies the strict product-completeness reading and the README theme-parity rule. **Risk:** makes a deliberately Dark-only decision dependent on `DEC-P02-01` / `E14`, which `D2-a` separated; may be perceived as re-scoping through the evidence gate rather than by owner direction, although it does not alter `D2-a` itself. |
| **B-3 — Formal split into `E2-Dark` and `E2-Light` — SELECTED** | `E2` is the aggregate parent. `E2-Dark` is the `DEC-P02-02` requirement; `E2-Light` is created under `DEC-P02-01` / `E14`; each has a separate artifact, status, acceptance record, and closure record. | Makes the two authorities explicit and prevents accidental product-wide claims; preserves `D2-a`. **Cost:** requires new identifiers, ledger amendments, and cross-references in the audit, brief, and owner pack; more governance overhead for a single treatment. |

**Owner record — `E2-SCOPE-01` = B-3 (owner-selected scope decision):**

- **Selected option:** **B-3 — Formal split into `E2-Dark` and `E2-Light`.**
- **Decision:** `E2` becomes the **aggregate parent evidence item**. `E2-Dark` covers the Dark-theme layer specification and preserves the existing owner-approved **`D2-a`** scope under `DEC-P02-02`. `E2-Light` covers the Light-theme layer specification and remains coordinated with **`DEC-P02-01` / `E14`**.
- **Independent tracking:** `E2-Dark` and `E2-Light` are independently tracked child evidence items. Each child has its own `OPEN` / evidence-complete status and acceptance record. The parent `E2` cannot be marked complete until **both** child tracks satisfy their respective acceptance criteria. Completing `E2-Dark` alone does **not** imply Light-theme completion, and defining a child's scope does **not** complete that child.
- **Owner attribution:** this is recorded as an **owner-selected scope decision** supplied for this change. No owner name, signature, approval reference, or owner-decision date was supplied; none is invented here.
- **Effect on evidence:** none. `E2`, `E2-Dark`, and `E2-Light` remain **`OPEN`**; `E2-D-01` records the owner-selected **ST-3 + HT-3** method only; `E2-D-02`…`E2-D-07` option decisions remain **OPEN**.

**Resolution of the former ambiguity.** The closure criterion is now determinate: `E2-Dark` may close only on its own Dark evidence and acceptance record, `E2-Light` only on its own Light evidence and acceptance record, and aggregate `E2` only when both children are complete. `M-12` ("Light-theme layer specification … E2 via E14") is owned by `E2-Light` under `DEC-P02-01` / `E14`; it is not a hidden `E2-Dark` requirement, and it is not silently discharged by any `DEC-P02-02` artifact.

## B.4 Cross-reference / governance clarification applied

`E2-SCOPE-01` = **B-3** is recorded in §B.3. The following clarification is applied by this authorised documentation change:

> **E2 theme-scope clarification (`E2-SCOPE-01` = B-3, owner-selected scope decision):** `E2` is the aggregate parent evidence item. `E2-Dark` is the `DEC-P02-02` Dark-theme layer-specification child track and preserves `D2-a`: the Smoked Obsidian direction for `DEC-P02-02` remains Dark theme only. `E2-Light` is the Light-theme layer-specification child track and remains coordinated with `DEC-P02-01` / `E14`. The two child tracks have independent evidence, review, and completion records. Aggregate `E2` completes only when both children satisfy their respective acceptance criteria; completing `E2-Dark` does not imply Light-theme completion, and scope definition alone completes neither child. No `E2` status, artifact, or approval in `DEC-P02-02` constitutes approval of a Light treatment. `DEC-P02-02` remains `OPEN` / `BLOCKED` until its own gates close.

Applied cross-reference locations:

1. `docs/design/phase-02-e1-e7-evidence-audit.md` — E2 parent row plus `E2-Dark` / `E2-Light` child rows in §5; `F-2.5`; `M-12`; and `AC-2` (split into `AC-2-Dark` / `AC-2-Light` with the aggregate parent rule).
2. `docs/design/phase-02-dec-p02-02-smoked-obsidian-monochrome-decision-brief.md` — §8.1 conditions, §8.2 E2/E14 rows, and §9 scope note.
3. `docs/design/phase-02-owner-decision-pack.md` — `DEC-P02-02` record, sign-off template, and revision history.
4. The future governed `E2-Dark` specification artifact — scope/authority section (Part D.2); the future `E2-Light` artifact is separately governed under `DEC-P02-01` / `E14`.

---

# Part C — Exact unresolved specification decisions

## C.0 Open-decision register

| ID | Decision | Audit / evidence link | Status |
| --- | --- | --- | --- |
| `E2-D-01` | Surface-tier mapping, including the non-existent fourth/hover tier | `F-2.1`, `O-4`, `M-11` | **DECIDED — ST-3 + HT-3** (owner-selected method; real-screen/context inventory prerequisite) |
| `E2-D-02` | Competing hover literals `#28282C` / `#27292C` / `#282A2D` | `F-2.3` | **OPEN** |
| `E2-D-03` | Identification carrier when the base gradient has little stage contrast | `F-2.2`, `F-4.1`, `AC-4(c)` | **OPEN** |
| `E2-D-04` | Tertiary role: text + underline affordance and boundary-contrast scope | `F-2.4`, `F-4.2`, `O-5`, `AC-4(d)` | **OPEN** |
| `E2-D-05` | State semantics: what changes, what stays stable, and where outcomes live | A.2; `E5`, `E8`–`E10` | **OPEN** |
| `E2-D-06` | Focus face semantics (ring geometry/colour reserved to E7) | `F-2.6` | **OPEN** |
| `E2-D-07` | Governed specification authority and artifact contents | `F-2.7`, `O-8`, `M-13` | **OPEN** |
| `E2-SCOPE-01` | Aggregate `E2` parent/child split (`E2-Dark` / `E2-Light`) | `F-2.5`, `M-12`, `E14`, `D2-a` | **DECIDED — B-3** (owner-selected scope decision) |

`E2-SCOPE-01` is a scope decision only. `E2-D-01` is a method decision only. Neither selects a design value nor completes an evidence item: `E2`, `E2-Dark`, and `E2-Light` remain **OPEN**; `E2-D-01` records owner-selected **ST-3 + HT-3**; and `E2-D-02`…`E2-D-07` remain **OPEN** with no option preselected. `E2-D-01`'s owner-selected **ST-3 + HT-3** method is recorded in C.1; no option is preselected for `E2-D-02`…`E2-D-07`. Existing evidence and governance constraints remain unchanged. An option is identified as invalid only where the current evidence makes it objectively impossible to satisfy `AC-2`; that is a constraint, not owner approval.

## C.1 `E2-D-01` — Surface tiers — **DECIDED: ST-3 + HT-3 (owner-selected method)**

**Decision recorded.** Map the study's four tiers to approved product tiers, or identify where no approved counterpart exists, and decide the status of the fourth "hover surface tier". The owner selected **ST-3 + HT-3**; the option tables below are preserved as the alternatives of record.

**Evidence.** A.4. Three study tiers differ from the contract (`#08090A` vs `#090B0D`; `#0F1011` vs `#111416`; `#191A1B` vs `#1B2024`), and `#28282C` has no approved counterpart. Dark `surface.hover` already resolves to `shared.elevated` (`#1B2024`), so a distinct hover tier cannot be assumed. `AC-2` fails if any tier in the specification has no contract counterpart.

**Options.**

| Option | Description | Trade-offs |
| --- | --- | --- |
| **ST-1 — Map to existing contract tiers** | Canvas → `dark.canvas`; Surface → `dark.surface`; Elevated/CTA stage → `shared.elevated`; resolve the hover tier through HT-1/HT-2/HT-3 below. | Preserves the token system and avoids new palette values. Changes the study's appearance slightly and invalidates the current study-tier ratio tables until they are recomputed. |
| **ST-2 — Promote study literals to candidate tokens** | Seek approval for `#08090A`, `#0F1011`, `#191A1B`, and a hover tier as new product values, with the required `DEC-P02-01`/token governance. | Preserves the study's measured relationships. Adds near-duplicate tiers alongside existing tokens, conflicts with the current "do not add a new hue, shade, tint" discipline, and requires Foundations-level approval rather than an `E2-Dark`-only decision. |
| **ST-3 — Role-based mapping per real layout** | Map each study stage to the semantic role it actually occupies in a product screen (for example, a CTA stage may be `background.surface` in one layout and `background.elevated` in another), and publish a per-context tier table. | Most faithful to real compositing and adjacent content; handles the AI Tutor local-dark surface explicitly. Requires a real-screen inventory and more evidence; cannot be completed from the controlled study alone. |

**Hover-tier sub-options (required under ST-1; relevant to ST-2/ST-3).**

| Option | Description | Trade-offs |
| --- | --- | --- |
| **HT-1 — Use existing `surface.hover`** | Treat the study's hover tier as `shared.elevated` (`#1B2024`). | No new token; but it is not the study's `#28282C`, and it collapses the fourth tier into Elevated. All hover-tier ratios must be recomputed. |
| **HT-2 — Create a distinct approved hover-surface token** | Keep a fourth tier and obtain approval for its value; the value is **not selected here** and links to `E2-D-02`. | Preserves a distinct hover stage; requires new-token approval and a clear semantic difference from `shared.elevated`. |
| **HT-3 — Remove the fourth-tier concept — OWNER-SELECTED** | Specify hover only as a component state on the three approved surface tiers; do not treat "hover tier" as a product surface. | Simplifies the tier model and matches the actual token architecture; requires restating the study's four-tier edge/focus tables and deciding which stage a hovered button sits on. |

**Consequence of leaving the mapping/evidence unresolved.** The method decision does not itself satisfy `AC-2`. Until the ST-3 per-context mapping is produced from the real-screen/context inventory and the remaining decisions are resolved, `AC-2` cannot pass, every boundary/focus ratio remains computed against non-product surfaces, and `E4`/`E7` cannot obtain meaningful rendered evidence. `M-11` remains open until that mapping and evidence exist.

**Owner record — `E2-D-01` = ST-3 + HT-3 (owner-selected method decision):**

- **Selected surface option:** **ST-3 — Role-based mapping per real layout**, supported by a real-screen/context inventory. The mapping must follow actual layout semantics, not arbitrary color-step assumptions.
- **Selected hover option:** **HT-3 — Remove the fourth-tier concept**; hover is a component interaction state on its approved host surface, not an independently promoted surface tier.
- **Owner attribution:** recorded from the owner's explicit instruction in the current conversation. No owner name, signature, approval reference, or owner-decision date was supplied; none is invented. Recorded 2026-12-03.
- **Prerequisites and limits:** the real-screen/context inventory is **not complete** and remains a prerequisite to final mapping and evidence measurement. No screen finding is invented. `E2-D-02` remains **OPEN** and separate: HT-3 does not resolve its hover-adjacent study literals or approve a hover token value. No token value, CSS, component, implementation, accessibility evidence, or production change is approved.
- **Effect on evidence:** none. `E2`, `E2-Dark`, and `E2-Light` remain **`OPEN`**; `E2-D-02`…`E2-D-07` remain **OPEN**; `AC-2-Dark` and `M-11` are not satisfied by the method decision alone.

## C.2 `E2-D-02` — Hover-tier literals — **OPEN**

**Decision required.** Resolve the competing literals `#28282C`, `#27292C`, and `#282A2D` into one governed value or into explicitly named, role-distinct values. `E2-D-01` = **HT-3** does not resolve this decision: the study literals remain unresolved, no hover token value is approved, and `E2-D-02` remains **OPEN**.

**Evidence (`SOURCE`).**

| Literal | Current uses in the study | Role in the study |
| --- | --- | --- |
| `#28282C` | `:root --hover-surface` (line 15); surface swatch (line 1484); edge-table header (line 1937); `surfaceTiers` script (line 2092) | Declared canonical "hover surface tier". |
| `#27292C` | Tertiary hover stops (lines 765–767); overlay ledger "Tertiary · Hover" (line 1560) | Opaque tertiary hover plate. |
| `#282A2D` | Primary hover mid-stop (line 737); secondary hover mid-stop (line 752); masthead border (line 92) | Gradient mid-stop and an unrelated chrome border. |

`COMPUTED`: `#28282C` vs `#27292C` = **1.007:1**; `#28282C` vs `#282A2D` = **1.020:1**; `#27292C` vs `#282A2D` = **1.014:1**. This is not a contrast failure; it is a specification-integrity failure. `AC-2` explicitly requires one resolved value per hover-surface literal.

**Options.**

| Option | Description | Trade-offs |
| --- | --- | --- |
| **HL-1 — Consolidate to the declared canonical value** | Use `#28282C` for the hover tier, tertiary hover plate, and both gradient mid-stops; treat the masthead border as separate chrome. | One value, simplest token story. Changes the tertiary plate and gradient stops slightly and still requires an approved token counterpart under `E2-D-01`. |
| **HL-2 — Preserve role-distinct values with distinct names** | Keep `#28282C` as the surface tier, `#27292C` as the tertiary hover plate, and `#282A2D` as a gradient stop; give each a unique semantic name and document that they are intentionally different. | Preserves the study exactly and avoids false consolidation. Creates three near-identical values that are difficult to govern and easy to drift; each still needs token approval. |
| **HL-3 — Defer literals to the tier decision** | Do not select any literal now. Resolve `E2-D-01` first, then express hover surfaces/stops as references to the resulting approved tokens. | Avoids premature value selection and keeps one source of truth. Leaves the study's internal inconsistency documented but unresolved until the tier decision; `AC-2` remains blocked in the interim. |

**Consequence of leaving it unresolved.** A consumer cannot know which value is "the hover surface", the tertiary plate, or a gradient stop. The specification fails `AC-2`'s explicit no-ambiguity requirement and tokenisation would hard-code an accidental discrepancy.

**Owner record (OPEN):** selected option `________`; owner/date/reference `________________`.

## C.3 `E2-D-03` — Identification carrier — **OPEN**

**Decision required.** Specify which layer or layers carry component identification when the base gradient has little contrast against its stage, per surface tier and per state.

**Evidence.** A.1 and A.3. The primary bottom stop is **1.010:1** against the study Elevated stage; the top is **1.357:1**. By contrast, the candidate rims are comfortably above 3:1 on every study tier, including the narrowest enabled case (`#82868C` on the hover tier = **4.012:1**). The decision brief §4.5 states the structural principle for V3 — "component identification rests on the rim/edge layers, not on the base fill" — and the audit confirms the same property for Smoked Obsidian. The study's glow is explicitly decorative; its shadow/insets are not declared as carriers. `AC-4(c)` requires the specification to declare the edge a non-negotiable identification carrier because the fill reaches 1.010:1.

**Options.**

| Option | Description | Trade-offs |
| --- | --- | --- |
| **IC-1 — Rim/border is the single non-negotiable carrier** | For primary and secondary, the 1 px rim must remain present and meet the applicable boundary requirement in every state and on every approved tier. Fill, insets, glow, and shadow are explicitly non-carriers. Tertiary is handled separately under `E2-D-04`. | Simple, testable, and directly addresses the 1.010:1 fill. Makes the rim a single point of failure that the specification must protect; dashed disabled styling and state-specific rim changes need explicit treatment; shadow/inset contributions are deliberately not relied on. |
| **IC-2 — Declared composite carrier set per tier/state** | For each tier/state, name the minimum layer set that must remain visible (for example rim + inset + shadow), and assess identification on the rendered composite rather than on the rim alone. | More robust to a softened rim and closer to actual perception. Requires a reliable rendered-composite measurement method, per-tier/per-state minima, and more evidence; the repository currently has no such method or render. |
| **IC-3 — Conditional rule with rim as mandatory fallback** | Permit the fill to co-carry only where its measured contrast against the actual tier is ≥3:1; wherever it is below 3:1, the rim is mandatory. Publish the per-tier determination. | Flexible and evidence-led; avoids over-constraining tiers where the fill genuinely contributes. Adds conditional complexity and requires both computed and rendered proof per tier. On the current study tiers, every primary fill stop is below 3:1, so this option still leaves the rim mandatory in all current cases. |

**Consequence of leaving it unresolved.** The specification cannot tell a consumer which layer must survive a design change, `E4` cannot be scoped or measured, and the treatment retains an undefended single point of failure: removing or softening the rim could make the control effectively invisible. `AC-4(c)` remains unmet.

**Owner record (OPEN):** selected option `________`; owner/date/reference `________________`.

## C.4 `E2-D-04` — Tertiary role and boundary scope — **OPEN**

**Decision required.** Record explicitly whether the tertiary role's affordance is text plus underline and whether it is outside the boundary-contrast requirement.

**Evidence.** The tertiary has `--contrast-edge: none`, a transparent border, no shadow, and a rest plate `#191A1B` identical to its declared stage (**1.000:1**). Its hover plate `#27292C` is **1.195:1** against that stage; active `#111315` is **1.068:1**. Its persistent affordance is a `currentColor` underline (1 px rest, 2 px hover/active, dashed 2 px disabled) plus text (`#E5E7EA` rest, **14.07:1** on the study stage). The token contract also gives tertiary a transparent background and a neutral hover, so the low-emphasis concept is consistent even though the opaque study plate is not token-identical. `O-5` asks whether a text-only role is exempt from boundary evidence and requires that exemption to be recorded; `AC-4(d)` requires either an explicit exemption or measurement of the underline as the boundary.

**Options.**

| Option | Description | Trade-offs |
| --- | --- | --- |
| **TR-1 — Record an explicit boundary-scope exemption** | State that tertiary is a text-plus-underline action, not a bounded control; E4's component-boundary requirement applies to primary/secondary, while tertiary text and underline are assessed under the applicable text/non-text criteria and state rules. | Matches the study and the low-emphasis token concept; avoids inventing an edge. Requires owner acceptance of the exemption and explicit evidence for underline visibility, state changes, and disabled/reduced-motion behaviour; cannot be left implicit. |
| **TR-2 — Treat the underline as the SC 1.4.11 indicator** | Do not exempt tertiary. Designate the underline (and its thickness/offset/style changes) as the visual information required to identify the control and its states, and measure it per tier/state. The plate is not a boundary. | Keeps all three roles within one non-text assessment framework without adding a border. Requires a measurement method for a 1–2 px `currentColor` underline, including against adjacent links/chrome and under forced colours; the plate's state changes still need a defined role. |
| **TR-3 — Require a conventional boundary for tertiary** | Add a bounded edge/plate treatment to tertiary so it meets the same boundary framework as primary/secondary. | Maximises cross-role consistency. No such values exist in the study; the current tertiary specimen would cease to be the candidate, and new design, token, and contrast evidence would be required. |

**Consequence of leaving it unresolved.** `E4` cannot determine whether it covers two roles or three, and the tertiary role's 1.000:1 plate cannot be assessed as either an intentional exemption or a failure. `O-5` and `AC-4(d)` remain open, and the role may be implemented with an accidental, unreviewed boundary assumption.

**Owner record (OPEN):** selected option `________`; owner/date/reference `________________`.

## C.5 `E2-D-05` — State semantics — **OPEN**

**Decision required.** Define what each state changes, which layers remain stable, where loading/success/error semantics live, and how state recognition survives reduced motion.

**Evidence.** A.2 and A.2.4. The study has coherent visual state changes for hover/active/disabled, but loading and success are **face-stable content states**, and error is absent. `component-architecture.md` assigns Primary/Secondary `E/OK via result feedback` and warns against permanently mutating the trigger; Tertiary does not list `E/OK`. Loading requires stable geometry and duplicate-submission prevention, neither of which is declared in the study CSS. Under reduced motion, hover/active translation is removed, leaving fill/rim changes only (study lines 1368–1395; audit `F-5.4`).

**Candidate state semantics to be confirmed (not approved).**

| State | Changes in the study | Stable in the study | Owner confirmation still required |
| --- | --- | --- | --- |
| Hover | Face stops, rim, inset highlight/contour, glow/shadow, `translateY(-1px)`; tertiary plate/underline | Label colour; role identity | Identification carrier; hover-tier literal; reduced-motion replacement cue; token mapping |
| Active | Face stops, rim, inset highlight, shadow; primary contour/glow removed; `translateY(1px)`; tertiary plate/underline | Label; 1 px rim remains | Whether contour/glow removal is normative; pressed carrier; motion-token mapping |
| Disabled | Face, rim (dashed), label; contour/glow/shadow removed; no opacity blend | Native disabled semantics; border box | Token mapping per role; explanatory/prerequisite behaviour (`E8`); non-colour affordance |
| Loading | Spinner + visible progress text + `aria-busy`; **no face change** | All rest visual layers | Fixed inline/block size, spinner slot, activation guard, AT announcement, reduced-motion presentation, whether `disabled`/`aria-disabled` applies |
| Success | `✓` + visible outcome text; **no face change** | All rest visual layers | Whether success is on-trigger or external feedback (especially tertiary), announcement, persistence, return/advance rule |
| Error | **No study treatment** | N/A | On-trigger versus associated result feedback; if on-trigger, all layer values and evidence must be created; preservation of draft and retry semantics |
| Focus-visible | Outline only (A.6) | All face layers | `E2-D-06`; ring geometry/colour and non-obscuration are `E7` |

**Options.**

| Option | Description | Trade-offs |
| --- | --- | --- |
| **SS-1 — Face-stable outcome model** | Loading/success/error change content, iconography, and ARIA/feedback associations only; hover/active/disabled change face/rim; focus remains ring-only. Error uses associated result feedback, consistent with `component-architecture.md`. | Matches the study's loading/success construction and the existing component contract; minimises new colour/state values. Requires a rigorous behaviour specification (geometry, announcements, error association, retry, timing) and proof that state recognition survives without face changes, including under reduced motion. |
| **SS-2 — Face-changing outcome states** | Success and error receive distinct face/rim treatments in addition to text/icon; loading may also receive a defined face treatment. | Stronger in-button signalling. **No such values exist** for Smoked Obsidian; new literals/tokens, contrast evidence, and hierarchy review would be required, and semantic colour could conflict with the monochrome direction and the violet-accent-only rule. |
| **SS-3 — Split visual states from behavioural outcomes** | `E2-Dark` specifies rest/hover/active/disabled/focus layers only; loading/success/error behaviour is wholly scheduled under `E8`–`E16` with `E2-Dark` carrying stable-layer placeholders. | Reduces the `E2-Dark` immediate surface and aligns with the `D4-a` schedule. **However, `AC-2` currently requires all three roles × seven states**, so this option needs a formal `AC-2` scope amendment; otherwise it is objectively insufficient for `E2-Dark` closure. |

**Consequence of leaving it unresolved.** `AC-2` cannot be satisfied for all seven states, loading can cause duplicate submissions or layout shift, success/error can become colour-only or unannounced, and reduced-motion state recognition remains unevidenced. `E5`, `E8`, `E9`, and `E10` inherit the ambiguity.

**Owner record (OPEN):** selected option `________`; owner/date/reference `________________`.

## C.6 `E2-D-06` — Focus face semantics — **OPEN**

**Decision required.** State whether focus changes the button face, the ring only, or both. **Ring width, offset, colour, scope, non-obscuration, and forced-colours behaviour are reserved to `E7` and are not decided here.**

**Evidence.** A.6. The study's focus rules change only `z-index` and the outline; all face layers remain at their rest values, and the overlay ledger groups focus with default/loading/success. The contract's global focus rule is also an outline, but with different geometry/colour (2 px / 2 px Teal versus the study's 2 px / 3 px `#D8DADE`). The audit's `F-2.6` requires the face semantics to be explicit, particularly because the face can approach 1.010:1 against its stage.

**Options.**

| Option | Description | Trade-offs |
| --- | --- | --- |
| **FF-1 — Ring-only focus; face unchanged** | `E2-Dark` records zero face/rim/inset/glow/shadow delta for focus. The focus indicator is entirely the separate ring, whose geometry/colour are resolved in E7. | Matches the study and the global CSS architecture; keeps `E2-Dark` and E7 cleanly separated; avoids new face values. Makes the ring the sole focus carrier, so E7 contrast/non-obscuration evidence becomes critical; the face cannot be credited with focus identification. |
| **FF-2 — Face and ring both change** | Focus adds a defined face/rim/inset delta in addition to the E7 ring. | Can reinforce focus and help where the ring is obscured. **No focus-face values exist** in the study; new values, token mappings, and per-tier contrast evidence would be required, and the change must remain distinguishable from hover/active. |

**Consequence of leaving it unresolved.** The `E2-Dark` focus row cannot be authored, and E7 cannot know whether focus-state face contrast must be measured in addition to ring contrast. A later face change could silently invalidate already-collected focus evidence.

**Owner record (OPEN):** selected option `________`; owner/date/reference `________________`.

## C.7 `E2-D-07` — Specification authority and artifact contents — **OPEN**

**Decision required.** Determine what the governed `E2-Dark` specification artifact must contain and how it relates to `tokens.json`, `design-system.md`, `component-architecture.md`, and `README.md` §17.

**Evidence.** `F-2.7`: the only authoritative layer definition is the study's `<style>` block — a presentation artifact. No `docs/design/*-specification.md` exists for this treatment. The repository's authority model is: `README.md` §§4.5/17 owns locked decisions; `tokens.json` is the machine-readable mirror, not an independent palette; `design-system.md` owns rationale and semantic usage; `component-architecture.md` owns component contracts. `design-system.md` §7 is explicit that it is a proposal for review, not an approval. `O-8` / `M-13` require owner authorisation for a governed artifact.

**Options.**

| Option | Description | Trade-offs |
| --- | --- | --- |
| **SA-1 — Dedicated governed treatment specification** | Create a new `docs/design/phase-02-…-layer-specification.md` (name to be approved) as the normative `E2-Dark` artifact. It references token paths and records study-only literals as non-approved; `design-system.md` and `component-architecture.md` receive precise cross-references; `tokens.json` changes only after value approval. | One auditable artifact with room for compositing, per-tier carrier rules, state semantics, and evidence. Adds another document to keep in sync; authority boundaries must be explicit so it does not become a second token source. |
| **SA-2 — Extend the existing design-system and component contracts** | Put the layer model and state matrices into `design-system.md` §2/§4 and the Button contract in `component-architecture.md`; no standalone treatment specification. | Reuses established authority documents and avoids a new file. Spreads one treatment across two documents, makes per-tier/per-state review harder, and risks implying Foundations approval while `DEC-P02-01` is open. |
| **SA-3 — Token-first machine specification plus normative appendix** | Make `tokens.json` the primary layer/value specification (after approval) and add a concise normative appendix to `design-system.md` for carrier/state rules. | Strong machine-readability and parity-test potential. `tokens.json` is a mirror, not an authority, and cannot carry rationale, behaviour, context, or evidence; the appendix could become too small to govern compositing and state semantics. |

**Required contents of the governed artifact (independent of the option).**

1. Document control: status, owner, decision/evidence IDs, baseline SHA, scope, and explicit `DRAFT`/`APPROVED` state.
2. Authority map: README §17 → tokens → design-system/component contracts → this artifact; conflict-resolution rule.
3. Theme scope: this artifact is the **`E2-Dark`** child specification; `D2-a` Dark-only statement; `E2-SCOPE-01` = **B-3**; `E2-Light` is a separate artifact and acceptance record under `DEC-P02-01` / `E14`; aggregate `E2` completion requires both child acceptance records.
4. Evidence register: exact source files, study-only versus approved values, and non-claims.
5. Surface-tier map: every stage to an approved token, including the hover-tier resolution.
6. Layer model: every visual layer, its value/token reference, identification role, and compositing order.
7. Role specifications: primary, secondary, tertiary (and the explicit absence/presence of Ghost), with hierarchy and usage rules.
8. State specifications: rest, hover, active, disabled, loading, success, error, and focus-face semantics, including stable layers and ARIA/behaviour.
9. Label/icon/typography: token references, Bangla/English behaviour, long-label wrapping, and icon inheritance.
10. Context/responsive rules: real product surfaces, breakpoints, 44 px targets, exam/admin/student contexts, local-dark and print treatment as scoped.
11. Motion/reduced motion: duration/easing token mapping, transform policy, spinner behaviour, and state recognition without motion.
12. Token/literal register: approved token references versus study-only literals, with no unapproved value presented as normative.
13. Evidence and verification: `AC-2` checklist, `E3`–`E7` dependencies, required rendered/AT/perceptual evidence, and acceptance records.
14. Change control: re-opening triggers, parity checks, and owner approval record.

**Consequence of leaving it unresolved.** The study CSS remains the de facto specification, `AC-2` and `M-13` remain unmet, tokenisation can drift from the evidence, and reviewers cannot distinguish normative values from presentation literals. `O-8` remains open.

**Owner record (OPEN):** selected option `________`; artifact path/name `________________`; owner/date/reference `________________`.

---

# Part D — Candidate specification structure

## **DRAFT — NOT OWNER APPROVED**

This is the proposed structure for the future governed `E2-Dark` artifact. It is deliberately a **placeholder scaffold**. Every `[OWNER: …]`, `[TOKEN: …]`, and `[EVIDENCE: …]` marker must be resolved by an attributable owner decision and/or the specified evidence. No study literal below is promoted to a normative value, and no CSS is copied wholesale into a specification.

## D.1 Document control (template)

| Field | Placeholder |
| --- | --- |
| Artifact title | `[OWNER: approve title, e.g. Smoked Obsidian Monochrome — Dark Action Layer Specification]` |
| Status | `[OWNER: DRAFT / APPROVED]`; until then **DRAFT — NOT OWNER APPROVED** |
| Decision / evidence | `DEC-P02-02`; aggregate `E2` parent; **`E2-Dark` (this artifact)**; `E2-Light` separately under `DEC-P02-01` / `E14`; related `E3`–`E7`; `D1-b`–`D5-a` |
| Baseline | `[EVIDENCE: commit SHA at approval]` |
| Theme scope | `E2-Dark` — Dark only per `D2-a`; `E2-SCOPE-01` = **B-3**; `E2-Light` separately governed under `DEC-P02-01` / `E14`; aggregate `E2` completes only when both child acceptance records are complete |
| Authority | `README.md` §17 → `tokens.json` → `design-system.md` / `component-architecture.md` → this artifact |
| Owner approval | `[OWNER: name / approval reference / date]` |

## D.2 Scope and non-scope (template)

- **In scope:** `[OWNER: E2-Dark child track — Dark primary/secondary/tertiary roles, states, tiers, contexts]`.
- **Out of scope:** `E2-Light` Light-theme layer specification (separately tracked under `DEC-P02-01` / `E14`); focus-ring geometry/colour (`E7`); production implementation; `E8`–`E16` behaviour except where `E2-D-05` assigns it.
- **Parent/child rule:** this artifact can complete `E2-Dark` only. It cannot complete aggregate `E2` or `E2-Light`; parent completion requires both child acceptance records.
- **Non-claims:** no WCAG conformance, no production approval, no rendered evidence unless listed in D.13.

## D.3 Evidence and source register (template)

| Source | Role | Approved values? |
| --- | --- | --- |
| `[EVIDENCE: D1-b study path + blob]` | Exploratory literals and behaviours | **No** |
| `[EVIDENCE: tokens.json paths]` | Contract values | **Contract only; `DEC-P02-01` status to be stated** |
| `[EVIDENCE: governed artifact path]` | Normative specification | `[OWNER: approval reference]` |
| `[EVIDENCE: rendered captures / AT transcripts / reviews]` | Verification | `[EVIDENCE: required; none at this baseline]` |

## D.4 Dark surface-tier map (template)

Under `E2-D-01` = **ST-3**, the final map is a per-context role map produced from the real-screen/context inventory; the rows below remain a template and are not that inventory or a final mapping. Under **HT-3**, hover is a component state on the approved host tier, not a fourth tier.

| Semantic stage | Approved token | Approved value | Study literal (non-normative) | Identification carrier | Verification |
| --- | --- | --- | --- | --- | --- |
| Canvas | `[TOKEN: color.palette.dark.canvas]` | `[TOKEN: #090B0D]` | `#08090A` | `[OWNER: E2-D-03]` | `[EVIDENCE: computed + rendered]` |
| Surface | `[TOKEN: color.palette.dark.surface]` | `[TOKEN: #111416]` | `#0F1011` | `[OWNER: E2-D-03]` | `[EVIDENCE: computed + rendered]` |
| Elevated / CTA stage | `[TOKEN: color.palette.shared.elevated]` | `[TOKEN: #1B2024]` | `#191A1B` | `[OWNER: E2-D-03]` | `[EVIDENCE: computed + rendered]` |
| Hover surface | `HT-3 (owner-selected): component state on the approved host tier; no fourth tier` | `Not selected; E2-D-02 OPEN` | `#28282C` / `#27292C` / `#282A2D` | `[OWNER: E2-D-02/03]` | `[EVIDENCE: computed + rendered]` |

## D.5 Layer model and compositing order (template)

The governed artifact must state the **logical and paint/compositing order** explicitly. The following is a checklist, not a normative order; the actual order must be verified against the implementation and render.

| Order | Layer | Value / token reference | Identification role | States in which present |
| --- | --- | --- | --- | --- |
| 0 | Adjacent stage / surface | `[TOKEN: D.4]` | Context | All |
| 1 | Base surface / fallback | `[OWNER: token or approved literal]` | `[OWNER: carrier / non-carrier]` | `[OWNER: state set]` |
| 2 | Gradient stops, angle, interpolation | `[OWNER: per role]` | `[OWNER]` | `[OWNER]` |
| 3 | Inset contour | `[OWNER: per role/state]` | `[OWNER]` | `[OWNER]` |
| 4 | Inset highlight | `[OWNER: per role/state]` | `[OWNER]` | `[OWNER]` |
| 5 | Rim / border (width, style, colour) | `[OWNER: per role/state]` | `[OWNER: E2-D-03/04]` | `[OWNER]` |
| 6 | Label and icon | `[TOKEN: text/icon roles]` | Text/icon recognition | `[OWNER]` |
| 7 | Exterior shadow | `[OWNER: elevation reconciliation]` | `[OWNER: decorative / carrier]` | `[OWNER]` |
| 8 | Glow | `[OWNER: retain / remove]` | `[OWNER: decorative only unless decided]` | `[OWNER]` |
| 9 | Focus ring | `[E7: geometry/colour]`; `E2-Dark` records face delta only | `[OWNER: E2-D-06]` | Focus-visible |

## D.6 Role specifications (template)

### D.6.1 Primary

| Property | Rest | Hover | Active | Disabled | Loading | Success | Error | Focus-visible |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Base/gradient | `[OWNER]` | `[OWNER]` | `[OWNER]` | `[OWNER]` | `[OWNER: stable?]` | `[OWNER: stable?]` | `[OWNER: E2-D-05]` | `[OWNER: E2-D-06]` |
| Rim/border | `[OWNER]` | `[OWNER]` | `[OWNER]` | `[OWNER]` | `[OWNER]` | `[OWNER]` | `[OWNER]` | `[OWNER]` |
| Inset highlight | `[OWNER]` | `[OWNER]` | `[OWNER]` | `[OWNER]` | `[OWNER]` | `[OWNER]` | `[OWNER]` | `[OWNER]` |
| Inset contour | `[OWNER]` | `[OWNER]` | `[OWNER]` | `[OWNER]` | `[OWNER]` | `[OWNER]` | `[OWNER]` | `[OWNER]` |
| Glow | `[OWNER]` | `[OWNER]` | `[OWNER]` | `[OWNER]` | `[OWNER]` | `[OWNER]` | `[OWNER]` | `[OWNER]` |
| Shadow | `[OWNER]` | `[OWNER]` | `[OWNER]` | `[OWNER]` | `[OWNER]` | `[OWNER]` | `[OWNER]` | `[OWNER]` |
| Label/icon | `[TOKEN]` | `[TOKEN]` | `[TOKEN]` | `[TOKEN]` | `[TOKEN + behaviour]` | `[TOKEN + behaviour]` | `[TOKEN + behaviour]` | `[TOKEN]` |
| Motion | `[TOKEN: duration/easing]` | `[TOKEN]` | `[TOKEN]` | `[OWNER]` | `[TOKEN: spinner]` | `[OWNER]` | `[OWNER]` | `[E7]` |
| Identification carrier | `[OWNER: E2-D-03]` | `[OWNER]` | `[OWNER]` | `[OWNER]` | `[OWNER]` | `[OWNER]` | `[OWNER]` | `[OWNER: E2-D-06]` |

### D.6.2 Secondary

Use the same eight-property × eight-state matrix as D.6.1. `[OWNER: confirm whether secondary shares primary state semantics or requires separate values; do not assume shared disabled tokens without a decision.]`

### D.6.3 Tertiary

Use the same matrix, plus:

| Property | Required entry |
| --- | --- |
| Affordance | `[OWNER: text + underline; thickness/offset/style per state]` |
| Boundary scope | `[OWNER: E2-D-04 exemption / underline-as-boundary / conventional boundary]` |
| Plate | `[OWNER: transparent token or approved plate; resolve study #191A1B vs token transparent]` |
| Ghost distinction | `[OWNER: state whether Ghost is a separate role; no study specimen exists]` |

## D.7 State semantics and behaviour (template)

| State | Visual layers changed | Layers guaranteed stable | Semantics / ARIA | Geometry / activation | Motion / reduced motion | Evidence |
| --- | --- | --- | --- | --- | --- | --- |
| Rest | Baseline | Baseline | Native button | `[TOKEN: target/height]` | None | `[EVIDENCE]` |
| Hover | `[OWNER]` | `[OWNER]` | Native | Stable | `[TOKEN]`; reduced-motion cue `[OWNER]` | `[EVIDENCE: E4/E5]` |
| Active | `[OWNER]` | `[OWNER]` | Native | Stable | `[TOKEN]`; reduced-motion cue `[OWNER]` | `[EVIDENCE: E4/E5]` |
| Disabled | `[OWNER]` | `[OWNER]` | Native `disabled`; explanation `[OWNER/E8]` | No activation | None | `[EVIDENCE: E8]` |
| Loading | `[OWNER: E2-D-05]` | `[OWNER]` | `aria-busy`; announcement `[OWNER]` | Fixed size; duplicate guard `[OWNER]` | Spinner `[TOKEN]`; reduced-motion alternative `[OWNER]` | `[EVIDENCE: E9/E10/AT]` |
| Success | `[OWNER]` | `[OWNER]` | Text/icon; live announcement `[OWNER]` | Return/advance `[OWNER]` | `[OWNER]` | `[EVIDENCE: AT/owner review]` |
| Error | `[OWNER: E2-D-05]` | `[OWNER]` | Associated feedback/`aria-describedby` `[OWNER]` | Draft preserved; retry `[OWNER]` | `[OWNER]` | `[EVIDENCE: AT/owner review]` |
| Focus-visible | Ring only per `[OWNER: E2-D-06]`; face delta `[OWNER]` | `[OWNER]` | `:focus-visible` | Stable | `[E7]` | `[EVIDENCE: E7]` |

## D.8 Hierarchy and contextual usage (template)

- **Hierarchy:** one primary per decision context; secondary supports; tertiary is low emphasis; `[OWNER: role-separation rule and E5 grayscale acceptance]`.
- **Student study:** `[OWNER: real surface/tier/adjacent content]`.
- **Exam response:** `[OWNER: submission, duplicate prevention, no decorative motion, no colour-only outcome]`.
- **Staff authoring:** `[OWNER: publish/save pairing, prerequisite explanation, admin adjacent chrome]`.
- **AI Tutor local dark:** `[OWNER: in scope / separate]`. Print: `[OWNER: in scope via E13 / separate]`.
- **Responsive matrix:** `[EVIDENCE: 320 / 390 / 768 / 1024 / 1440 px; 200% zoom; long English/Bangla labels; 44 × 44 px targets]`.

## D.9 Label, icon, and typography (template)

| Property | Primary | Secondary | Tertiary | Approved source |
| --- | --- | --- | --- | --- |
| Rest label | `[TOKEN]` | `[TOKEN]` | `[TOKEN]` | `[TOKEN: text.* / action.*]` |
| Disabled label | `[TOKEN]` | `[TOKEN]` | `[TOKEN]` | `[TOKEN]` |
| Icon / spinner / success mark | `[TOKEN: currentColor or approved icon role]` | Same decision | Same decision | `[TOKEN]` |
| Font family / size / weight / line-height | `[TOKEN: typography.scale.button or approved exception]` | Same | Same | `[TOKEN]` |
| Bangla behaviour | `[EVIDENCE: font stack, ≥1.75 line-height, shaping, wrapping]` | Same | Same | `[TOKEN + EVIDENCE]` |

## D.10 Motion and reduced motion (template)

| Property | Study behaviour (non-normative) | Contract | Governed value |
| --- | --- | --- | --- |
| Hover/active transition | 150 ms `cubic-bezier(0.22,1,0.36,1)` + `ease` components | `hover` 120 ms; `buttonPress` 100 ms; `standard` `ease-out` | `[OWNER: map or approve exception]` |
| Transform | `translateY(-1px)` hover; `translateY(1px)` active | Reduced motion removes transforms | `[OWNER: per state]` |
| Spinner | 800 ms linear infinite | Reduced motion removes autoplay; never animate exam timer | `[OWNER]` |
| Reduced-motion state cue | Translation/spinner removed; text persists | Keep only short opacity changes where meaningful | `[OWNER: E2-D-05/E5/E10]` |

## D.11 Token-reference versus study-literal register (template)

| Value | Classification | Normative reference |
| --- | --- | --- |
| `[OWNER: every approved colour/layer/type/motion value]` | **Approved token** | `[TOKEN: exact path]` |
| `[EVIDENCE: every retained study literal]` | **Study-only, not approved** | `[OWNER: replace with token / approve via governance / remove]` |
| `#28282C`, `#27292C`, `#282A2D` | **Unresolved hover literals** | `[OWNER: E2-D-02]` |
| `#08090A`, `#0F1011`, `#191A1B` | **Study tiers, not product tiers** | `E2-D-01 = ST-3: map per real layout after the real-screen/context inventory` |

## D.12 Role and state completeness checklist (template)

- [ ] `[OWNER: primary × 7 states + focus-visible fully specified]`
- [ ] `[OWNER: secondary × 7 states + focus-visible fully specified]`
- [ ] `[OWNER: tertiary × 7 states + focus-visible fully specified, including boundary scope]`
- [ ] `[OWNER: every tier has an approved counterpart]`
- [ ] `[OWNER: identification carrier declared per tier/state]`
- [ ] `[OWNER: one resolved value per hover literal]`
- [ ] `[OWNER: E2-Dark acceptance record is independent; no claim of E2-Light or aggregate E2 completion]`
- [ ] `[OWNER: E2-Light scope statement and E14 cross-reference present; Light artifact and acceptance remain separate under DEC-P02-01 / E14]`
- [ ] `[OWNER: error semantics decided; no silent omission]`
- [ ] `[OWNER: reduced-motion state recognition specified]`

## D.13 Evidence and verification requirements (template)

| Requirement | Evidence required | Acceptance |
| --- | --- | --- |
| `AC-2-Dark` — `E2-Dark` specification completeness | Governed Dark artifact with all roles/states/layers mapped to approved Dark tokens and per-tier carrier declarations; independent `E2-Dark` acceptance record | `[OWNER: name/date/reference]` |
| `AC-2-Light` — `E2-Light` specification completeness | Separate governed Light artifact under `DEC-P02-01` / `E14`, with its own Light tier/token mapping, role/state matrices, identification carriers, and independent acceptance record | `[OWNER + EVIDENCE: separate track; not supplied by this pack]` |
| Aggregate `AC-2` — parent `E2` completion | Both `AC-2-Dark` and `AC-2-Light` satisfied with independent acceptance records; no parent completion from one child alone | `[OWNER + EVIDENCE: both child records required]` |
| `E3` text contrast | Rendered measurement over composited faces; exact English/Bangla labels; long-label worst stops; axe incomplete nodes resolved or bounded | `[OWNER + EVIDENCE]` |
| `E4` boundary | Rendered boundary on real contract tiers and adjacent content; carrier declaration; tertiary decision | `[OWNER + EVIDENCE]` |
| `E5` monochrome differentiability | Grayscale product-context hierarchy; reduced-motion state recognition; disabled/enabled distinction | `[OWNER + EVIDENCE]` |
| `E6` accent separation | Real-screen primary-vs-accent review; accent-as-text safety map; guard against accent promotion | `[OWNER + EVIDENCE]` |
| `E7` focus | Owner-authorised geometry/colour/scope; keyboard captures per tier; ≥3:1 ring contrast; SC 2.4.11 non-obscuration; forced colours | `[OWNER + EVIDENCE]` |
| Responsive/context | 320/390/768/1024/1440 px, 200% zoom, Light/Dark as scoped, real layouts | `[EVIDENCE]` |
| AT and locale | NVDA/JAWS/VoiceOver/TalkBack as scheduled; Bangla shaping/font substitution | `[EVIDENCE]` |

## D.14 Approval and change control (template)

- Owner decision references: `E2-SCOPE-01` = **B-3 (recorded)**; `E2-D-01` = **ST-3 + HT-3 (recorded, owner-selected method)**; `[OWNER: E2-D-02 … E2-D-07]` (all **OPEN**).
- Approval: `[OWNER: name / signature / date]`. **No design value, layer specification, or evidence-item approval is recorded in this pack.** The only owner decisions recorded are the `E2-SCOPE-01` = B-3 scope decision and the `E2-D-01` = ST-3 + HT-3 method decision.
- Re-open triggers: any tier/token change; any carrier change; any new state/role; any theme-scope change; any child-track acceptance or parent-status change; any failed verification.
- Mirror updates after approval: `tokens.json`, `design-system.md`, `component-architecture.md`, owner decision pack, and (only through the proper authority) `README.md` §17 / `app/globals.css`.

---

## Appendix 1 — Audit cross-reference index

| Audit item | Where addressed in this pack |
| --- | --- |
| `F-2.1` — study tiers are not product tiers | A.4; C.1; D.4 |
| `F-2.2` — base surface is not a boundary carrier | A.1 (computed observation); C.3; D.5 |
| `F-2.3` — conflicting hover literals | C.2; D.4 / D.11 |
| `F-2.4` — tertiary has no boundary by construction | A.2.3; A.3; C.4; D.6.3 |
| `F-2.5` — no Light-theme layer specification | Part B (B-3 resolution); D.2 / D.12; `E2-Light` under `DEC-P02-01` / `E14` |
| `F-2.6` — focus has no distinct fill semantics | A.6; C.6; D.7 |
| `F-2.7` — specification exists only as specimen CSS | C.7; Part D |
| `M-11` — tier mapping table | A.4; C.1; D.4 |
| `M-12` — Light-theme layer specification | B.3–B.4 (`E2-Light` ownership; no Light values invented) |
| `M-13` — governed specification artifact | C.7; Part D (`E2-Dark` artifact; `E2-Light` artifact separately governed) |
| `O-4` — authorise tier mapping | C.1 |
| `O-5` — rule on tertiary scope | C.4 |
| `O-8` — authorise governed specification artifact | C.7 |
| `AC-2` — aggregate `E2` / `E2-Dark` / `E2-Light` specification completeness | A.1–A.6; B.3–B.4; C.1–C.7; D.12–D.13 |
| `AC-4(c)` / `AC-4(d)` — carrier and tertiary declarations | C.3 / C.4 |

## Appendix 2 — Non-claims and verification notes for this pack

- **No design value selected or approved.** `E2-D-01` records the owner-selected **ST-3 + HT-3** method; `E2-D-02`…`E2-D-07` records remain blank and **OPEN**. The only owner decisions recorded are `E2-SCOPE-01` = **B-3** (scope) and `E2-D-01` = **ST-3 + HT-3** (method); neither selects a value nor completes an evidence item.
- **No rendering performed.** All ratios are `COMPUTED` from exact sRGB literals using the WCAG 2.2 relative-luminance formula. They are not screenshot, browser, axe, assistive-technology, or human-perceptual evidence.
- **No Light values invented.** `E2-Light` is defined as an independent child track under `DEC-P02-01` / `E14`; no Light artifact, value, evidence, or acceptance is created here.
- **No existing design decision or marker changed.** `E1` remains `COMPLETE-SCOPED`; `E2` (aggregate parent), `E2-Dark`, `E2-Light`, and `E3`–`E7` remain `OPEN`; `DEC-P02-02` remains `OPEN` / `BLOCKED`; `D2-a` remains Dark only; `DEC-P02-09` remains `OWNER-APPROVED`; `DEC-P02-10` remains direction-only; `E8`–`E16` remain scheduled; `BLOCKED (do not ship)` markers are untouched.
- **No production change.** This is a documentation-only governance update under `docs/design/`. No CSS, token, component, Figma, screenshot, database, migration, deployment, test, or workflow file is changed.

---

*End of pack. **DRAFT — NOT OWNER APPROVED.** `E2-SCOPE-01` = **B-3** is recorded as an owner-selected scope decision, and `E2-D-01` = **ST-3 + HT-3** is recorded as an owner-selected method decision. `E2` (aggregate parent), `E2-Dark`, and `E2-Light` remain `OPEN`; `DEC-P02-02` remains `OPEN` / `BLOCKED`; `DEC-P02-01` remains `OPEN`; `E1` remains `COMPLETE-SCOPED`; `E3`–`E7` remain `OPEN`; `D2-a` remains Dark theme only; `DEC-P02-09` remains `OWNER-APPROVED`; `DEC-P02-10` remains direction-only; `E8`–`E16` remain under their existing schedule. No `E2-D-02`…`E2-D-07` option is selected, no design value or specification is approved, no evidence item is completed, and no implementation is authorised.*
