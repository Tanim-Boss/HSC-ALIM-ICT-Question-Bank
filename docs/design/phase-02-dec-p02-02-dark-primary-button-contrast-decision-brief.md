# ICT Atlas — DEC-P02-02 Owner Decision Brief: Dark Primary Button Contrast

- **Date:** 2026-11-30
- **Document type:** Owner decision brief (decision preparation only — **not** an approval, **not** an implementation)
- **Decision:** `DEC-P02-02` — Dark Primary Button Contrast (Phase 02, Group A; hard WCAG 2.2 AA blocker)
- **⚠️ Revision 4 supersession notice (2026-11-30):** The teal-first candidate set analysed in this brief (Options A/B/C on `#55B8A5` / `#16766B`) is **superseded as the proposed direction** by [`DEC-P02-10` (Reference-Led Color Foundation)](phase-02-reference-led-color-foundation-brief.md). This document is retained as **historical analysis**: its arithmetic remains valid for those superseded hex values, its per-option design-system consequences no longer describe a live candidate set, and **no option herein may be selected for implementation** without an explicit owner exception. `DEC-P02-02` **remains `OPEN`/`BLOCKED`**; the replacement pair is to be decided against the reference-led palette (verified candidates documented there, incl. white-on-`#5E6AD2` = **4.70:1** and `#08090A`-on-`#7170FF` = **5.18:1**; white-on-`#7170FF` = **3.84:1** ❌). No pair is approved; the `BLOCKED (do not ship)` markers remain verbatim.
- **Repository:** `Tanim-Boss/HSC-ALIM-ICT-Question-Bank`
- **Historical branch (revision 3, 2026-11-30 — provenance only, not the current branch):** `arena/0ba677fb-hsc-alim-ict-question-bank` (branched from `dd4a7d422582359d2f87fb9d2018eba5d24f59e5`, merge of PR #39)
- **Historical verified `origin/main` HEAD (revision 3, live at 2026-11-30 — provenance only, not the current `main` SHA):** `dd4a7d422582359d2f87fb9d2018eba5d24f59e5` — "Merge pull request #39 from Tanim-Boss/arena/073eafde-hsc-alim-ict-question-bank". This `dd4a7d4` / PR #39 verification belongs to the original revision-3 brief (§1) only. **V2's authoritative verification is recorded in §V2.1 at `330b1cd1b28b6834c0e60434a9f1087cdfd838c4` (merge of PR #43)** — do not cite the revision-3 values above as the current branch or current `main` SHA.
- **Parent index:** [Phase 02 Owner Decision Pack](phase-02-owner-decision-pack.md) · [Contrast & Foundations Brief](phase-02-contrast-and-foundations-brief.md) §2
- **Revision:** V2 (2026-12-01) — decision-ready revision incorporating the merged V3 visual study as evidence. This revision changes no decision status and records no owner selection.
- **Visual evidence (merged on `main`):** [Premium Button Study V3](explorations/phase-02-premium-button-study.html) (`docs/design/explorations/phase-02-premium-button-study.html`)
- **Verified `origin/main` HEAD (V2, 2026-12-01):** `330b1cd1b28b6834c0e60434a9f1087cdfd838c4` — "Merge pull request #43 from Tanim-Boss/arena/341ccc30-hsc-alim-ict-question-bank" (PR #43, "Refine Phase 02 premium button study V3", `MERGED` 2026-12-01T21:36:17Z; merge commit identical to `main` HEAD). The V3 artifact and this brief were both verified present on `main` at that SHA.
- **Live candidate set (V2):** `R-A` / `R-B` / `R-C` in §V2.3 below (reference-led pairs from `DEC-P02-10`). The teal Options A/B/C in §§2–5 remain historical analysis only, superseded as candidates by `DEC-P02-10`.
- **⚠️ V3 owner-direction notice (2026-12-02) — supersedes the V2 live candidate set:** The project owner revised the Dark primary-button direction to **Smoked Obsidian · Monochrome** (black/near-black canvas; smoked monochrome glass surface; restrained glow and layered depth; monochrome primary-button treatment; violet/indigo retained as an accent role, **not** the primary button fill). The owner's instruction was to use the existing V3 specimen with that exact name **only if verified in the merged artifact**, and not to invent or recreate a different specimen. **Verification result: the name is not present in the merged artifact** (0 matches for `smoked`, `obsidian`, `monochrome`; the artifact's specimens are `Outline / Ghost`, `Premium Glass / Glow`, `Solid Accent · R-A`, `Solid Accent · R-B`, `Solid Accent · R-C`). The **previous R-B primary-fill selection is superseded**; R-B is retained as an **accent-role reference only**. All three flat candidates (`R-A` / `R-B` / `R-C`) are indigo/violet fills and are superseded **as primary-button fill candidates**. The §V2.7 selection form is **superseded as a live selection instrument** and must not be used to record an approval. Live decision brief: [DEC-P02-02 — Smoked Obsidian · Monochrome](phase-02-dec-p02-02-smoked-obsidian-monochrome-decision-brief.md). **`DEC-P02-02` remains `OPEN`/`BLOCKED`; no status of any decision changed; no specimen has passed complete contrast verification.**
- **Verified `origin/main` HEAD (V3 notice, 2026-12-02):** `bca5f9da959a045ec118e20f773a8416b123f3cd` — "Merge pull request #44 from Tanim-Boss/arena/601abb80-hsc-alim-ict-question-bank" (PR #44, `MERGED` 2026-12-02T13:17:20Z, merge commit identical to `main` HEAD). The V3 artifact on `main` at that SHA is blob `a5fd7fe0455dfa7048f608b4f6729b0ed5232bf9` (185,816 bytes), byte-identical to the working-tree copy. The V2 verification at `330b1cd` above remains the provenance of the V2 layer only.

> # **DEC-P02-02 REMAINS `OPEN` / `BLOCKED`.**
>
> This brief **prepares** the decision; it does not take it. The Dark primary action remains marked **BLOCKED (do not ship)** in `tokens.json` and `app/globals.css`. **No option below is `OWNER-APPROVED`. `DEC-P02-09` (Theme Policy) is not reopened and no other decision is affected.** Implementation of any option requires a separate, post-decision change and is not authorized by this document.
>
> **Required owner response (V2):** select `SELECT R-A`, `SELECT R-B`, `SELECT R-C`, or `REQUEST REVISION / NONE` in the [V2 Owner Decision section](#v27-owner-decision--select-one-owner--fill-in) below (or record the same choice in the Phase 02 Owner Decision Pack sign-off template). The historical teal `Option A`/`Option B`/`Option C` wording in the block above is retained for traceability and is **not** the live choice. Until the owner acts, every status in this document remains `OPEN`/`BLOCKED`.
>
> **Superseded (V3, 2026-12-02):** this V2 required response is **no longer the live instrument**. The owner's revised direction (Smoked Obsidian · Monochrome) excludes every indigo/violet flat fill as the primary-button fill, so `SELECT R-A` / `SELECT R-B` / `SELECT R-C` must not be used to record an approval. The live owner decision area is §9 of the [Smoked Obsidian · Monochrome decision brief](phase-02-dec-p02-02-smoked-obsidian-monochrome-decision-brief.md). `DEC-P02-02` remains `OPEN`/`BLOCKED`.

---

## V3 owner-direction layer (2026-12-02) — supersedes the V2 live candidate set

> **How to use this layer.** The project owner revised the Dark primary-button direction on 2026-12-02. This layer records that direction, the verification of the specimen name it depends on, and the supersession of the previous R-B primary-fill selection. It **changes no decision status**, **approves nothing**, **creates no specimen**, and **makes no claim that any glass specimen has passed complete contrast verification**. Sections V2.1–V2.7 and 1–8 below are retained as the historical record; where V3 and V2 differ, **V3 governs what the owner is being asked to decide**. Full brief: [DEC-P02-02 — Smoked Obsidian · Monochrome](phase-02-dec-p02-02-smoked-obsidian-monochrome-decision-brief.md).

### V3.1 Owner direction (recorded as given)

**Preferred Dark Theme primary button: Smoked Obsidian · Monochrome.** Visual direction: black / near-black canvas; smoked monochrome glass surface; restrained glow and layered depth; monochrome primary-button treatment; violet / indigo retained as an accent role, **not** the primary button fill. The owner's condition: use the existing V3 specimen with that exact name **if verified in the merged artifact**; **do not invent or recreate a different specimen**.

### V3.2 Verification of the specimen name — NOT VERIFIED

| Check                                                | Result                                                                                                                                                                |
| ---------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Specimen names present in the merged V3 artifact     | `Outline / Ghost` · `Premium Glass / Glow` · `Solid Accent · R-A` · `Solid Accent · R-B` · `Solid Accent · R-C`                                                       |
| `smoked` / `obsidian` / `monochrome` in the artifact | **0 matches each** (case-insensitive, whole file, blob `a5fd7fe0455dfa7048f608b4f6729b0ed5232bf9`)                                                                      |
| Same words anywhere in repository history            | **0 matches** across all 256 commits                                                                                                                                   |
| Consequence                                          | No specimen is adopted under that name; none is invented, recreated, renamed or edited; specimen identity is an unresolved prerequisite (evidence item E1)             |

The nearest existing specimen by appearance is `Premium Glass / Glow` (Dark) — near-black layered glass with a metallic edge, fine highlight and **violet** perimeter light. It is **not monochrome** and is **not** "Smoked Obsidian · Monochrome"; it may not be relabelled as such.

### V3.3 Supersession of the R-B primary-fill selection

1. **The previous R-B primary-fill selection is superseded** by the owner's 2026-12-02 direction. R-B (`#08090A` on `#7170FF`, Dark) is **not** the approved primary-button pair and must not be retained or revived as the primary-button fill.
2. **R-B is documented as an accent-role reference only.** `#7170FF` keeps its `DEC-P02-10` §4.3 role as the interactive accent (normal text on Canvas/Surface/Elevated: 5.18 / 4.96 / 4.53; large-text/icon-only on Hover: 3.82). R-B's flat-pair arithmetic (5.1850 → **5.18:1** Dark; 4.6999 → **4.70:1** Light) is retained as reference calculation only.
3. **No R-B owner-selection record exists.** A search of the §V2.7 form, the Owner Decision Pack sign-off template, the DEC-P02-01 re-scope brief §6.1 form, the full commit history, PR #44 discussion, repository issues and remote branches found **no record** of an R-B owner selection. This brief records the supersession on the owner's instruction without creating or implying a prior approval record. R-B was never `OWNER-APPROVED` in any committed revision and is not `OWNER-APPROVED` now.
4. **All three flat candidates are superseded as primary-button fill candidates.** `R-A` (`#5E6AD2`), `R-B` (`#7170FF`) and `R-C` (`#828FFF`) are members of the `DEC-P02-10` indigo accent family, and the revised direction reserves violet/indigo for the accent role. Their arithmetic in §V2.3 remains valid for the hex values it describes; none was ever approved; none may be recorded as the primary-button fill decision without a new explicit owner decision.
5. **The §V2.7 form is superseded as a live selection instrument.** It remains in this document, with every box blank, as part of the historical record.

### V3.4 Why the existing framework cannot represent the revised direction

The framework's `DEC-P02-02` question is "which flat foreground/background hex pair replaces the blocked pair?", verified by one ratio per pair and expressed as two token values. A monochrome glass treatment is a multi-layer surface specification whose contrast cannot be reduced to one ratio, whose named specimen does not yet exist in the merged artifact, and whose hierarchy consequence removes `Solid Accent`'s primary role. **A new owner decision is therefore required**, and that decision brief has been prepared with approval pending.

### V3.5 Gating conditions and required evidence

`DEC-P02-02` remains `OPEN` / `BLOCKED` until: (1) specimen identity is resolved by the owner (E1); (2) a complete, accessible contrast specification exists — layer-by-layer values for every state (`E2-Dark`, the Dark child track of aggregate `E2` under `E2-SCOPE-01` = B-3), a text-contrast method that resolves layered surfaces at **≥ 4.5:1** for normal text (E3), and boundary evidence at **≥ 3.0:1** per surface tier (E4), with monochrome differentiability (E5), accent-role separation (E6) and focus-indicator resolution (E7) — and E8–E16 scheduled under `DEC-P02-08`; (3) explicit owner approval is recorded and mirrored into the Owner Decision Pack; and (4) `DEC-P02-01` re-sign remains separate and outstanding. The full evidence table is §8.2 of the [Smoked Obsidian · Monochrome decision brief](phase-02-dec-p02-02-smoked-obsidian-monochrome-decision-brief.md).

### V3.6 Statuses preserved

`DEC-P02-02` `OPEN`/`BLOCKED` (unchanged) · `DEC-P02-01` `OPEN` (unchanged) · `DEC-P02-03`…`DEC-P02-08` `OPEN` (unchanged) · `DEC-P02-09` `OWNER-APPROVED` (unchanged) · `DEC-P02-10` `OWNER-AUTHORIZED`, direction only (unchanged) · all `OD-*` unchanged. The `BLOCKED (do not ship)` markers in `tokens.json` and `app/globals.css` remain verbatim. No production implementation, token, CSS, component, Figma, database or deployment change is made or authorized.

---

## V2 decision layer — read this first (2026-12-01)

> **How to use this revision.** Sections V2.1–V2.7 are the live, decision-ready layer for `DEC-P02-02`. Sections 1–8 below are the retained historical record (verified 2026-11-30 against the teal-first candidate set) and must not be read as the live candidate set. Where V2 and the historical sections differ, V2 governs what the owner is being asked to decide; the historical arithmetic remains valid only for the superseded teal hex values. **No part of this revision selects R-A, R-B, or R-C, records an approval, or changes any status.**

### V2.1 V2 verification basis (executed 2026-12-01)

| #   | Check                                                          | Verified result                                                                                                                                                                                     | Status |
| --- | -------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------ |
| 1   | Latest `origin/main` fetched                                   | `git fetch origin main` — up to date; `origin/main` = `330b1cd1b28b6834c0e60434a9f1087cdfd838c4`                                                                                                   | ✅     |
| 2   | PR #43 merged into `main`                                      | `gh pr view 43`: `state: MERGED`, `mergedAt: 2026-12-01T21:36:17Z`, base `main`, head `arena/341ccc30-hsc-alim-ict-question-bank`, title "Refine Phase 02 premium button study V3"                  | ✅     |
| 3   | PR #43 merge commit                                            | `mergeCommit.oid = 330b1cd1b28b6834c0e60434a9f1087cdfd838c4` — identical to `origin/main` HEAD and to this branch's base; `git merge-base --is-ancestor` confirms it is an ancestor of `origin/main` | ✅     |
| 4   | V3 artifact present on `main`                                  | `git cat-file -e origin/main:docs/design/explorations/phase-02-premium-button-study.html` succeeds; the working-tree copy is byte-identical to the merged artifact                                  | ✅     |
| 5   | This brief present on `main`                                   | `git cat-file -e origin/main:docs/design/phase-02-dec-p02-02-dark-primary-button-contrast-decision-brief.md` succeeds                                                                               | ✅     |
| 6   | Owner decision pack inspected                                  | [Phase 02 Owner Decision Pack](phase-02-owner-decision-pack.md): `DEC-P02-01` `OPEN`; `DEC-P02-02` `OPEN`; `DEC-P02-09` `OWNER-APPROVED`; `DEC-P02-10` `OWNER-AUTHORIZED` (direction only)         | ✅     |
| 7   | Reference-led foundation + re-scope briefs inspected           | [DEC-P02-10 brief](phase-02-reference-led-color-foundation-brief.md) §§4–8 and [DEC-P02-01 re-scope brief](phase-02-dec-p02-01-foundations-brand-rescope-brief.md) §6.1 define the live `R-A`/`R-B`/`R-C` candidates; no selection is recorded in either | ✅     |

Had any row failed, this revision would have stopped and reported the inconsistency instead of reconstructing evidence. No prerequisite was unavailable or inconsistent.

### V2.2 V3 visual evidence — three button families

Evidence artifact: [Premium Button Study V3](explorations/phase-02-premium-button-study.html) — a standalone specimen (no app imports, no production tokens, no implementation). It renders three families in Dark and Light across Default / Hover / Active-Pressed / Keyboard Focus / Disabled / Loading, a bilingual label hierarchy (English + বাংলা), six workflow previews per theme, a loading contract, and a contrast/focus audit panel. The families, as actually rendered in the artifact, are:

| Family              | What the V3 artifact actually shows                                                                                                                                                                                                                              | Intended hierarchy in ICT Atlas                                                                                                                           | Appropriate use                                                                                                                                 | Evidence limit                                                                                                                                                                                            |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Premium Glass / Glow | Dark: near-black layered surface (`#F7F8F8` label on the stated visible surface `#101114`), layered/metallic rim, fine highlight and low violet perimeter light. Light: clean neutral surface (`#232326` on `#F4F5F7`), precise border and modest shadow; the artifact itself states the Light treatment is an ICT Atlas proposal, not verified Design+Code Light UI. | Calm primary — the single clear next step where the action is non-destructive and the screen should stay quiet.                                          | Continue Learning, Open Question Set, Ask Tutor, Export PDF (primary export entry, per the V3 workflow previews); hero/resume entry points.       | **Experimental.** Glass/glow uses layered and gradient surfaces, so a single flat foreground/background pair cannot fully describe the rendered text contrast (the artifact's own axe run left 264 nodes incomplete for this reason — §V2.6). The glass variants have **not** passed complete contrast verification and are not candidates in `DEC-P02-02`. |
| Outline / Ghost     | Transparent/quiet surface with a metallic hairline edge and no indigo fill; Dark resting pair stated as `#F2F4F5` on `#0F1011`, Light as `#232326` on `#FFFFFF`.                                                                                                 | Secondary — supporting, reversible, or utility actions that must stay visibly subordinate to the one primary action.                                      | Log in, Chat, Cancel, Back, Preview, Filter questions, View progress, End chat, Mark for review, Review changes.                                  | Flat resting pairs are arithmetically checkable (§V2.6), but hover/pressed/focus renderings remain visual inspection of a specimen, not production verification.                                          |
| Solid Accent        | Flat filled pill in exactly one candidate pair per option (`R-A` / `R-B` / `R-C`, §V2.3); candidate values are held unchanged across resting, hover, pressed, focus, and loading renderings in the specimen.                                                       | High-impact primary — reserved for a genuinely consequential commit, one per decision context.                                                            | Submit Answer (Online Examination) and Publish Question (Staff Admin) after review/confirmation; not for routine navigation or repeated row actions. | This is the only family whose fill/foreground pairs are the subject of `DEC-P02-02`. Its flat pairs are fully calculable (§V2.3); everything else about it (elevation, motion, focus-ring geometry in the specimen) is a visual proposal, not an approved token. |

Hierarchy rule carried by the artifact and adopted as guidance here (not as a decision): **Glass = calm primary entry, Ghost = secondary/utility, Solid = high-salience commit only.** The artifact's "Direction recommendation · family, not pair approval" section states this family guidance explicitly while keeping `R-A`/`R-B`/`R-C` open. Its separate statement that `R-A` is "the closest visual fit" among the flat pairs is a **visual-preference observation about resemblance to the reference treatment**, not an accessibility ranking and not an owner selection; this brief does not adopt it as a recommendation (see §V2.4).

### V2.3 Exact candidate pairs — independently recalculated (WCAG 2.2)

Method: WCAG 2.2 relative luminance — sRGB channel linearization (`cs ≤ 0.04045 → cs/12.92`, else `((cs + 0.055)/1.055)^2.4`), `L = 0.2126·R + 0.7152·G + 0.0722·B`, ratio `(L₁ + 0.05)/(L₂ + 0.05)`. Values below were recomputed from the exact hex literals for this revision and cross-checked with the legacy `0.03928` threshold (identical to 4 decimal places). Compliance is judged on the unrounded ratio; button labels are 14 px/500, i.e. **normal text (AA ≥ 4.5:1)**, not large-scale text. Light is white on `#5E6AD2` at 4.70:1 for **all three** candidates.

**Relative luminances (full precision, 6 dp):** `#FFFFFF` L = 1.000000 · `#08090A` L = 0.002689 · `#5E6AD2` L = 0.173409 · `#7170FF` L = 0.223191 · `#828FFF` L = 0.316107.

| Candidate | Dark foreground | Dark background | Dark ratio (full precision) | Dark ratio (rounded) | Light foreground | Light background | Light ratio (full precision) | Light ratio (rounded) | AA normal text (≥ 4.5:1) |
| --------- | --------------- | --------------- | --------------------------- | -------------------- | ---------------- | ---------------- | ---------------------------- | --------------------- | ------------------------ |
| **R-A**   | `#FFFFFF`       | `#5E6AD2`       | 4.6999:1                    | **4.70:1**           | `#FFFFFF`        | `#5E6AD2`        | 4.6999:1                     | **4.70:1**            | ✅ Pass (both themes; margin +0.20) |
| **R-B**   | `#08090A`       | `#7170FF`       | 5.1850:1                    | **5.18:1**           | `#FFFFFF`        | `#5E6AD2`        | 4.6999:1                     | **4.70:1**            | ✅ Pass (Dark margin +0.69; Light +0.20) |
| **R-C**   | `#08090A`       | `#828FFF`       | 6.9484:1                    | **6.95:1**           | `#FFFFFF`        | `#5E6AD2`        | 4.6999:1                     | **4.70:1**            | ✅ Pass (Dark margin +2.45; Light +0.20) |

All three candidates match the ratios documented in the `DEC-P02-10` brief §8.5 and the re-scope brief §6.1 exactly. None reaches AAA normal text (≥ 7.0:1) in either theme; R-C Dark (6.9484) is the closest and still fails AAA. Rejected pairings, recomputed so they cannot be chosen by mistake: `#FFFFFF` on `#7170FF` = 3.8435 → **3.84:1** ❌; `#FFFFFF` on `#828FFF` = 2.8680 → **2.87:1** ❌ (fails even large text); `#F7F8F8` on `#5E6AD2` = 4.4173 → **4.42:1** ❌; `#08090A` on `#5E6AD2` = 4.2401 → **4.24:1** ❌ (normal text).

**Non-text component boundaries (SC 1.4.11, ≥ 3.0:1) for the flat Solid fills — reported separately from text contrast, never conflated:**

| Fill        | vs Canvas `#08090A` | vs Surface `#0F1011` | vs Elevated `#191A1B` | vs Hover `#28282C` | Light: vs `#FFFFFF` surface / `#F7F8F8` canvas |
| ----------- | ------------------- | -------------------- | --------------------- | ------------------ | ---------------------------------------------- |
| `#5E6AD2` (R-A fill; Light fill for all) | 4.24:1 | 4.05:1 | 3.71:1 | 3.12:1 | 4.70:1 / 4.42:1 |
| `#7170FF` (R-B Dark fill) | 5.18:1 | 4.96:1 | 4.53:1 | 3.82:1 | — (not a Light fill) |
| `#828FFF` (R-C Dark fill) | 6.95:1 | 6.64:1 | 6.08:1 | 5.12:1 | — (not a Light fill; fails as Light text/icon color, §V2.6) |

Every flat Solid fill clears SC 1.4.11 on every listed surface tier in its own theme. R-A has the tightest boundary margin (3.12:1 on a Hover-toned surface); R-C the widest. These are calculations on flat literals — they say nothing about the layered Glass surfaces, whose boundaries cannot be reduced to one ratio.

### V2.4 Actual trade-offs — visual preference is not accessibility compliance

All three candidates **pass** WCAG 2.2 AA for normal button-label text in both themes (§V2.3). Accessibility compliance therefore does **not** choose between them; what differs is margin, appearance, and token-role consequences. No option is objectively "best": a larger ratio is a larger compliance margin, not a better-looking or more appropriate button.

| Candidate | Accessibility margin (calculated)                                                                 | Appearance (visual preference — owner's judgement)                                                                 | Design-system consequence                                                                                                                                 |
| --------- | -------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **R-A**   | Passes AA in both themes with the tightest margin (+0.20 over 4.5:1); tightest SC 1.4.11 boundary headroom (3.12:1 minimum in Dark). Fails AAA. | Restrained indigo appearance with a white label; the least vivid fill and the closest flat approximation to the reference's restrained indigo/white-label language. Single-fill parity means Dark and Light buttons look the same. | One `action.primary.background` value (`#5E6AD2`) and one label value (`#FFFFFF`) across both themes — the smallest token mapping. Any future lightened hover/pressed fill has the least luminance headroom before the white label breaches 4.5:1 and must be measured, not assumed. |
| **R-B**   | Passes AA with a balanced Dark margin (5.18:1, +0.69); Light margin identical to R-A (+0.20). Fails AAA. Dark boundary headroom 3.82:1 minimum. | Bright violet Dark fill with a near-black label — visibly more saturated than R-A, less bright than R-C. Dark/light polarity diverges (dark label in Dark, white label in Light), which is precedented by the existing dark-ink-on-saturated-fill destructive pattern. | **Changes `#7170FF` from its current text-accent role to a button-fill role in Dark.** In the reference-led foundation `#7170FF` is documented as the interactive/text accent (normal text on Canvas/Surface/Elevated); promoting it to a fill means the same hex does accent-text work and filled-button work in one theme, and the two themes use different primary fills. Requires owner acceptance of that role change; it is not a purely numeric upgrade over R-A. |
| **R-C**   | Strongest calculated contrast (Dark 6.95:1, +2.45 over AA; widest boundaries, 5.12:1 minimum in Dark). Still fails AAA (6.9484 < 7.0) and Light remains 4.70:1 (+0.20) — the headline ratio applies to Dark only. | Brightest and most visually prominent fill; the most visually loud primary button on a dark screen. The near-black label keeps the label itself quiet, but the fill will dominate neighbouring content. | Uses the accent-hover step (`#828FFF`) as a Dark fill. That hex is unusable as a Light fill or Light text/icon color (2.87:1 on white), so Light must stay on `#5E6AD2` regardless — a permanent split-fill arrangement, with the brightest Dark fill carrying the most emphasis weight in every Dark primary context, including routine ones. |

Reading guidance for the owner: choose **R-A** if restrained appearance and single-fill parity matter most and the tighter margin is accepted; choose **R-B** if a balanced Dark margin with a dark label is worth re-purposing `#7170FF` as a fill; choose **R-C** if maximum Dark contrast margin is worth the brightest, most prominent fill. Each sentence mixes a calculated fact (margin) with a preference (appearance/role) — the preference half is the owner's call, and no calculation in this brief makes it.

### V2.5 Workflow-specific visual guidance (six ICT Atlas contexts)

Guidance only — it assigns **button families** to contexts; it does not change, narrow, or pre-answer the candidate color-pair decision in §V2.3. Whichever pair the owner selects will be rendered in the Solid Accent family wherever "Solid Accent" appears below. Exactly one primary action per decision context; everything else is Ghost or text-level.

| #   | ICT Atlas context | Primary action | Appropriate family for the primary | Secondary action family | High-impact handling |
| --- | ----------------- | -------------- | ---------------------------------- | ----------------------- | -------------------- |
| 1   | Student Dashboard — Continue Learning | Continue Learning | **Premium Glass / Glow** — calm resume entry on a quiet card, next to progress metadata, with no competing filled action. | Outline / Ghost (View progress). | Not high-impact. Do not promote to Solid Accent: a routine resume action rendered at commit-level salience trains students to ignore genuinely consequential buttons. |
| 2   | Question Bank — Open Question Set | Open Question Set | **Premium Glass / Glow** — one clear action per row/set, aligned with title and subject context; dense lists stay scannable. | Outline / Ghost (Filter questions, search utilities). | Not high-impact. Filters must remain visually secondary; repeating a Solid fill down a dense list would destroy the one-primary hierarchy. |
| 3   | Online Examination — Submit Answer | Submit Answer | **Solid Accent** (owner-selected pair) — the consequential commit of an examination. | Outline / Ghost (Mark for review). | **High-impact.** Stable geometry, no ambient/glass motion or glint during the exam, pending/saved status stated in words, and submission feedback independent of hue. Decorative lift is removed under reduced-motion (§V2.6); the exam context is the strongest argument for restraint around — not instead of — the Solid fill. |
| 4   | AI Tutor — Ask Tutor | Ask Tutor | **Premium Glass / Glow** — conversational entry point that can sit repeatedly in a thread without escalating salience. | Outline / Ghost (End chat). | Not high-impact. Send/stop and loading states must be explicit words ("Asking…", status text), never a spinner or color change alone; repeated Solid fills inside a conversation would over-weight every turn. |
| 5   | Paper Studio — Export PDF | Export PDF | **Premium Glass / Glow** for the export entry (as rendered in the V3 previews), keeping Preview quiet beside it. | Outline / Ghost (Preview paper, secondary file actions). | Document task, not a destructive commit: separate the main export from secondary file actions, preserve print-preview and completion feedback in text, and remember print/PDF output itself stays theme-independent Light (`DEC-P02-09`) regardless of the on-screen button. Promote to Solid only if a future workflow makes export an irreversible release step — that would be a workflow decision, not a styling default. |
| 6   | Staff Admin — Publish Question | Publish Question | **Solid Accent** (owner-selected pair), shown in the V3 previews as an equal-weight R-A/R-B/R-C comparison with no candidate preselected. | Outline / Ghost (Review changes). | **High-impact.** Permission, validation, and confirmation stay explicit and textual; a disabled Publish control must explain the missing prerequisite in words, and success/error feedback is a separate textual announcement — never button hue alone (§V2.6 loading contract). |

### V2.6 Accessibility evidence and limitations — what is verified, inspected, or untested

The V3 artifact is **visual and specimen evidence**. It is not, by itself, WCAG conformance evidence for any production component, and this brief does not claim full WCAG conformance based solely on it. The seven concerns below are kept strictly separate; a pass in one row is not evidence in another.

| Concern | What exists as evidence | Evidence class | Limitation / what remains unverified |
| ------- | ----------------------- | -------------- | ------------------------------------ |
| Text contrast | §V2.3 ratios recomputed at full precision from exact hex literals for the three flat Solid candidate pairs (both themes), plus the rejected-pair calculations. Spot-checks of the artifact's stated flat resting pairs (e.g. Ghost Dark `#F2F4F5`/`#0F1011` = 17.26:1; Glass Light `#232326`/`#F4F5F7` = 14.37:1) reproduce the artifact's arithmetic. | **Verified calculation** (flat pairs only). | Glass/Glow label contrast over layered/gradient surfaces cannot be verified by a single pair calculation; the artifact's own axe-core run (1440 px, 0 violations, 25 passes) left **264 nodes incomplete** because gradient/layered backgrounds prevent automatic resolution. Experimental glass variants have therefore **not** passed complete contrast verification. Hover/pressed tonal steps for any selected pair do not exist as tokens yet and must be measured at implementation time. |
| Non-text component boundaries (SC 1.4.11) | §V2.3 boundary table calculated for the flat Solid fills against Canvas/Surface/Elevated/Hover (Dark) and Surface/Canvas (Light); all ≥ 3.0:1 in-theme. | **Verified calculation** (flat fills only). | Glass/Ghost identification depends on rims, hairlines, and layered edges whose effective boundary contrast is a rendered-appearance question, not a single ratio. No boundary claim is made for glass surfaces. |
| Keyboard focus | The artifact specifies and renders a visible focus treatment (V3 specimen: 2 px outline with 4 px offset plus a theme-tone separator; ring-to-adjacent-stage stated as `#828FFF`/`#0F1011` = 6.64:1 Dark, `#5E6AD2`/`#F7F8F8` = 4.42:1 Light) and reports headless-Chromium keyboard-focus checks confirming the ring/offset in both themes. The production token contract elsewhere in the Foundations documents remains 2 px + 2 px offset — the specimen's 4 px offset is a visual proposal, not an approved change to that contract. | **Artifact-reported automated check + visual inspection.** | Not re-run against any production component (none exists). Focus order, focus-not-obscured behaviour in real layouts, and the offset discrepancy (2 px contract vs 4 px specimen) must be resolved and tested at implementation; SC 2.4.13 Focus Appearance is AAA and is not claimed. |
| Disabled state | The artifact renders disabled states with explicit colors rather than blanket opacity (e.g. stated effective pairs `#A1A6AD`/`#17191B` = 7.20:1 Dark glass/ghost; `#686F78`/`#F2F3F4` = 4.57:1 Light; Solid disabled blends such as `#FFFFFF`/`#616BC0` = 4.80:1) and does not rely on the disabled-component exemption for those figures. | **Visual inspection + artifact-stated calculations** (arithmetic spot-checked for the flat cases). | Disabled components are excepted from SC 1.4.3/1.4.11; the figures above are reported for readability, not as a conformance requirement. A disabled high-impact control must still explain its prerequisite in words (§V2.5, Staff Admin) — that behaviour is specified in the specimen, not implemented or tested. |
| Loading state | The artifact's loading contract: fixed 260 × 52 px geometry, label replaced by an action-specific progress phrase, decorative spinner `aria-hidden`, `aria-busy="true"`, duplicate submission prevented, success/error announced in text (`role="status"` / `role="alert"` patterns shown). | **Specification only** (behaviour contract in a specimen). | No API, submission, or application behaviour is implemented or tested by the artifact. Production loading behaviour requires implementation plus assistive-technology verification under `DEC-P02-08`. |
| Reduced motion | The artifact includes `@media (prefers-reduced-motion: reduce)` rules that remove transitions, transforms, and spinner animation, and its guidance removes decorative exam motion on request. | **Visual/code inspection of the specimen.** | Reduced-motion behaviour of any production button, and vestibular-safety review of glass glow/lift in real screens, remain untested. Print rendering of the specimen is likewise not a production print test. |
| Screen-reader announcements | The specimen markup demonstrates `aria-busy`, `role="status"`, `role="alert"`, and text-stated outcomes ("Publishing question. Please wait.", "Success · question published.", "Could not publish. Your draft is saved…"), with color never the sole signal. | **Markup inspection of the specimen; announcements not exercised.** | The artifact itself records that **screen-reader and cross-browser/device testing were not run**. No NVDA/JAWS/VoiceOver/TalkBack claim is made. Viewport checks (1440–320 px, no page-level horizontal overflow or visible label clipping) are artifact-reported layout observations, not assistive-technology results. |

**Summary of evidence classes:** verified calculations = §V2.3 flat-pair and boundary arithmetic. Visual inspection = family appearance, hierarchy, and workflow renderings in the V3 artifact. Artifact-reported checks = the headless-Chromium focus checks, axe summary, and viewport observations quoted above (accepted as reported, not independently re-executed against production code). Unverified/manual testing outstanding = screen-reader announcements, cross-browser/device behaviour, production focus order, reduced-motion behaviour in the app, glass-surface contrast, and all hover/pressed/disabled/loading behaviour in real components — all gated by `DEC-P02-08` at implementation time.

### V2.7 Owner decision — select one (owner — fill in)

> **⚠️ Superseded as a live selection instrument (V3, 2026-12-02).** The owner's revised direction reserves violet/indigo for the accent role and excludes every indigo/violet flat fill as the primary-button fill, so `SELECT R-A`, `SELECT R-B` and `SELECT R-C` below must **not** be used to record an approval. The previous R-B primary-fill selection is superseded and R-B is an accent-role reference only (§V3.3). The form is retained verbatim, with every box blank, as part of the historical record. The live owner decision area is §9 of the [Smoked Obsidian · Monochrome decision brief](phase-02-dec-p02-02-smoked-obsidian-monochrome-decision-brief.md). `DEC-P02-02` remains `OPEN`/`BLOCKED`.

> **Leave every option blank to keep `DEC-P02-02` `OPEN`/`BLOCKED`. No option is preselected and no recommendation among R-A/R-B/R-C is made by this brief or by the V3 artifact's family guidance.** Selecting a candidate resolves **only** `DEC-P02-02` (the Dark primary-button pair, with its paired Light values shown). It does **not** re-sign Foundations: **`DEC-P02-01` remains `OPEN` and still requires a separate Foundations re-sign**, `DEC-P02-09` remains `OWNER-APPROVED`, and `DEC-P02-10` remains `OWNER-AUTHORIZED` (direction only). Implementation (tokens/CSS/specimen/tests) proceeds, if at all, as a separate authorized change after both the selection below and the `DEC-P02-01` re-sign.

```markdown
### DEC-P02-02 — Dark Primary Button Contrast — OWNER SELECTION (V2, reference-led set R-A/R-B/R-C)
- [ ] **SELECT R-A** — Dark: `#FFFFFF` on `#5E6AD2` (4.6999 → 4.70:1) · Light: `#FFFFFF` on `#5E6AD2` (4.6999 → 4.70:1) — single-fill parity, restrained indigo, white label, tightest margin
- [ ] **SELECT R-B** — Dark: `#08090A` on `#7170FF` (5.1850 → 5.18:1) · Light: `#FFFFFF` on `#5E6AD2` (4.6999 → 4.70:1) — balanced Dark contrast, dark label, `#7170FF` moves from text-accent role to Dark button-fill role
- [ ] **SELECT R-C** — Dark: `#08090A` on `#828FFF` (6.9484 → 6.95:1) · Light: `#FFFFFF` on `#5E6AD2` (4.6999 → 4.70:1) — strongest Dark contrast, brightest and most visually prominent Dark fill
- [ ] **REQUEST REVISION / NONE** — none of the above; revision requested or different mapping: _______________________ (full hexes + computed ratio required)

Owner name: ______________________    Date: ____________
Signature/approval reference: ______________________
Scope acknowledged: this selection resolves DEC-P02-02 only. DEC-P02-01 still requires a separate Foundations re-sign. Implementation (tokens.json + globals.css + README §17.8 + parity re-verification) proceeds as a separate authorized change; nothing is authorized by an unchecked form.
```

Any checked box above constitutes an owner approval of that candidate **for `DEC-P02-02` only** and must be mirrored into the Phase 02 Owner Decision Pack before any implementation branch is opened. Absent that, nothing in this repository is authorized to change, and the `BLOCKED (do not ship)` markers remain exactly as they are.

---

## 1. Verified repository state (evidence, 2026-11-30)

All checks below were executed live against GitHub and the working tree on 2026-11-30. **No unexpected difference was found; work proceeded.** Had any row failed, this brief would have stopped here and reported the blocker.

| # | Check | Expected | Verified result | Status |
|---|---|---|---|---|
| 1 | Live `origin/main` HEAD | `dd4a7d4` (branch base) | `dd4a7d422582359d2f87fb9d2018eba5d24f59e5` ("Merge pull request #39 from Tanim-Boss/arena/073eafde-hsc-alim-ict-question-bank") | ✅ Match |
| 2 | PR #39 | merged | `state: MERGED`, `mergedAt: 2026-11-30T21:10:54Z`, `baseRefName: main`, `headRefName: arena/073eafde-hsc-alim-ict-question-bank`, title "docs(design): record owner-approved theme policy as DEC-P02-09" | ✅ Match |
| 3 | PR #39 merge commit | `dd4a7d4…` | `mergeCommit.oid = dd4a7d422582359d2f87fb9d2018eba5d24f59e5` — identical to `main` HEAD and to this branch's base commit | ✅ Match |
| 4 | Phase 02 Owner Decision Pack | present at `docs/design/phase-02-owner-decision-pack.md` | Present; `DEC-P02-09` recorded `OWNER-APPROVED` (2026-11-30); all other 8 decisions `OPEN` | ✅ Match |
| 5 | `DEC-P02-02` current status | `OPEN` | Pack master index row: Group A, `OPEN`, recommended Option A. Decision record heading `DEC-P02-02` — **dark primary action marked `BLOCKED`** in `tokens.json` descriptions and `app/globals.css` `BLOCKED (do not ship)` comment. Sign-off checkbox in the pack template is empty. | ✅ Match |
| 6 | `tokens.json` | contains dark primary action pair with BLOCKED note | `color.semantic.dark.action.primary.foreground` and `color.semantic.dark.text.onPrimary` both reference `{color.palette.dark.ink}` and carry the blocking description (lines 164, 178) | ✅ Match |
| 7 | `app/globals.css` dark block | `--action-primary-foreground: var(--ink)` with BLOCKED comment | lines 125 (`--action-primary-background: var(--teal);`), 124 (`--focus: var(--teal);`), 127–133 (BLOCKED comment + `--action-primary-foreground: var(--ink);`) | ✅ Match |
| 8 | `tailwind.config.ts` | `action-primary` / `action-primary-foreground` utilities | lines 70–73 map `action-primary`, `action-primary-foreground`, `action-destructive`, `action-destructive-foreground` to the CSS variables | ✅ Match |
| 9 | Runtime consumers of primary-action tokens | none expected (no UI primitives yet) | `grep` over `app/`, `components/`, `lib/`, `server/`, `tests/`, `scripts/` for `bg-action-primary`, `text-action-primary-foreground`, `text-on-primary`: **zero usage in application/component code** (only docs, `tokens.json`, `globals.css`, `tailwind.config.ts` reference them). `components/ui/` contains only an empty `.gitkeep`. | ✅ Match |
| 10 | Feature code using `--teal` directly | allowed; unaffected by this decision | `bg-teal` used for a non-button progress shimmer (`components/staff-questions/question-bank-screen.tsx:383`) and a published-status dot (`components/staff-questions/question-detail-screen.tsx:293`); `text-teal` / `border-teal` used for links, hover affordances and selection borders in `components/staff-questions/*` and `question-filters`/`question-search`/`question-pagination`/`status-panels`. None of these paints a primary button fill. | ✅ Match |
| 11 | Print path | theme-independent Light | `@media print` block in `globals.css` (lines ~175–222) re-declares the Light primitives and forces `color-scheme: light`; print is placed **after** the dark media query so equal specificity resolves to Light. `DEC-P02-09` requires print to stay theme-independent — unaffected by this decision. | ✅ Match |
| 12 | Theme-policy regression guards | tests assert system-preference theming | `tests/unit/token-parity.test.ts`, `tests/unit/system-theme.test.tsx`, `tests/e2e/smoke.spec.ts` (unchanged by this brief) | ✅ Match |

**Status vocabulary (unchanged):** `OPEN` = not approved; implementation must not assume an answer. `BLOCKED` = the specific Dark primary action pair is explicitly marked "do not ship" in tokens/CSS pending owner selection. `OWNER-APPROVED` = explicitly signed off by the project owner. Only `DEC-P02-09` carries `OWNER-APPROVED` today; this brief changes nothing.

---

## 2. Exact tokens involved and current values

### 2.1 Primitive palette (locked, `tokens.json → color.palette`)

| Token (palette path) | Hex | CSS variable (triplet) | Notes |
|---|---|---|---|
| `color.palette.dark.canvas` | `#090B0D` | `--canvas: 9 11 13;` | Dark page background |
| `color.palette.dark.surface` | `#111416` | `--surface: 17 20 22;` | Dark cards/panels/inputs |
| `color.palette.shared.elevated` | `#1B2024` | `--elevated: 27 32 36;` | Raised surfaces/popovers/dialogs/code (shared) |
| `color.palette.dark.ink` | `#F2F4F5` | `--ink: 242 244 245;` | Dark primary text |
| `color.palette.dark.muted` | `#8B949C` | `--muted: 139 148 156;` | Dark metadata/secondary (dark strong ≡ muted, approved mirror) |
| `color.palette.dark.teal` | `#55B8A5` | `--teal: 85 184 165;` | Dark primary-action fill / focus / selected / brand accent |
| `color.palette.dark.tealTint` | `#203C36` | `--teal-tint: 32 60 54;` | Selected backgrounds |
| `color.palette.light.ink` | `#17191B` | `--ink` (light block) | Near-black; candidate foreground (Option B2) |
| `color.palette.light.surface` | `#FFFFFF` | `--surface` (light block) | White |
| `color.palette.light.teal` | `#16766B` | `--teal` (light block / `22 118 107`) | Light primary-action fill |
| `color.palette.shared.accent` | `#D9E8AE` | `--accent: 217 232 174;` | Light-on-accent precedent uses light ink |

### 2.2 Semantic tokens that constitute the Dark Primary Button (exact JSON paths, `tokens.json`)

| JSON path | Current `$value` | Resolves to | CSS var / Tailwind utility | Blocked note |
|---|---|---|---|---|
| `color.semantic.dark.action.primary.background` | `{color.palette.dark.teal}` | `#55B8A5` | `--action-primary-background` / `bg-teal` (per extension) | — |
| `color.semantic.dark.action.primary.foreground` | `{color.palette.dark.ink}` | `#F2F4F5` | `--action-primary-foreground` | **Yes — "Do not ship in Dark until the owner resolves the contrast conflict; dark Canvas is a palette-safe candidate requiring approval."** |
| `color.semantic.dark.text.onPrimary` | `{color.palette.dark.ink}` | `#F2F4F5` | `--action-primary-foreground` / `text-on-primary` | **Yes — "approximately 2.17:1 … block implementation until the owner approves a contrast-safe mapping."** |
| `color.semantic.dark.action.primary.disabledBackground` | `{color.palette.dark.surface}` | `#111416` | — (no var) | — |
| `color.semantic.dark.action.primary.disabledForeground` | `{color.palette.dark.muted}` | `#8B949C` | — (no var) | — |
| `color.semantic.dark.border.focus` | `{color.palette.dark.teal}` | `#55B8A5` | `--focus` / `outline-focus` | — |
| `color.semantic.dark.border.selected` | `{color.palette.dark.teal}` | `#55B8A5` | `--border-selected` | — |

Light-theme counterparts (unchanged by every option): `action.primary.background` → `{color.palette.light.teal}` (`#16766B`), `action.primary.foreground` → `{color.palette.light.surface}` (`#FFFFFF`, 5.47:1, passes AA). Print re-declares the same Light values.

### 2.3 CSS and utilities

- `app/globals.css` — dark block (`@media (prefers-color-scheme: dark)`, lines 96–173): `--action-primary-background: var(--teal);` (line 125); **BLOCKED comment (lines 127–132)**; `--action-primary-foreground: var(--ink);` (line 133). Light block (lines 53–54) and print block (lines 200–201): `--action-primary-background: var(--teal); --action-primary-foreground: var(--surface);`
- `tailwind.config.ts` lines 70–73: `action-primary`, `action-primary-foreground`, `action-destructive`, `action-destructive-foreground` utilities bound to those variables.
- `tests/unit/token-parity.test.ts`: asserts primitive parity `tokens.json` ↔ `globals.css` (both themes), identical semantic variable names across light/dark/print, `color-scheme` handling, no `.dark` class, print-after-dark ordering. It does **not** assert the dark primary foreground value — but any option, once approved, must still be landed in `tokens.json` **and** `globals.css` together to keep parity.

### 2.4 What consumes these tokens today

**Nothing in application code.** The semantic action utilities (`bg-action-primary`, `text-action-primary-foreground`, `text-on-primary`) have **zero** usages in `app/`, `components/`, `lib/`, `server/`, `tests/`, or `scripts/`. `components/ui/` (where the future `Button` primitive will live, per `component-architecture.md` §2A "Primary Button") contains only an empty `.gitkeep`. All Phase 04H staff components consume raw semantic accents (`text-teal`, `bg-teal`, `border-teal`, `hover:border-teal`, …) for links, progress and selection — **not** the primary-action fill/foreground pair. Therefore:

- No shipped UI changes appearance under any option; the decision governs a primitive whose first consumer will be Phase 02 `components/ui/Button` (blocked anyway by Group A closure and by `DEC-P02-03`/`DEC-P02-04` for architecture/Figma gate).
- The only near-term effect is the parity contract between `tokens.json`, `globals.css`, `README.md` §17.8, and the two dependent design docs (`design-system.md`, `implementation-guidelines.md`) — all listed as downstream files in the pack record.

---

## 3. Contrast methodology and independently verified calculations

### 3.1 Formula, tools and rounding

- Standard: **WCAG 2.2** relative luminance per [WCAG 2.x §Relative luminance] / contrast-ratio definition.
- sRGB channel linearization: for channel value `c` in `[0,255]`, `cs = c/255`; if `cs ≤ 0.04045` then `cl = cs/12.92`, else `cl = ((cs + 0.055)/1.055)^2.4`.
- Luminance: `L = 0.2126·R + 0.7152·G + 0.0722·B`.
- Contrast ratio: `(L₁ + 0.05) / (L₂ + 0.05)` where `L₁ ≥ L₂`.
- Cross-check: recomputed with the legacy `0.03928` threshold — **identical to 4 decimal places for every pair below** (the discontinuities are not exercised at these values).
- **Rounding methodology:** values are computed at full double precision and reported rounded to **2 decimals, round-half-up** (e.g. `8.2473 → 8.25`, `2.1665 → 2.17`, `4.9597 → 4.96`, `3.0014 → 3.00`). Compliance judgements use the unrounded value; nothing in this brief passes or fails on a rounding edge except Option C's elevated-surface boundary (see §4.3), which is reported exactly.
- Thresholds (WCAG 2.2): normal text **AA ≥ 4.5:1** (button labels are 14 px/500 — they are *not* large-scale text); large-scale text (≥ 18 pt / 24 px, or ≥ 14 pt / 18.66 px bold) **AA ≥ 3.0:1**; AAA normal ≥ 7.0:1; **SC 1.4.11 Non-text Contrast AA ≥ 3.0:1** for visual information required to identify UI components and their states; inactive (disabled) components are excepted from SC 1.4.3/1.4.11 but are still reported. **Focus appearance geometry (2 px/2 px) is specified by the token contract and is not a color-contrast claim; SC 2.4.13 Focus Appearance is a AAA criterion and is not required by AA. SC 2.4.11 (Focus Not Obscured, AA) concerns occlusion, not color.** Text and non-text results are therefore reported separately below and never conflated.

### 3.2 Verification of the previously documented figures

Every decision-critical figure in `phase-02-contrast-and-foundations-brief.md` §2.1–2.2 was recomputed from exact hex values:

| Pair | Documented | Recomputed | Match |
|---|---|---|---|
| Dark `Ink` `#F2F4F5` on Dark `Teal` `#55B8A5` (current) | 2.17:1 | **2.17:1** (2.1665) | ✅ |
| Light `Surface` `#FFFFFF` on Light `Teal` `#16766B` (light baseline) | 5.47:1 | **5.47:1** (5.4719) | ✅ |
| Option A — `#090B0D` on `#55B8A5` | 8.25:1 | **8.25:1** (8.2473) | ✅ |
| Option B — `#111416` on `#55B8A5` | 7.74:1 | **7.74:1** (7.7375) | ✅ |
| Option B variant — `#17191B` on `#55B8A5` | 7.37:1 | **7.37:1** (7.3749) | ✅ |
| Option C — `#F2F4F5` on `#16766B` | 4.96:1 | **4.96:1** (4.9597) | ✅ |
| Option C — `#FFFFFF` on `#16766B` | 5.47:1 | **5.47:1** (5.4719) | ✅ |
| Option C boundary — `#16766B` vs `#090B0D` | 3.60:1 | **3.60:1** (3.6026) | ✅ |
| Option C boundary — `#16766B` vs `#111416` | 3.38:1 | **3.38:1** (3.3799) | ✅ |
| Ancillary precedent — dark destructive `#090B0D` on `#E0877F` | 7.73:1 | **7.45:1** (7.4547) | ⚠️ Doc discrepancy (still AA & AAA) |
| Ancillary precedent — light ink `#17191B` on Accent `#D9E8AE` | 13.99:1 | **13.52:1** (13.5180) | ⚠️ Doc discrepancy (still AA & AAA) |
| Dark `Ink` `#F2F4F5` on `Canvas` `#090B0D` | 17.87:1 | **17.87:1** (17.8676) | ✅ |
| Light `Ink` `#17191B` on `Canvas` `#FAFAFA` | 16.89:1 | **16.89:1** (16.8885) | ✅ |
| Dark `Muted` `#8B949C` on `Surface` `#111416` | 6.00:1 | **6.00:1** (6.0008) | ✅ |
| Light `Muted` `#777D83` on `#FFFFFF` | 4.16:1 | **4.16:1** (4.1621) | ✅ |
| Light `Muted Strong` `#6B7076` on `#FFFFFF` | 4.99:1 | **4.99:1** (4.9947) | ✅ |
| Dark `Amber` `#D9A857` on `Surface` `#111416` | 8.53:1 | **8.53:1** (8.5330) | ✅ |
| Dark `Red` `#E0877F` on `Surface` `#111416` | 6.99:1 | **6.99:1** (6.9940) | ✅ |
| Light `Amber` `#B77C2B` on `#FFFFFF` | 3.54:1 | **3.54:1** (3.5405) | ✅ |
| Light `Red` `#B6534C` on `#FFFFFF` | 4.85:1 | **4.85:1** (4.8491) | ✅ |
| Dark `Teal` `#55B8A5` on `Teal Tint` `#203C36` | ≈ 5.0:1 | **4.99:1** (4.9890) | ✅ |
| Light `Teal` `#16766B` on `Teal Tint` `#E7F3EF` | ≈ 4.8:1 | **4.81:1** (4.8112) | ✅ |

The two discrepancies (`7.73 → 7.45`, `13.99 → 13.52`) are reproduced here exactly as labelled, with the recomputed values. They concern **precedent comparisons only**, not the option pairs being decided; both recomputed pairs still pass AA and AAA, so no compliance conclusion, precedent argument, or token mapping changes. The originating brief is annotated (not rewritten) to point here.

### 3.3 Decision-critical results (text contrast)

| Pair | Foreground | Background | Ratio | AA normal (4.5) | AA large (3.0) | AAA normal (7.0) |
|---|---|---|---|---|---|---|
| **Current** (blocked) | `#F2F4F5` | `#55B8A5` | **2.17:1** (2.1665) | ❌ Fails | ❌ Fails | ❌ Fails |
| **Option A** | `#090B0D` (`dark.canvas`) | `#55B8A5` (`dark.teal`) | **8.25:1** (8.2473) | ✅ Pass | ✅ Pass | ✅ Pass |
| **Option B1** | `#111416` (`dark.surface`) | `#55B8A5` (`dark.teal`) | **7.74:1** (7.7375) | ✅ Pass | ✅ Pass | ✅ Pass |
| **Option B2** (alt foreground, same fill) | `#17191B` (`light.ink`) | `#55B8A5` (`dark.teal`) | **7.37:1** (7.3749) | ✅ Pass | ✅ Pass | ✅ Pass |
| **Option B3** (audit only) | `#1B2024` (`shared.elevated`) | `#55B8A5` | 6.87:1 (6.8710) | ✅ Pass | ✅ Pass | ❌ Fails AAA |
| **Option C1** (documented candidate) | `#F2F4F5` (`dark.ink` — unchanged) | `#16766B` (`light.teal`) | **4.96:1** (4.9597) | ✅ Pass (margin +0.46) | ✅ Pass | ❌ Fails AAA |
| **Option C2** (documented candidate) | `#FFFFFF` (`light.surface`) | `#16766B` (`light.teal`) | **5.47:1** (5.4719) | ✅ Pass | ✅ Pass | ❌ Fails AAA |

### 3.4 Non-text / component-boundary results (SC 1.4.11, ≥ 3.0:1) — kept strictly separate

The Dark primary button has no border by default (flat teal fill), so its boundary against the page/panel behind it is a SC 1.4.11 visual-identification signal:

| Fill | vs `Canvas #090B0D` | vs `Surface #111416` | vs `Elevated #1B2024` | AA boundary (≥ 3.0) |
|---|---|---|---|---|
| `#55B8A5` (Options A & B fill) | **8.25:1** | **7.74:1** | **6.87:1** | ✅ Pass with margin on every surface tier |
| `#16766B` (Option C fill) | **3.60:1** (3.6026) | **3.38:1** (3.3799) | **3.00:1** (3.0014, unrounded) | ⚠️ Passes on Canvas/Surface; **effectively at the 3.0 floor on Elevated** (popovers/dialogs) |
| `#16766B` focus ring adjacency vs `#55B8A5`-family accents | ring `#55B8A5` vs fill `#16766B` = **2.18:1** | — | — | n/a — see note |

Notes on the non-text checks:

1. **Focus indicator (identical under all options).** `--focus` = Dark `Teal` `#55B8A5` (`semantic.dark.border.focus`), drawn as a **2 px outline with 2 px offset** (`tokens.json → accessibility.focus`; `component-architecture.md` state contract F). The offset separates the ring from the button fill by 2 px of the underlying surface, so SC 1.4.11 adjacency is judged against that surface (`#55B8A5` vs `#090B0D` = 8.25:1; vs `#111416` = 7.74:1; vs `#1B2024` = 6.87:1 — all ≥ 3.0:1). The ring is *not* drawn on the fill. Under Option C the fill becomes `#16766B`; the outer edge of the ring still abuts the page surface (≥ 6.87:1), but ring-against-fill is 2.18:1 — compliant in place, noticeably lower-contrast at the seam and worth the owner's eye during specimen review. SC 2.4.11 (Focus Not Obscured, AA) is about occlusion and is satisfied by opaque fills/offset, independent of palette.
2. **Disabled state (identical under A/B/C).** Dark disabled primary = `disabledForeground` `dark.muted` `#8B949C` on `disabledBackground` `dark.surface` `#111416` = **6.00:1** (above the 4.5 normal bar anyway; disabled components are excepted from SC 1.4.3/1.4.11, reported for completeness). Option C does not alter the disabled pair.
3. **Icons inside the button.** All options use the same foreground for label and glyph, so a meaningful 16/20/24 px icon inherits the text ratios above; SC 1.4.11 ≥ 3.0:1 is exceeded in every candidate.
4. **Selected/focus/link teal `#55B8A5` on `Teal Tint #203C36`** (selection pills, not the button) = **4.99:1**; Light `#16766B` on `#E7F3EF` = **4.81:1** — unchanged by this decision.

### 3.5 Large-text reference

Buttons use the `button` type token (14 px / 500) — never large-scale. Even if an owner someday considered a 24 px/600 label, the current blocked pair fails 3.0:1 anyway (2.17:1), so the conflict is not a large-text edge case.

---

## 4. Option-by-option design-system consequences

Legend: **AA** = WCAG 2.2 AA (normal text 4.5:1; non-text 3.0:1). Each subsection is verified against the repository, not assumed: no hover/pressed **color** token exists for `action.primary` in `tokens.json` today; hover is contracted behaviourally (pointer-only enhancement, never the sole affordance, README §17.16 "Subtle hover backgrounds (Canvas/Elevated shift, 120 ms); never a hard colour swap"); active/pressed is state contract `A` (button press feedback ≤ 100 ms, width-stable loading, README §17.8). This brief therefore documents *implications and constraints*, not invented color values.

### 4.1 Option A — Dark `Canvas` (`#090B0D`) foreground on Dark `Teal` (`#55B8A5`) fill  — *engineering recommendation*

- **Dark theme primary button appearance (default):** flat `#55B8A5` fill, near-black `#090B0D` label and icon — a dark "ink on candy teal" pill identical in logic to the already-approved Dark Destructive pattern (`onDestructive` = `dark.canvas` on `dark.red` `#E0877F`, `tokens.json` `color.semantic.dark.action.destructive.foreground`, **7.45:1** recomputed) and to the shared Accent precedent (`light.ink` on `#D9E8AE`, 13.52:1 recomputed). Diametric inverse of the Light theme (`#FFFFFF` on `#16766B`), which remains unchanged.
- **Hover:** no hover color token is defined for `action.primary` (verified). Whatever tonal step is specified at implementation time (per README §17.16, a "Canvas/Elevated shift," 120 ms, never a hard swap) must preserve ≥ 4.5:1 for the `#090B0D` label against the hovered fill; the computed headroom is generous in both directions — a *lightened* fill only widens the ratio, and the fill (L = 0.3893) may *darken* by up to ≈ 51 % in relative luminance (down to L ≈ 0.190) before the 4.5:1 floor is reached with a `#090B0D` label. (Reference bounds: Option B1 `#111416` label → ≈ 47 %, floor L ≈ 0.205; Option B2 `#17191B` label → ≈ 44 %, floor L ≈ 0.218.)
- **Active (pressed):** same constraint as hover; press feedback ≤ 100 ms with stable width (README §17.8, component-architecture state `A`). A subtle "pressed" tonal step keeps `#090B0D` contrast ≥ 4.5:1 within the same computed bound.
- **Disabled:** unchanged — `#8B949C` on `#111416` = 6.00:1; inactive exemption not needed to pass.
- **Focus:** unchanged — 2 px `#55B8A5` outline, 2 px offset, `:focus-visible`; adjacency evaluated against the surrounding surface (8.25/7.74/6.87:1), never against the fill. No conflict with the fill hue shift relative to Option C.
- **Text/icon contrast:** 8.25:1 — exceeds AA and AAA normal (7.0) and every non-text bar, with headroom for future hover/pressed darkening (see above) and for tinted disabled-opacity treatments.
- **Consistency with existing semantic tokens:** mirrors `action.destructive` (`dark.canvas` foreground) and `text.onAccent` (light ink foreground); keeps `--teal` `#55B8A5` as the *single* dark teal across primary fill, focus ring, selected border, links-hover and brand moments; `text.onPrimary` and `action.primary.foreground` remain one aliases-of-one-another pair (`--action-primary-foreground`), preserving the CSS/token twin-declaration model.
- **Components/surfaces consuming the same tokens:** none today (§2.4); on approval, only the future `components/ui/Button` (Primary variant) and any primary CTA built on it would consume them. `--teal` itself (links, progress, status dot, focus, selected) is **not** touched, so no other Phase 04H staff surface changes appearance.
- **Unintended global color change:** none. The change is confined to two foreground references (`text.onPrimary`, `action.primary.foreground`) in `tokens.json`, one CSS alias value (`--action-primary-foreground: var(--canvas)`) and the matching parity docs. No token rename, no new hex, no change to Light/print themes, no change to destructive/accent/state hues.
- **WCAG 2.2 AA:** SC 1.4.3 normal text **pass (8.25:1, +3.75 over bar, AAA too)**; SC 1.4.11 boundary pass with 6.87–8.25:1 margin; SC 2.4.7/2.4.11 focus handling unchanged; SC 1.4.1 not implicated (label present); SC 1.4.3 inactive pair still ≥ 4.5. **AA on every applicable criterion, with margin.**
- **Trade-off / cost:** dark-on-bright button is high-emphasis — the most visually loud element on a dark screen (by design, "one primary action per decision context"). It diverges from the Light theme's white-on-teal polarity (an intentional, precedented split: Dark Destructive already inverts to dark-on-red). Owners who want polarity parity with Light are really asking for Option C; owners who want a marginally softer dark ink are looking at Option B.
- **Implementation manifest if approved (not executed here):** `tokens.json` (2 `$value` reference swaps `{color.palette.dark.ink}` → `{color.palette.dark.canvas}` on `text.onPrimary` + `action.primary.foreground`, remove/replace the two BLOCKED `$description`s); `app/globals.css` (`--action-primary-foreground: var(--canvas);` + remove/replace BLOCKED comment); `README.md` §17.8 primary-button row; `design-system.md` §2 & §7 blocker note; `implementation-guidelines.md` §2 blocker note; re-run `tests/unit/token-parity.test.ts` + `system-theme` + `smoke`; update `phase-02-contrast-and-foundations-brief.md` marker. **None of this is performed by this brief.**

### 4.2 Option B — Dark `Surface` (`#111416`) foreground on Dark `Teal` (`#55B8A5`) fill

Two documented foreground candidates; the pack/brief Option B refers first to B1:

- **Option B1 (`dark.surface` `#111416`, preferred of B):** 7.74:1 — AA and AAA normal text; boundary identical to A (fill is `#55B8A5`).
- **Option B2 (`light.ink` `#17191B`, cross-theme token reuse):** 7.37:1 — AA and AAA normal text; same boundary; slightly lighter warm-black than B1.
- **Option B3 (`shared.elevated` `#1B2024`):** audited for completeness — 6.87:1, still AA normal but fails AAA (7.0) and is the weakest of the dark-on-teal family; not documented as a candidate and not recommended; recorded so the owner sees the curve.
- **Dark theme primary button appearance (default):** visually near-indistinguishable from Option A; `#111416` vs `#090B0D` label difference is ~1.07:1 apart and imperceptible at button sizes.
- **Hover / active:** same contract and same computed headroom as Option A, minus ~0.5 ratio of headroom (B1 7.74 vs A 8.25; B2 7.37). Any future hovered fill must keep ≥ 4.5:1 — same one-step-shift reasoning.
- **Disabled:** unchanged — 6.00:1.
- **Focus:** unchanged — 2 px `#55B8A5` outline + 2 px offset; unaffected by B1 vs B2.
- **Text/icon contrast:** B1 7.74:1 (AAA), B2 7.37:1 (AAA) — comfortable, slightly less than A.
- **Consistency with existing semantic tokens:** B1 reuses a *dark* palette token (`dark.surface`) — but `surface` is a *background* token everywhere in the system (cards, inputs, `surface-selected` base, disabled backgrounds); promoting it to a foreground breaks the surface/ink polarity convention and adds a second "dark ink" for text (`ink` vs `surface`) without precedent. `action.destructive.foreground` uses `dark.canvas`, not `dark.surface`. B2 reuses a *light-theme* palette token (`light.ink`) — the one cross-theme token reuse that already exists is `shared.*` (elevated/accent/code-ink), which is explicitly shared; B2 would smuggle a light token into a dark semantic role and is the least consistent of the three.
- **Components/surfaces consuming the same tokens:** same as A — no one today; future `components/ui/Button` only.
- **Unintended global color change:** none (foreground-only). Same blast radius as A.
- **WCAG 2.2 AA:** SC 1.4.3 pass (B1/B2, AAA included); SC 1.4.11 boundary pass with full headroom; focus unchanged; 1.4.1 not implicated. **AA with margin, margin smaller than A.**
- **Trade-off / cost:** 0.5–0.9 ratio of contrast headroom sacrificed for a cosmetically "softer" near-black against `#55B8A5`. Zero functional benefit over A; one convention (surface-as-foreground) or one cross-theme reuse (B2) imported. Reasonable visual preference pick; weaker consistency story.
- **Implementation manifest if approved:** identical to Option A with `{color.palette.dark.surface}` (B1) or `{color.palette.light.ink}` (B2) substituted; same file set, same tests.

### 4.3 Option C — Light foreground on darker fill `#16766B` (cross-theme fill swap)

Two documented foreground candidates on `#16766B` (light `Teal`):

- **Option C1 (`dark.ink` `#F2F4F5` — the *unchanged* `text.onPrimary`):** **4.96:1** (4.9597) — AA normal (margin +0.46), **fails AAA**. No foreground token edit required; only `action.primary.background` changes.
- **Option C2 (`#FFFFFF`, i.e. `light.surface`):** **5.47:1** — AA normal; fails AAA. Matches the Light theme exactly (`#FFFFFF` on `#16766B`, also 5.47:1) — full polarity parity across themes.
- **Dark theme primary button appearance (default):** the Light-theme button, verbatim — `#FFFFFF`/`#F2F4F5` on `#16766B`. Polarity-consistent with Light; consistent with README §17.2 tables that already print "white on Teal ≈ 5.5:1".
- **Hover / active:** same undefined-token situation, and the headroom is tight and *bidirectional* for both candidates. Text side — a *lightened* hover/pressed fill erodes the label ratio: C1 (`#F2F4F5`) breaches 4.5:1 once the fill's relative luminance exceeds ≈ 0.1615 (`#16766B` = 0.1419; headroom +13.8 %); C2 (`#FFFFFF`) breaches at ≈ 0.1833 (headroom +29.2 %). Non-text side — a *darkened* fill preserves the text ratio but collapses the SC 1.4.11 boundary: against Elevated `#1B2024` the fill may not darken at all (floor L = 0.1418 vs current 0.1419 — margin +0.0001, ≈ 0.1 %); against Surface it may darken only ≈ 15 % (floor L = 0.1203, i.e. to ≈ 3.38:1 at rest dropping below 3.0); against Canvas ≈ 23 % (floor L = 0.1098). Any darkened pressed step on an Elevated surface (popover/dialog) lands **below** SC 1.4.11. Under Option C both directions are tightly bounded and must be measured at implementation time, not assumed.
- **Disabled:** unchanged — `#8B949C` on `#111416` = 6.00:1 (disabled pair is surface-based and untouched).
- **Focus:** unchanged token (`--focus: #55B8A5`) and unchanged geometry (2 px outline, 2 px offset — the offset ring abuts the surrounding surface, never the fill; adjacency vs Surface/Canvas/Elevated is 7.74/8.25/6.87:1, identical under all options). What changes under C is the *seam* between ring and fill: hue-identical under A/B (`#55B8A5` ring on `#55B8A5` fill, with the 2 px offset gap separating them) versus two-teal adjacency (`#55B8A5` ring vs `#16766B` fill = **2.18:1**). Both are compliant because SC 1.4.11 adjacency is judged against the outer surface; the seam is simply dimmer under C and deserves explicit owner specimen review — not an AA failure.
- **Text/icon contrast:** C1 4.96:1 (AA, tight), C2 5.47:1 (AA). Neither is AAA. Icons inherit the same ratios; SC 1.4.11 ≥ 3.0:1 met comfortably.
- **Consistency with existing semantic tokens:** this option *imports* `light.teal` into the dark semantic `action.primary.background` slot (or hard-codes `22 118 107` in `globals.css`, per the contrast brief's documented diff). It deliberately splits the Dark teal identity: `#55B8A5` remains for focus/links/selected/state text/progress/brand, while `#16766B` becomes the primary fill — two mid-teals in one theme, ~0.25 luminance apart, one doing "accent/focus" and one "primary fill". It also makes the dark button byte-identical to the light button, which is the polarity parity some owners may want.
- **Components/surfaces consuming the same tokens:** none today; future primary buttons only. **Critical mapping caveat (verified in repo):** `semantic.dark.action.primary.background`'s extension declares `tailwindClass: "bg-teal"`, and `tailwind.config.ts` maps `bg-teal` → `var(--teal)` = `#55B8A5`. If Option C ships via a raw `--action-primary-background: 22 118 107` override without also re-binding `bg-teal` (or if any component uses `bg-teal` for the primary fill), the dark primary button would render `#55B8A5` under the new light foreground → C1 pair on `#55B8A5` = **2.17:1** — the exact blocked failure resurrected by the mapping, not by the palette. The documented Option C diff explicitly requires primary buttons to consume `bg-action-primary text-action-primary-foreground` and **not** `bg-teal`; that requirement is mandatory, not advisory, under this option.
- **Unintended global color change:** highest of the three. The fill itself changes in every current and future dark primary CTA; any existing rule that assumes "dark primary fill == `#55B8A5`" (there is exactly one: the token alias `bg-teal` and the contrast-checked `#55B8A5` boundaries quoted in README/design-system) becomes stale; the dark/light teal pair is no longer one hue; `--teal` and `--action-primary-background` genuinely diverge for the first time. No other component changes (nothing consumes the pair yet), but the *meaning* of `bg-teal` in dark becomes ambiguous until the extension mapping is resolved in the same change.
- **WCAG 2.2 AA:** SC 1.4.3 pass (C1/C2) but C1's margin is 0.46 and AAA is unreachable without abandoning polarity; SC 1.4.11 boundary: 3.60/3.38/3.00 — pass on Canvas/Surface, **at the 3.0 floor on Elevated**; hover/pressed directions are constrained to non-darkening; focus seam 2.18:1 (compliant adjacency placement, lowest visual separation); 1.4.1 not implicated; disabled exempt but unchanged. **AA on paper; least margin; one criterion (Elevated boundary) effectively at threshold.**
- **Trade-off / cost:** preserves white-on-dark-teal polarity and requires the smallest *foreground* edit (C1 needs none) — at the price of splitting the dark teal identity, ~2.2× lower boundary headroom on elevated surfaces, the `bg-teal` remap hazard above, and a hard requirement that implementation adjust the token→utility mapping rather than only the value.
- **Implementation manifest if approved (not executed here):** `tokens.json` (`action.primary.background` → `{color.palette.light.teal}`; optionally `text.onPrimary` → `{color.palette.light.surface}` for C2; **and re-resolve the `tailwindClass: "bg-teal"` extension**); `app/globals.css` (`--action-primary-background: 22 118 107;` per the documented diff, plus the mandatory `bg-action-primary` consumption rule); `README.md` §17.2/§17.8; `design-system.md` §2; `implementation-guidelines.md` §2; re-run parity/theme tests. **None of this is performed by this brief.**

### 4.4 Side-by-side summary

| Dimension | Option A (Canvas on Teal) | Option B1 (Surface on Teal) | Option B2 (light Ink on Teal) | Option C1 (Ink on #16766B) | Option C2 (White on #16766B) |
|---|---|---|---|---|---|
| Normal text | **8.25:1** AAA | **7.74:1** AAA | **7.37:1** AAA | **4.96:1** AA (thin) | **5.47:1** AA |
| AAA (7.0) | ✅ | ✅ | ✅ | ❌ | ❌ |
| Boundary vs Canvas / Surface / Elevated | 8.25 / 7.74 / **6.87** | identical | identical | 3.60 / 3.38 / **3.00** | identical |
| Fails/breaches anything | No | No | No (convention) | AAA; Elevated at floor | AAA; Elevated at floor |
| New hex values | None | None | None | None (reuses light teal) | None |
| Palette-token consistency | Mirror of `onDestructive` | New surface-as-foreground pattern | Cross-theme token reuse | Splits dark teal identity; `bg-teal` remap hazard | Same as C1; exact Light-pair parity |
| Code/token blast radius | 2 value refs + CSS alias | Same as A | Same as A | 1 background ref + extension + CSS raw triplet + consumption rule | Same as C1 + foreground ref |
| Light theme impact | None | None | None | None (but byte-identical dark pair) | None |
| Risk of unintended global change | Lowest | Lowest | Low | **Highest** (fill + mapping) | **Highest** |
| Owner-visible look | Dark-on-candy-teal, bold | Identical, hair softer | Identical, hair warmer black | White-on-dark-teal (light-button look) | White-on-dark-teal |

---

## 5. Recommendation (engineering) — not an owner decision

> **V2 note (2026-12-01): historical only.** The Option A recommendation in this section concerns the retired teal candidate set and is **not** a recommendation among the live `R-A`/`R-B`/`R-C` candidates. This V2 revision makes **no recommendation and no selection** among `R-A`, `R-B`, or `R-C` (§V2.4, §V2.7). The section is retained verbatim as the historical engineering record for the superseded teal analysis.

**The engineering recommendation is Option A — Dark `Canvas` (`#090B0D`) foreground on Dark `Teal` (`#55B8A5`).** Evidence, in order of weight:

1. **Contrast headroom, verified independently:** 8.25:1 normal text — clears AA (4.5), large-text (3.0) and AAA (7.0) with room for future tonal hover/pressed steps; every boundary tier clears SC 1.4.11 (6.87:1 on Elevated, 7.74:1 on Surface, 8.25:1 on Canvas).
2. **Zero new values, minimal diff:** two `$value` reference swaps + one CSS alias + docs. No palette extension, no utility remap, no consumption rule change.
3. **Precedent-consistent:** identical structure to the already-recorded Dark Destructive mapping (`canvas` foreground on saturated fill) and the shared Accent mapping (dark ink on pale accent). Option B invents a new pattern (surface-as-foreground) or a cross-theme reuse (B2); Option C splits the dark teal identity and carries the verified `bg-teal` mapping hazard.
4. **Blast radius:** foreground-only; `--teal` and every non-button consumer (links, focus ring, selection, progress, Phase 04H staff accents) demonstrably untouched; no change to Light or print; parity test contract preserved by landing tokens + CSS together.
5. **Reversibility & auditability:** single-decision, two-file semantic change; trivial to re-run parity/axe/visual checks afterwards.

**Honest costs of Option A:** (a) dark-theme button polarity diverges from Light's white-on-teal (precedented, not accidental); (b) the button is intentionally high-emphasis on a dark canvas — owners who find it too loud should pick Option B (−0.5 ratio), not Option C; (c) AAA headroom is spent slowly by unmeasured future hover steps — hover must be specified and re-measured at implementation time. Option C is the only option that preserves white polarity, and it does so at the cost of the weakest boundary margins (3.00:1 on Elevated), a mandatory utility-mapping fix, and a split teal identity.

**What the recommendation is not:** it is not a selection and not a precedent to be acted on. The BLOCKED markers in `tokens.json` (lines 164, 178) and `app/globals.css` (lines 127–133) stay exactly as they are. No file in the implementation manifest (§4.1) is edited by this brief.

**DEC-P02-02 remains `OPEN`/`BLOCKED` until the project owner explicitly selects a resolution.** *(Revision 4 note: the teal options A/B/C listed here and in §5 are superseded as candidates by `DEC-P02-10`; the owner's live choices are now recorded in the [Reference-Led Color Foundation Brief](phase-02-reference-led-color-foundation-brief.md) §7.1 — this brief is retained as historical analysis.)* `DEC-P02-09` remains `OWNER-APPROVED` and untouched; no other decision, status, theme policy, typography/licensing decision, component-architecture or Figma approval, or Open Decision (`OD-*`) is modified, approved, implied, or reordered by this document.

---

## Owner Selection Area (owner — fill in)

> **Revision 4: superseded as candidates.** The teal checkboxes below record the retired teal-first set for traceability. A selection made against the reference-led palette (`DEC-P02-10` brief §7.1) must instead be recorded in the Owner Decision Pack sign-off template (or as a new owner instruction) and mirrored here by reference. Leaving every box unchecked keeps `DEC-P02-02` `OPEN`/`BLOCKED`.
>
> Copy this block, or answer in the Phase 02 Owner Decision Pack sign-off template. **Leaving every box unchecked keeps `DEC-P02-02` `OPEN`/`BLOCKED`.** This area is intentionally separated from the recommendation above.
>
> **V2 pointer (2026-12-01):** the live owner selection for the reference-led set is §V2.7 above (`SELECT R-A` / `SELECT R-B` / `SELECT R-C` / `REQUEST REVISION / NONE`, all blank). Do not use the retired teal checkboxes below to record an `R-A`/`R-B`/`R-C` choice.

```markdown
### DEC-P02-02 — Dark Primary Button Contrast — OWNER SELECTION (teal set — RETIRED by DEC-P02-10)
- [ ] **Option A** — Dark Canvas `#090B0D` on Dark Teal `#55B8A5` (8.25:1; AAA; superseded as candidate by DEC-P02-10 — requires explicit owner exception)
- [ ] **Option B1** — Dark Surface `#111416` on Dark Teal `#55B8A5` (7.74:1; AAA)
- [ ] **Option B2** — Light Ink `#17191B` on Dark Teal `#55B8A5` (7.37:1; AAA)
- [ ] **Option C1** — Dark Ink `#F2F4F5` on `#16766B` (4.96:1; AA only; boundary floor 3.00:1 on Elevated; requires bg-action-primary consumption + token-util remap)
- [ ] **Option C2** — White `#FFFFFF` on `#16766B` (5.47:1; AA only; boundary floor 3.00:1 on Elevated; same remap requirement)
- [ ] None of the above — I require a different mapping: _______________________

Owner name: ______________________    Date: ____________
Signature/approval reference: ______________________
Scope acknowledged: docs-only change; implementation (tokens.json + globals.css + README §17.8 + parity re-verification) proceeds as a separate authorized change.
```

Any checked box above **constitutes an owner approval of that option for `DEC-P02-02` only** and must be mirrored into the Owner Decision Pack before any implementation branch is opened. Absent that, nothing in this repository is authorized to change.

---

## 6. Documentation discrepancies found and how they are handled

| # | Document / location | Documented | Recomputed (exact) | Handling in this brief |
|---|---|---|---|---|
| D1 | `phase-02-contrast-and-foundations-brief.md` §2.1 (precedent row) | Dark Destructive `#090B0D` on `#E0877F` = **7.73:1** | **7.45:1** (7.4547) | Annotated in place (additive note); precedent argument preserved (still AAA) |
| D2 | `phase-02-contrast-and-foundations-brief.md` §2.1 (precedent row) | Light Ink `#17191B` on Accent `#D9E8AE` = **13.99:1** | **13.52:1** (13.5180) | Annotated in place (additive note); precedent argument preserved (still AAA) |

Both discrepancies are to these two precedent figures only. **No decision-critical pair is affected** (all seven entries in §3.2 verified exactly). No document was rewritten to harmonize the numbers; notes were appended, keeping the original text visible. If the owner wants the two precedent lines formally re-stated, that edit belongs to the same post-decision hygiene pass as the rest of the manifest — not to this brief.

## 7. Scope, restrictions honoured, and non-goals

Honoured (verified against the diff): no change to `docs/design/tokens.json`; no change to `app/globals.css`, `tailwind.config.ts` or any application code; no change to components, tests, or workflows; no option implemented; the `BLOCKED (do not ship)` markers remain verbatim; **no status of `DEC-P02-01` or `DEC-P02-03`…`DEC-P02-09` was changed**; theme policy untouched (`DEC-P02-09` and the `prefers-color-scheme` mechanism are not modified); typography/font licensing untouched; component architecture and Figma approval untouched. No hosted environment accessed; no deployment; no PR merged/approved/closed; one branch, one PR, not merged.

Non-goals / explicitly out of scope: implementing or prototyping any option; hover/pressed/loading color values (undefined in the token contract today — specified at implementation time); changing `README.md`, `design-system.md`, `implementation-guidelines.md` normative text (those edits belong to the post-decision manifest); re-opening `DEC-P02-09`; any `OD-*` decision; Phase 02 Figma deliverables; any new Figma frame; any font or asset.

## 8. Verification log (commands and results, 2026-11-30)

| Step | Command / source | Result |
|---|---|---|
| Live main HEAD | `gh api repos/Tanim-Boss/HSC-ALIM-ICT-Question-Bank/branches/main --jq '.commit.sha + " " + .commit.commit.message'` | `dd4a7d422582359d2f87fb9d2018eba5d24f59e5 Merge pull request #39 …` |
| PR #39 state | `gh pr view 39 --json …` | `MERGED`, merge commit `dd4a7d4…`, merged 2026-11-30T21:10:54Z, base `main` |
| Token/CSS evidence | `sed`/`grep` on `tokens.json`, `app/globals.css`, `tailwind.config.ts`, `tests/unit/token-parity.test.ts` | Quoted verbatim in §2 |
| Consumer scan | `grep -rn -E "action-primary\|on-primary\|bg-teal\b\|text-teal\b\|…" app components lib server tests scripts tailwind.config.ts` | Zero primary-action consumers; `bg-teal` non-button usages listed in §1.10 |
| Contrast engine | Python 3 script, WCAG formula, sRGB, `0.04045` and `0.03928` linearization thresholds, 2-dp rounding | Tables §3.2–§3.4; threshold-insensitive; results stable |
| Dependency bootstrap | `npm ci --no-audit --no-fund` (sandbox had no `node_modules`) | Added 618 packages in ~30 s |
| Token/theme unit tests | `npx vitest run tests/unit/token-parity.test.ts tests/unit/system-theme.test.tsx` | **Passed** — 2 files, 38/38 tests (token-parity 34, system-theme 4) |
| Docs formatting | `npx prettier --check` on the three changed markdown files | **All matched files use Prettier code style!** |

---

*End of brief. `DEC-P02-02` remains `OPEN`/`BLOCKED` pending explicit owner selection in the Owner Selection Area. Recommendations herein are proposals, not approvals.*
