# ICT Atlas — Phase 02: E2-D-01 Surface-Tier Mapping

- **Decision item:** `E2-D-01` — study-to-product surface-tier mapping and hover-tier model
- **Decision scope:** `E2-Dark`, under `DEC-P02-02`; preserve `D2-a` (Dark-theme treatment only)
- **Artifact status:** **OWNER-SELECTED — ST-3 + HT-3** (recorded from the owner's explicit instruction; no owner name, signature, or owner-decision date supplied)
- **Verified source baseline:** `origin/main` at `b752fccaa4ef8480255cbfb122006ed68a50f14f` (merge of PR #52; fetched 2026-12-03)
- **Decision record:** **ST-3 + HT-3** recorded in §9; `E2-D-02` and `E2-D-03`…`E2-D-07` remain **OPEN**
- **Evidence status:** Owner decision recorded for the tier/hover *method* only. No value, token, specification, accessibility evidence, or implementation is approved by this brief.

> **Owner decision recorded.** On the owner's explicit instruction, **ST-3 + HT-3** are recorded as **OWNER-SELECTED** in §9. ST-1, ST-2, HT-1, and HT-2 remain unselected alternatives. `E2-D-02` remains **OPEN** and separate; `E2`, `E2-Dark`, `E2-Light`, `E3`–`E7`, `DEC-P02-01`, and `DEC-P02-02` retain their existing status. No production implementation is authorized.

## 1. Executive summary and exact decision question

The Smoked Obsidian study labels four contexts as Canvas, Surface, Elevated / CTA stage, and Hover surface. The current product contract has three distinct Dark background values—Canvas, Surface, and Elevated—and an existing `surface.hover` semantic alias whose Dark value is the same as Elevated. The study's four labels therefore do not map one-to-one to four distinct product tiers.

**Exact owner question:** For the Dark-only `E2-Dark` layer specification, should the study's Canvas, Surface, and Elevated / CTA-stage contexts map to the current contract tiers (ST-1), be advanced as candidate token values through the separate Foundations process (ST-2), or be mapped by semantic role in each real product layout (ST-3)? Independently, should the study's fourth “hover surface tier” use the existing `surface.hover` alias (HT-1), be retained as a distinct token proposal with its value left open (HT-2), or cease to be a tier and instead be specified as a component state on its actual host surface (HT-3)?

The owner should record **one ST option and one HT option independently**. An ST choice does not select an HT choice, a hover literal, or any layer value. E2-D-02 remains the separate decision for the study's competing hover-adjacent literals. The tier model must be resolved before dependent E3/E4/E7 measurements can be accepted.

**Owner decision recorded:** **ST-3** (role-based mapping per real product layout, supported by a real-screen/context inventory) and **HT-3** (hover is a component interaction state on its approved host surface, not a fourth tier). This is a method decision only: no real-screen/context inventory has been performed or completed, no final per-context mapping or rendered measurement is claimed, and no hover literal, hover token value, or other design value is selected.

### Evidence labels used here

- **SOURCE** — directly stated in a current repository file.
- **COMPUTED** — arithmetic reported in the evidence audit; not a rendered measurement.
- **INFERENCE** — engineering implication drawn from the cited source facts.
- **RECOMMENDATION** — engineering advice only; not an owner decision.

## 2. Verified current contract baseline

### 2.1 Governance and authority

**SOURCE.** `E2` is the aggregate parent; `E2-Dark` is its Dark child under `DEC-P02-02` and preserves `D2-a`; `E2-Light` is separately governed under `DEC-P02-01` / `E14`. `E2-SCOPE-01` is recorded as B-3. `E2-D-01` is recorded as **OWNER-SELECTED ST-3 + HT-3** (method only); `E2-D-02` through `E2-D-07` remain OPEN; `E1` is COMPLETE-SCOPED (specimen identity only); `DEC-P02-01` is OPEN; `DEC-P02-02` is OPEN / BLOCKED; `DEC-P02-09` is OWNER-APPROVED for system-preference-only theme policy; and `DEC-P02-10` is OWNER-AUTHORIZED for direction only. Aggregate `E2` is not complete unless both child tracks independently pass. These statuses are recorded in the [current E2 pack](phase-02-e2-complete-layer-specification-owner-decision-pack.md#L69) and [current master decision pack](phase-02-owner-decision-pack.md#L23).

**SOURCE.** README §17 is the value authority; `tokens.json` is its machine-readable mirror, and the design-system document defines semantic use. The current contract files still contain the following values. “Contract” here means the repository's current token baseline; it does **not** mean that the Smoked Obsidian treatment is approved or that the separate `DEC-P02-01` re-sign has happened. The [E2 pack's evidence vocabulary](phase-02-e2-complete-layer-specification-owner-decision-pack.md#L40) makes that distinction explicit.

| Current Dark role / exact token path | Value | Semantic role and current mapping |
|---|---:|---|
| `color.palette.dark.canvas` → `color.semantic.dark.background.canvas` | `#090B0D` | Page / main application background. |
| `color.palette.dark.surface` → `color.semantic.dark.background.surface`; also `color.semantic.dark.surface.default` | `#111416` | Cards, panels, forms, and default content surfaces. |
| `color.palette.shared.elevated` → `color.semantic.dark.background.elevated` and `color.semantic.dark.background.code` | `#1B2024` | Dark tonal elevation; also the shared dark code/terminal surface. Not a generic raised Light-theme card fill. |
| `color.semantic.dark.surface.hover` | `{color.palette.shared.elevated}` = `#1B2024` | **Yes: Dark `surface.hover` is already mapped to `shared.elevated`.** It is a semantic hover alias, not a fourth distinct Dark value. |
| `color.semantic.light.surface.hover` | `{color.palette.light.canvas}` = `#FAFAFA` | The same semantic name resolves differently by theme; it is not the Dark hover value. |

**SOURCE.** The token aliases are in [`tokens.json`](tokens.json#L28), including the Dark `surface.hover` reference at [lines 148–158](tokens.json#L148). `app/globals.css` implements `--surface-hover: var(--elevated)` in Dark and `--surface-hover: var(--canvas)` in Light; the shared `--elevated` value is `#1B2024` ([lines 25–56](../../app/globals.css#L25), [96–123](../../app/globals.css#L96), [171–196](../../app/globals.css#L171)). Tailwind maps `surface-hover` to that variable ([`tailwind.config.ts`](../../tailwind.config.ts#L41)). Existing application examples include a question-bank “remove filter” icon button using `hover:bg-surface-hover` ([component](../../components/staff-questions/question-bank-screen.tsx#L333)) and a code-language badge using `bg-elevated` ([renderer](../../components/question/content-renderer.tsx#L309)). These usages verify that the aliases are wired and consumed; they do not prove a complete product-screen surface inventory.

**SOURCE.** README §17.2 requires both themes and says AI Tutor is locally dark in both global themes; §17.7.7 describes a Dark Canvas with Surface / Elevated panels. `design-system.md` says the local-dark Tutor uses the same semantic system without changing the global theme. The current `app/` and `components/` tree contains no AI Tutor screen implementation: the README is a written screen contract, not a rendered Tutor surface. **INFERENCE:** a local-dark Tutor context must be inventoried and measured if in scope; it cannot be validated from the current component usage alone. Including that context in an inventory would not itself expand `D2-a` into a Light-theme primary-button approval.

**SOURCE.** `DEC-P02-10` authorizes a **direction**, not a palette rollout or exact-token implementation; `DEC-P02-01` remains OPEN and requires a separate Foundations re-sign. The direction brief lists `#08090A`, `#0F1011`, `#191A1B`, and `#28282C` as Dark surface direction, but marks the latter three as owner-observed and pending corroboration where stated. These directional values are not the current values in `tokens.json` or `app/globals.css`, and they are not approved tokens. See the [DEC-P02-10 scope/status](phase-02-reference-led-color-foundation-brief.md#L10) and [surface provenance](phase-02-reference-led-color-foundation-brief.md#L55); the master pack confirms `DEC-P02-01` remains OPEN and `DEC-P02-10` is direction only ([lines 23–27](phase-02-owner-decision-pack.md#L23)).

**Verification note.** The E2 pack and evidence audit retain earlier baseline hashes in their headers. This brief did not inherit those historical header values: `origin/main` was freshly fetched and verified at the baseline SHA shown above before editing. The E2 pack's header is at [line 9](phase-02-e2-complete-layer-specification-owner-decision-pack.md#L9); the audit's header is at [line 10](phase-02-e1-e7-evidence-audit.md#L10).

## 3. Study-to-product tier discrepancy

| Study tier (**SOURCE**, exploratory) | Study literal | Current contract comparison (**SOURCE**) | Discrepancy / measurement implication |
|---|---:|---|---|
| Canvas | `#08090A` | `dark.canvas` / `background.canvas` = `#090B0D` | Same nominal role, different value. **COMPUTED:** 1.011:1 study-literal-to-token ratio. |
| Surface | `#0F1011` | `dark.surface` / `background.surface` = `#111416` | Same nominal role, different value. **COMPUTED:** 1.030:1. |
| Elevated / CTA stage | `#191A1B` | `shared.elevated` / `background.elevated` = `#1B2024` | Same nominal role, different value. **COMPUTED:** 1.061:1. |
| Hover surface tier | `#28282C` canonical study label | Dark `surface.hover` → `shared.elevated` = `#1B2024` | No distinct fourth contract value exists. The existing semantic hover alias is not a separate physical tier. |

**COMPUTED caveat.** The three ratios are reported in the audit's arithmetic comparison of opaque literals. They are not rendered surface measurements and do not transfer any E3/E4/E7 result. The audit notes the maximum delta is small but explicitly says that this is not evidence; dependent ratios still need to be rebased ([audit §6.2](phase-02-e1-e7-evidence-audit.md#L297)).

**SOURCE.** The study also contains `#27292C` for a tertiary hover plate and `#282A2D` for gradient mid-stops / a masthead border in addition to canonical `#28282C`. The audit classifies this as a specification-integrity issue, not a demonstrated contrast failure ([audit F-2.3](phase-02-e1-e7-evidence-audit.md#L318)). Resolving those competing literals is E2-D-02; this brief does not select or reconcile them.

## 4. Surface-tier options (ST)

| Option | Architecture and `DEC-P02-10` / `D2-a` fit | Approval and evidence implications | Layout, measurement, and maintenance consequences if selected |
|---|---|---|---|
| **ST-1 — Map to existing contract tiers** | Canvas → `dark.canvas`; Surface → `dark.surface`; Elevated / CTA stage → `shared.elevated`; resolve hover separately under HT-1/2/3. Reuses the current three-tier token architecture. It is structurally compatible with a neutral tonal system, but it uses the repository's current hex values—not the different values documented as `DEC-P02-10` direction. It must not be described as implementing that direction. It stays within `D2-a` if used only for `E2-Dark`. | No new token approval is needed merely to reference existing tokens. This does **not** re-sign or close `DEC-P02-01`, approve the treatment, or authorize implementation. Current source evidence supports the semantic names and values; it does not establish that one fixed mapping fits every real layout. | Simplest crosswalk and lowest palette-maintenance burden; avoids near-duplicate tiers. It may over-generalize the study's stage labels across real screens and local-dark AI Tutor contexts. All dependent study ratios must be recomputed on the actual chosen contexts; the small literal deltas are not a pass. |
| **ST-2 — Promote study literals to candidate tokens** | Submit the study's surface literals as **candidates**, not approved values. The separate HT choice determines whether a hover literal is proposed as a distinct tier; no hover literal is approved here. This is directionally aligned with the documented near-black / tonal-step direction, but `DEC-P02-10` is direction only and does not authorize token changes. The current token contract would gain near-duplicate shades. `D2-a` still limits this E2 treatment to Dark; no Light mapping follows. | Promotion to actual product tokens requires the separate Foundations/token-governance process and `DEC-P02-01` re-sign. The direction brief itself marks `#0F1011`, `#191A1B`, and `#28282C` as owner-observed with pending corroboration where stated. Candidate status does not satisfy that process. Hover literal choice remains E2-D-02. | Preserves more of the study's arithmetic relationships, but requires new authority/mirror maintenance and creates parallel values for the same nominal roles. Real-screen review and rendered E3/E4/E7 evidence are still required; the controlled study alone cannot establish product fit. |
| **ST-3 — Role-based mapping per real layout** | For each actual product context, map the study stage to the semantic role it occupies there (for example, a CTA stage may be `background.surface` in one layout and `background.elevated` in another). Uses semantic roles rather than assuming one universal stage-to-token mapping. It can accommodate the local-dark AI Tutor without redefining the global theme. This method is compatible with `DEC-P02-10` only as a direction-led semantic approach; it does not authorize those directional hexes. It remains within `D2-a` for this Dark child track. | If it only references existing tokens, it creates no new token. If the inventory exposes a need for a new value, that value still requires separate token governance and `DEC-P02-01` re-sign. Current evidence is insufficient: a real-screen/context inventory is required, and the AI Tutor exists in README specifications but not as a rendered app screen. | Best reflects actual host surfaces and adjacent content; avoids treating one controlled study stage as a universal product context. It requires more documentation and revalidation as contexts change. It can support later E3/E4/E7 only after the real screens, host tiers, and applicable theme/local-dark context are identified and rendered. |

**Decision boundary.** ST-2 does not select any candidate literal. ST-3 does not authorize per-screen overrides or a second palette. ST-1 does not resolve the study's fourth hover tier. Every path remains subject to the separate owner choice and governance gates above.

## 5. Hover-tier options (HT)

| Option | Exact meaning and contract fit | Approval / evidence implications | Consequences if selected |
|---|---|---|---|
| **HT-1 — Use existing `surface.hover` / `shared.elevated`** | Map the study's fourth-tier label to existing Dark `surface.hover`, whose value is `shared.elevated` (`#1B2024`). This preserves the semantic hover alias but collapses the fourth study tier into the Elevated value; it does not create a fourth distinct tier. It differs from the `DEC-P02-10` directional hover literal `#28282C`. It remains scoped to `E2-Dark` under `D2-a`; it supplies no Light mapping. | No new token approval is needed just to use the existing alias. This does not re-sign `DEC-P02-01` or adopt the D-P02-10 literal. A real component/context render is still required. E2-D-02 remains open for the study's competing hover-adjacent literals. | Simplest literal mapping, but all hover-tier calculations must be recomputed against `#1B2024`; tables must show that this row aliases Elevated rather than implying a fourth value. A hovered control already hosted on Elevated may show no surface-color change from this mapping alone. |
| **HT-2 — Propose a distinct approved hover-surface token** | Retain a fourth semantic tier, with its value **left undecided**. No value—including `#28282C`—is selected by this option or this brief. | Requires a new token proposal, explicit token governance, and the `DEC-P02-01` Foundations re-sign before approval/adoption. Coordinate with E2-D-02 to reconcile `#28282C` / `#27292C` / `#282A2D`; `DEC-P02-10` direction is not token approval. This keeps the E2-Dark question within `D2-a`; it supplies no E2-Light value. | Preserves a distinct fourth stage if the owner confirms it has a distinct semantic purpose. Adds a new tier, more contrast/boundary contexts, and risk of near-duplicate values; E3/E4/E7 must include the new approved value in real renders. |
| **HT-3 — Remove the fourth-tier concept; treat hover as a component state** | Do not count hover as a separate product host tier. Specify the hovered component against its actual approved host tier. This does **not** delete the existing `surface.hover` semantic token; it may still be used as a state alias where appropriate. It does not by itself choose a hover fill or guarantee a visible state delta. It does not adopt `DEC-P02-10`'s directional `#28282C` as a token. | No new token is required solely to remove the fourth-tier classification if existing tokens express the state. If a distinct state value is later required, that is a separate token/governance question. The mapping needs per-component/context evidence; E2-D-02 still owns the study's unresolved hover-adjacent literals. This remains an `E2-Dark` choice under `D2-a`, not an E2-Light mapping. | Simplifies the tier taxonomy and separates host surface from component state. The study's four-tier edge/focus tables must be restated against each real host tier and hover state. The specification must say what changes on hover and avoid implying a distinct surface value where none is approved. |

## 6. ST and HT are independent axes

The following matrix explains the implications of each pairing; it is **not** a proposed combined selection. The owner records one choice on each axis. HT-2 always leaves a value undecided here and adds the separate token-governance / E2-D-02 dependency.

| Surface choice | With HT-1 | With HT-2 | With HT-3 |
|---|---|---|---|
| **ST-1** | Three current contract values; the fourth row aliases `surface.hover` / Elevated. | Three current values plus a new hover-token proposal; Foundations re-sign and E2-D-02 coordination. | Three current host tiers; hover is measured as a component state on each actual host tier. |
| **ST-2** | Candidate study values for the retained base tiers; hover aliases existing `#1B2024`, not a distinct `#28282C` tier. The study hover literal remains for E2-D-02 disposition. Foundations re-sign required for candidate promotion. | Candidate base literals plus a distinct, undecided hover-token proposal; greatest token-governance and near-duplicate risk; E2-D-02 required. | Candidate study values for the retained base tiers but no fourth tier; hover remains a component state. The study hover literal still needs E2-D-02 disposition. Foundations re-sign required for candidate promotion. |
| **ST-3** | Per-layout mapping to current semantic roles; hover aliases existing `shared.elevated`. Requires a real-screen/context inventory. | Per-layout mapping plus a distinct hover-token proposal; requires the inventory, new-token governance, Foundations re-sign, and E2-D-02. | Per-layout host mapping with hover specified as a component state. Requires the inventory and state/context evidence; no new hover token is implied. |

## 7. Dependencies and downstream measurements

**E2-Dark / AC-2-Dark.** A complete Dark artifact must map every role and state to approved Dark contract tokens, name the identification carrier per tier, resolve the hover-surface ambiguity, and fail if a tier has no contract counterpart. The owner-selected `E2-D-01` = **ST-3 + HT-3** establishes the tier/hover *method*; it does not produce the real-screen/context inventory, the final per-context mapping, or the full AC-2-Dark specification. See [audit AC-2-Dark](phase-02-e1-e7-evidence-audit.md#L735) and the [E2 decision register](phase-02-e2-complete-layer-specification-owner-decision-pack.md#L292).

- **E3 — text contrast (SC 1.4.3; ≥ 4.5:1 for normal text):** remeasure the final rendered text over the actual composited face and host context, including English/Bangla labels and worst-case gradient stops. Changing the host tier can change the composite; token-pair arithmetic alone is not rendered evidence. `E2-D-01` does not approve face, label, or gradient values.
- **E4 — non-text boundary (SC 1.4.11; ≥ 3:1 where the boundary conveys identification):** measure the declared identification carrier against the real host tier and adjacent content. The tier map is a prerequisite, not a boundary pass. E2-D-03 (carrier) and E2-D-04 (tertiary scope) remain separate.
- **E7 — focus (ring contrast ≥ 3:1 and SC 2.4.11 non-obscuration):** measure the authorized focus indicator against actual adjacent tiers and in real layouts. E2-D-06's face-versus-ring semantics and E7's geometry/colour/scope remain separate; changing the tier map cannot select a focus value.
- **E2-D-02 — hover literals:** the canonical `#28282C`, tertiary `#27292C`, and `#282A2D` occurrences remain unresolved regardless of ST/HT choice. HT-2 depends directly on E2-D-02; HT-1/HT-3 do not silently resolve it.

**SOURCE.** The audit lists M-11 (the study-to-contract tier table) as blocking `E2-Dark`, E4, and E7; it also requires real-layout boundary evidence and rendered measurements ([missing evidence](phase-02-e1-e7-evidence-audit.md#L633), [AC-3/4/7](phase-02-e1-e7-evidence-audit.md#L739)). E3, E4, and E7 therefore cannot accept prior study-tier ratios simply because the token-to-study differences are numerically small.

## 8. Engineering recommendation and owner selection

**OWNER-SELECTED.** The owner selected **ST-3 + HT-3**, the engineering method recommended below. The recommendation text is retained as the rationale of record; it is no longer merely a recommendation. The limits and trade-offs below remain binding constraints on the selection.

**RECOMMENDATION (now owner-selected):** Treat **ST-3 + HT-3** as the preferred *engineering method* for the eventual real-context specification: inventory actual host surfaces, map each study stage to the semantic role it occupies in each context, and model hover as a component state on that host rather than asserting a fourth global product tier.

**Why this method is preferable:** the evidence requirement is explicitly about real product surfaces; the source contract has three distinct Dark background values; Dark `surface.hover` is already an alias of Elevated rather than a fourth value; and the README describes a locally dark AI Tutor context inside either global theme. A role/context map avoids turning study labels into universal product tiers and keeps a state separate from the surface hosting it. It also avoids creating near-duplicate tokens before the Foundations re-sign.

**Limits and trade-offs:** the current repository does not contain a rendered AI Tutor screen or a complete screen/context inventory. Therefore ST-3 cannot be completed or used to claim measurement readiness from current evidence alone. The `DEC-P02-10` direction differs from the current token literals and is not token approval; `DEC-P02-01` must remain a separate re-sign. HT-3 does not choose a hover value, resolve E2-D-02's competing literals, or guarantee a visible hover delta. ST-1 was not selected; it would have been a current-contract crosswalk—not adoption of the D-P02-10 directional values—and would still have required rendered remeasurement.

**Next steps under the owner-selected method:** (1) record the ST and HT choices independently — **done: ST-3 + HT-3**; (2) inventory the actual Dark and local-dark host contexts, including whether the AI Tutor context is in scope when the global preference is Light; (3) resolve E2-D-02 and any Foundations/token-governance questions separately; (4) publish the complete E2-Dark mapping and carrier/state rules; then (5) render real contexts and perform E3/E4/E7 measurements. This selection does not advance any evidence status.

## 9. Owner selection — recorded

The owner selected one option on each axis. **ST-3 and HT-3 are OWNER-SELECTED**; ST-1, ST-2, HT-1, and HT-2 remain unselected alternatives.

**Surface-tier mapping (owner-selected):**

- [ ] ST-1 — Map to existing contract tiers
- [ ] ST-2 — Promote study literals to candidate tokens, subject to separate Foundations/token governance
- [x] ST-3 — Role-based mapping per real product layout, supported by a real-screen/context inventory

**Hover-tier model (owner-selected):**

- [ ] HT-1 — Use existing `surface.hover` / `shared.elevated`
- [ ] HT-2 — Propose a distinct approved hover-surface token; value undecided and coordinated with E2-D-02
- [x] HT-3 — Remove the fourth-tier concept; treat hover as a component state on approved surface tiers

**Owner name / attribution:** Not supplied — recorded from the owner's explicit instruction in the current conversation.

**Decision date:** Not supplied — recorded 2026-12-03.

**Decision-record reference:** This brief §9; mirrored in the [E2 owner decision pack](phase-02-e2-complete-layer-specification-owner-decision-pack.md) C.0/C.1 and the [Phase 02 owner decision pack](phase-02-owner-decision-pack.md) revision 10.

**Contexts in scope / conditions / rationale:** ST-3 requires a real-screen/context inventory before final mapping or evidence measurement; map each study stage by the semantic role it occupies in the real layout, not by arbitrary color-step assumptions. HT-3 keeps hover as a component interaction state on its approved host surface; it does not create a fourth tier, select a hover literal, or resolve `E2-D-02`. No screen inventory is complete and no final mapping or measurement is claimed.

## 10. Open questions and evidence still required

The ST-3 + HT-3 method selection answers none of the following. They remain open and must be resolved before final mapping, specification, or measurement.

1. Which actual product screens and adjacent surfaces contain the relevant primary actions? The current evidence does not provide a complete real-screen/context inventory.
2. Is the locally dark AI Tutor context in scope for `E2-Dark` when the global OS preference is Light, or does `D2-a` apply only to globally Dark contexts? This must be clarified without turning the decision into a Light-theme primary-button approval.
3. In each context, what is the host surface under the study's “CTA stage” label, and is that a page Canvas, content Surface, Elevated panel, or another documented role?
4. Under the owner-selected HT-3, which component hover states and host tiers must the specification enumerate, and what visible state change is required? This brief does not define hover styling.
5. ST-2 and HT-2 were not selected. If either is later chosen through a new owner decision, what exact candidate values and provenance will be submitted, how will the near-duplicate values be governed, and when will `DEC-P02-01` be re-signed? No candidate becomes an approved token by this brief.
6. How will the study's `#28282C` / `#27292C` / `#282A2D` literals be reconciled under E2-D-02? This brief deliberately does not select one.
7. What rendered evidence will be produced for the chosen contexts, including adjacent content for E4 and the actual focus context for E7? Existing arithmetic is not a substitute.

## 11. Governance and non-authorization

This is a documentation-only owner decision record. It records **ST-3 + HT-3** as **OWNER-SELECTED** for `E2-D-01`. It does **not** select ST-1, ST-2, HT-1, or HT-2; change the status of `E2-D-02`–`E2-D-07`; modify `E2-SCOPE-01` = B-3, owner decisions D1–D5, `DEC-P02-09`, or `DEC-P02-10`; complete E2, E2-Dark, E2-Light, or any E3–E7 evidence; re-sign `DEC-P02-01`; close or unblock `DEC-P02-02`; approve a token value, CSS, component, Figma design, accessibility evidence, or production specification; or authorize implementation or production changes. `E2-D-02` remains **OPEN** and separate: HT-3 does not resolve its hover-adjacent study literals or approve a hover token value. `D2-a` remains Dark only. `DEC-P02-10` remains direction only. All existing `BLOCKED (do not ship)` guardrails remain unchanged.

## 12. Source references

All sources below were inspected from the verified `origin/main` baseline stated at the top of this brief; line ranges reflect this decision-record revision.

| Source | Exact lines | Use in this brief |
|---|---:|---|
| [`docs/design/phase-02-e2-complete-layer-specification-owner-decision-pack.md`](phase-02-e2-complete-layer-specification-owner-decision-pack.md#L69) | 69–75, 189–198, 292–341 | Current governance snapshot; study/contract tier comparison; owner-selected ST-3 + HT-3; preserved unselected alternatives and E2-D-01 boundary. |
| [`docs/design/phase-02-e1-e7-evidence-audit.md`](phase-02-e1-e7-evidence-audit.md#L275) | 275–330, 633–650, 731–751 | E2 parent/child scope; F-2.1–F-2.3; computed ratios; M-11; AC-2-Dark and downstream measurement requirements. |
| [`docs/design/tokens.json`](tokens.json#L1) | 1–35, 38–69, 148–158, 175–196 | Primitive values, semantic roles, Light/Dark `surface.hover` mappings, action hover mappings. |
| [`app/globals.css`](../../app/globals.css#L25) | 25–56, 96–135, 171–205 | Implemented theme variables and aliases, including Dark `--surface-hover: var(--elevated)` and Light `--surface-hover: var(--canvas)`. |
| [`README.md`](../../README.md#L2015) | 2015–2087, 2205–2228, 2642–2702 | Theme contract, Canvas/Surface/Elevated roles, geometry/surface rules, local-dark AI Tutor specification. |
| [`docs/design/design-system.md`](design-system.md#L5) | 5, 20–44, 61–75 | Source authority, semantic roles, no-new-shade rule, local-dark theme constraint. |
| [`tailwind.config.ts`](../../tailwind.config.ts#L41) | 41–66 | Existing `elevated` and `surface-hover` utility mappings. |
| [`components/staff-questions/question-bank-screen.tsx`](../../components/staff-questions/question-bank-screen.tsx#L333) and [`components/question/content-renderer.tsx`](../../components/question/content-renderer.tsx#L309) | 333–340; 309–317 | Current code usage of `hover:bg-surface-hover` and `bg-elevated`. |
| [`docs/design/phase-02-reference-led-color-foundation-brief.md`](phase-02-reference-led-color-foundation-brief.md#L10) | 10–34, 55–81 | `DEC-P02-10` scope is direction only; surface-value provenance and pending corroboration. |
| [`docs/design/phase-02-owner-decision-pack.md`](phase-02-owner-decision-pack.md#L23) | 23–27, 57–65 | Current decision statuses; `DEC-P02-10` direction-only and `DEC-P02-01` re-sign remains OPEN. |
| [`docs/design/phase-02-dec-p02-01-foundations-brand-rescope-brief.md`](phase-02-dec-p02-01-foundations-brand-rescope-brief.md#L11) | 11–19, 473–514 | Foundations remains OPEN; the separate re-sign and token-adoption gates. |
| [`docs/design/phase-02-dec-p02-02-smoked-obsidian-monochrome-decision-brief.md`](phase-02-dec-p02-02-smoked-obsidian-monochrome-decision-brief.md#L336) | 336–358 | Owner-recorded D2-a Dark-only scope and B-3 parent/child scope. |
| [`docs/design/implementation-guidelines.md`](implementation-guidelines.md#L3) and [`docs/design/component-architecture.md`](component-architecture.md#L45) | 3, 7–26; 45–53 | Theme/surface implementation constraints and component state vocabulary. |
