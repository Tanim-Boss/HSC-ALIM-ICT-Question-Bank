# ICT Atlas — Phase 02: E1–E7 Evidence Audit

- **Document type:** Documentation-only accessibility evidence audit. **Not** a design implementation, not an approval instrument, not a decision record.
- **Audit date:** 2026-12-02
- **Decision under audit:** `DEC-P02-02` — Dark Primary Button Contrast (Phase 02, Group A; hard WCAG 2.2 AA blocker)
- **Decision status after this audit:** **`OPEN` / `BLOCKED` — unchanged.**
- **Audited requirement set:** E1–E7 as defined in [Smoked Obsidian Decision Brief](phase-02-dec-p02-02-smoked-obsidian-monochrome-decision-brief.md) §8.2
- **Repository:** `Tanim-Boss/HSC-ALIM-ICT-Question-Bank`
- **Audit branch:** `arena/d7c08fe2-hsc-alim-ict-question-bank`
- **Verified base:** `origin/main` @ `650d6f0825ea5091900ba94fe854e12b40ed9de4` (merge commit of PR #48)
- **Parent index:** [Phase 02 Owner Decision Pack](phase-02-owner-decision-pack.md)
- **Amendment 1 (2026-12-02):** Formal E1 owner acceptance recorded. Owner attribution: GitHub account `Tanim-Boss`. E1 advances `PARTIAL` → **`COMPLETE-SCOPED`** (specimen identity only). **E2–E7 remain `OPEN`.** See §6.1.5.
- **Amendment 2 (scope split):** Owner-selected `E2-SCOPE-01` = **B-3** recorded from the owner's instruction for this change. `E2` is the aggregate parent evidence item; `E2-Dark` and `E2-Light` are independently tracked child evidence items with their own status and acceptance records. No owner name, signature, approval reference, or owner-decision date was supplied; none is invented. **No evidence item is completed: `E2`, `E2-Dark`, `E2-Light`, and `E3`–`E7` remain `OPEN`.** See §6.2 and `AC-2`.
- **Amendment 3 (E2-D-01 method decision):** Owner-selected `E2-D-01` = **ST-3 + HT-3** recorded from the owner's instruction for this change. ST-3 maps each study stage by its semantic role in the real product layout and requires a real-screen/context inventory before final mapping or evidence measurement; HT-3 treats hover as a component interaction state on its approved host surface, not a fourth tier. No owner name, signature, approval reference, or owner-decision date was supplied; none is invented. `E2-D-02` remains **OPEN** and separate. **No evidence item is completed: `E2`, `E2-Dark`, `E2-Light`, and `E3`–`E7` remain `OPEN`.** See §6.2 and §12.

> **Audit verdict in one line.** The repository contains a **candidate visual proposal and a set of reproducible arithmetic tables**, and it contains **no rendered-measurement evidence and no assistive-technology evidence**. **E2–E7 therefore remain incomplete.** As of this document's 2026-12-02 amendment, **E1 — the specimen-identity prerequisite — is `COMPLETE-SCOPED`** on an attributable owner acceptance from GitHub account `Tanim-Boss`. **E1's completion satisfies no accessibility evidence requirement and closes no governance decision.** Under `E2-SCOPE-01` = **B-3**, `E2` is an aggregate parent whose `E2-Dark` and `E2-Light` child tracks are independently `OPEN`; the scope split completes nothing.

---

## 1. Executive verdict

**E1 is `COMPLETE-SCOPED`; E2–E7 are not satisfied.** After inspecting the actual repository files, re-deriving every contrast figure independently, and separating source evidence from documentation claims, the audit finds:

| Finding | Consequence |
| --- | --- |
| The study artifact is real, single-path, and byte-identifiable (blob `a12d93f7…`, 96,656 bytes) and is genuinely distinct from V3 (0 matches for `smoked`/`obsidian`/`monochrome` in V3). | E1's *identity object* is verified. |
| **Formal E1 owner acceptance recorded 2026-12-02 by GitHub account `Tanim-Boss`** (Amendment 1, §6.1.5), scoped to *continuing the E1–E7 evidence process only*. | E1 advances to `COMPLETE-SCOPED`. **This is not WCAG conformance, token approval, production approval, or implementation authorisation — and it satisfies none of E2–E7.** |
| Every contrast number in the repository is **arithmetic on proposed CSS literals**, executed either in my independent Python re-derivation or in the study's own on-load script. | Arithmetic is a **precondition**, not evidence of conformance. E3/E4/E6/E7 cannot close on arithmetic. |
| The study's own axe run reports **43 incomplete nodes** (37 gradient-background, 6 non-text icon marks). | An incomplete node is neither a pass nor a fail; the automated record is **inconclusive**, not clean. |
| The study models surfaces on **its own invented tiers** (`#08090A`, `#0F1011`, `#191A1B`, `#28282C`) that are **not** the approved token tiers (`#090B0D`, `#111416`, `#1B2024`). | Every boundary/focus ratio in the repository is computed against **surfaces that do not exist in the product**. E2-Dark/E4/E7 are therefore untested against real adjacent tiers. |
| The monochrome family is **internally under-separated**: primary vs secondary bottom gradient stop is the **identical literal** `#191B1E` (1.000:1); primary vs disabled fill differ by 1.060:1. | E5's core question — does the monochrome hierarchy survive without hue? — **has no evidence at all**, and the arithmetic points the wrong way. |
| The tertiary action's only boundary is a 1 px underline over a fill that is **identical to its own stage** (`#191A1B` vs `#191A1B`, 1.000:1). | E4 must resolve whether a text-only role is in scope, rather than silently inheriting a "no boundary needed" assumption. |
| Focus geometry has **four competing definitions** in the repository, not three. | E7's conflict is **wider than documented**: an unreported V3 legacy block at `2 px + 3 px` also exists. |
| The application's global focus rule is `2 px / 2 px` at `app/globals.css:252–256`, applied **app-wide**, not per component. | E7 is not a button-level decision; it has **application-wide blast radius**. |
| No screenshots, PDFs, rendered captures, device matrices, or AT transcripts exist anywhere in the repository. | Every "rendered" claim is an **external/manual validation** item, not a repository fact. |

**Verdict: E1 = `COMPLETE-SCOPED` (specimen identity only). E2–E7 = `OPEN`.** `E2` is the aggregate parent; `E2-Dark` and `E2-Light` are independently `OPEN` child tracks (Amendment 2). No accessibility requirement is `VERIFIED-COMPLETE`, and none is claimed. `DEC-P02-02` remains `OPEN` / `BLOCKED`, and the `BLOCKED (do not ship)` markers remain verbatim in `app/globals.css:126–133` and `docs/design/tokens.json:164,178`.

---

## 2. Repository identity, branch, base SHA, and audit date

### 2.1 Verified identity

| Item | Verified value | Method |
| --- | --- | --- |
| Repository | `Tanim-Boss/HSC-ALIM-ICT-Question-Bank` | `git remote -v`; `gh repo view --json nameWithOwner` |
| Default branch | `main` | `gh repo view --json defaultBranchRef` |
| Fetched base | `650d6f0825ea5091900ba94fe854e12b40ed9de4` | `git fetch origin main --prune`; `git rev-parse origin/main` |
| Local `HEAD` at audit start | `650d6f0825ea5091900ba94fe854e12b40ed9de4` | `git rev-parse HEAD` |
| Ancestry | `origin/main` **is an ancestor of** `HEAD` (fast-forwardable, no divergence) | `git merge-base --is-ancestor origin/main HEAD` |
| PR #48 | `MERGED`, 2026-12-02T22:21:29Z, base `main`, merge commit `650d6f0…` | `gh pr view 48 --json …` |
| PR #48 merge commit == base SHA | **Confirmed identical** | Comparison of `mergeCommit.oid` and `rev-parse origin/main` |
| Open pull requests | **None** (`[]`) | `gh pr list --state open` |
| Working tree at audit start | Clean; no staged, modified, or untracked files | `git status --porcelain` |
| Shallow clone | **Yes** — `.git/shallow` present, single visible commit | `ls .git/shallow`; `git rev-list --count HEAD` |

**Preflight result: PASS.** Repository identity, PR #48 merge, base branch, and working-tree state were all verified before any file was written.

### 2.2 Branch-creation note (transparency requirement)

The task requested creation of a new feature branch from verified `origin/main`. **This session is bound to a platform-assigned branch, `arena/d7c08fe2-hsc-alim-ict-question-bank`, and branch switching is prohibited in this environment.** The assigned branch was verified to point **exactly** at the same commit as `origin/main` (`650d6f0…`), with a clean tree — functionally identical to a fresh branch cut from verified `origin/main`. No stale branch or stale worktree was reused: the branch contains no commits ahead of base.

This deviation is recorded rather than concealed. It affects **provenance bookkeeping only** — no evidence, status, or governance outcome depends on it.

### 2.3 History-depth limitation (affects reproducibility, not verdicts)

Because the clone is shallow, `git log --follow` on the study artifacts returns only the boundary commit. **Commit-level provenance was therefore verified through the GitHub API instead**, which is authoritative and not subject to the shallow boundary:

| Artifact | Introducing commit | Committer date | Message |
| --- | --- | --- | --- |
| `explorations/phase-02-smoked-obsidian-monochrome-study.html` | `e13d0c437d36253efb2d275456bdc5bc88258342` | 2026-12-02T17:45:29Z | `docs(design): add independent smoked obsidian study` |
| `explorations/phase-02-premium-button-study.html` | `187a7b55af400b24047876db95ce796862547451` | 2026-12-01T20:41:25Z | `Refine Phase 02 premium button study V3` |

The earlier claim in the decision brief §2 row 11 — a history-wide scan across *"256 commits, all refs"* — **cannot be re-executed in this shallow clone**. It is recorded here as **unreproducible in this environment**, and is not relied upon.

---

## 3. Scope and explicit exclusions

### 3.1 In scope

- E1–E7 only, as written in the [decision brief](phase-02-dec-p02-02-smoked-obsidian-monochrome-decision-brief.md) §8.2.
- Verification of whether each requirement's *stated* evidence actually exists, and whether it meets the stated criterion.
- Re-derivation of every contrast figure the repository relies on.
- Identification of conflicting literals, competing proposals, and unverifiable claims.

### 3.2 Out of scope (explicit)

- E8–E16. These remain scheduled under `DEC-P02-08` per D4-a and are **not** assessed here.
- Selecting, ranking, or recommending a focus geometry, a surface tier mapping, a ring colour, or a token value.
- Any change to `app/globals.css`, `docs/design/tokens.json`, components, tests, or either study artifact.
- Browser rendering, assistive-technology testing, device matrices, print/PDF output, and grayscale production. **None of these were performed.** Where they are needed, they are recorded as outstanding (§8.5, §9).
- Any database, Supabase, deployment, CI, or branch-protection operation. None was performed.

### 3.3 What this document is not

It is **not** an approval, a sign-off, a waiver, a conformance statement, or a remediation plan authorised for execution. It creates no obligation on any owner. It records the state of evidence on 2026-12-02.

---

## 4. Evidence methodology and limitations

### 4.1 Source-evidence vs documentation-claim separation

Every statement below is tagged by provenance. The four classes are:

| Class | Meaning | Example in this repository |
| --- | --- | --- |
| **Source** | Present in a committed file and directly observable | Study CSS literal `--focus-ring: #D8DADE` at line 21 |
| **Computed** | Re-derived by this audit from source literals using a stated formula | `#D8DADE` vs `#191A1B` = 12.45:1 |
| **Claimed** | Asserted by a document or by the study's own prose, not independently reproduced here | "axe-core 4.11.0 … 0 violations and 49 passes" |
| **External** | Requires tools, hardware, or human judgement unavailable in this environment | Screen-reader transcript; grayscale review |

Where a **claimed** item could be checked against **source**, it was checked and the result is stated. Where it could not, it is marked **not re-executed** — never silently accepted.

### 4.2 Contrast re-derivation method

All ratios in this document were recomputed independently, not copied. Method:

- WCAG 2.2 relative luminance, sRGB, per-channel linearisation with the `0.04045` threshold.
- `L = 0.2126R + 0.7152G + 0.0722B`; ratio `(L_lighter + 0.05) / (L_darker + 0.05)`.
- Ratios computed unrounded; displayed to 2–4 decimal places.
- Opaque gradient stops evaluated **individually**, worst stop reported. This is valid because the study's gradients use `in srgb` interpolation with monotonically moving channels; the audit notes this is a **study-side assumption this audit accepts for arithmetic only**.
- No alpha compositing was performed for boundary claims, because the study asserts that its translucent inset/shadow/glow layers do not cross the label area, and because **no rendered composite exists to measure**. Where alpha matters, it is listed as missing evidence.

### 4.3 Limitations that constrain every verdict

1. **No rendering occurred.** No Playwright browser binaries are installed (`~/.cache/ms-playwright` absent) and `node_modules` is not present. No screenshot, PDF, or image file exists anywhere in the repository (verified by a repository-wide image/PDF scan returning zero results). **Every visual, viewport, zoom, and focus-visibility claim in this audit is therefore external and outstanding.**
2. **The study's own browser and axe results are claims, not reproducible artifacts.** Its method box (study line ~2005) states headless Chromium 158.0.0 at five widths, 59 buttons, 0 violations / 49 passes / 43 incomplete. These are recorded as **study-level claims** and were **not** re-executed. This matches E16's own status (`Not done`) and must not be upgraded.
3. **Arithmetic cannot demonstrate SC 1.4.3 conformance.** WCAG conformance requires evaluating **text as rendered**, including antialiasing, subpixel rendering, gamma, font smoothing, gradient placement under the actual glyph baseline, and state combinations. A CSS-pair ratio is a necessary but insufficient condition — a distinction the study itself makes and this audit enforces.
4. **Surface-tier mismatch is load-bearing.** The study's tiers are not the approved contract tiers (§6.2 finding F-2.1). Ratios computed against study tiers do **not** transfer to the product. This is the single most consequential finding in the audit.
5. **No attribution for owner decisions.** Every recorded owner decision carries `Owner name: ______________________ Signature/approval reference: ______________________` (brief §9). The decisions are recorded but **not attributable** to a named individual by signature. This audit does not treat them as attributable.
6. **Shallow history.** See §2.3.

---

## 5. E1–E7 status table

**Status vocabulary** (deliberately conservative; no item may be marked complete on the basis of a proposal, a calculation, or an owner decision):

| Status | Definition |
| --- | --- |
| `VERIFIED-COMPLETE` | Required evidence exists, meets the stated criterion, and is independently traceable. **0 items qualify.** |
| `PARTIAL` | Some required evidence exists and is verified, but at least one required element is absent. |
| `OPEN` | Required evidence is absent or is of the wrong kind to satisfy the criterion. |
| `BLOCKED-ON-OWNER` | Cannot progress without an explicit, attributable owner decision. |
| `BLOCKED-ON-EXTERNAL` | Cannot progress without rendered/browser/AT/manual-human validation. |
| `COMPLETE-SCOPED` | The requirement's **own narrowly defined** evidence exists and is independently traceable, but completion is limited to that scope and satisfies **no** other requirement. Used **only** for E1 (specimen identity), a prerequisite rather than an accessibility criterion. |

| # | Requirement | Criterion (WCAG 2.2 AA) | Status | Evidence present | Decisive gap |
| --- | --- | --- | --- | --- | --- |
| **E1** | Specimen identity | Prerequisite (not a WCAG criterion) | **`COMPLETE-SCOPED`** | Study exists at the named path; title verified; blob `a12d93f7…`; distinct from V3 (0 name matches); D1-b recorded in brief §9 and pack rev 8; **formal owner acceptance recorded with attribution GitHub account `Tanim-Boss`, scope-limited (§6.1.5)** | **None for specimen identity.** Completion is limited to the identity prerequisite and satisfies **no** accessibility requirement. |
| **E2** | Complete layer specification — **aggregate parent** | Specification completeness (parent: both child tracks) | **`OPEN`** | Dark candidate literal set in study CSS + §01 ledger; 4 tiers, 7 states, 3 variants; no Light artifact | Parent completes only when both `E2-Dark` and `E2-Light` satisfy their acceptance criteria; both children are `OPEN`. |
| **E2-Dark** | Dark-theme layer specification — child of `E2`; `DEC-P02-02`; preserves `D2-a` | `AC-2-Dark` — specification completeness | **`OPEN`** | Complete candidate Dark literal set in study CSS + §01 ledger; 4 tiers, 7 states, 3 variants | Tiers do not match contract; conflicting hover literals; tertiary plate == its stage; no governed Dark spec artifact; `E2-D-01` method decided (ST-3 + HT-3); `E2-D-02`…`E2-D-07` open; real-screen/context inventory and final mapping still required. |
| **E2-Light** | Light-theme layer specification — child of `E2`; coordinated with `DEC-P02-01` / `E14` | `AC-2-Light` — specification completeness | **`OPEN`** | **None.** No Light-theme layer specification exists; no Light values are invented. | Requires its own governed Light artifact, owner decision, and `DEC-P02-01` re-sign path via `E14`; independent acceptance record required. |
| **E3** | Text contrast over composited surface | SC 1.4.3 — **≥ 4.5:1** normal text, worst case | **`OPEN`** | Reproducible CSS-pair arithmetic; exact EN/BN labels; long-label stress copy; both CTA sizes | Arithmetic only; 43 axe nodes incomplete; brief's own label sizes (15/13/12 px) contradict study CSS (14/16 px); no rendered measurement; no owner acceptance |
| **E4** | Non-text component boundary | SC 1.4.11 — **≥ 3.0:1** where boundary conveys identification | **`OPEN`** | Edge-vs-tier arithmetic for 8 edge/state pairs; 4 named tiers | Not rendered; wrong tiers; base fill carries 1.01–1.36:1 only; tertiary has no boundary; no adjacent-content evidence |
| **E5** | Monochrome differentiability | SC 1.4.1 + SC 1.4.11 | **`OPEN`** | Achromatic CTA surfaces confirmed; shape/text/icon state cues present in CSS | Primary vs secondary bottom stop **identical** (1.000:1); edge separation 1.211:1; disabled vs default 1.060:1; no grayscale render; no product-context review |
| **E6** | Accent-role separation | SC 1.4.3 / SC 1.4.11 for accent elements | **`OPEN`** | Zero accent in any CTA fill/edge/text/ring (verified); accent confined to a reference chip and two text links | Accent text `#7170FF` at 4.5346:1 on Elevated (**+0.03 margin**), **3.8206:1 on Hover tier (fails)**; `#5E6AD2` fails 4.5 on all dark tiers; no real-screen review |
| **E7** | Focus indicator | SC 2.4.7 · SC 1.4.11 ≥ 3.0:1 · SC 2.4.11. **SC 2.4.13 is AAA — not claimed.** | **`OPEN`** | Ring-vs-tier arithmetic for 4 ring candidates; 2 px + 3 px proposal exists in study CSS and ledger | **Four** competing geometries (§6.7); app-wide global rule is 2 px/2 px; no owner authorisation; no rendered non-obscuration; no forced-colors; no sticky-header interaction test |

**Aggregate: 1 complete-scoped (E1, specimen identity only) · 0 accessibility items complete.** `E2` (aggregate parent), `E2-Dark`, `E2-Light`, `E3`, `E4`, `E5`, `E6` and `E7` remain `OPEN` and are **not** advanced by E1's completion or by the B-3 scope decision. This is consistent with the brief's own §8.2 ledger once its E1 row is amended (Amendment 1) and its E2 rows reflect the B-3 split (Amendment 2).

---

## 6. Individual findings

Each finding carries an ID (`F-x.y`), a provenance tag, and — where applicable — the exact repository location.

### 6.1 E1 — Specimen identity

**Requirement.** The intended reference is unambiguously `docs/design/explorations/phase-02-smoked-obsidian-monochrome-study.html`, distinct from the V3 Premium Glass / Glow study.

#### Verified (source)

| Check | Result | Location |
| --- | --- | --- |
| File exists at the exact named path | **Yes** | `docs/design/explorations/phase-02-smoked-obsidian-monochrome-study.html` |
| Document title | `Smoked Obsidian · Monochrome — ICT Atlas Phase 02 Study` | study line 8 |
| Byte size | 96,656 | `wc -c` |
| Blob hash | `a12d93f7231f6421ba94160d54a287e3b171beef` | `git hash-object` — **matches** the brief's header claim |
| Self-declared identity | `A new, independent visual exploration … separate from the existing Premium Button Study V3; this page does not claim that the direction already exists in V3, rename V3, or revise it.` | study §hero, lines ~1445–1450 |
| Self-declared governance chips | `Exploration only` · `DEC-P02-01 · OPEN` · `DEC-P02-02 · OPEN / BLOCKED` · `E1–E7 · OPEN` | study hero `role="group"`, line ~1458 |

#### Verified (computed) — distinction from V3

| Check | V3 (`explorations/phase-02-premium-button-study.html`) | Result |
| --- | --- | --- |
| Occurrences of `smoked` / `obsidian` / `monochrome` (case-insensitive) | **0** | Confirms the two artifacts are genuinely distinct, and confirms the original negative name check in brief §2 row 10 still holds |
| Blob hash | `a5fd7fe0455dfa7048f608b4f6729b0ed5232bf9` | Matches brief header |
| Size | 185,816 bytes | Matches brief header |
| V3 specimen family `Premium Glass / Glow` | Present, violet-lit | Distinct from the achromatic treated study |

**F-1.1 — `SOURCE` — Identity is unambiguous.** The path, title, blob, and the absence of the name in V3 jointly establish that the intended reference is a single, specific, distinct artifact. **This part of E1 is verified.**

#### Why E1 was not complete at original audit time (superseded by §6.1.5)

**F-1.2 — `SOURCE` — At original audit time, the governing documents themselves refused to close E1.** The brief stated the position three times, consistently (**verbatim quotes below are the pre-amendment text, preserved as the historical record; all three locations were amended by Amendment 1**):

- §3.4 (then): *"This resolves the owner's direction choice about which artifact is meant, but **does not** make evidence item E1 complete."*
- §8.1 condition 1 (then): *"Specimen identity decision recorded (D1-b); E1 status remains open/incomplete."*
- §8.2 row E1 (then): status **`Unresolved`**.

**F-1.3 — `SOURCE` — Owner acceptance is recorded but not attributable.** Brief §9 carries `Owner name: ______________________ Signature/approval reference: ______________________`, and the header records *"owner name/signature reference not supplied"*. A checkbox in a document the owner did not sign is a **recorded preference**, not attributable acceptance evidence.

**F-1.4 — `SOURCE` — No acceptance artifact for E1 exists.** No file in the repository records E1 specifically as accepted, with a date, an owner identity, and a stated scope. The E1 status lives only inside a table cell in a document that declares it unresolved.

**F-1.5 — `OPEN` — E1's acceptance criterion is itself under-specified.** §8.2 defines E1's evidence as *"Owner statement names … as the intended study reference, distinct from V3; no production adoption implied."* Two readings are defensible: (a) the statement exists in §9, therefore satisfied; (b) the statement must be attributable and formally accepted, therefore not. **The audit adopts the conservative reading (b)** and does not resolve the ambiguity unilaterally — resolving it is an owner action (§10, AC-1).

**E1 verdict at original audit time: `PARTIAL`.** The *identity object* is verified to a high standard; the *acceptance evidence* was absent. Findings F-1.2–F-1.5 are preserved above **verbatim as the historical record** and remain the audit's reasoning for why a bare D1-b checkbox could not close E1.

---

#### 6.1.5 Formal E1 owner acceptance (Amendment 1, 2026-12-02)

**This subsection is the only place where E1's status is advanced. It records an owner acceptance supplied by the owner; it is not an approval of anything else.**

##### `AMEND` — Attributable owner acceptance, scope-limited

The owner has explicitly confirmed:

| # | Owner confirmation | Verbatim scope |
| --- | --- | --- |
| 1 | The intended specimen is `docs/design/explorations/phase-02-smoked-obsidian-monochrome-study.html` | Names the single artifact |
| 2 | This is a distinct study, not the V3 Premium Button Study or its `Premium Glass / Glow` specimen | Confirms the distinction |
| 3 | Selecting this study as the intended reference is **for continuing the E1–E7 evidence process only** — not production approval, not WCAG conformance approval, not token approval, not implementation authorization | **Limits the scope** |
| 4 | Owner attribution recorded as GitHub account `Tanim-Boss` | Attribution |

**Attribution record.** Owner: GitHub account **`Tanim-Boss`**. Recorded date: **2026-12-02**.

**Attribution limits — deliberately observed.** No personal name, signature, approval reference, or other identity detail is recorded, because none was supplied and none may be invented. Attribution here means **the GitHub account that supplied the acceptance**, not a legal signature. Where earlier documents left `Owner name: ______` / `Signature/approval reference: ______` blank, that remains blank — this amendment does not backfill them.

##### How this resolves AC-1

| AC-1 clause | Resolved by | Status |
| --- | --- | --- |
| (a) names the study path as intended reference | Owner confirmation 1 | ✅ Met |
| (b) states it is distinct from V3 | Owner confirmation 2 | ✅ Met |
| (c) states no production adoption is implied | Owner confirmation 3 | ✅ Met |
| (d) carries an owner name and approval reference | Owner attribution `Tanim-Boss` | ⚠️ **Partially met — attribution is an account, not a signature.** Accepted by the owner as sufficient for E1 because the scope is a **non-production** identity prerequisite, and no signature may be invented. |

**F-1.6 — `AMEND` — Reading (b) of F-1.5 has now been satisfied in the attributable sense it demanded.** F-1.5 identified two readings and adopted the stricter one. The owner has now supplied the attribution that the stricter reading required. **The ambiguity itself is resolved by owner action, not by audit reinterpretation** — which is exactly what F-1.5 said was required.

**F-1.7 — `AMEND` — E1 is `COMPLETE-SCOPED`.** Status advances **`PARTIAL` → `COMPLETE-SCOPED`**, limited strictly to the specimen-identity / owner-acceptance prerequisite.

##### What E1 completion does **not** do

| Does E1 completion… | Answer |
| --- | --- |
| Satisfy E2 (complete layer specification)? | **No** |
| Satisfy E3 (text contrast over composited surfaces)? | **No** |
| Satisfy E4 (non-text component boundary)? | **No** |
| Satisfy E5 (monochrome differentiability)? | **No** |
| Satisfy E6 (accent-role separation)? | **No** |
| Satisfy E7 (focus indicator)? | **No** |
| Close, advance, or unblock `DEC-P02-02`? | **No** — remains `OPEN` / `BLOCKED` |
| Re-sign `DEC-P02-01`? | **No** — remains `OPEN` |
| Approve the study for production? | **No** — remains an exploration |
| Approve any token value, surface tier, focus geometry, or ring colour? | **No** |
| Constitute WCAG 2.2 AA conformance? | **No** — no conformance is claimed anywhere in this document |
| Authorise implementation? | **No** |
| Alter D1–D5, E2–E7, E8–E16, `DEC-P02-08`, `DEC-P02-09`, or `DEC-P02-10`? | **No** |

**E1's completion removes exactly one blocker — "which artifact is meant" — and leaves every accessibility evidence requirement untouched.**

##### Governance effect

`DEC-P02-02`'s gating condition 1 in brief §8.1 requires *"Specimen identity decision recorded (D1-b); E1 status **remains open/incomplete**."* That condition is **now satisfied in its decision-recording sense**, and brief §8.1 condition 1 has been amended accordingly. **Conditions 2–4 remain unsatisfied:** a complete accessible contrast specification does not exist (E2–E7), and the `DEC-P02-01` re-sign remains separate and outstanding. `DEC-P02-02` therefore **remains `OPEN` / `BLOCKED`**, unchanged.

**E1 verdict after Amendment 1: `COMPLETE-SCOPED`.** Specimen identity is accepted by attributable owner statement with a scope limit that is recorded verbatim. **E2–E7 remain `OPEN`.**

---

### 6.2 E2 — Complete layer specification (aggregate parent; children `E2-Dark` / `E2-Light`)

**Track model (Amendment 2, `E2-SCOPE-01` = B-3).** `E2` is the aggregate parent evidence item. `E2-Dark` is the `DEC-P02-02` Dark-theme child track and preserves `D2-a`; `E2-Light` is the Light-theme child track coordinated with `DEC-P02-01` / `E14`. Findings `F-2.1`–`F-2.7` below concern the Dark study and therefore block `E2-Dark`; the product-level Light gap (`F-2.5`) is carried by `E2-Light`. Each child has an independent status and acceptance record, and the parent completes only when both children are complete. This amendment changes scope structure only: `E2`, `E2-Dark`, `E2-Light`, and `E3`–`E7` remain `OPEN`.

**Requirement.** All required layers and states defined sufficiently for real product surfaces: base surface, rim and border, inset layers, glow, shadow, label and icon, interactive states, surface tiers and contextual usage.

#### What exists (source)

The study does provide a genuinely thorough **candidate** layer set:

| Layer | Candidate literal | Location |
| --- | --- | --- |
| Base surface | `linear-gradient(180deg in srgb, #303236 0%, #242629 52%, #191B1E 100%)` — opaque, no translucency | study `.cta--primary`, lines ~674–690 |
| Rim / border | `1px solid #9A9DA3` at rest; per-state edges `#BEC0C5` (hover), `#82868C` (active), `#777B81` (disabled) | same block; lines ~730–790 |
| Inset highlight | `inset 0 1px 0 rgba(247,248,248,0.18)` | same block |
| Inset contour | `inset 0 0 0 1px rgba(247,248,248,0.035)` | same block |
| Glow | `0 0 18px rgba(247,248,248,0.045)` — declaratively decorative | same block |
| Shadow | `0 12px 28px rgba(0,0,0,0.38)` | same block |
| Label / icon | label `#F7F8F8`; disabled `#B9BDC3`; icons inherit label colour | study §01 value grid, line ~1530 |
| States | 7 visible states × 3 variants = 21 specimens | study §02–§03, lines ~1595–1840 |
| Overlay ledger | Per-state inset/glow/shadow table, 13 rows | study §01 `details`, lines ~1541–1565 |

**F-2.1 — `COMPUTED` — CRITICAL: the study's surface tiers are not the product's surface tiers.** `E2-Dark` requires layers defined *"for real product surfaces."* They are not:

| Study tier (study §01, lines 1470–1490) | Study value | Approved contract tier (`docs/design/tokens.json` §`color.palette`) | Contract value | Ratio between them |
| --- | --- | --- | --- | --- |
| Canvas | `#08090A` | `palette.dark.canvas` | `#090B0D` | 1.011:1 |
| Surface | `#0F1011` | `palette.dark.surface` | `#111416` | 1.030:1 |
| Elevated · CTA stage | `#191A1B` | `palette.shared.elevated` | `#1B2024` | 1.061:1 |
| Hover surface tier | `#28282C` | **No contract equivalent exists** | — | — |

Every boundary and focus ratio in the repository is therefore computed against **four tiers, three of which differ from the approved values and one of which has no approved counterpart.** Because all the deltas are ≤ 1.061:1, the practical effect on pass/fail is likely small — **but "likely small" is not evidence**, and the E4/E7 tables cannot be accepted until they are recomputed against real tiers.

**F-2.2 — `COMPUTED` — The base surface is not a boundary carrier.** Measured fill-vs-stage contrast:

| Fill stop | vs study Elevated `#191A1B` | vs study Canvas `#08090A` |
| --- | --- | --- |
| `#303236` (primary top) | 1.357:1 | 1.552:1 |
| `#242629` (primary mid) | 1.149:1 | 1.314:1 |
| `#191B1E` (primary bottom) | **1.010:1** | 1.155:1 |

The bottom gradient stop is **effectively identical to the stage it sits on**. The decision brief anticipates this qualitatively at §4.5 (*"component identification rests on the rim/edge layers, not on the base fill"*) — but the brief's §4.5 was written about **V3**, and this audit confirms the same structural property **quantitatively holds for the Smoked Obsidian study**. The layer specification does not state a per-tier rule for this, so a consumer of the spec cannot know which layer carries identification at which tier. **That is exactly what `E2-Dark` must resolve.**

**F-2.3 — `SOURCE` — Conflicting literals for the hover surface tier.** The study declares a canonical hover tier of `#28282C` (line 15, line 1484, line 1937, line 2092), but then uses **`#27292C`** for the tertiary hover plate (lines 765–767, 1560) and **`#282A2D`** for two gradient mid-stops (lines 737, 752) and for a masthead border (line 92). Four distinct near-hover literals exist. They are within ~1.01:1 of each other, so this is **not** a contrast failure — it is a **specification integrity failure**: a complete layer spec cannot leave four competing "the hover surface" values unresolved.

**F-2.4 — `SOURCE` — The tertiary role has no boundary layer by construction.** It uses `--contrast-edge: none`, `border-color: transparent`, and a plate of `#191A1B` — **identical to its declared stage** (`#191A1B`). Fill-vs-stage contrast: **1.000:1**. Its only affordance is a 1 px underline, thickening to 2 px on hover. Whether this is acceptable is a legitimate design position, but a "complete layer specification" must **state** that the tertiary role relies on underline + text contrast only and is out of scope for boundary contrast. It does not.

**F-2.5 — `SOURCE` — No light-theme layer specification at all.** The study is `color-scheme: dark` only (`:root`, line 11). It declares itself scoped to one dark action (hero guardrail). This is correct scope discipline — but E2 requires layers *"sufficient for real product surfaces,"* and the product ships both themes (`app/globals.css` `:root` light base + `@media (prefers-color-scheme: dark)`). The light counterpart is deferred to E14 and `DEC-P02-01` re-sign. **E2 therefore cannot be complete for a two-theme product**, regardless of study quality.

**B-3 disposition (Amendment 2).** This finding is now owned by `E2-Light` (with `DEC-P02-01` / `E14`) for the Light specification and by the aggregate parent rule for product-level completion. It does not make `E2-Dark`'s Dark scope ambiguous: `E2-Dark` may complete only on its own Dark evidence and acceptance record, and aggregate `E2` remains `OPEN` until both children complete.

**F-2.6 — `SOURCE` — Focus state has no distinct fill semantics.** The focus specimens reuse the default fill variables and add only `outline` + `outline-offset` (study `.cta--*:focus-visible`, lines 811–819). A complete state specification should state whether focus modifies the face, the ring only, or both — especially given F-2.2 (the face carries no identification).

**F-2.7 — `SOURCE` — The specification exists only as specimen CSS, not as a spec artifact.** There is no `docs/design/*-specification.md` for this treatment. The authoritative layer definition is the study's `<style>` block — a **presentation artifact**, not a governed specification. The approved-model precedent is `docs/design/tokens.json` + `docs/design/design-system.md`; nothing equivalent exists for Smoked Obsidian.

**E2 verdict: `OPEN` (aggregate parent). `E2-Dark`: `OPEN`. `E2-Light`: `OPEN`.** Candidate literals are unusually complete for the Dark child track; the *specification* is not. Four defects block `E2-Dark`: wrong tiers (F-2.1), an unstated identification-carrier rule (F-2.2), unresolved competing literals (F-2.3), and no governed spec-artifact form (F-2.7). The Light child track has no specification at all (F-2.5) and remains separately governed under `DEC-P02-01` / `E14`; aggregate `E2` cannot complete until both children do.

---

### 6.3 E3 — Text contrast over composited surfaces

**Requirement.** SC 1.4.3, **≥ 4.5:1** for normal text, worst case, over composited surfaces, for exact English and Bangla labels including long-label cases, with rendered-state evidence.

#### Independently recomputed results (`COMPUTED`)

Text foreground against **every opaque stop of its own fill**, worst stop reported:

| Variant / state | Foreground | Worst stop | Worst ratio | ≥ 4.5:1? |
| --- | --- | --- | --- | --- |
| Primary · Default | `#F7F8F8` | `#303236` | **12.07:1** | ✅ |
| Primary · Hover | `#F7F8F8` | `#34363A` | **11.38:1** | ✅ |
| Primary · Active | `#F7F8F8` | `#1D1F22` | **15.52:1** | ✅ |
| Primary · Disabled | `#B9BDC3` | `#2C2E31` | **7.22:1** | ✅ (informational — disabled is excepted) |
| Secondary · Default | `#F7F8F8` | `#26282B` | **13.89:1** | ✅ |
| Secondary · Disabled | `#B9BDC3` | `#242629` | **8.04:1** | ✅ (informational) |
| Tertiary · Default | `#E5E7EA` | `#191A1B` | **14.07:1** | ✅ |

**The arithmetic is comfortable and not marginal.** No label/face pair is close to 4.5:1. This is a genuine strength of the proposal and should be stated plainly: **on the arithmetic, the text-contrast risk in this treatment is low.**

#### Why arithmetic is still not E3

**F-3.1 — `SOURCE` (study's own admission) — The automated record is inconclusive, not clean.** Study method box (~line 2005): *"axe-core 4.11.0 in headless Chromium reported 0 violations and 49 passes; its color-contrast rule left **43 nodes incomplete**: 37 because gradient backgrounds could not be resolved automatically, and 6 because the elements contained only non-text icon marks. **Incomplete nodes are not passes.**"* The repository therefore holds **zero automated passes on the text-contrast rule for the gradient-faced buttons** — the entire primary and secondary family sits inside the 43 unresolved nodes.

**F-3.2 — `COMPUTED` — CRITICAL: the brief's own label-size claim contradicts the study's CSS.** Brief §8.2 opens: *"Button labels in the merged artifact are 15 px/600, 13 px/550 and 12 px"*. The Smoked Obsidian study's CSS does not contain those CTA metrics:

| Element | Study CSS | Location |
| --- | --- | --- |
| `.cta` | `font-size: 14px; font-weight: 590` | lines ~643–646 |
| `.cta--large` | `font-size: 16px` (56 px min-height) | lines ~667–672 |

So the brief understates the study's base label size (13/15 px) and omits the 16 px large variant. The **conclusion is unaffected** — 14 px and 16 px are both normal text, so 4.5:1 still applies; nothing becomes large-scale text (which would need ≥ 24 px, or ≥ 18.66 px bold). But this is a **traceability defect in the primary governing document** for E3, and it demonstrates why arithmetic copied between documents must be re-derived rather than trusted.

**F-3.3 — `COMPUTED` — "Composited surface" is asserted, not measured.** The study states the translucent rim, inset, shadow, and glow *"do not pass over the label area"* (lines ~1994–1996), and that gradients are opaque. **Both are plausible and consistent with the CSS** — inset layers are 1 px edge-confined, shadows and glow are exterior, and the fill is opaque (`background-color` + opaque `linear-gradient`). However: (a) no rendered composite exists to confirm glyph placement relative to gradient stops; (b) `overflow-wrap: anywhere` plus long Bangla stress labels means multi-line labels can extend deep into the gradient, where **different lines sit on different stops**. The study's per-stop worst-case method handles this correctly *arithmetically* — which is a genuine methodological strength — but no rendered confirmation exists.

**F-3.4 — `SOURCE` — Bangla coverage in the study is real and exact.** 21 Bangla state labels plus 3 long Bangla stress labels are present with `lang="bn"` (study lines 1645–1883). **However**, the study declares no `@font-face` and no webfont `<link>` (verified: zero matches). It therefore renders Bangla through whatever system fallback the review machine provides. **Bangla shaping, metrics, and font substitution are not evidence in this repository** — a real limitation for a product whose primary audience is Bangla-reading.

**F-3.5 — `SOURCE` — No owner acceptance.** Brief §8.2 E3: *"Independent rendered-state review and owner acceptance … remain required."* Neither exists.

**F-3.6 — `COMPUTED` — Adjacent-surface contamination is untested.** E3 says "over composited surfaces." Text contrast is measured against the *button's own face*. Nothing in the repository measures a label against a **page-level** composite where the button sits on a translucent or textured region — and the app has such regions (`app/(admin)/staff/layout.tsx:33` — `bg-surface/95 backdrop-blur-sm`). Not exercised in the study.

**E3 verdict: `OPEN`.** Arithmetic passes comfortably (F-3.1–F-3.4 notwithstanding); **evidence** does not exist. The 43 incomplete axe nodes (F-3.1), the label-size contradiction (F-3.2), the absent rendered measurement (F-3.3), the font-substitution gap (F-3.4), and the absent owner acceptance (F-3.5) all stand.

---

### 6.4 E4 — Non-text component boundary

**Requirement.** SC 1.4.11, **≥ 3.0:1** where a boundary is the visual information needed to identify the control or its state, **against actual adjacent surface tiers**, with rendered-context evidence.

#### Independently recomputed edge-vs-tier results (`COMPUTED`)

| Variant / state | Edge | Canvas `#08090A` | Surface `#0F1011` | Elevated `#191A1B` | Hover `#28282C` | **Lowest** | ≥ 3:1? |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Primary · Default | `#9A9DA3` | 7.33 | 7.01 | 6.41 | **5.40** | **5.40** | ✅ |
| Primary · Hover | `#BEC0C5` | 10.95 | 10.46 | 9.57 | **8.07** | **8.07** | ✅ |
| Primary · Active | `#82868C` | 5.45 | 5.20 | 4.76 | **4.01** | **4.01** | ✅ |
| Primary · Disabled | `#777B81` | 4.68 | 4.48 | 4.10 | **3.45** | **3.45** | ✅ (informational) |
| Secondary · Default | `#8A8E94` | 6.05 | 5.78 | 5.29 | **4.46** | **4.46** | ✅ |
| Secondary · Hover | `#BEC0C5` | 10.95 | 10.46 | 9.57 | **8.07** | **8.07** | ✅ |
| Secondary · Active | `#82868C` | 5.45 | 5.20 | 4.76 | **4.01** | **4.01** | ✅ |
| Secondary · Disabled | `#777B81` | 4.68 | 4.48 | 4.10 | **3.45** | **3.45** | ✅ (informational) |

Recomputed against the **actual contract tiers** (`#090B0D`, `#111416`, `#1B2024`) the lowest values shift slightly and still pass: `#777B81` → **3.86:1**; `#82868C` → **4.49:1**; `#8A8E94` → **4.99:1**; `#9A9DA3` → **6.04:1**. **The candidate edges are comfortably above 3:1 on every tier, including the worst case.** This is the proposal's strongest accessibility property.

#### Why E4 is still open

**F-4.1 — `COMPUTED` — The boundary is the *only* carrier, and the spec does not say so.** Because the base fill reaches **1.010:1** against its own stage (F-2.2), the component is identifiable **only** by rim, inset, shadow, and glow. E4's own criterion is scoped to *"the visual information required to identify the component and its states."* If the edge were ever softened, removed, or overridden, the control would become effectively invisible. **A specification that does not declare the edge a non-negotiable identification carrier leaves that single point of failure undefended.** This is a specification gap, not a ratio gap.

**F-4.2 — `SOURCE` — The tertiary role has no boundary.** `--contrast-edge: none`, transparent border, plate `#191A1B` on stage `#191A1B` (**1.000:1**, F-2.4). Its hover plate `#27292C` vs Elevated = **1.195:1**; its active plate `#111315` vs Elevated = **1.068:1**. Under SC 1.4.11 the text-only role relies on its **underline** (which is `currentColor`, and therefore carries the text contrast of 14.07:1 — strong) rather than on a boundary. **The repository never states this scoping decision.** E4 must record it explicitly, or the role cannot be assessed at all.

**F-4.3 — `COMPUTED` — State-change boundaries are directional and undocumented.** Hover **raises** the edge to `#BEC0C5` (+2.67:1 vs rest) while the fill also rises and the component translates up 1 px. Active **lowers** the edge to `#82868C` (−1.39:1 vs rest), compresses the fill, and translates down 1 px. These are coherent, well-considered cues — but *"does the state change remain perceptible against the specific adjacent tier under that tier's own hover state?"* is unaddressed. Note the compound case: a primary button on the **hover tier** (`#28282C`) in its **active** state gives 4.01:1 — a pass, but the narrowest enabled-state margin in the family.

**F-4.4 — `EXTERNAL` — Zero rendered-context evidence exists.** No screenshot, capture, or layout exists anywhere in the repository (verified: repository-wide image/PDF scan returns nothing). The study's own §05 note concedes: *"These are candidate color-pair calculations for the border stroke, not rendered-component conformance results."* The decision brief §8.2 E4 records E4 as *"Not available (candidate arithmetic only; no rendered-layout verification)."* **Both agree, and both are right.**

**F-4.5 — `EXTERNAL` — Adjacent content is untested.** E4 requires boundary contrast *"in actual layouts and all contexts, including the effect of adjacent content"* (study §06 ledger, E4 row). A 1 px edge on a dark canvas adjacent to hairline table borders, dividers (`#282A2D`, study line 92), or `border-subtle` (`#293137` in contract) may be visually confusable with neighbouring chrome even while individually passing 3:1. **Nothing tests this.**

**E4 verdict: `OPEN`.** Candidate edge ratios pass on every tier, including recomputed against real contract tiers (F-4.1). The requirement nevertheless fails on evidence grounds: no rendered context (F-4.4), no adjacent-content test (F-4.5), an unstated single-carrier dependency (F-4.1), and an unstated scoping decision for the tertiary role (F-4.2).

---

### 6.5 E5 — Monochrome differentiability

**Requirement.** SC 1.4.1 (no colour-only meaning) **+** SC 1.4.11. The monochrome CTA roles and interactive states must remain distinguishable **without relying on colour alone**, evidenced by grayscale rendering and real product-context review.

#### Verified positive (`SOURCE`)

The study genuinely excludes hue from the CTA family. The accent appears only in `.accent-reference` (line 371), `.accent-chip` (line 385), and `.text-link` (line 1215) — **never** in a button fill, edge, text, or focus ring. Non-colour state cues are present and deliberate:

| State | Non-colour cue(s) | Location |
| --- | --- | --- |
| Hover | `translateY(-1px)` + fill rise + edge rise | `.cta--primary:hover`, lines ~730–745 |
| Active | `translateY(1px)` + fill compression + edge fall | lines ~773–790 |
| Focus | 2 px ring, 3 px offset | lines ~811–819 |
| Disabled | `border-style: dashed` + `cursor: not-allowed` | lines ~821–836 |
| Loading | visible spinner + `aria-busy="true"` + text change | lines ~849–880, specimens ~1685–1833 |
| Success | `✓` mark in a bordered circle + text change | lines ~857–868 |

**F-5.1 — `COMPUTED` — CRITICAL: the monochrome hierarchy is under-separated, and one separation is literally zero.**

| Comparison | Ratio | Reading |
| --- | --- | --- |
| Primary top `#303236` vs Secondary top `#26282B` | **1.151:1** | Primary and secondary faces are near-indistinguishable by fill |
| Primary edge `#9A9DA3` vs Secondary edge `#8A8E94` | **1.211:1** | Edges separate the two roles by only 1.21:1 |
| Primary bottom `#191B1E` vs Secondary bottom `#191B1E` | **1.000:1** | **The two fills share an identical literal at the bottom stop** |
| Primary default fill `#303236` vs Primary disabled fill `#2C2E31` | **1.060:1** | Disabled and enabled faces are near-identical |
| Primary default edge `#9A9DA3` vs Primary disabled edge `#777B81` | **1.566:1** | Disabled edge is the more reliable differentiator |
| Primary default vs hover (top stops) | **1.061:1** | State change is carried almost entirely by motion + edge |
| Primary default vs active (top stops) | **1.286:1** | Active is better separated than hover |

**Consequence.** In a monochrome system, **hue cannot rescue role or state recognition** — that is the entire premise. Yet the arithmetic shows that fill and edge carry at most ~1.2:1 of separation between the two most important roles. Recognition therefore depends on (a) the fill gradient's overall lightness, (b) translation motion, and (c) whether the two roles ever appear adjacent. **None of these has been tested.** Note carefully: these are *separation* figures, not SC 1.4.11 conformance figures — SC 1.4.11 does not require 3:1 between two button faces. The finding is that **E5's actual question — does the hierarchy survive without hue? — is unanswered, and the arithmetic is not reassuring.**

**F-5.2 — `EXTERNAL` — No grayscale rendering exists.** E5 explicitly requires owner-reviewed grayscale rendering (brief §8.2 E5: *"owner-reviewed grayscale and product-context hierarchy review remain required"*; study §06: *"Owner-reviewed grayscale rendering and confirmation that state/action hierarchy holds in the product context"*). **No grayscale artifact exists.** The nearest available proxy is the arithmetic in F-5.1 — which is exactly the kind of substitution E5 is designed to prevent, because desaturation, luminance compression, and display gamma change what a user actually perceives.

**F-5.3 — `EXTERNAL` — No product-context hierarchy review.** The study places specimens on a controlled stage. It does not show a primary button adjacent to a secondary button adjacent to a tertiary link **in a real surface** — the configuration where a 1.15:1 face separation and 1.21:1 edge separation actually matter.

**F-5.4 — `SOURCE` — Non-colour cues are assertion, not tested effect.** The state cues in the table above exist in CSS. Whether they are **sufficient for perception** (e.g. a 1 px translate under reduced motion, where translation is suppressed by `@media (prefers-reduced-motion: reduce)` at study lines 1368–1381) is untested. **Under reduced motion the hover cue loses its translation**, leaving fill (+1.06:1) and edge (+2.67:1) only. That specific compound condition — reduced motion **and** hover **and** adjacent tier — has no evidence.

**F-5.5 — `OWNER` — Nobody has accepted the hierarchy.** E5 requires owner confirmation that the role hierarchy holds. Absent.

**E5 verdict: `OPEN`.** Achromatic discipline is real and well-executed. But E5 asks a question arithmetic cannot answer, and the arithmetic that *does* exist (F-5.1) points to under-separation that only a grayscale/context review can settle. **No grayscale artifact exists (F-5.2); no context review exists (F-5.3).**

---

### 6.6 E6 — Accent-role separation

**Requirement.** Verify separation between monochrome primary CTA fills and violet/indigo accent roles; confirm primary-action recognition and adjacent accent contrast have been independently reviewed in real screens. **Violet/indigo must not be promoted into primary CTA fills.**

#### Verified positive (`SOURCE` + `COMPUTED`)

| Check | Result |
| --- | --- |
| Accent inside any CTA fill / edge / text / ring | **None.** `--accent` appears only at study lines 20, 371, 385, 1215 — a reference chip, its label, and text links |
| Primary/secondary/tertiary fill channels | Achromatic — `#303236`/`#242629`/`#191B1E`, `#26282B`/`#202225`/`#191B1E`, `#191A1B`; all have equal or near-equal R/G/B ordering consistent with neutral grey |
| Study's own statement | *"The primary, secondary, and tertiary button fills remain achromatic. This standalone accent reference is outside the buttons; it is not a primary fill, rim, or required glow."* (study §01 role strip, line ~1490) |
| Superseded direction preserved | R-B primary-fill remains superseded; R-B is accent-role reference only (brief §6.1–§6.2) |

**F-6.1 — `COMPUTED` — CRITICAL: the accent text margin is 0.03 at best, and negative at worst.** The study renders accent **text** (`#7170FF`, 13 px/600 — normal text, so **4.5:1** applies) and even flags the margin itself (*"review this narrow margin independently"*, study line 1499). Recomputed:

| Accent on tier | Ratio | vs 4.5:1 | Verdict |
| --- | --- | --- | --- |
| `#7170FF` on Canvas `#08090A` | **5.1850:1** | **+0.685** | ✅ |
| `#7170FF` on Surface `#0F1011` | **4.9557:1** | **+0.456** | ✅ |
| `#7170FF` on Elevated `#191A1B` | **4.5346:1** | **+0.035** | ✅ but **effectively at the threshold** |
| `#7170FF` on Hover tier `#28282C` | **3.8206:1** | **−0.679** | ❌ **FAILS normal text** |

A **+0.03 margin** is not a pass that survives review — it is a value that any rounding, alpha, antialiasing, subpixel rendering, or display-gamma difference can invert. And on the study's own **hover surface tier** the accent **fails outright at 3.82:1**. Any accent-coloured label placed on a hover-tier surface is a **live SC 1.4.3 failure**, not a near-miss.

**F-6.2 — `COMPUTED` — The wider accent family is not uniformly safe for text.** The retained `DEC-P02-10` accent family contains three members. As **text** on dark tiers:

| Accent | on Canvas `#08090A` | on Elevated `#191A1B` | on Hover `#28282C` | Normal-text safe? |
| --- | --- | --- | --- | --- |
| `#5E6AD2` (brand) | **4.2401:1** | **3.7083:1** | **3.1244:1** | ❌ **Fails on every dark tier** |
| `#7170FF` (interactive) | 5.1850:1 | 4.5346:1 | **3.8206:1** | ⚠️ Only on non-hover tiers |
| `#828FFF` (hover) | 6.9484:1 | 6.0769:1 | 5.1200:1 | ✅ |

**`#5E6AD2` must never carry normal text on any dark tier.** It remains an accent-role member, but as a *text* colour it fails everywhere in the dark theme. This is a constraint E6 must record, because "accent role" has so far been treated as a single undifferentiated permission.

**F-6.3 — `SOURCE` — No independent real-screen review.** E6 requires review *"in real screens"* (brief §8.2 E6). No screen exists that places a monochrome primary action next to accent-coloured UI. The review is **absent**.

**F-6.4 — `OWNER` — The non-promotion rule is recorded but not enforced by any test.** Violet/indigo exclusion from primary CTA fills currently rests on prose in the brief (§6.2) and the study's discipline. There is **no automated guard** — no lint rule, no token assertion, no test — that would fail if a future change promoted `#7170FF` or `#5E6AD2` into `action.primary.background`. Given that `action.primary.background` is presently `palette.dark.teal` (`docs/design/tokens.json:177`) and `--action-primary-background: var(--teal)` (`app/globals.css:125`), the exclusion is not at risk *today* — but it is unprotected.

**E6 verdict: `OPEN`.** The *separation* itself is verified and clean (no accent in any CTA). The *review* is absent (F-6.3), and the arithmetic reveals that the accent-as-text safety envelope is far narrower than the documents imply (F-6.1, F-6.2). **Violet/indigo remains accent-only and must not be promoted into primary CTA fills** — this audit reinforces that rule rather than relaxing it.

---

### 6.7 E7 — Focus indicator

**Requirement.** Reconcile conflicting focus-ring proposals; do not choose one without owner authorisation; evidence required for visible keyboard focus, ring contrast against relevant surface tiers, non-obscuration in real layouts. Criteria: **SC 2.4.7**, **SC 1.4.11**, **SC 2.4.11**. **SC 2.4.13 is AAA and is not claimed.**

#### F-7.1 — `SOURCE` — CRITICAL: there are **four** competing geometries, not three.

The task brief names three. The audit found a fourth, unreported in every governing document:

| # | Geometry | Ring colour | Location | Notes |
| --- | --- | --- | --- | --- |
| **G-1** | **2 px ring + 3 px offset** | `#828FFF` (violet) / `#5E6AD2` (light) | `explorations/phase-02-premium-button-study.html:107` | **V3 legacy `.spec-btn` block — not reported anywhere** |
| **G-2** | **2 px ring + 4 px offset** + `0 0 0 2px stage` separator + `inset 0 0 0 2px separator` | `var(--focus)` = `#828FFF` | `…premium-button-study.html:257` | V3 *current* `.v3-btn` system — this is the "V3: 2 px + 4 px" the documents cite |
| **G-3** | **2 px ring + 3 px offset** | `#D8DADE` (neutral) | `…smoked-obsidian-monochrome-study.html:21, 811–819, 1563, 1532` | Smoked Obsidian proposal |
| **G-4** | **2 px ring + 2 px offset** | `var(--teal)` → `#55B8A5` dark / `#16766B` light | `docs/design/tokens.json:327–328`, `:424`; `app/globals.css:252–256` | **The approved contract**, and the **only one in production code** |

**G-1 is the significant discovery.** V3 contains two mutually inconsistent focus treatments in a single file — `.spec-btn` (line 107, 2 px + 3 px) and `.v3-btn` (line 257, 2 px + 4 px). Anyone reconciling "the V3 proposal" from a document summary would miss the legacy block entirely. **The conflict is therefore worse than documented: the repository contains four definitions across three files, one of which is internally self-inconsistent.**

**F-7.2 — `SOURCE` — CRITICAL: E7 has application-wide blast radius, not component scope.** `app/globals.css:250–256`:

```
/* Visible focus indication everywhere (tokens.json#accessibility/focus):
 * 2 px outline, 2 px offset, Teal. Never remove without replacement. */
:focus-visible {
  outline: 2px solid rgb(var(--focus));
  outline-offset: 2px;
  border-radius: 2px;
}
```

This is a **global** `:focus-visible` rule inside `@layer base` (`app/globals.css:238`). Adopting the study's 2 px + 3 px **cannot** be scoped to the primary button without either overriding the global rule per-component or changing the global rule for every focusable element in the application. Combined with `--focus: var(--teal)` re-declared at `app/globals.css:52, 124, 199`, **E7 is a design-system decision with system-wide consequences**, and the documents treat it as a button detail. This materially raises the approval authority E7 requires.

**F-7.3 — `COMPUTED` — Ring contrast passes for every candidate, on every tier.** SC 1.4.11 (≥ 3:1):

| Ring candidate | Canvas `#08090A` | Surface `#0F1011` | Elevated `#191A1B` | Hover `#28282C` | **Lowest** | ≥ 3:1? |
| --- | --- | --- | --- | --- | --- | --- |
| G-1/G-2 violet `#828FFF` | 6.95 | 6.64 | 6.08 | **5.12** | **5.12** | ✅ |
| G-1 light `#5E6AD2` | 4.24 | 4.05 | 3.71 | **3.12** | **3.12** | ✅ (narrow) |
| G-3 neutral `#D8DADE` | 14.24 | 13.61 | 12.45 | **10.49** | **10.49** | ✅ (widest margin) |
| G-4 teal dark `#55B8A5` | 8.34 | 7.97 | 7.29 | **6.14** | **6.14** | ✅ |
| G-4 teal light `#16766B` | 3.64 | 3.48 | 3.19 | **2.68** | **2.68** | ❌ **fails on hover tier** |

Recomputed against **actual contract tiers** (`#090B0D`, `#111416`, `#1B2024`), G-3 holds 14.08 / 13.21 / 11.73 — still comfortable.

**Two results deserve emphasis.** G-3 (`#D8DADE`) has by far the **widest margin** (10.49:1 worst case). G-4's **light-theme** teal fails (2.68:1) on the study's hover tier — though the study's hover tier has no light-theme counterpart, so this figure is **indicative, not conclusive**; it must be rechecked against a real light hover surface. Against the light palette's real surfaces, `#16766B` measures 5.24 (Canvas `#FAFAFA`), 5.47 (Surface `#FFFFFF`), 4.81 (tealTint `#E7F3EF`) — all passing. **The 2.68 figure is therefore a boundary-condition warning about the study's invented tier, not a defect in the light contract.**

**F-7.4 — `COMPUTED` — Ring-colour choice is not neutral; it interacts with E5 and E6.** G-3 (`#D8DADE`) is achromatic → consistent with the monochrome direction and E5/E6. G-1/G-2 (`#828FFF`) and G-4 (teal `#55B8A5`/`#16766B`) introduce **hue into the focus indicator**. Under E5 that is defensible (focus is a state, and hue for a state is not colour-only meaning if shape also differs), but it is a **direction decision**, not a technicality. Note that G-4's teal is also the *primary action* colour (`--action-primary-background: var(--teal)`) — **using the primary fill colour as the focus ring risks confounding "focus" with "primary action"** in a design where the primary fill is being moved to monochrome. This interaction is nowhere discussed in the repository.

**F-7.5 — `SOURCE` — The study's own focus evidence is claimed, not reproducible.** Study method box (~line 2005): *"Keyboard Tab produced a live 2 px solid `#D8DADE` focus outline with 3 px offset at 320 px and 1440 px."* This is a **study claim** for one engine (headless Chromium 158.0.0) at two widths. No transcript, capture, or log is committed. E16 (`Not done`) records that these checks were never independently re-executed. **This audit did not re-execute them either.**

**F-7.6 — `EXTERNAL` — SC 2.4.11 (Focus Not Obscured) has zero evidence.** There is no test of a focused control adjacent to a sticky or overlaying region. The application **does** have such regions:

- `app/(admin)/staff/layout.tsx:33` — `sticky top-0 z-40 border-b border-border bg-surface/95 backdrop-blur-sm` (sticky header, z-40)
- The study itself contains a `position: fixed` element (study line 61) — the skip link.

A `3 px` offset ring on a control immediately below a `z-40` sticky header can be partially or fully obscured. **No measurement of that condition exists.** Note that a **larger offset (4 px, G-2) increases** obscuration risk on all sides including under the sticky header — the opposite of a free win.

**F-7.7 — `SOURCE` — No forced-colours support.** Repository-wide search for `forced-colors` returns **zero matches** in `app/`, `components/`, and `docs/`. Under Windows High Contrast / forced-colours mode, `outline` is typically preserved but `box-shadow`-based separators (G-2's `0 0 0 2px var(--stage)` and `inset` rings) are discarded — meaning **G-2's separator geometry degrades to a bare outline**, and G-3's geometry survives intact. This asymmetry favours G-3 but is **untested** (no forced-colours render exists).

**F-7.8 — `OWNER` — No authorisation to choose exists.** Explicitly prohibited without owner authorisation. All four geometries remain live. **This audit does not select one.**

**E7 verdict: `OPEN`.** Ring contrast is comfortable for three of four candidates (F-7.3), but the requirement fails comprehensively on scope and evidence: **four** competing geometries including an unreported one (F-7.1), application-wide blast radius mis-scoped as a button detail (F-7.2), an undiscussed ring-colour/direction interaction (F-7.4), no reproducible focus evidence (F-7.5), **zero** SC 2.4.11 evidence against a real sticky header (F-7.6), no forced-colours behaviour (F-7.7), and no owner authorisation (F-7.8).

---

## 7. Evidence reference index

Every path below was verified to exist. Section names are quoted from the file.

### 7.1 Primary sources (specimens)

| Path | Relevant locations | What it establishes |
| --- | --- | --- |
| `docs/design/explorations/phase-02-smoked-obsidian-monochrome-study.html` | line 8 (`<title>`); `:root` line 11–24; `.cta` 627–665; `.cta--large` 667–672; `.cta--primary` 674–690; `.cta--secondary` 692–718; `.cta--tertiary` 720–733; hover 730–768; active 770–797; `:focus-visible` 811–819; disabled 821–846; loading/success 849–880; `prefers-reduced-motion` 1368–1381; §01 "Canvas and roles" 1462–1568; §01 overlay ledger 1541–1565; §02 "Primary glass action" 1570–1620; §03 "Variant and state matrix" 1622–1842; §04 "Language and wrapping" 1844–1888; §05 "Contrast and boundary evidence" 1890–1996; method box ~1988–1996; §06 "Evidence and decision governance" 1997–2075; script 2085–2300 | The candidate treatment, its tiers, states, labels, focus proposal, and self-declared evidence boundary |
| `docs/design/explorations/phase-02-premium-button-study.html` | `:root` 95; `.light .spec-btn` 103; **`.spec-btn:focus-visible` 107 (G-1)**; `.v3-btn` 241; **`.v3-btn:focus-visible` 257 (G-2)**; `.v3-theme` 237; §"Premium Glass / Glow" family ~line 358; decision note ~line 649 | The V3 contrast specimen, and **two** mutually inconsistent focus geometries |

### 7.2 Governing documents

| Path | Relevant sections | What it establishes |
| --- | --- | --- |
| `docs/design/phase-02-dec-p02-02-smoked-obsidian-monochrome-decision-brief.md` | Header (status/`BLOCKED` markers); §2 verification log; §3.1 exact specimen names; §3.2 name-verification result; §3.3 V3 Premium Glass / Glow distinction; §3.4 limits; §4.5 boundary illustration; §6.1–§6.2 supersession; **§8.1 gating conditions**; **§8.2 E1–E16 ledger**; §9 owner decision record (D1–D5); §10 scope; §11 verification log; §12 cross-references | The authoritative E1–E7 requirement text, the D1–D5 record, and the existing (unresolved) statuses |
| `docs/design/phase-02-owner-decision-pack.md` | §1 Verified Baseline Summary; §2 priority grouping; §4 Master Decision Index; `DEC-P02-01` (OPEN); `DEC-P02-02` (OPEN/BLOCKED, rev 8); `DEC-P02-08` (OPEN); `DEC-P02-09` (OWNER-APPROVED); `DEC-P02-10` (OWNER-AUTHORIZED, direction only); §5 sign-off template; §6 decision history | Governance statuses independently confirmed for §12 of this audit |
| `docs/design/tokens.json` | `color.palette.light` (lines 6–16); `color.palette.dark` (18–27); `color.palette.shared` (28–35); **`text.onPrimary` line 164**; **`action.primary.foreground` line 178**; `border.focus` line 172; `borderWidth.focus/focusOffset` 327–328; `accessibility.contrast` 419–423; **`accessibility.focus` line 424** | The **approved** tiers (`#090B0D`/`#111416`/`#1B2024`), the **2 px + 2 px** contract (G-4), the accent palette, and the `BLOCKED` descriptions |
| `app/globals.css` | light `:root` 25–94 (`--focus` line 52); dark `@media` 95–163 (`--focus` 124; **`BLOCKED (do not ship)` comment 126–132**; `--action-primary-foreground` 133); `@media print` 171–236 (`--focus` 199); **`@layer base` 238**; **global `:focus-visible` 250–256** | The only production focus rule (G-4, app-wide), the `BLOCKED (do not ship)` marker, and the print theme override |

### 7.3 Supporting documentation

| Path | Relevant sections | What it establishes |
| --- | --- | --- |
| `docs/design/phase-02-designcode-accessibility-evaluation.md` | §2.1 Required thresholds; §2.2 Contrast test matrix; §3 Keyboard, focus and semantics; §8 Recommended verification plan (future; not run here) | Project-wide AA thresholds; **"Primary button text + fill: No pair selected"**; focus-ring ≥ 3:1 requirement |
| `docs/design/phase-02-typography-and-accessibility-brief.md` | §1.3 Bengali / English Mixed-Script Specimen Tests; §2.1 Measurable WCAG 2.2 AA Acceptance Criteria; §2.2 Proposed Automated & Manual Verification Plan | The E8–E16 schedule under `DEC-P02-08`; mixed-script test intent |
| `docs/design/design-system.md` | Line 42 (border roles); line 85 (*"2 px visible focus outline with 2 px offset"*); line 91 (shadows reserved; borders precede shadows) | The **2 px + 2 px** design-system statement (a *fifth* place the contract is asserted) |
| `app/(admin)/staff/layout.tsx` | Line 28 (skip link); **line 33 (`sticky top-0 z-40 … backdrop-blur-sm`)** | Real production conditions relevant to SC 2.4.11 and E3 adjacent surfaces |

---

## 8. Evidence classification

Per the required distinction. **Each item appears in exactly one class.**

### 8.1 Verified evidence (present, reproducible, and confirmed by this audit)

| ID | Item | Verified by |
| --- | --- | --- |
| V-1 | The Smoked Obsidian study exists at the exact named path; title `Smoked Obsidian · Monochrome — ICT Atlas Phase 02 Study`; blob `a12d93f7231f6421ba94160d54a287e3b171beef`; 96,656 bytes | `git hash-object`; `wc -c`; file read |
| V-2 | The study is distinct from V3; V3 contains **0** occurrences of `smoked`/`obsidian`/`monochrome` | `grep -c -i` |
| V-3 | Complete candidate literal set exists for primary/secondary/tertiary across 7 states (fills, edges, insets, glow, shadow, labels) | Study CSS 627–880 |
| V-4 | CTA surfaces are achromatic; accent appears in **no** CTA fill, edge, text, or ring | Study lines 20, 371, 385, 1215 |
| V-5 | Text contrast against own-fill worst stop is **12.07:1** (primary default) and never below **7.22:1** for any variant/state | Independent recomputation |
| V-6 | Candidate edges pass **3:1** against all four study tiers (lowest **3.45:1**, disabled) **and** against all three real contract tiers (lowest **3.86:1**) | Independent recomputation |
| V-7 | Focus ring `#D8DADE` passes 3:1 on every study tier (lowest **10.49:1**) and every contract tier (lowest **11.73:1**) | Independent recomputation |
| V-8 | Exact English **and** Bangla labels exist for all three variants across all 7 states, plus long-label stress copy in both scripts | Study lines 1645–1883 |
| V-9 | Non-colour state cues exist in CSS: translation, dashed disabled border, spinner, `✓` mark, text changes | Study 730–880 |
| V-10 | `BLOCKED (do not ship)` markers are present and verbatim at `app/globals.css:126–133` and `docs/design/tokens.json:164,178` | Line-exact read |
| V-11 | The contract focus rule is **2 px + 2 px** in `tokens.json` (327–328, 424), `design-system.md:85`, and `app/globals.css:252–256` | Three independent locations |
| V-12 | **Four** focus geometries exist (G-1 2+3, G-2 2+4, G-3 2+3, G-4 2+2), one of which (G-1) is unreported in governing documents | `grep` across three files |
| V-13 | The global `:focus-visible` rule is app-wide, inside `@layer base` | `app/globals.css:238, 250–256` |
| V-14 | No screenshot, PDF, or image artifact exists anywhere in the repository | Repository-wide file scan |
| V-15 | Study artifact commit provenance (via API, bypassing the shallow boundary) | `gh api …/commits?path=…` |

### 8.2 Existing but insufficient evidence

| ID | Item | Why insufficient |
| --- | --- | --- |
| I-1 | All contrast arithmetic (text, edge, ring) | Arithmetic on proposed CSS is a **precondition**, not conformance. No rendered measurement exists. |
| I-2 | The study's axe record (0 violations / 49 passes / **43 incomplete**) | 43 incomplete nodes are **inconclusive**; the text-contrast rule never resolved for gradient-faced buttons |
| I-3 | The study's browser checks (5 widths, 59 buttons, Tab focus at 320/1440 px) | One engine, one session, no committed artifact, **not re-executed** (E16 `Not done`) |
| I-4 | Study surface tiers (`#08090A`/`#0F1011`/`#191A1B`/`#28282C`) | Three of four differ from approved contract tiers; the fourth has no counterpart (F-2.1) |
| I-5 | D1-b specimen identity decision (brief §9) | **Superseded for E1 by Amendment 1 (§6.1.5):** attributable acceptance now exists via GitHub account `Tanim-Boss`. The **D1–D5 block itself remains unattributed** — `Owner name`/`Signature/approval reference` still blank (F-1.3, O-7) |
| I-6 | Study's own E1–E7 ledger (§06) | Declares all seven open — but a study's self-assessment is not evidence of the study. **Not** updated by Amendment 1, since the study is an artifact this audit must not edit; it now reads one item behind |
| I-7 | Bangla label coverage | Real and exact, but rendered through **system font fallback**; no `@font-face`, no webfont link; shaping unverified for the product's primary script |
| I-8 | Brief §8.2 label-size claim ("15 px/600, 13 px/550, 12 px") | Contradicted by study CSS (`14px/590`, `16px` large). Conclusion unaffected; **traceability defective** |
| I-9 | Brief §2 row 11 history-wide scan ("256 commits, all refs") | **Unreproducible** in this shallow clone; not relied upon |
| I-10 | Study's `§01` overlay ledger | Per-state table exists, but describes study tiers and does not state the identification-carrier rule per tier |

### 8.3 Missing evidence

| ID | Missing item | Blocks |
| --- | --- | --- |
| M-1 | Any rendered capture of the treatment (screenshot/PDF/video) at any viewport | E3, E4, E5, E7 |
| M-2 | Rendered measurement of text against the composite (not arithmetic on pairs) | E3 |
| M-3 | Resolution of the 43 incomplete axe nodes, with a stated method | E3, E16 |
| M-4 | Boundary evidence against **real contract tiers** in a **real layout** with adjacent content | E4 |
| M-5 | Grayscale rendering of all three roles in a product-context hierarchy | E5 |
| M-6 | Real-screen review of a monochrome primary adjacent to accent-coloured UI | E6 |
| M-7 | Accent-as-text safety map for the full `DEC-P02-10` family per tier | E6 |
| M-8 | Keyboard focus transcript/capture per candidate geometry per tier | E7 |
| M-9 | SC 2.4.11 non-obscuration measurement against the `z-40` sticky header | E7 |
| M-10 | Forced-colours render for G-2's shadow-based separator and G-3's outline | E7 |
| M-11 | Tier mapping table: study tier → contract token, per state | E2-Dark, E4, E7 |
| M-12 | Light-theme layer specification | E2-Light (via E14); aggregate E2 |
| M-13 | A governed specification artifact for the treatment (not specimen CSS) | E2-Dark (Dark artifact); E2-Light requires its own separate artifact under DEC-P02-01 / E14 |
| M-14 | A test or lint guard preventing accent promotion into `action.primary.background` | E6 (durability) |

### 8.4 Owner decision required

| ID | Decision | Authority needed |
| --- | --- | --- |
| O-1 | ~~Accept or reject E1's closure criterion~~ — **RESOLVED 2026-12-02**: attributable acceptance supplied by GitHub account `Tanim-Boss`, closing E1 as `COMPLETE-SCOPED` (§6.1.5). | ✅ Closed |
| O-2 | **Select one focus geometry** from G-1/G-2/G-3/G-4, **and its scope** (component-only vs global) (§6.7 F-7.1, F-7.2) | Owner — explicitly prohibited without authorisation |
| O-3 | **Select the focus ring colour** and accept its interaction with the monochrome direction and with `--action-primary-background` (§6.7 F-7.4) | Owner |
| O-4 | **Authorise the tier mapping** from study literals to contract tokens, including a decision on the non-existent "hover tier" (§6.2 F-2.1) | Owner |
| O-5 | **Rule on tertiary scope** — is a text-only role exempt from boundary evidence, and is that exemption recorded? (§6.4 F-4.2) | Owner |
| O-6 | **Accept or reject the monochrome role separation** shown by arithmetic (1.15:1 face, 1.000:1 bottom stop) (§6.5 F-5.1) | Owner |
| O-7 | **Confirm the D1–D5 record is attributable** — supply name/signature reference. **Still open:** Amendment 1 attributes **E1 only** (GitHub account `Tanim-Boss`); the D1–D5 block in brief §9 remains unattributed. | Owner |
| O-8 | **Authorise creation of the governed specification artifact** (M-13) | Owner |

### 8.5 External / manual validation required

| ID | Validation | Why it cannot be done here |
| --- | --- | --- |
| X-1 | Rendered contrast measurement at 320/390/768/1024/1440 px, Light and Dark, 200 % zoom | No browser binaries (`~/.cache/ms-playwright` absent); no rendering performed |
| X-2 | Axe re-run with gradient resolution (e.g. computed-style sampling or a stated manual method) closing the 43 nodes | Requires a browser + network-installed tooling |
| X-3 | Screen-reader verification (NVDA / JAWS / VoiceOver / TalkBack) | Requires AT + human judgement — **not simulated** |
| X-4 | Grayscale / monochrome-vision review of the role hierarchy | Human perceptual judgement |
| X-5 | Real-screen review of primary-vs-accent separation | Requires built screens (do not exist; implementation prohibited) |
| X-6 | Keyboard focus non-obscuration against the real sticky header | Requires rendered app + scroll/keyboard session |
| X-7 | Forced-colours (Windows High Contrast) render | Requires a specific OS/browser combination |
| X-8 | Bangla shaping and font-substitution review | Requires Bangla font environment + typographic judgement |
| X-9 | Independent re-execution of all study browser/axe claims (E16) | Explicitly recorded as `Not done`; scope belongs to E16 |

---

## 9. Prioritized evidence acquisition plan

Ordered by **dependency**, not by ease. P1 must precede P2; P2 must precede P3. **Nothing here authorises implementation** — each step produces evidence for owner review, not a change.

### P1 — Unblock the structural ambiguities (owner, no browser required)

| Step | Action | Resolves | Why first |
| --- | --- | --- | --- |
| **P1.1** | ~~Record an attributable E1 acceptance~~ — **DONE 2026-12-02** (§6.1.5). Remaining sub-item: attribute the **D1–D5** block (O-7) | O-1 ✅ · O-7 ⚠️ → E1 | E1 is now `COMPLETE-SCOPED`; O-7 remains open and does **not** block E2–E7 |
| **P1.2** | Publish a **tier mapping table**: study literal → contract token, per state, with an explicit decision for the non-existent hover tier | O-4, M-11 → E2-Dark, E4, E7 | Every boundary and focus ratio in the repo is computed against the wrong tiers. No P2 measurement is meaningful until this exists. |
| **P1.3** | Resolve the **four** focus geometries to a single authorised candidate **and** its scope (component vs global) | O-2 → E7 | Focus cannot be measured until one geometry is authorised. Scope determines the blast radius. |
| **P1.4** | Rule on tertiary-role scoping (boundary-exempt or not) | O-5 → E4 | Determines whether E4 covers 2 roles or 3 |
| **P1.5** | Authorise (or decline) a governed specification artifact for the treatment | O-8, M-13 → E2-Dark | Converts specimen CSS into an auditable `E2-Dark` specification; `E2-Light` requires its own separate artifact under `DEC-P02-01` / `E14` |

### P2 — Produce the rendered evidence (requires a browser environment)

| Step | Action | Resolves |
| --- | --- | --- |
| **P2.1** | Render the treatment at 320/390/768/1024/1440 px in Light and Dark, at 100 % and 200 % zoom, and commit the captures | M-1, X-1 → E3, E4, E5, E7 |
| **P2.2** | Measure text contrast **on the render** (sampled pixels under glyphs, per gradient stop, per label profile) — not from CSS pairs | M-2 → E3 |
| **P2.3** | Re-run axe with a stated method that resolves gradient backgrounds; report every previously-incomplete node as pass **or** bounded exception | M-3, X-2 → E3, E16 |
| **P2.4** | Measure the boundary against **real contract tiers** in a **real layout**, including adjacent content (tables, dividers, `border-subtle`) | M-4 → E4 |
| **P2.5** | Render all three roles in a real product-context hierarchy and evaluate in **grayscale** | M-5, X-4 → E5 |
| **P2.6** | Place a monochrome primary adjacent to accent-coloured UI; review primary recognition and accent contrast in situ | M-6 → E6 |
| **P2.7** | Build the accent-as-text safety map for `#5E6AD2` / `#7170FF` / `#828FFF` on every real tier | M-7 → E6 |
| **P2.8** | Capture keyboard focus for the authorised geometry on every tier, including against the `z-40` sticky header while scrolled | M-8, M-9, X-6 → E7 |

### P3 — Durability and independence

| Step | Action | Resolves |
| --- | --- | --- |
| **P3.1** | Screen-reader verification of label, state, and announcement behaviour | X-3 → E11 (scheduled under `DEC-P02-08`) |
| **P3.2** | Forced-colours render for the authorised geometry | M-10, X-7 → E7 |
| **P3.3** | Bangla shaping / font-substitution review | X-8 → E3 (script fidelity) |
| **P3.4** | Add a guard (test or lint) preventing accent promotion into `action.primary.background` | M-14 → E6 durability |
| **P3.5** | Independent re-execution of every study browser/axe claim | X-9 → E16 |

**Sequencing note.** P2.1 is the single highest-leverage action: one committed capture set unlocks progress on four of seven requirements simultaneously. P1.2 is the highest-leverage **owner** action, because every downstream measurement is invalid against the wrong tiers.

---

## 10. Acceptance criteria for unresolved items

Each is written to be **falsifiable**: an auditor can state pass or fail without interpretation.

### AC-1 — E1 closure
**Pass only if** a dated, attributable owner record exists that (a) names `docs/design/explorations/phase-02-smoked-obsidian-monochrome-study.html` as the intended reference, (b) states it is distinct from V3, (c) states no production adoption is implied, and (d) carries an owner name and approval reference. **Fails if** only a checkbox in an unsigned section exists.

> **Status 2026-12-02: MET (with the recorded (d) limitation) → E1 `COMPLETE-SCOPED`.** (a), (b), (c) met in full; (d) met as **attribution to GitHub account `Tanim-Boss`**, accepted in place of a signature because no signature was supplied and none may be invented. This criterion is **E1-only** and confers nothing on AC-2…AC-7 or AC-Global.

### AC-2 — E2 specification completeness (aggregate parent and child tracks)

**Parent rule (`E2`).** Aggregate `AC-2` passes only when **both** `AC-2-Dark` and `AC-2-Light` pass, each with its own independent acceptance record. `E2` cannot be marked complete from either child alone; completing `E2-Dark` does not imply Light-theme completion, and defining a child's scope does not complete that child.

**AC-2-Dark — `E2-Dark` (Dark child track; `DEC-P02-02`; preserves `D2-a`).** **Pass only if** a governed Dark specification artifact declares, for every one of the three roles × seven states: base fill, rim/edge, inset layers, glow, shadow, label and icon colour — **mapped explicitly onto approved Dark contract tokens** — and states, per surface tier, **which layer carries component identification**. Also requires: one resolved value per hover-surface literal (no `#28282C` vs `#27292C` vs `#282A2D` ambiguity), and an explicit `E2-Light` scope cross-reference stating that Light remains separately governed under `DEC-P02-01` / `E14` and that no Light approval is implied. **Fails if** any tier in the Dark spec has no contract counterpart, or the identification carrier is unstated.

**AC-2-Light — `E2-Light` (Light child track; `DEC-P02-01` / `E14`).** **Pass only if** a separate governed Light specification artifact, under `DEC-P02-01` / `E14`, declares the equivalent Light-theme completeness: all three roles × seven states; base fill, rim/edge, inset layers, glow, shadow, label and icon colour — **mapped explicitly onto approved Light contract tokens** — the per-surface-tier identification carrier; one resolved value per hover/state literal; and an explicit `DEC-P02-01` / `E14` authority and cross-reference statement — with an **independent Light acceptance record**. **Fails if** Dark evidence is reused as Light evidence, any Light tier lacks an approved counterpart, the Light identification carrier is unstated, or no independent Light artifact and acceptance record exists. No Light values may be inferred from the Dark study.

### AC-3 — E3 text contrast
**Pass only if** (a) every text/face pair is measured **on a committed render**, not computed from CSS; (b) the 43 incomplete axe nodes are each resolved or formally bounded with a stated method; (c) Normal-text status is established for 14 px and 16 px CTA sizes against the **4.5:1** threshold; (d) English and Bangla long-label multi-line cases are measured on the worst gradient stop actually under the glyphs; (e) an owner acceptance is recorded. **Fails if** the only evidence is arithmetic, or axe remains 43-incomplete.

### AC-4 — E4 boundary
**Pass only if** (a) the boundary is measured on a render against the **real contract tier** it actually sits on; (b) adjacent-content contexts are included; (c) the spec declares the edge a non-negotiable identification carrier (because fill reaches 1.010:1); (d) the tertiary role's boundary exemption is explicitly recorded or its underline measured as the boundary. **Fails if** ratios are quoted only against study tiers, or the tertiary decision is left implicit.

### AC-5 — E5 monochrome differentiability
**Pass only if** (a) a committed **grayscale** render of all three roles in a product-context hierarchy exists; (b) a reviewer confirms the primary/secondary distinction survives **given a 1.15:1 face and 1.210:1 edge separation**; (c) state recognition is confirmed **with reduced motion active** (no translation cue); (d) the disabled/enabled distinction is confirmed **given a 1.060:1 fill delta**; (e) owner acceptance is recorded. **Fails if** the review is conducted in colour, or only in isolation rather than in context.

### AC-6 — E6 accent separation
**Pass only if** (a) a real screen places a monochrome primary adjacent to accent-coloured UI and the distinction is confirmed; (b) the accent-as-text safety map is published, showing `#5E6AD2` is **never** used for normal text on dark tiers and `#7170FF` is **never** used on the hover tier (3.82:1); (c) violet/indigo is confirmed absent from `action.primary.background` **and** a guard exists to keep it absent. **Fails if** accent text is authored without a per-tier ratio check, or the exclusion rests on prose alone.

### AC-7 — E7 focus indicator
**Pass only if** (a) **one** geometry is owner-authorised, with a recorded decision covering ring width, offset, colour, **and scope** (component vs global); (b) the unreported G-1 block is explicitly reconciled; (c) a committed keyboard-focus capture exists per tier; (d) ring-vs-adjacent-surface contrast is measured on that render at **≥ 3:1**; (e) **SC 2.4.11** non-obscuration is demonstrated against the real `z-40` sticky header while scrolled; (f) forced-colours behaviour is recorded. **Fails if** two or more geometries remain live, or non-obscuration is untested. **SC 2.4.13 (AAA) must not be claimed in any case.**

### AC-Global — Governance
**Pass only if** `DEC-P02-02` status, D1–D5 records, E8–E16 scheduling, `DEC-P02-09`, `DEC-P02-10`, the R-B supersession, the violet-accent-only rule, and the `BLOCKED (do not ship)` markers are all **byte-identical** to their state at base `650d6f0…`. **Any drift is an immediate fail.**

> **Amendment 1 scope carve-out:** the sole permitted change is the **E1 status row and its attribution**, in this document §5/§6.1.5 and brief §8.1 condition 1 / §8.2 row E1. `DEC-P02-02`'s own status string is **not** in scope for change and remains `OPEN` / `BLOCKED`.

---

## 11. Claims that must NOT be made yet

The following statements are **not supported** by repository evidence as of 2026-12-02.

### Contrast and conformance

1. ❌ **"The Dark primary button meets WCAG 2.2 AA."** — No conformance evidence exists. Arithmetic passes; conformance is unmeasured.
2. ❌ **"Text contrast is verified at 12.07:1."** — 12.07:1 is a **CSS-pair calculation**, not a rendered measurement. Say "the proposed pair computes to 12.07:1".
3. ❌ **"Axe reports zero violations, so contrast passes."** — The colour-contrast rule left **43 nodes incomplete**. Incomplete ≠ pass.
4. ❌ **"The treatment passes SC 1.4.11."** — Ratios pass on paper; no rendered boundary in a real layout has been measured.
5. ❌ **"All 43 incomplete nodes are false positives."** — No method has been applied to any of them.
6. ❌ **"AAA / SC 2.4.13 focus appearance conformance."** — Explicitly AAA and explicitly not claimed.
7. ❌ **"Bangla text contrast is verified."** — Measured against system fallback fonts, not the product's Bangla font, which is not yet approved (`DEC-P02-07` OPEN).

### Boundaries and hierarchy

8. ❌ **"The button boundary is clearly visible."** — Arithmetic says 5.40:1–8.07:1; **no render exists**. Also the edge is a single point of failure (fill = 1.010:1).
9. ❌ **"The monochrome hierarchy is distinguishable without colour."** — **No grayscale review exists**, and the primary/secondary bottom stops are the **same literal**.
10. ❌ **"Primary and secondary are visually distinct."** — Face separation is 1.15:1 and the bottom stop is 1.000:1. Untested perceptually.
11. ❌ **"Surface tiers are validated."** — The study's tiers are **not** the approved contract tiers.
12. ❌ **"The tertiary action has no boundary requirement."** — That decision has never been recorded.

### Focus

13. ❌ **"The focus ring is resolved."** — **Four** geometries are live, including one unreported.
14. ❌ **"Focus is 2 px + 3 px."** — That is one proposal among four; **unauthorised**.
15. ❌ **"Focus is 2 px + 2 px per the contract."** — True for the contract, but the contract is **not** reconciled with G-1/G-2/G-3.
16. ❌ **"Focus indication is never obscured."** — SC 2.4.11 is **entirely untested** against the real `z-40` sticky header.
17. ❌ **"V3 endorses 2 px + 4 px."** — V3 contains **both** 2+3 and 2+4 in the same file.

### Accent and roles

18. ❌ **"Violet/indigo is safely separated as an accent."** — Separation is verified in the **specimen**; **no real screen** was reviewed.
19. ❌ **"Accent text is accessible."** — `#7170FF` is **+0.035** from the threshold on Elevated and **fails (3.82:1)** on the hover tier; `#5E6AD2` fails 4.5:1 on **every** dark tier.
20. ❌ **"Violet/indigo could serve as the primary CTA fill."** — **Prohibited.** It remains accent-only.

### Governance and completeness

21. ❌ **"E1 is complete because D1-b is recorded."** — D1-b alone never closed E1. E1 closed only via the **separate attributable acceptance** of §6.1.5 (GitHub account `Tanim-Boss`, scope-limited). The distinction matters: the checkbox did not do it; the attribution did.
22. ❌ **"Any of E2–E7 is complete."** — All six remain `OPEN`, and the `E2` child tracks `E2-Dark` / `E2-Light` are also `OPEN`. **E1 alone is `COMPLETE-SCOPED`**, for specimen identity only.
23. ❌ **"E1's completion means the accessibility evidence is satisfied."** — E1 is a **prerequisite**, not an accessibility criterion. It contributes nothing to E2–E7.
24. ❌ **"The Smoked Obsidian study is production-approved."** — It is an exploration.
25. ❌ **"DEC-P02-02 is resolved / ready to close."** — `OPEN` / `BLOCKED`.
26. ❌ **"DEC-P02-01 is re-signed."** — It remains `OPEN`.
27. ❌ **"The previous R-B primary-fill selection remains active."** — It is **superseded**; R-B is accent-role reference only.
28. ❌ **"Browser and axe checks were independently reproduced."** — Not re-executed (E16 `Not done`); this audit did not re-execute them either.
29. ❌ **"The 256-commit history scan is reproducible."** — Unreproducible in this shallow clone.
30. ❌ **"E8–E16 are satisfied."** — Scheduled under `DEC-P02-08`, not assessed here.

---

## 12. Final governance status

### 12.1 Statuses — unchanged, verified

| Decision / invariant | Status at base `650d6f0…` | Status after this audit | Changed? |
| --- | --- | --- | --- |
| `DEC-P02-01` Foundations & Brand | `OPEN` | **`OPEN`** | ❌ No |
| `DEC-P02-02` Dark Primary Button | `OPEN` / `BLOCKED` | **`OPEN` / `BLOCKED`** | ❌ No |
| D1–D5 | Owner-approved **direction/evidence-gate choices only** | **Unchanged** — still direction/evidence-gate only | ❌ No |
| E1–E7 | E1 open / incomplete; E2–E7 open | **E1 `COMPLETE-SCOPED` (Amendment 1, §6.1.5 — specimen identity only) · E2 (aggregate), E2-Dark, E2-Light, E3–E7 `OPEN` (Amendment 2 records the B-3 scope split only)** | ⚠️ **E1 only** — E2–E7 and both child tracks unchanged in status |
| `E2-SCOPE-01` | `OPEN` | **DECIDED — B-3** (owner-selected scope decision; no owner name, signature, approval reference, or owner-decision date supplied) | ⚠️ **Scope structure only** — no evidence status changed |
| `E2-D-01` | `OPEN` | **DECIDED — ST-3 + HT-3** (owner-selected method decision; no owner name, signature, approval reference, or owner-decision date supplied) | ⚠️ **Method only** — real-screen/context inventory, final mapping, and evidence remain open; `E2-D-02` remains separate |
| E8–E16 | Scheduled under `DEC-P02-08` | **Unchanged** — still scheduled, not assessed | ❌ No |
| `DEC-P02-08` Accessibility & Verification Gate | `OPEN` | **`OPEN`** | ❌ No |
| `DEC-P02-09` Theme policy | `OWNER-APPROVED` — system preference only, **no manual toggle** | **Unchanged** | ❌ No |
| `DEC-P02-10` Color foundation | `OWNER-AUTHORIZED` — **direction only**, not token or production approval | **Unchanged** | ❌ No |
| Smoked Obsidian vs V3 | Separate, distinct explorations | **Unchanged** — verified distinct (V-2) | ❌ No |
| R-B primary-fill | **Superseded** | **Still superseded** — accent-role reference only | ❌ No |
| Violet/indigo role | **Accent-only**, never primary CTA fill | **Unchanged** — reinforced by F-6.1/F-6.2 | ❌ No |
| `BLOCKED (do not ship)` — `app/globals.css` | Present, lines 126–133 | **Untouched, verbatim** | ❌ No |
| `BLOCKED (do not ship)` — `docs/design/tokens.json` | Present, lines 164 and 178 | **Untouched, verbatim** | ❌ No |

### 12.2 Governance statement

- This audit **closes no decision**, **approves no proposal**, and **authorises no implementation**. The **only** evidence item it closes is **E1** (specimen identity), on attributable owner acceptance recorded in §6.1.5.
- `DEC-P02-02` remains **`OPEN` / `BLOCKED`**. `DEC-P02-01` remains **`OPEN`**. The Dark primary action remains marked **`BLOCKED (do not ship)`**.
- **No token value, CSS rule, component, study artifact, test, workflow, database object, or deployment configuration was created, modified, or deleted.**
- No evidence status was advanced except **E1**, and only on the strength of an explicit, attributable owner acceptance with a recorded scope limit (§6.1.5). Where this audit found the repository *claiming* a fact, it either verified it or marked it unverifiable — it never upgraded an assumption to a verified fact.
- **Amendment 1 changed exactly one status: E1 `PARTIAL` → `COMPLETE-SCOPED`.** No other status, decision, record, or evidence item was altered.
- **Amendment 2 changed scope structure only: `E2-SCOPE-01` = B-3.** `E2` is recorded as the aggregate parent and `E2-Dark` / `E2-Light` as independently tracked child evidence items. No owner name, signature, approval reference, or owner-decision date was invented; no evidence status changed; `E2`, `E2-Dark`, `E2-Light`, and `E3`–`E7` remain `OPEN`; every `E2-D-01`…`E2-D-07` option remained `OPEN` at that time; and no other decision or marker was altered.
- **Amendment 3 changed the tier/hover method only: `E2-D-01` = ST-3 + HT-3.** ST-3 maps each study stage by its semantic role in the real product layout and requires a real-screen/context inventory before final mapping or evidence measurement; HT-3 treats hover as a component interaction state on its approved host surface, not an independently promoted fourth tier. No owner name, signature, approval reference, or owner-decision date was invented; no evidence status changed; `E2`, `E2-Dark`, `E2-Light`, and `E3`–`E7` remain `OPEN`; `E2-D-02`…`E2-D-07` remain `OPEN`; `E2-D-02` is not resolved and no hover token value is approved; and no other decision or marker was altered.
- **E2–E7 cannot be closed by documentation.** All six (E2, E3, E4, E5, E6, E7) require rendered, assistive-technology, or human-perceptual evidence that **does not exist in this environment and was not simulated**. E1 was closable by documentation because it is an identity prerequisite, not an accessibility criterion. The B-3 scope split is a governance structure decision and closes no evidence item. The `E2-D-01` = ST-3 + HT-3 method decision is also a governance choice and closes no evidence item.

### 12.3 Required next action

The blocking path, in order:

1. ~~**Owner:** record an attributable E1 decision~~ — **done 2026-12-02** (§6.1.5). ~~**Next owner action: authorise the tier mapping (P1.2).**~~ **Method decided 2026-12-03** (`E2-D-01` = ST-3 + HT-3). **Next: produce the real-screen/context inventory and final per-context mapping; resolve `E2-D-02` separately.**
2. **Owner:** authorise exactly **one** focus geometry **and its scope** (P1.3) — this cannot be inferred from the contract, because the contract conflicts with three study proposals and one unreported legacy block.
3. **Evidence (external):** produce one committed rendered capture set (P2.1) and one committed grayscale hierarchy review (P2.5).
4. **Evidence (external):** resolve the 43 incomplete axe nodes with a stated method (P2.3).

Until step 3 exists, **no contrast, boundary, hierarchy, accent-separation, or focus claim about this treatment may be upgraded beyond "proposed arithmetic."** E1's completion does **not** relax this rule: it establishes *which artifact* is under review, not that the artifact is accessible.

---

## Appendix A — Audit verification log

| Check | Command / method | Result |
| --- | --- | --- |
| Repository identity | `git remote -v`; `gh repo view --json nameWithOwner` | `Tanim-Boss/HSC-ALIM-ICT-Question-Bank` ✅ |
| Base fetch | `git fetch origin main --prune` | `origin/main` = `650d6f0825ea5091900ba94fe854e12b40ed9de4` ✅ |
| Ancestry | `git merge-base --is-ancestor origin/main HEAD` | Ancestor of `HEAD` ✅ |
| PR #48 merged | `gh pr view 48 --json state,mergedAt,mergeCommit,baseRefName` | `MERGED`; `2026-12-02T22:21:29Z`; merge `650d6f0…` = base ✅ |
| Open PRs | `gh pr list --state open` | `[]` — none ✅ |
| Working tree | `git status --porcelain` | Clean at audit start ✅ |
| History depth | `ls .git/shallow` | Shallow; provenance verified via GitHub API ✅ |
| Study blob | `git hash-object …` | `a12d93f7231f6421ba94160d54a287e3b171beef` ✅ |
| V3 blob | `git hash-object …` | `a5fd7fe0455dfa7048f608b4f6729b0ed5232bf9` ✅ |
| V3 name scan | `grep -c -i -E 'smoked\|obsidian\|monochrome'` | `0` ✅ |
| Focus geometry scan | `grep -n 'focus-visible'` across 3 files | 4 geometries (G-1…G-4) ✅ |
| `BLOCKED` markers | line-exact `awk` on `app/globals.css` 126–133 and `tokens.json` 164/178 | Present, verbatim ✅ |
| Contract tiers | `sed` on `tokens.json` `color.palette` | `#090B0D`/`#111416`/`#1B2024` ✅ |
| Rendered artifacts | repository-wide `find` for `*.png/jpg/webp/pdf` | **Zero** ✅ |
| Playwright browsers | `ls ~/.cache/ms-playwright` | Absent — no rendering performed ✅ |
| Contrast recomputation | Python 3, WCAG 2.2, sRGB, `0.04045` threshold | All figures in §6 recomputed independently ✅ |
| CTA font metrics | `sed` on study `.cta` / `.cta--large` | `14px/590`, `16px` — contradicts brief §8.2 ✅ |
| Forced-colours support | `grep -r 'forced-colors'` | Zero matches ✅ |
| Sticky overlay in app | `grep -rn 'sticky'` in `app/` | `app/(admin)/staff/layout.tsx:33`, `z-40` ✅ |

## Appendix B — What this audit deliberately did not do

- Did **not** render any page, start any browser, or generate any screenshot.
- Did **not** run axe, Lighthouse, or any automated accessibility tool.
- Did **not** perform screen-reader, grayscale, forced-colours, or zoom testing.
- Did **not** select a focus geometry, ring colour, or token value. Amendment 3 records the owner-selected surface-tier/hover *method* (ST-3 + HT-3); it did **not** select a final per-context mapping, hover literal, or token value.
- Did **not** edit `app/globals.css`, `docs/design/tokens.json`, either study artifact, any component, or any test.
- Did **not** merge, approve, close, or enable auto-merge on any pull request.
- Did **not** touch any database, Supabase configuration, RLS policy, grant, workflow, or branch protection.
- Did **not** upgrade a single assumption to a verified fact. Every claim in this document carries a provenance tag; every unverifiable claim is named as such.
- **Amendment 1:** Did **not** invent a personal name, signature, approval reference, or date. Attribution is recorded exactly as supplied (GitHub account `Tanim-Boss`). Did **not** alter any status other than E1, and did **not** alter D1–D5, E2–E7, E8–E16, `DEC-P02-01`, `DEC-P02-02`, `DEC-P02-08`, `DEC-P02-09`, or `DEC-P02-10`.
- **Amendment 2:** Recorded only the owner-selected `E2-SCOPE-01` = **B-3** scope decision. Did **not** invent an owner name, signature, approval reference, or owner-decision date; did **not** complete `E2`, `E2-Dark`, `E2-Light`, or any other evidence item; did **not** select any `E2-D-01`…`E2-D-07` option; and did **not** alter D1–D5, E1, E3–E7, E8–E16, `DEC-P02-01`, `DEC-P02-02`, `DEC-P02-08`, `DEC-P02-09`, `DEC-P02-10`, or any `BLOCKED (do not ship)` marker.
- **Amendment 3:** Recorded only the owner-selected `E2-D-01` = **ST-3 + HT-3** method decision. Did **not** invent an owner name, signature, approval reference, or owner-decision date; did **not** complete `E2`, `E2-Dark`, `E2-Light`, or any other evidence item; did **not** select any `E2-D-02`…`E2-D-07` option; did **not** resolve `E2-D-02`, approve a hover token value, perform a real-screen/context inventory, or claim a final mapping or measurement; and did **not** alter D1–D5, E1, E3–E7, E8–E16, `DEC-P02-01`, `DEC-P02-02`, `DEC-P02-08`, `DEC-P02-09`, `DEC-P02-10`, or any `BLOCKED (do not ship)` marker.

---

*End of audit. **E1 is `COMPLETE-SCOPED`** — specimen identity accepted 2026-12-02 by GitHub account `Tanim-Boss`, for continuing the evidence process only (§6.1.5). **E2–E7 remain `OPEN`; no accessibility requirement is complete and no WCAG conformance is claimed.** `E2-SCOPE-01` = **B-3** is an owner-selected scope decision: `E2` is the aggregate parent, and `E2-Dark` / `E2-Light` are independently tracked child evidence items that remain `OPEN` with separate acceptance records; parent completion requires both children. `E2-D-01` = **ST-3 + HT-3** is an owner-selected method decision: the real-screen/context inventory and final per-context mapping remain required, hover is a component state on its host surface rather than a fourth tier, and `E2-D-02`…`E2-D-07` remain `OPEN`. `DEC-P02-02` remains `OPEN` / `BLOCKED`; `DEC-P02-01` remains `OPEN`; D1–D5 remain direction/evidence-gate choices only; E8–E16 remain scheduled under `DEC-P02-08`. The Smoked Obsidian study remains an exploration, not a production-approved specimen. No production implementation, approval, database operation, or deployment is authorised or was performed.*
