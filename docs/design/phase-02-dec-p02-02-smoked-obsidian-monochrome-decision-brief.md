# ICT Atlas — DEC-P02-02 Owner Decision Brief: Smoked Obsidian · Monochrome (Dark Primary Button)

- **Date:** 2026-12-02
- **Document type:** Owner decision record and evidence gate (owner-approved D1–D5 choices; **not** production approval or implementation)
- **Decision:** `DEC-P02-02` — Dark Primary Button Contrast (Phase 02, Group A; hard WCAG 2.2 AA blocker)
- **Status:** **`DEC-P02-02` REMAINS `OPEN` / `BLOCKED`.** D1–D5 direction choices are recorded; **E1 `COMPLETE-SCOPED` (Amendment 1, 2026-12-02 — specimen identity only)**; E2–E7 remain open/incomplete. **Amendment 2 records owner-selected `E2-SCOPE-01` = B-3:** `E2` is the aggregate parent, and `E2-Dark` / `E2-Light` are independently `OPEN` child tracks with separate acceptance records; no evidence item is completed and no production treatment, specimen, token value or component is approved.
- **Owner decisions recorded:** 2026-12-02 — D1-b, D2-a, D3-a, D4-a and D5-a (owner name/signature reference not supplied)
- **Repository:** `Tanim-Boss/HSC-ALIM-ICT-Question-Bank`
- **Original brief authoring branch:** `arena/00650080-hsc-alim-ict-question-bank` (branched from `bca5f9da959a045ec118e20f773a8416b123f3cd`; historical provenance, not the current decision-recording branch)
- **Verified `origin/main` HEAD at original brief authoring (2026-12-02):** `bca5f9da959a045ec118e20f773a8416b123f3cd` (historical baseline; see §11 for the later main state) — "Merge pull request #44 from Tanim-Boss/arena/601abb80-hsc-alim-ict-question-bank" (committer date `2026-12-02T13:17:19Z`)
- **Parent index:** [Phase 02 Owner Decision Pack](phase-02-owner-decision-pack.md) · [DEC-P02-02 Owner Decision Brief V2](phase-02-dec-p02-02-dark-primary-button-contrast-decision-brief.md) · [DEC-P02-10 Reference-Led Color Foundation](phase-02-reference-led-color-foundation-brief.md) · [DEC-P02-01 Foundations & Brand Re-scope](phase-02-dec-p02-01-foundations-brand-rescope-brief.md)
- **Visual evidence (distinct merged artifacts on `main`):** [Smoked Obsidian · Monochrome study](explorations/phase-02-smoked-obsidian-monochrome-study.html) — blob `a12d93f7231f6421ba94160d54a287e3b171beef`, 96,656 bytes; [Premium Button Study V3](explorations/phase-02-premium-button-study.html) — blob `a5fd7fe0455dfa7048f608b4f6729b0ed5232bf9`, 185,816 bytes. D1-b identifies the former as the intended reference, distinct from V3; this is not production approval.

> # **`DEC-P02-02` REMAINS `OPEN` / `BLOCKED`.**
>
> D1-b, D2-a, D3-a, D4-a and D5-a are recorded as owner-approved **direction/evidence-gate decisions for DEC-P02-02 only** (recorded 2026-12-02; owner name/signature reference not supplied). **E1 was closed `COMPLETE-SCOPED` on 2026-12-02 by attributable owner acceptance (GitHub account `Tanim-Boss`), limited to specimen identity.** These choices and that acceptance do **not** complete E2–E7, close `DEC-P02-02`, re-sign `DEC-P02-01`, approve Smoked Obsidian for production, or authorize implementation. The Dark primary action remains marked **BLOCKED (do not ship)** in `app/globals.css:126–133` and in `docs/design/tokens.json:164,178`. `DEC-P02-01` remains `OPEN`; `DEC-P02-09` remains `OWNER-APPROVED`; `DEC-P02-10` remains `OWNER-AUTHORIZED` (direction only). No production implementation, token, CSS, component, Figma, database or deployment change is made or authorized.
>
> **No study is production-approved or claimed to have passed complete contrast verification.** V3 and the newer Smoked Obsidian exploration are distinct study artifacts; evidence limitations for each remain explicit below.

---

## 1. Owner direction recorded (2026-12-02)

The project owner revised the visual direction for the Dark-theme primary button. Recorded as given:

> **Preferred Dark Theme primary button: Smoked Obsidian · Monochrome**
>
> The initial direction conditioned use of the existing V3 specimen on exact-name verification and prohibited inventing or recreating a substitute. The later explicit D1-b decision recorded in §9 identifies the separate merged Smoked Obsidian study as the intended reference; it does not rename or select V3 and does not grant production approval.
>
> Visual direction:
>
> - Black / near-black canvas.
> - Smoked monochrome glass surface.
> - Restrained glow and layered depth.
> - Monochrome primary-button treatment.
> - Violet / Indigo retained as an accent role, not the primary button fill.

The exact-name check below remains **negative for V3 specifically**. A distinct Smoked Obsidian study has since been merged, and the owner has selected that artifact by D1-b. This recorded identity choice is not production adoption; neither study is approved for production.

---

## 2. Verification basis at original brief authoring (executed 2026-12-02)

Had any prerequisite failed, this brief would have stopped and reported the inconsistency instead of reconstructing evidence.

| #   | Check                                             | Command / source                                                                                                                | Verified result                                                                                                                                                                                                                                                                                              | Status       |
| --- | ------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------ |
| 1   | `origin/main` at original brief baseline                       | `git fetch origin --prune`; `git rev-parse origin/main`                                                                         | `bca5f9da959a045ec118e20f773a8416b123f3cd`                                                                                                                                                                                                                                                                  | ✅           |
| 2   | `main` HEAD via GitHub API at original baseline                        | `gh api repos/Tanim-Boss/HSC-ALIM-ICT-Question-Bank/branches/main`                                                              | `bca5f9da959a045ec118e20f773a8416b123f3cd`; committer date `2026-12-02T13:17:19Z`; message "Merge pull request #44 from Tanim-Boss/arena/601abb80-hsc-alim-ict-question-bank"                                                                                                                            | ✅           |
| 3   | PR #44 merged into `main`                         | `gh pr view 44 --json …`                                                                                                        | `state: MERGED`; `mergedAt: 2026-12-02T13:17:20Z`; base `main`; head `arena/601abb80-hsc-alim-ict-question-bank` @ `737b57dd45c4f2e93af4bfd4add691cc2815cc72`; merge commit `bca5f9da959a045ec118e20f773a8416b123f3cd`; merged by `Tanim-Boss`; title "docs(design): DEC-P02-02 Owner Decision Brief V2 (V3 study + recalculated R-A/R-B/R-C)" | ✅           |
| 4   | PR #44 changed files                              | `gh pr view 44 --json files`                                                                                                    | `docs/design/phase-02-dec-p02-02-dark-primary-button-contrast-decision-brief.md` (+126 / −3); `docs/design/phase-02-owner-decision-pack.md` (+5 / −3) — documentation only                                                                                                                                 | ✅           |
| 5   | PR #44 discussion                                 | `gh api …/issues/44/comments`, `…/pulls/44/reviews`, `…/pulls/44/comments`                                                       | No issue comments, no reviews, no review comments                                                                                                                                                                                                                                                            | ✅ (no record) |
| 6   | V3 artifact present on `main`                     | `git cat-file -e origin/main:docs/design/explorations/phase-02-premium-button-study.html`                                       | Present; blob `a5fd7fe0455dfa7048f608b4f6729b0ed5232bf9`; 185,816 bytes                                                                                                                                                                                                                                    | ✅           |
| 7   | Working-tree copy identical to the merged blob    | `git hash-object docs/design/explorations/phase-02-premium-button-study.html`                                                   | `a5fd7fe0455dfa7048f608b4f6729b0ed5232bf9` — byte-identical                                                                                                                                                                                                                                                 | ✅           |
| 8   | GitHub contents API blob                          | `gh api repos/…/contents/docs/design/explorations/phase-02-premium-button-study.html?ref=main`                                  | `sha: a5fd7fe0455dfa7048f608b4f6729b0ed5232bf9`; `size: 185816` — identical                                                                                                                                                                                                                                 | ✅           |
| 9   | Artifact history                                  | `git fetch --unshallow`; `git log --follow -- <artifact>`                                                                       | Exactly one commit: `187a7b55af400b24047876db95ce796862547451` "Refine Phase 02 premium button study V3" (PR #43, merge `330b1cd1b28b6834c0e60434a9f1087cdfd838c4`). No other version of this artifact exists in history.                                                                                     | ✅           |
| 10  | **Specimen-name verification**                    | `grep -n -i -E "smoked\|obsidian\|monochrome" <artifact>`                                                                       | **0 matches for `smoked`, 0 for `obsidian`, 0 for `monochrome`** (case-insensitive, whole file)                                                                                                                                                                                                             | ❌ **not present** |
| 11  | History-wide name scan                            | `git grep -l -i -E "smoked\|obsidian" $(git rev-list --all)` (256 commits, all refs)                                            | **0 matches** — the words have never appeared in any blob in this repository's history                                                                                                                                                                                                                       | ❌ **never present** |
| 12  | `DEC-P02-02` current status                       | [Owner Decision Pack](phase-02-owner-decision-pack.md) §4; DEC-P02-02 brief header                                              | `OPEN` / `BLOCKED`. `BLOCKED (do not ship)` verbatim in `app/globals.css:126–133`; blocking descriptions in `docs/design/tokens.json:164` (`color.semantic.dark.text.onPrimary` — `block implementation`) and `:178` (`color.semantic.dark.action.primary.foreground` — `Do not ship`) | ✅           |
| 13  | R-B owner-selection record                        | See §5.2 for the full search scope                                                                                               | **No R-B owner-selection record found**                                                                                                                                                                                                                                                                      | ⚠️ none found |
| 14  | Unrelated governance statuses at original baseline                     | [Owner Decision Pack](phase-02-owner-decision-pack.md) §4                                                                       | `DEC-P02-01` `OPEN`; `DEC-P02-03`…`DEC-P02-08` `OPEN`; `DEC-P02-09` `OWNER-APPROVED` (2026-11-30); `DEC-P02-10` `OWNER-AUTHORIZED` (direction only, 2026-11-30)                                                                                                                                            | ✅ unchanged |
| Current remote `main` for this decision recording | `git ls-remote origin refs/heads/main`; `git rev-parse HEAD`; branch check | `origin/main` and task base `7315020b00c2c44dbea47a695894cfc79807ef4f`; active branch `arena/883011f6-hsc-alim-ict-question-bank` | ✅ |

---

## 3. Specimen identity — the Smoked Obsidian study is distinct from V3

### 3.1 Exact specimen names present in the merged artifact

The merged V3 artifact (`docs/design/explorations/phase-02-premium-button-study.html`, blob `a5fd7fe0…`) contains **exactly these** button-family specimens, named verbatim:

| Family index | Specimen name (verbatim) | Artifact's own descriptor (verbatim)                                          |
| ------------ | ------------------------ | ---------------------------------------------------------------------------- |
| `01`         | `Outline / Ghost`        | "Secondary, navigation and quiet actions · metallic edge, no indigo fill"    |
| `02`         | `Premium Glass / Glow`   | "Hero actions · near-black glass, layered rim and controlled violet edge light" |
| `03`         | `Solid Accent · R-A`     | "Single indigo fill · candidate only, not approved"                           |
| `04`         | `Solid Accent · R-B`     | "Dark ink / interactive indigo · candidate only, not approved"                |
| `05`         | `Solid Accent · R-C`     | "Dark ink / brighter accent · candidate only, not approved"                   |

A preserved "V2 historical study" section repeats `R-A`, `R-B` and `R-C` six-state comparisons. The artifact's document title is "ICT Atlas — Premium Button Study V3".

### 3.2 Name-verification result

| Name element                         | Present in merged artifact? | Evidence                                                             |
| ------------------------------------ | --------------------------- | -------------------------------------------------------------------- |
| `Smoked`                             | **No**                      | `grep -i "smoked"` → 0 matches (whole file)                           |
| `Obsidian`                           | **No**                      | `grep -i "obsidian"` → 0 matches (whole file)                         |
| `Monochrome`                         | **No**                      | `grep -i "monochrome"` → 0 matches (whole file)                       |
| `Smoked Obsidian` (as a phrase)      | **No (in V3)**              | Original scan preceded the separate study merge; current intended artifact is separately named and identified in §3.2 |

**V3-specific result: NOT VERIFIED.** No specimen with the Smoked Obsidian name exists in the merged V3 artifact. The separate merged artifact `explorations/phase-02-smoked-obsidian-monochrome-study.html` is titled “Smoked Obsidian · Monochrome”; owner decision D1-b identifies that study as the intended reference. It remains an exploration, not a production-approved specimen.

### 3.3 V3 Premium Glass / Glow — similar surface cues, different specimen

The nearest existing specimen in appearance is **`Premium Glass / Glow` (Dark)**. It matches several — not all — elements of the owner's visual direction:

| Owner direction element                       | `Premium Glass / Glow` (Dark) as rendered in the merged artifact                                                                                                                                                       | Match?                                                     |
| --------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------- |
| Black / near-black canvas                     | Rendered on near-black stages; base surface `#101114`                                                                                                                                                                    | ✅ consistent                                               |
| Smoked **monochrome** glass surface           | Near-black layered glass — **but not monochrome**: the surface carries violet/indigo channels — perimeter ring `rgba(113,112,255,.105)`, glow `rgba(113,112,255,.055)`, top-rim gradient stops `rgba(190,192,255,.52)` / `rgba(130,143,255,.28)`, hover border `rgba(172,174,255,.52)`, hover ring `rgba(130,143,255,.2)` | ❌ **not monochrome**                                       |
| Restrained glow and layered depth             | Layered depth present; glow described by the artifact as "low violet perimeter light" / "controlled violet edge light"                                                                                                     | ⚠️ present, but **violet**, not monochrome                 |
| Monochrome primary-button treatment           | Not monochrome (violet-lit surface), and the artifact's own hierarchy places this family as "calm primary entry" for non-destructive hero actions with `Solid Accent` reserved for high-salience commits (§7, row 5) | ❌ different treatment and hierarchy                        |
| Violet / Indigo retained as accent, not fill  | The glass specimen itself uses violet/indigo in its surface layers                                                                                                                                                       | ❌ accent is inside the button surface, not outside it      |

**`Premium Glass / Glow` is not “Smoked Obsidian · Monochrome” and is not the selected D1-b reference.** It remains a distinct named V3 specimen with violet-lit layers and its own hierarchy role. The newer Smoked Obsidian exploration is a separate file and has not renamed or modified V3.

### 3.4 Current owner decision and its limits

The owner has explicitly selected D1-b: `docs/design/explorations/phase-02-smoked-obsidian-monochrome-study.html` is the intended study reference, distinct from V3 Premium Glass / Glow. This resolves the owner's direction choice about which artifact is meant. It did **not** by itself make E1 complete: the E1–E7 ledger remained open/incomplete until the owner supplied attributable acceptance on 2026-12-02 (**Amendment 1**), which closed **E1 only** as `COMPLETE-SCOPED`; E2–E7 remain open/incomplete. No production specimen is approved. V3 is not relabelled, and neither study is edited by this decision-recording change.

---

## 4. What the merged V3 artifact establishes about the glass family — and what it does not

### 4.1 Appearance as rendered (Dark), from the artifact's own literals

`Premium Glass / Glow`, Dark theme, as specified in the artifact's CSS (specimen values — **not** tokens, **not** approved):

| Layer                | Artifact literal                                                                                                                                                                                                                  |
| -------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Label colour         | `--btn-fg:#f7f8f8` (inline `#F7F8F8`)                                                                                                                                                                                              |
| Base surface         | `--btn-bg:#101114`; `background:#101114`                                                                                                                                                                                          |
| Border               | `--btn-border:rgba(224,228,240,.25)`                                                                                                                                                                                              |
| Inset highlights     | `inset 0 1px rgba(255,255,255,.18)`, `inset 0 -1px rgba(0,0,0,.42)`                                                                                                                                                               |
| Violet perimeter ring | `0 0 0 1px rgba(113,112,255,.105)`                                                                                                                                                                                                |
| Drop shadow          | `0 10px 22px rgba(0,0,0,.31)`                                                                                                                                                                                                     |
| Violet glow          | `0 0 18px rgba(113,112,255,.055)`                                                                                                                                                                                                 |
| Top-rim sheen        | 1 px gradient `linear-gradient(90deg,transparent,rgba(190,192,255,.52),rgba(255,255,255,.34),rgba(130,143,255,.28),transparent)` at `opacity:.75`; a 900 ms edge glint on hover                                                     |
| Inner hairline       | `inset:1px` border `rgba(255,255,255,.045)`                                                                                                                                                                                       |
| Hover                | `--btn-border:rgba(172,174,255,.52)`; ring `rgba(130,143,255,.2)`; glow `rgba(113,112,255,.105)`; shadow `0 11px 24px rgba(0,0,0,.35)`                                                                                           |
| Disabled             | `--btn-fg:#a1a6ad`; `--btn-bg:#17191b`; `--btn-border:#45494f`                                                                                                                                                                   |
| Reduced motion       | `@media(prefers-reduced-motion:reduce)` removes transitions, animations, the edge glint and hover transform; the exam context additionally sets `animation:none!important`                                                         |

The artifact's own prose: "Dark: near-black surface, metallic edge, fine highlight and low violet perimeter light."

### 4.2 Figures stated by the artifact for the glass family

| Figure (artifact-stated)                       | Pair                            | Stated ratio |
| ---------------------------------------------- | ------------------------------- | ------------ |
| Glass · Dark resting text                      | `#F7F8F8` on `#101114`          | 17.74:1      |
| Glass · Dark disabled text                     | `#A1A6AD` on `#17191B`          | 7.20:1       |
| Glass · Dark focus ring vs adjacent stage      | `#828FFF` vs `#0F1011`          | 6.64:1       |
| Glass · Light resting text                     | `#232326` on `#F4F5F7`          | 14.37:1      |
| Glass · Light disabled text                    | `#686F78` on `#F2F3F4`          | 4.57:1       |

The artifact annotates these with "Ratios use the actual visible resting or disabled surface." Independent spot-check of the arithmetic only: each of the five ratios above reproduces to 2 decimal places from the exact hex literals (17.7443, 7.1966, 6.6413, 14.3676, 4.5728). **This is a check of the artifact's arithmetic on flat literals. It is not a verification of the rendered layered surface, and it is not a contrast verification of the specimen.**

### 4.3 Evidence limits stated by the artifact itself

Quoted from the merged artifact:

- "This is not a full accessibility result."
- "Checks run; not accessibility-certified: Headless Chromium keyboard-focus checks confirmed the 2 px ring / 4 px offset in both themes. axe-core at 1440 px reported 0 violations and 25 passes; its color-contrast rule left **264 nodes incomplete** because gradient or layered backgrounds prevent automatic resolution. … Screen-reader and cross-browser/device testing were not run, and submission/API behavior is only specified, not implemented or tested. This is not a full WCAG result."
- "Light styling is an ICT Atlas proposal—not verified Design+Code styling."
- "The sheen stays on a one-pixel top rim, leaving the audited text/fill colors intact."

The DEC-P02-02 brief V2 records the same limit: "The glass variants have **not** passed complete contrast verification and are not candidates in `DEC-P02-02`."

### 4.4 Explicit non-claim

**This brief does not claim that the glass specimen — or any specimen — has passed complete contrast verification.** The artifact's own axe-core run left 264 nodes incomplete for exactly the reason a layered glass surface cannot be reduced to one ratio. The 0-violation / 25-pass figures are artifact-reported for a specimen, not a production component, and are accepted as reported only.

### 4.5 Why the boundary cannot be inferred from the base fill (illustration, not verification)

On a near-black canvas, a smoked glass surface is close in luminance to every surface tier around it. Computed from the artifact's literals:

| Comparison (flat base only)                | Canvas `#08090A` | Surface `#0F1011` | Elevated `#191A1B` | Hover `#28282C` |
| ------------------------------------------ | ---------------- | ----------------- | ------------------ | --------------- |
| Glass base `#101114` vs tier               | 1.06:1           | 1.01:1            | 1.08:1             | 1.29:1          |
| Resting border `rgba(224,228,240,.25)` composited over the base (≈ `#44464B`) vs tier | 2.11:1 | 2.02:1 | 1.85:1 | 1.55:1 |
| Hover border `rgba(172,174,255,.52)` composited over the base (≈ `#61638E`) vs tier  | 3.50:1 | 3.34:1 | 3.06:1 | 2.58:1 |

**These are illustrative compositing calculations on the specimen's literal values. They are not a measurement of the rendered specimen and they establish neither a pass nor a fail.** The rendered edge also carries the 1 px violet perimeter ring, the inset highlights, the shadow and the glow, and the effective boundary is a rendering question that must be measured. What the illustration does establish is structural: for a smoked glass treatment on a near-black canvas, **component identification rests on the rim/edge layers, not on the base fill**, so a complete specification must state the effective boundary contrast per tier and per state (evidence item E4, §8.2). It cannot be inferred from a base/label pair.

---

## 5. `DEC-P02-02` status and R-B record inspection

### 5.1 Current status

| Item                                             | Verified state (2026-12-02)                                                                                              |
| ------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------ |
| `DEC-P02-02` status                              | `OPEN` / `BLOCKED`                                                                                                       |
| `BLOCKED (do not ship)` — `app/globals.css`      | Lines 126–133 (verbatim block comment above `--action-primary-foreground: var(--ink);`)                                   |
| Blocking descriptions — `docs/design/tokens.json` | Line 164 (`color.semantic.dark.text.onPrimary` — `block implementation`) and line 178 (`color.semantic.dark.action.primary.foreground` — `Do not ship`) |
| Owner selection in DEC-P02-02 brief §V2.7        | All four boxes blank (`SELECT R-A`, `SELECT R-B`, `SELECT R-C`, `REQUEST REVISION / NONE`)                                 |
| Owner sign-off template (pack §5)                | `DEC-P02-02` line struck through and marked superseded (revision 7); no box checked; `DEC-P02-09` approved; `DEC-P02-10` recorded as direction only |
| Re-scope brief §6.1 selection form               | All boxes blank                                                                                                            |

### 5.2 R-B owner-selection record — search scope and result

| #   | Searched                                                                                          | Method                                                                   | Result                                     |
| --- | ------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ | ------------------------------------------ |
| 1   | DEC-P02-02 brief §V2.7 owner decision area                                                        | Read; `grep -n -E "^\s*- \[[xX]\]"`                                       | No checked box; `SELECT R-B` present only as a blank option label |
| 2   | Owner Decision Pack §5 sign-off template                                                          | Read; same grep                                                            | No checked box for `DEC-P02-02`            |
| 3   | DEC-P02-01 re-scope brief §6.1 owner selection area                                               | Read; same grep                                                            | No checked box                             |
| 4   | Repository-wide, all Markdown/HTML/JSON                                                           | `grep -rn -E "SELECT R-B\|R-B selected\|R-B approved\|OWNER-APPROVED[^|]{0,40}R-B"` | No selection or approval record            |
| 5   | Full history, all 256 commits, all refs                                                           | `git grep -n -E "^\s*- \[x\]" $(git rev-list --all) -- 'docs/design/*.md'` | The only checked box in `docs/design/*.md` history is in `phase-02-designcode-owner-governance-package.md:134` and concerns `DEC-P02-09` — unrelated |
| 6   | PR #44 discussion                                                                                 | `gh api …/issues/44/comments`, `…/pulls/44/reviews`, `…/pulls/44/comments` | No comments, no reviews                    |
| 7   | Repository issues                                                                                 | `gh issue list --state all --limit 50`                                     | No issues exist                            |
| 8   | Remote branches                                                                                   | `git branch -r`                                                             | Only `origin/main`                         |

**Finding: no R-B owner-selection record exists in this repository, in its history, or on GitHub.** R-B has never been recorded as `OWNER-APPROVED`, `OWNER-SELECTED`, or as the approved primary-button pair in any committed revision.

### 5.3 How this brief treats the owner's reference to a "previous R-B primary-fill selection"

The owner's 2026-12-02 direction states that the previous R-B primary-fill selection is superseded. Because no such selection is recorded (§5.2), this brief:

1. **Records the supersession on the owner's instruction** (§6.1).
2. **Does not create, reconstruct, or imply a prior approval record for R-B.** R-B was not `OWNER-APPROVED` in any committed revision and is not `OWNER-APPROVED` now.
3. **Does not treat the absence of a record as approval**, in either direction. `DEC-P02-02` was `OPEN`/`BLOCKED` before this brief and remains `OPEN`/`BLOCKED` after it.

---

## 6. Supersession record (normative)

### 6.1 R-B primary-fill selection — superseded

**The previous R-B primary-fill selection is superseded by the owner's revised direction of 2026-12-02.** R-B (`#08090A` on `#7170FF`, Dark) is **not** the approved primary-button pair, is **not** a live primary-button fill candidate, and must not be retained, revived, or implemented as the primary-button fill on the strength of any earlier indication.

### 6.2 R-B retained as an accent-role reference only

R-B is documented from here on **as an accent-role reference only**:

| Aspect                        | Recorded position                                                                                                                                                                                                                             |
| ----------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Accent role retained          | `#7170FF` keeps its `DEC-P02-10` §4.3 role as the **interactive accent** (normal text on Canvas/Surface/Elevated: 5.18 / 4.96 / 4.53; large-text/icon-only on Hover: 3.82), restated in the [re-scope brief](phase-02-dec-p02-01-foundations-brand-rescope-brief.md) §4.8. |
| Accent family retained        | `#5E6AD2` (brand), `#7170FF` (interactive), `#828FFF` (hover), `#18182F` (tint) remain the `DEC-P02-10` accent family. The revised direction keeps violet/indigo **as an accent role, not the primary button fill**.                                       |
| R-B flat-pair arithmetic      | `#08090A` on `#7170FF` = 5.1850 → **5.18:1**; Light `#FFFFFF` on `#5E6AD2` = 4.6999 → **4.70:1**; disabled `#08090A` on `#7070E4` = 4.86:1. Retained as **historical/reference calculation only**.                                                     |
| Not a fill decision           | R-B is **not** the primary-button fill decision, **not** approved, and **not** a candidate for the primary-button fill under the revised direction.                                                                                                  |
| Role-change note retired      | The V2 brief's observation that R-B "changes `#7170FF` from its current text-accent role to a button-fill role in Dark" no longer describes a live option; `#7170FF` is not being promoted to a fill.                                               |

### 6.3 Effect on the flat `R-A` / `R-B` / `R-C` candidate set

The revised direction states that violet/indigo is retained as an accent role and is **not** the primary button fill. All three flat candidates are members of the `DEC-P02-10` indigo accent family — `R-A` fill `#5E6AD2`, `R-B` fill `#7170FF`, `R-C` fill `#828FFF`. Therefore:

| Candidate | Status under the revised direction (2026-12-02)                                                                                                  |
| --------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| `R-A`     | **Superseded as a primary-button fill candidate.** Arithmetic retained as reference (4.70:1 both themes). Never approved.                          |
| `R-B`     | **Superseded as a primary-button fill candidate; retained as accent-role reference only** (§6.2). Arithmetic retained as reference. Never approved. |
| `R-C`     | **Superseded as a primary-button fill candidate.** Arithmetic retained as reference (6.95:1 Dark). Never approved.                                 |

None of the three may be recorded as the primary-button fill decision under the revised direction without a new, explicit owner decision. Their contrast arithmetic is unchanged and remains valid for the hex values it describes; what has changed is their role.

### 6.4 Effect on the V2.7 selection instrument

The DEC-P02-02 brief §V2.7 form (`SELECT R-A` / `SELECT R-B` / `SELECT R-C` / `REQUEST REVISION / NONE`) was built to choose one flat foreground/background pair. Under the revised direction it is **superseded as a live selection instrument** and must not be used to record an approval. It is retained in the V2 brief with every box blank and a supersession notice, as part of the historical record. The live owner decision area is §9 of this brief.

### 6.5 Statuses preserved

| Decision                                   | Status before | Status after this brief | Changed? |
| ------------------------------------------ | ------------- | ----------------------- | -------- |
| `DEC-P02-02` Dark Primary Button Contrast  | `OPEN` / `BLOCKED` | `OPEN` / `BLOCKED` | **No**   |
| `DEC-P02-01` Foundations & Brand           | `OPEN`        | `OPEN`                  | **No**   |
| `DEC-P02-03` … `DEC-P02-08`                | `OPEN`        | `OPEN`                  | **No**   |
| `DEC-P02-09` Theme Policy                  | `OWNER-APPROVED` (2026-11-30) | `OWNER-APPROVED` (2026-11-30) | **No** |
| `DEC-P02-10` Reference-Led Color Foundation | `OWNER-AUTHORIZED` (direction only, 2026-11-30) | `OWNER-AUTHORIZED` (direction only, 2026-11-30) | **No** |
| All `OD-*` open decisions                  | unchanged     | unchanged               | **No**   |

The revised direction changes the **direction of travel** for `DEC-P02-02`; it closes nothing.

---

## 7. Decision choices recorded and remaining framework/evidence limits

The framework's `DEC-P02-02` question, in every revision to date, is: **which flat foreground/background hex pair replaces the blocked pair?** Its instruments assume a two-value token mapping — `color.semantic.dark.action.primary.background` plus `action.primary.foreground` / `text.onPrimary` — verified by one ratio per pair. The revised direction cannot be expressed in that shape:

| #   | Framework assumption                                             | Revised direction                                                                                                  | Representable?                                                                   |
| --- | ---------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------- |
| 1   | The decision is a **flat pair** of hex values                     | A **multi-layer glass surface**: base, rim, inset highlights, perimeter ring, glow, sheen, label colour, per state  | ❌ No — a treatment is not a pair                                                  |
| 2   | Contrast is established by **one ratio per pair**                 | The new study calculates candidate CSS pairs, but reports 43 axe nodes incomplete and does not establish conformance | ❌ No — requires rendered-state evidence and an accepted method |
| 3   | The specimen already exists under the name the owner used         | V3 does not contain that name; D1-b identifies the separate merged Smoked Obsidian study as the intended reference (§3) | ✅ Owner identity choice recorded; **E1 `COMPLETE-SCOPED`** (Amendment 1, 2026-12-02) |
| 4   | The candidate set is `R-A` / `R-B` / `R-C` (indigo/violet fills)  | Violet/indigo is retained as an accent role, **not** the primary button fill                                         | ❌ No — the entire live candidate set is excluded as a fill                        |
| 5   | `Solid Accent` is the primary family for high-salience commits    | D3-a retires Solid Accent as primary for Submit Answer and Publish Question                                            | ✅ Owner hierarchy choice recorded; evidence/implementation remain open |
| 6   | The treatment applies to a pair in **both** themes                | D2-a records Dark-only; Light primary remains a separate open item under `DEC-P02-01`                                  | ✅ Owner scope choice recorded; Light remains open |

**Conclusion:** the owner has recorded D1-b, D2-a, D3-a, D4-a and D5-a in §9. Direction and evidence-gate choices are recorded; **E1 is `COMPLETE-SCOPED`** (Amendment 1); E2–E7 remain open/incomplete, and `DEC-P02-02` remains `OPEN` / `BLOCKED`. These choices do not authorize production adoption or implementation.

---

## 8. Evidence required before `DEC-P02-02` can close

### 8.1 Gating conditions (normative)

`DEC-P02-02` remains `OPEN` / `BLOCKED` until **all** of the following hold:

1. **Specimen identity decision recorded (D1-b); E1 `COMPLETE-SCOPED` as amended 2026-12-02.** The owner named the separate Smoked Obsidian study as the intended reference and supplied attributable acceptance (GitHub account `Tanim-Boss`; see [Evidence Audit](phase-02-e1-e7-evidence-audit.md) §6.1.5). E1 is complete **for specimen identity only**. This does **not** adopt the exploration for production, does **not** satisfy any accessibility requirement, and does **not** close `DEC-P02-02`.
2. **A complete, accessible contrast specification exists (`E2-Dark` plus E3–E7 minimum for this decision).** Layer-by-layer values for every state, a text-contrast method that resolves layered surfaces, and boundary evidence per surface tier. Under `E2-SCOPE-01` = **B-3**, `DEC-P02-02`'s `E2` requirement in `D4-a` is carried by the **`E2-Dark`** child track; `E2-Light` remains separately governed under `DEC-P02-01` / `E14` and is **not** a `DEC-P02-02` closure gate. Aggregate parent `E2` completes only when both child tracks complete; that product-level parent state is not a `DEC-P02-02` gate and does not re-scope `D2-a`. E8–E16 are scheduled under `DEC-P02-08` at implementation time.
3. **Owner-approved D1–D5 choices are recorded** in §9 and mirrored into the [Owner Decision Pack](phase-02-owner-decision-pack.md); this is not production approval and does not close any evidence item.
4. **`DEC-P02-01` re-sign remains separate and outstanding.** Selecting a treatment for `DEC-P02-02` does not re-sign Foundations.

Until all closure gates are met, the `BLOCKED (do not ship)` markers stay verbatim; no token, CSS, component, production specimen, Figma, database or deployment change is authorized.

### 8.2 Required contrast and accessibility evidence

Button labels in the merged artifact are 15 px/600, 13 px/550 and 12 px — all **normal text** under WCAG 2.2 (large-scale requires ≥ 24 px, or ≥ 18.66 px bold). The AA normal-text threshold of **4.5:1** therefore applies to every label size.

| #   | Evidence item                              | What must be produced                                                                                                                                                                     | Criterion (WCAG 2.2 AA)                                              | Status today                                              |
| --- | ------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------- | --------------------------------------------------------- |
| E1  | Specimen identity                          | Owner statement names `explorations/phase-02-smoked-obsidian-monochrome-study.html` as the intended study reference, distinct from V3; no production adoption implied. | Prerequisite — not a WCAG criterion | **`COMPLETE-SCOPED`** (Amendment 1, 2026-12-02 — attributable acceptance by GitHub account `Tanim-Boss`, scope-limited; [Evidence Audit](phase-02-e1-e7-evidence-audit.md) §6.1.5). E2–E7 unaffected. |
| E2  | Complete layer specification — **aggregate parent** | Parent completes only when both `E2-Dark` and `E2-Light` satisfy their independent acceptance criteria. | Specification completeness (both child tracks) | **OPEN — aggregate parent; both children open** |
| E2-Dark | Dark-theme layer specification — child of `E2`; preserves `D2-a` | Candidate Dark literals exist in the separate study for base, rim/border, inset layers, glow, shadow, label/icon and states; a complete owner-approved Dark specification for real screens/surface tiers is still required; `E2-D-01` method decided (ST-3 + HT-3); `E2-D-02`…`E2-D-07` remain open; the real-screen/context inventory and final mapping remain required. | `AC-2-Dark` — specification completeness | **OPEN — not available** (candidate values are not an approved complete production specification) |
| E2-Light | Light-theme layer specification — child of `E2`; coordinated with `DEC-P02-01` / `E14` | Requires its own governed Light artifact, owner decision, and `DEC-P02-01` re-sign path via `E14`; no Light values may be inferred from the Dark study. | `AC-2-Light` — specification completeness | **OPEN — unresolved; no Light specification** |
| E3  | Text contrast over the composited surface  | The separate study provides reproducible proposed-CSS calculations for exact English/Bangla labels and long-label stress copy; rendered-state review and owner acceptance remain required. | SC 1.4.3 — **≥ 4.5:1** for normal text, worst case | **Not available** (study reports 43 axe nodes incomplete; arithmetic is not conformance) |
| E4  | Non-text component boundary                | The separate study calculates candidate border ratios against the four named opaque tiers; rendered boundaries in actual layouts and contexts remain required. | SC 1.4.11 — **≥ 3.0:1** for the visual information required to identify the component and its states | **Not available** (candidate arithmetic only; no rendered-layout verification) |
| E5  | Monochrome differentiability               | The separate study shows achromatic CTA roles and non-colour state cues; owner-reviewed grayscale and product-context hierarchy review remain required. | SC 1.4.1 (no colour-only meaning) + SC 1.4.11 | **Not available** (owner grayscale/context review not completed) |
| E6  | Accent-role separation                     | The separate study keeps violet/indigo outside all CTA fills; independent review of primary recognition and adjacent accent contrast in real screens remains required. | SC 1.4.3 / 1.4.11 for the accent elements in their own right | **Not available** (real-screen separation/contrast review outstanding) |
| E7  | Focus indicator                            | Resolve geometry against contract: V3 reports 2 px + 4 px; the separate study proposes 2 px + 3 px; token contract is 2 px + 2 px. Verify ring contrast per tier and non-obscuration in real layouts. | SC 2.4.7 (visible) · SC 1.4.11 adjacency ≥ 3.0:1 · SC 2.4.11 (not obscured). SC 2.4.13 is AAA and is **not** claimed. | **Unresolved** (geometry and real-layout checks open) |
| E8  | Disabled state                             | The separate exploration specifies disabled-state colors and explanatory behavior; implementation and verification remain under the D4-a schedule in `DEC-P02-08`. | Reported for readability (disabled components are excepted from SC 1.4.3 / 1.4.11) | **Specimen-only** (not implemented or tested) |
| E9  | Loading state                              | The separate exploration shows loading text, `aria-busy`, hidden decorative spinner and textual outcomes; application behavior/AT verification remain scheduled under D4-a. | Behaviour contract + AT verification | **Specification only** |
| E10 | Reduced motion                             | The separate exploration contains reduced-motion rules; real application behavior and vestibular-safety review remain scheduled under D4-a. | Project rule; SC 2.3.3 (Animation from Interactions) is AAA and is **not** claimed as an AA requirement | **Specimen-only** (untested in the app) |
| E11 | Assistive technology                       | Screen-reader verification (NVDA / JAWS / VoiceOver / TalkBack) of label, state and announcement behavior. | Project gate under `DEC-P02-08` | **Not run** (study states screen-reader testing was not run) |
| E12 | Cross-browser / device                     | Behaviour across target browsers and devices, including 320 px and 200 % zoom.                                                                                                            | Project gate under `DEC-P02-08`                                     | **Not run**                                                 |
| E13 | Print / PDF                               | Evidence that the glass treatment does not leak into print and that print keeps its own flat Light pair.                                                                                  | `DEC-P02-09` — print/PDF theme-independent Light                    | **Not available**                                          |
| E14 | Light-theme counterpart                    | Owner decision on the Light primary button under the revised direction (the direction names the Dark theme only). Coordinated with the `E2-Light` child track (`E2-SCOPE-01` = B-3), which carries the Light layer-specification requirement with an independent acceptance record. | Owner decision + `DEC-P02-01` re-sign                               | **Unresolved** — carried by `E2-Light`; independent acceptance required |
| E15 | Token-model consequence                     | How a multi-layer treatment maps onto the semantic token model (`action.primary.background`, `action.primary.foreground`, `text.onPrimary`), including per-state values.                  | Owner decision + `DEC-P02-01` re-sign                               | **Unresolved** (no token change made here)                 |
| E16 | Independent re-execution                    | Re-execute the selected study's reported checks (axe summary, headless focus checks, viewport observations) with its 43 incomplete axe nodes resolved or explicitly bounded by a stated method. | Evidence integrity | **Not done** (study checks accepted as reported only) |

**Summary of evidence classes:** verified calculation = the flat-pair arithmetic in §4.2 and illustration in §4.5 only. Visual inspection and proposed-CSS calculations are available from the separate Smoked Obsidian exploration; its reported browser/axe checks are study-level and not independently re-executed here or verified against production code. V3 evidence applies only to the distinct Premium Glass / Glow study. Not available / not run = every item marked **Not available**, **Not run**, **Unresolved**, **Open / incomplete**, or **Specimen-only**.

---

## 9. Owner decision record (D1–D5 recorded; evidence and production approval remain pending)

> The owner approved the five choices below in the current conversation; they are recorded for `DEC-P02-02` only and mirrored in the [Owner Decision Pack](phase-02-owner-decision-pack.md). These choices do not complete E2–E7, close `DEC-P02-02`, re-sign `DEC-P02-01`, approve the study for production, or authorize implementation. The study remains exploratory evidence only. **E1 was separately closed `COMPLETE-SCOPED` by Amendment 1 (GitHub account `Tanim-Boss`, 2026-12-02) — specimen identity only.**

```markdown
### DEC-P02-02 — Dark Primary Button — OWNER DECISION (2026-12-02 revised direction)

D1 — Specimen identity (required first; see §3 and E1)
- [ ] **D1-a** — "Smoked Obsidian · Monochrome" refers to the existing V3 specimen `Premium Glass / Glow` (Dark); it is to be re-specified as a monochrome treatment under the owner's name in a separate authorized change
- [x] **D1-b** — It refers to a different existing artifact/specimen: `docs/design/explorations/phase-02-smoked-obsidian-monochrome-study.html` — “Smoked Obsidian · Monochrome” (separate from V3 Premium Glass / Glow; exploration only, not production approval)
- [ ] **D1-c** — Authorize creation of an additional specimen as a separate, explicitly authorized change (the separately merged Smoked Obsidian exploration exists and remains distinct; this option does not adopt or alter it)
- [ ] **D1-d** — Revise the direction: _______________________

D2 — Scope of the monochrome primary treatment
- [x] **D2-a** — Dark theme only; the Light primary button stays a separate open item under `DEC-P02-01`
- [ ] **D2-b** — Dark and Light both; Light counterpart to be specified at: _______________________

D3 — Hierarchy consequence (see §7, row 5)
- [x] **D3-a** — `Solid Accent` is retired as a primary family; Submit Answer and Publish Question use the monochrome primary treatment
- [ ] **D3-b** — `Solid Accent` is retained for a non-primary role: _______________________
- [ ] **D3-c** — Other: _______________________

D4 — Evidence gate (see §8.2)
- [x] **D4-a** — Approve E1–E16 as the definition of done for `DEC-P02-02`, with E2–E7 required before closure and E8–E16 scheduled under `DEC-P02-08`
- [ ] **D4-b** — Approve with amendments: _______________________

D5 — Supersession confirmation (see §6)
- [x] **D5-a** — Confirmed: the previous R-B primary-fill selection is superseded; R-B is an accent-role reference only; no `R-A`/`R-B`/`R-C` flat fill is the primary-button fill
- [ ] **D5-b** — Amend: _______________________

Decision date: 2026-12-02 (current conversation; no owner name or signature reference supplied)
Owner name: ______________________    Signature/approval reference: ______________________
Scope acknowledged: these recorded choices resolve D1–D5 for `DEC-P02-02` only. `DEC-P02-01` still requires a separate Foundations re-sign. E1 is `COMPLETE-SCOPED` (Amendment 1 — specimen identity only); E2–E7 remain open/incomplete; `DEC-P02-02` remains `OPEN` / `BLOCKED`. No production implementation, token, CSS, component, or design-system change is authorized by these choices.
```

**E2 scope decision (Amendment 2, `E2-SCOPE-01` = B-3).** The owner has separately selected the formal split: `E2` is the aggregate parent evidence item; `E2-Dark` is the `DEC-P02-02` Dark-theme child track and preserves `D2-a`; `E2-Light` is the Light-theme child track coordinated with `DEC-P02-01` / `E14`. Each child has independent evidence, review, and completion records; the parent completes only when both children satisfy their acceptance criteria. This is an **owner-selected scope decision only**: no owner name, signature, approval reference, or owner-decision date was supplied, and no evidence item is completed.

**E2-D-01 method decision (Amendment 3, `E2-D-01` = ST-3 + HT-3).** The owner separately selected the surface-tier/hover method: **ST-3** maps each study stage by its semantic role in the real product layout, supported by a real-screen/context inventory before final mapping or evidence measurement; **HT-3** treats hover as a component interaction state on its approved host surface, not an independently promoted fourth tier. This is an **owner-selected method decision only**: no owner name, signature, approval reference, or owner-decision date was supplied; no screen inventory, final mapping, hover literal, token value, accessibility evidence, or production change is approved; `E2-D-02` remains **OPEN** and separate.

The checked boxes record owner-approved direction/evidence-gate choices **for `DEC-P02-02` only** and are mirrored into the Owner Decision Pack. They do not close the decision or authorize implementation; the `BLOCKED (do not ship)` markers remain exactly as they are.

---

## 10. Scope, restrictions honoured, and non-goals

**Honoured (verified against the diff of this change):**

- Documentation-only. No change to `docs/design/tokens.json`, `app/globals.css`, `tailwind.config.ts`, `app/`, `components/`, `lib/`, `server/`, `tests/`, `scripts/`, `prisma/`, `.github/` or any deployment configuration.
- No production implementation, tokens, CSS, components, Figma edits, database changes or deployment.
- **No specimen created, recreated, renamed, restyled or edited by this change.** The D1-b-selected Smoked Obsidian artifact remains an exploration; the merged V3 artifact is a distinct, unchanged file (blob `a5fd7fe0455dfa7048f608b4f6729b0ed5232bf9`).
- **No claim that either study has passed complete contrast verification** (§4.4 and §8.2).
- D1–D5 owner choices are recorded. **Amendment 1 (2026-12-02) closed E1 only** — specimen identity, on attributable owner acceptance (GitHub account `Tanim-Boss`); E2–E7 remain open/incomplete. `DEC-P02-01` and `DEC-P02-02` governance statuses remain unchanged. The `BLOCKED (do not ship)` markers remain verbatim.
- **Amendment 2 (scope split):** Recorded only the owner-selected `E2-SCOPE-01` = **B-3** scope decision. `E2` is the aggregate parent; `E2-Dark` / `E2-Light` are independently `OPEN` child tracks with separate acceptance records; every `E2-D-01`…`E2-D-07` option remained **OPEN** at that time; no owner name, signature, approval reference, or owner-decision date was invented; no evidence item was completed and no production approval or implementation authorization was granted.
- **Amendment 3 (E2-D-01 method decision):** Recorded only the owner-selected `E2-D-01` = **ST-3 + HT-3** method decision. ST-3 maps each study stage by its semantic role in the real product layout and requires a real-screen/context inventory before final mapping or evidence measurement; HT-3 treats hover as a component interaction state on its approved host surface, not an independently promoted fourth tier. `E2-D-02`…`E2-D-07` remain **OPEN**; `E2-D-02` is not resolved and no hover token value is approved; no owner name, signature, approval reference, or owner-decision date was invented; no evidence item was completed and no token value, CSS, component, implementation, accessibility evidence, or production change was approved or authorized.
- One branch, one PR for the decision-recording change: documentation merged into `main` via PR #47 (merge commit `8a5b10fa73b5535fccd50db2e24d73a4e700ee92`, merged 2026-12-02). This is a documentation merge only: D1–D5 remain owner-approved direction/evidence-gate choices, **E1 is `COMPLETE-SCOPED` (Amendment 1)**, E2–E7 remain open/incomplete, and no production approval or implementation authorization is granted.

**Non-goals / explicitly out of scope:** implementing or prototyping any treatment; inventing hover/pressed/loading colour values; re-opening `DEC-P02-09`; changing `DEC-P02-10`'s authorized direction; any `OD-*` decision; Phase 02 Figma deliverables; any font or asset; any change to the V3 artifact.

---

## 11. Verification log (commands and results, 2026-12-02)

| Step                          | Command / source                                                                                                       | Result                                                                                                                                    |
| ----------------------------- | ---------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| `origin/main` HEAD at original brief verification | `git fetch origin --prune`; `git rev-parse origin/main` | `bca5f9da959a045ec118e20f773a8416b123f3cd` (historical baseline; main later advanced) |
| PR #44 state                  | `gh pr view 44 --json number,title,state,mergedAt,mergeCommit,baseRefName,headRefName,headRefOid,mergedBy,files,commits` | `MERGED`; `2026-12-02T13:17:20Z`; merge commit `bca5f9d…`; head `737b57d…`; 2 files (docs only)                                            |
| V3 artifact on original `main`         | `git cat-file -e origin/main:…`; `git hash-object …`; `gh api …/contents/…?ref=main`                                    | Present; blob `a5fd7fe0455dfa7048f608b4f6729b0ed5232bf9`; 185,816 bytes; identical in all three checks                                       |
| Separate Smoked Obsidian study on current `main` | Live remote tree/blob inspection | Present as distinct exploration; blob `a12d93f7231f6421ba94160d54a287e3b171beef`; D1-b identifies it as intended reference, not production approval |
| Specimen names                | Text extraction of the merged artifact                                                                                  | `Outline / Ghost`; `Premium Glass / Glow`; `Solid Accent · R-A`; `Solid Accent · R-B`; `Solid Accent · R-C`                                |
| Name verification             | `grep -n -i -E "smoked\|obsidian\|monochrome" docs/design/explorations/phase-02-premium-button-study.html`              | **0 matches**                                                                                                                             |
| Historical name scan (before separate study merge) | `git fetch --unshallow`; `git grep -l -i -E "smoked\|obsidian" $(git rev-list --all)` | **0 matches** across then-256 commits; this result predates the separate study now on main |
| R-B record search             | See §5.2 (8 scopes)                                                                                                     | No R-B owner-selection record found                                                                                                       |
| `DEC-P02-02` status           | Pack §4; brief header; `grep -n -i "BLOCKED\|do not ship" docs/design/tokens.json app/globals.css`                     | `OPEN` / `BLOCKED`; verbatim `BLOCKED (do not ship)` in `app/globals.css:126–133`; blocking descriptions in `docs/design/tokens.json:164` and `:178`                                                |
| Contrast arithmetic spot-check | Python 3, WCAG 2.2 relative luminance, sRGB, `0.04045` linearization threshold                                          | `#F7F8F8`/`#101114` 17.7443 → 17.74:1 · `#A1A6AD`/`#17191B` 7.1966 → 7.20:1 · `#828FFF`/`#0F1011` 6.6413 → 6.64:1 · `#232326`/`#F4F5F7` 14.3676 → 14.37:1 · `#08090A`/`#7170FF` 5.1850 → 5.18:1 · `#FFFFFF`/`#5E6AD2` 4.6999 → 4.70:1 · `#08090A`/`#828FFF` 6.9484 → 6.95:1 |
| Boundary illustration         | Same engine; alpha compositing of the specimen's literal border values over its own base                               | §4.5 — illustrative only; establishes neither a pass nor a fail                                                                          |
| Token/theme unit tests        | `npx vitest run tests/unit/token-parity.test.ts tests/unit/system-theme.test.tsx`                                       | **Passed** — 2 files, 38/38 tests (token-parity 34, system-theme 4)                                                                       |
| Full unit suite               | `npx vitest run`                                                                                                       | 1592 tests passed, 0 test failures; 19 test **files** could not be loaded because `lib/generated/` (gitignored Prisma client) is absent in this sandbox and `npm run db:generate` cannot fetch its engine binary here. Pre-existing environment condition, unrelated to this documentation-only change. |
| Docs formatting               | `npx prettier --check` on the five changed Markdown files                                                              | **All matched files use Prettier code style!** (`docs/` is listed in `.prettierignore`)                                                    |
| Relative-link check           | Script over all Markdown links in the five changed files                                                               | 102 links checked; every relative target exists                                                                                           |
| Documentation-only diff       | `git status --porcelain`                                                                                               | Only `docs/design/*.md` paths changed; no `app/`, `components/`, `lib/`, `server/`, `tests/`, `scripts/`, `prisma/`, `.github/`, token or CSS file touched |

---

## 12. Cross-references

- [Phase 02 Owner Decision Pack](phase-02-owner-decision-pack.md) — master index, `DEC-P02-02` record, sign-off template, decision history
- [DEC-P02-02 Owner Decision Brief V2](phase-02-dec-p02-02-dark-primary-button-contrast-decision-brief.md) — V2 decision layer, now carrying a V3 supersession notice; §V2.7 selection form superseded as a live instrument
- [DEC-P02-10 Reference-Led Color Foundation](phase-02-reference-led-color-foundation-brief.md) — accent family and roles (`#5E6AD2` / `#7170FF` / `#828FFF` / `#18182F`); §7.1 candidate table carries a 2026-12-02 pointer
- [DEC-P02-01 Foundations & Brand Re-scope](phase-02-dec-p02-01-foundations-brand-rescope-brief.md) — §4.8 accent rules; §6.1 candidate table carries a 2026-12-02 pointer
- [Smoked Obsidian · Monochrome study](explorations/phase-02-smoked-obsidian-monochrome-study.html) — separate merged exploration selected by D1-b as intended reference; not production approval
- [Premium Button Study V3](explorations/phase-02-premium-button-study.html) — distinct merged visual evidence; its Premium Glass / Glow specimen is not the D1-b selection

---

*End of brief. Owner-approved D1-b, D2-a, D3-a, D4-a and D5-a are recorded; **E1 is `COMPLETE-SCOPED`** on attributable owner acceptance (GitHub account `Tanim-Boss`, 2026-12-02, specimen identity only). `E2-SCOPE-01` = **B-3** is recorded as an owner-selected scope decision: `E2` is the aggregate parent, and `E2-Dark` / `E2-Light` are independently tracked child evidence items that remain `OPEN` with separate acceptance records; parent completion requires both children. `E2-D-01` = **ST-3 + HT-3** is recorded as an owner-selected method decision: the real-screen/context inventory and final per-context mapping remain required, hover is a component state on its host surface rather than a fourth tier, and `E2-D-02`…`E2-D-07` remain `OPEN`. `DEC-P02-02` remains `OPEN` / `BLOCKED`; `DEC-P02-01` remains `OPEN`; **E2–E7 remain open/incomplete**. The Smoked Obsidian study is not production-approved, no complete contrast verification is claimed, and no production implementation is authorized.*
