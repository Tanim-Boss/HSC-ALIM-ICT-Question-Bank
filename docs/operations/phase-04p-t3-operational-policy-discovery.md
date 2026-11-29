# Phase 04P / 04Q — T3 Operational Policy Discovery & Approved Safety Bounds

**Original discovery baseline (Phase 04P):** 2026-11-29 · Branch `arena/c7c20f5d-hsc-alim-ict-question-bank` @ `2bfe5c21be0efcb686dc4db5e3b7f58cef5c9624` (PR #34, merged at `3913446cedc09717bd0db0a398a7e29ed5efe601`)
**Phase 04Q update:** 2026-11-29 · Branch `arena/7b090a3a-hsc-alim-ict-question-bank` (based on `main` @ `3913446cedc09717bd0db0a398a7e29ed5efe601`)
**Scope:** Originally a read-only discovery brief for T3 ([Phase 04M audit](phase-04m-persistent-rate-limiter-operational-readiness-audit.md#t3--shape-validation-is-not-an-operational-safety-bound)); updated in Phase 04Q to record owner approvals **D-T3-1 through D-T3-5** and **P7** operational requirements alongside the code-enforced parser bounds and regression/integration coverage. **Not** an authorization for production quota selection, migration, deployment, or activation. **G-1 remains FAILED and unresolved.** Hosted Supabase remains **NOT VERIFIED — OWNER/OPERATIONS ATTESTATION REQUIRED**.

---

## Current Status & Approved Owner Decisions (Phase 04Q — 2026-11-29)

At the Phase 04P discovery baseline (`2bfe5c2`), the repository enforced shape-only checks with no owner-approved numeric bounds. **Following Phase 04P, the designated owner approved engineering safety bounds and operational policy decisions D-T3-1 through D-T3-5 (plus P7 secret-management requirements).** Phase 04Q enforces these approved bounds in `server/shared/persistent-rate-limit-config.ts`, adds comprehensive unit and PostgreSQL 16 integration regression coverage, and reconciles repository documentation.

### Distinction between enforced bounds, deferred quotas, and pre-activation obligations

1. **Code-enforced engineering safety bounds (active in parser via Phase 04Q):** finite min/max envelopes and canonical positive decimal integer syntax (`/^[1-9][0-9]*$/`, no defaults, no clamping, fail-closed on violation). These are **engineering safety bounds**, not production traffic-derived quota settings.
2. **Deferred production quota/window values (D-T3-4):** actual production release values for IP and actor limits/windows remain **deferred** and are **not** defaulted or chosen in code.
3. **Mandatory separate scheduled cleanup mechanism (D-T3-3):** embedded per-request cleanup alone is **NOT accepted** as a production retention mechanism. A separate scheduled cleanup mechanism is required before production activation (explicitly outside Phase 04Q; requires its own engineering task and review).
4. **Pre-activation monitoring and retention requirements (D-T3-5):** monitoring signals and a 24-hour expired-counter cleanup target are required prior to activation, with alert thresholds derived from load-test evidence rather than invented in Phase 04Q.
5. **HMAC secret governance (P7):** minimum 32 UTF-8 bytes preserved in code; secret provisioning, storage isolation, and rotation procedures remain operational prerequisites.

### Summary of Approved Decisions

- **D-T3-1 — IP and actor quota/window safety envelope (approved; code-enforced in Phase 04Q):**
  - `STAFF_WRITE_IP_LIMIT`: minimum `1`, maximum `1,000` (no default).
  - `STAFF_WRITE_ACTOR_LIMIT`: minimum `1`, maximum `1,000` (no default).
  - `STAFF_WRITE_IP_WINDOW_MS`: minimum `1,000` ms (1 s), maximum `86,400,000` ms (24 h) (no default).
  - `STAFF_WRITE_ACTOR_WINDOW_MS`: minimum `1,000` ms (1 s), maximum `86,400,000` ms (24 h) (no default).
  - Values outside these bounds—or values not matching canonical positive decimal syntax `/^[1-9][0-9]*$/` or exceeding `Number.MAX_SAFE_INTEGER`—invalidate the complete persistent rate-limiter configuration; existing fail-closed behavior (`503 RATE_LIMIT_UNAVAILABLE`) remains unchanged.
- **D-T3-2 — Statement timeout (approved; code-enforced in Phase 04Q):**
  - `STAFF_WRITE_RATE_LIMIT_STATEMENT_TIMEOUT_MS`: minimum `1,000` ms, maximum `5,000` ms, **no default**.
  - Preserves PR #33 transaction behavior: Prisma `maxWait` and transaction `timeout` use the configured timeout directly (unmultiplied).
- **D-T3-3 — Cleanup batch & retention model (approved; batch bound code-enforced in Phase 04Q):**
  - `STAFF_WRITE_RATE_LIMIT_CLEANUP_BATCH_SIZE`: minimum `1`, maximum `50`, **no default**.
  - Preserves bounded cleanup (`LIMIT $3::integer`) and `FOR UPDATE SKIP LOCKED`. Note that `LIMIT 50` bounds rows returned/deleted per statement, not necessarily index/heap scan effort under lock contention or bloat.
  - **Embedded cleanup alone is NOT accepted as a production retention mechanism.**
  - **A separate scheduled cleanup mechanism is required before production activation.** That mechanism is explicitly outside Phase 04Q and requires a separate engineering task and review.
- **D-T3-4 — Actual production quota values (DEFERRED):**
  - Actual release values for IP/actor limits and windows remain **deferred**.
  - No defaults are added and no production values are selected in code.
  - Production values require representative staging/load measurement covering staff traffic, shared IP/NAT, staff count, autosave cadence, and normal authoring workflows (together with Phase 04I SW-6.1b, SW-6.2, SW-6.3, and SW-6.7 release reviews).
- **D-T3-5 — Monitoring and retention (approved pre-activation requirements):**
  - Pre-activation monitoring must cover:
    - Expired counter backlog and oldest expired-row age;
    - Counter table and index size (`rate_limit_counters`, `pk_rate_limit_counters`, `ix_rate_limit_counters_window_end`);
    - Cleanup throughput and failures;
    - Stage B and Stage E HTTP `429` and `503` rates;
    - Database latency and connection pressure.
  - Expected expired-counter cleanup target: **within 24 hours**.
  - Alert thresholds must be **derived from load-test evidence**, not invented in Phase 04Q.
- **P7 — HMAC secret (`STAFF_WRITE_RATE_LIMIT_KEY_SECRET`):**
  - Preserves the existing minimum 32 UTF-8 byte requirement (after trim, no default).
  - Must be **cryptographically random**, **server-side only**, and supplied through an **approved secret manager or runtime environment**.
  - Must **never** be committed to version control or exposed in browser bundles or logs.
  - **Rotation** resets the effective counter namespace (because HMAC digests change and no dual-key migration exists) and **requires an operational rotation plan**.

---

## 1. Executive verdict (historical Phase 04P discovery + Phase 04Q resolution)

- **Historical Phase 04P discovery verdict (at baseline `2bfe5c2`, prior to owner approval):** At discovery time, the persistent limiter ([Phase 04L](../api/phase-04l-persistent-rate-limiter.md)) validated configuration **shape** only (digits, safe integers, positivity, int32 caps for the two timeout/batch fields) and enforced no finite operational ceiling on the four quota/window values or operational bounds on statement timeout and cleanup batch. At that baseline, no owner-approved numeric ranges existed yet, so T3 was blocked on owner policy decisions D-T3-1 through D-T3-5.
- **Current Phase 04Q status (`2026-11-29`):** Owner decisions **D-T3-1 through D-T3-5** and **P7** operational requirements have now been approved and recorded above. Engineering enforces the approved safety bounds and canonical decimal syntax in `server/shared/persistent-rate-limit-config.ts` and verifies them with unit and PostgreSQL 16 integration suites. **T3 parser/test remediation is addressed by Phase 04Q, but production activation remains blocked** on deferred release quotas (D-T3-4), a separately engineered and reviewed scheduled cleanup mechanism (D-T3-3), load-test-derived monitoring thresholds (D-T3-5), P7 secret provisioning/rotation planning, hosted Supabase attestation, and G-1 / migration governance.

## 2. Repository baseline (historical discovery context + current lineage)

- **At Phase 04P discovery (`2bfe5c2`):** `arena/c7c20f5d-hsc-alim-ict-question-bank` branched from `origin/main` = merge commit `2bfe5c21be0efcb686dc4db5e3b7f58cef5c9624` of PR #33 (Phase 04N T1 + Phase 04O T2). Phase 04P was merged as PR #34 (`3913446cedc09717bd0db0a398a7e29ed5efe601`).
- **PR #33 status reconciliation:** PR #33 (T1 and T2 remediations) was independently reviewed and merged into `main` on `2026-11-29T14:49:25Z` (`2bfe5c2`). Those remediations do not constitute hosted Supabase verification or production operational proof.
- **At Phase 04Q (`3913446`):** Phase 04Q implements the approved T3 bounds on top of `3913446`. **G-1 remains FAILED and unresolved.** No hosted/staging database or secret was accessed.

## 3. T3 parameter inventory (baseline discovery vs approved Phase 04Q bounds)

All seven limiter variables are server-only, have **no defaults**, and remain blank in `.env.example` ("Rate limiting" block). Parser: `server/shared/persistent-rate-limit-config.ts` (`PERSISTENT_RATE_LIMIT_ENV`, `PERSISTENT_RATE_LIMIT_BOUNDS`).

| # | Parameter (env) | Purpose / consumed at | Historical Phase 04P baseline (`2bfe5c2`) | Approved Phase 04Q bound & syntax | Too low → | Too high → | Impact |
|---|---|---|---|---|---|---|---|
| P1 | `STAFF_WRITE_IP_LIMIT` | Pre-auth IP allowance per fixed window. Parser; adapter (`count <= limit`); store upsert. | `1 … 9,007,199,254,740,991`; leading zeros accepted (`/^\d+$/`); no upper bound, no default. | `1 … 1,000` (**D-T3-1**); canonical `/^[1-9][0-9]*$/`; no default. Production value **deferred (D-T3-4)**. | Campus/NAT authors (SW-6.2) lock themselves out; 429 on legitimate autosave. | Pre-auth budget overly permissive; limiter theatre. | Security, availability, cost |
| P2 | `STAFF_WRITE_IP_WINDOW_MS` | IP window length. Parser; SQL (`to_timestamp(floor(epoch·1000/$2::numeric)…)`), `$2::bigint`, `$2::double precision * interval '1 millisecond'`; stored `timestamptz(3)`. | `1 … 2^53−1` ms; leading zeros accepted; no default. | `1,000 … 86,400,000` ms (1 s … 24 h, **D-T3-1**); canonical `/^[1-9][0-9]*$/`; no default. Production value **deferred (D-T3-4)**. | Boundary bursts compress; row/cleanup churn; `timestamptz(3)` pressure at sub-second windows. | Budget persists beyond 24 h; retention and quota rotation delayed. | Security, availability, DB load/cost |
| P3 | `STAFF_WRITE_ACTOR_LIMIT` | Per-verified-actor, per declared action class allowance (SW-6.1a granularity; SW-6.1b). | Same as P1 (`1 … 2^53−1`). | `1 … 1,000` (**D-T3-1**); canonical `/^[1-9][0-9]*$/`; no default. Production value **deferred (D-T3-4)**. | Editor workflows 429; availability loss for normal authoring. | Authenticated abuse (scripted archive/publish) excessive. | Security, availability |
| P4 | `STAFF_WRITE_ACTOR_WINDOW_MS` | Actor/action window length. Same SQL path as P2. | Same as P2 (`1 … 2^53−1` ms). | `1,000 … 86,400,000` ms (1 s … 24 h, **D-T3-1**); canonical `/^[1-9][0-9]*$/`; no default. Production value **deferred (D-T3-4)**. | Same hazards as P2 at per-actor scope. | Long-lived quotas; stale budgets; retention delayed. | Security, DB load, cost |
| P5 | `STAFF_WRITE_RATE_LIMIT_STATEMENT_TIMEOUT_MS` | PostgreSQL `statement_timeout` (transaction-local, `set_config(…, true)`); **also** Prisma `maxWait` and transaction `timeout`, unmultiplied (`postgres-rate-limit-store.ts`, PR #33). | `1 … 2,147,483,647` ms (int32 cap; floor 1 ms). No default. | `1,000 … 5,000` ms (**D-T3-2**); canonical `/^[1-9][0-9]*$/`; **no default**; unmultiplied `maxWait`/`timeout` preserved. | Every limiter call cancels prematurely → 503 fail-closed; staff writes unavailable. | A stuck limiter statement holds transaction/pool slots open too long; timeout abort takes the whole op down (→ 503). | Availability, DB load, cost |
| P6 | `STAFF_WRITE_RATE_LIMIT_CLEANUP_BATCH_SIZE` | Max expired rows deleted per limiter op (`DELETE … WHERE ctid IN (SELECT … ORDER BY window_end LIMIT $3::integer FOR UPDATE SKIP LOCKED)`). | `1 … 2,147,483,647` (SQL `integer`). No default; no scheduled cleanup. | `1 … 50` (**D-T3-3**); canonical `/^[1-9][0-9]*$/`; no default. **Separate scheduled cleanup required before activation.** | Expiry backlog outgrows embedded removal; table/index bloat; vacuum pressure. | Large lock/WAL bursts; timeout abort → 503; **batch bounds rows returned, not scan effort**. | Availability, DB load, cost |
| P7 | `STAFF_WRITE_RATE_LIMIT_KEY_SECRET` | HMAC-SHA-256 key over namespace+NUL+opaque key; digests are 32 B, `key_hash` never stores raw IPs/actors. | ≥32 UTF-8 bytes after trim; no entropy check; no default. | ≥32 UTF-8 bytes after trim preserved (**P7**); must be cryptographically random, server-only via secret manager/env, never committed or exposed in browser bundles/logs; rotation plan required. | (Below 32 B) parse fails → 503. (Low entropy) digests dictionary-testable. | n/a — rotation resets effective counter namespace (no dual-key migration). | Security |
| P8 | `DATABASE_URL` | Store connectivity (`lib/env.ts`/`lib/db.ts`). | Non-blank text only at limiter parse; URL validated on use. No default. | Unchanged: non-blank text required at limiter parse; URL validated on DB use. No default. | n/a (absence fails closed). | n/a | Availability, security (provisioning) |

Observations carried forward and reconciled:
- **O-1 (retry hint):** `normalizeRetryAfterSeconds` (`server/shared/errors.ts`) and `counterResult` (`postgres-rate-limit-store.ts`) accept positive safe integers. With D-T3-1 capping windows at `86,400,000` ms (24 hours), `Retry-After` on a denied request cannot exceed `86,400` seconds (verified in Phase 04Q PostgreSQL 16 integration tests).
- **O-2 (leading zeros — RESOLVED in Phase 04Q):** At the Phase 04P baseline, `persistent-rate-limit-config.ts` accepted leading zeros (`'007'` via `/^\d+$/`) while `transport-config.ts` required `/^[1-9][0-9]*$/`. Phase 04Q resolves this inconsistency by enforcing canonical positive decimal integer strings (`/^[1-9][0-9]*$/`) in `persistent-rate-limit-config.ts`, rejecting `'007'`, `'+7'`, `'7.0'`, `'7e0'`, whitespace-padded numbers, zero, negative numbers, and non-numeric strings before `Number.isSafeInteger` and range validation.
- **O-3 (refusal charging):** denied over-limit attempts still increment the bucket (consume-before-decision); a Stage-C refusal keeps the Stage-B IP charge. That remains part of release quota evaluation (SW-6.7).
- **O-4 (window semantics):** fixed window remains the recorded algorithm ([04L](../api/phase-04l-persistent-rate-limiter.md)).
- **O-5 (DB checks):** migration `0006_persistent_rate_limit/migration.sql` enforces `window_ms > 0`, `window_end > window_start`, `count > 0`, `octet_length(key_hash) = 32`, PK `(key_hash, window_ms, window_start)`, index `ix_rate_limit_counters_window_end` on `window_end`, and RLS enabled with no policies. `window_ms` BIGINT ≫ D-T3-1's `86,400,000` ms ceiling.

## 4. Technical safety bounds vs operational / release obligations

**Code-enforced safety bounds (Phase 04Q; fixed in code/migration; must not be weakened):**
- Canonical positive decimal integer syntax `/^[1-9][0-9]*$/`, `Number.isSafeInteger` check prior to range check (`persistent-rate-limit-config.ts`).
- Approved finite operational safety bands (no defaults, no silent clamping):
  - `STAFF_WRITE_IP_LIMIT`: `1 … 1,000`
  - `STAFF_WRITE_ACTOR_LIMIT`: `1 … 1,000`
  - `STAFF_WRITE_IP_WINDOW_MS`: `1,000 … 86,400,000`
  - `STAFF_WRITE_ACTOR_WINDOW_MS`: `1,000 … 86,400,000`
  - `STAFF_WRITE_RATE_LIMIT_STATEMENT_TIMEOUT_MS`: `1,000 … 5,000` (well within PostgreSQL int32 and Node `setTimeout` ceilings; passed unmultiplied to Prisma `maxWait` and `timeout`)
  - `STAFF_WRITE_RATE_LIMIT_CLEANUP_BATCH_SIZE`: `1 … 50` (with `FOR UPDATE SKIP LOCKED`)
- Digest length 32 B (`key_hash`); key cap 512 characters and non-blank (adapter); HMAC secret ≥ 32 UTF-8 bytes (parser); `DATABASE_URL` non-blank (parser).
- `timestamptz(3)` storage precision; migration 0006 CHECK constraints, PK + `window_end` index; RLS enabled with no client policies.
- Fail-closed wiring: invalid/out-of-bounds/incomplete config produces `ok: false` across the complete config, leaves both Stage B and Stage E limiter ports absent (`composition.ts`), and fails closed with `503 RATE_LIMIT_UNAVAILABLE`.

**Remaining deferred / operational obligations before production activation:**
- **D-T3-4 release quotas:** supply actual production P1–P4 values after representative staging/load measurement (staff traffic, shared IP/NAT, staff count, autosave cadence, normal authoring workflows) and SW-6.1b/SW-6.2/SW-6.3/SW-6.7 review.
- **D-T3-3 scheduled cleanup:** design, implement, and independently review a separate scheduled cleanup job before production activation (embedded cleanup alone is rejected as a production retention mechanism).
- **D-T3-5 monitoring and alert thresholds:** operationalize monitoring for expired-counter backlog, oldest expired-row age, table/index size, cleanup throughput/failures, Stage B/E 429/503 rates, and DB latency/connection pressure; enforce a within-24-hour expired-counter cleanup target with thresholds derived from load-test evidence.
- **P7 secret governance:** provision cryptographically random server-only secret via approved secret manager/environment, verify absence from VCS/browser bundles/logs, and establish a coordinated operational rotation plan.
- **Database/governance gates:** hosted Supabase five-point attestation, approved migration execution path, and G-1/B1b/B2 governance decisions remain open and unchanged.

## 5. Approved owner decisions record (reconciling Phase 04P §5 questions)

| Decision ID | Phase 04P Question | Approved Outcome (Phase 04Q) | Code / Governance Status |
|---|---|---|---|
| **D-T3-1** | Approve finite ceilings/floors for P1–P4 | IP & actor limits `1 … 1,000`; IP & actor windows `1,000 … 86,400,000` ms; out-of-bounds invalidates whole config (fail-closed) | **Enforced in `persistent-rate-limit-config.ts`** (canonical `/^[1-9][0-9]*$/`, no defaults) |
| **D-T3-2** | Approve operational floor/ceiling for P5 | `1,000 … 5,000` ms, no default; preserve PR #33 unmultiplied `maxWait` and `timeout` | **Enforced in `persistent-rate-limit-config.ts`**; store unmultiplied behavior preserved |
| **D-T3-3** | Approve min/max for P6 + cleanup model | `1 … 50`, preserve bounded cleanup & `FOR UPDATE SKIP LOCKED`; **embedded cleanup alone NOT accepted**; separate scheduled cleanup required before activation | **Batch bound enforced in `persistent-rate-limit-config.ts`**; scheduled cleanup **outstanding (separate PR/review required)** |
| **D-T3-4** | Supply or defer release P1–P4 values | **Deferred** — do not add defaults or select production values; require staging/load measurement (traffic, NAT, staff count, autosave, workflows) | **Deferred** (no production values in repo) |
| **D-T3-5** | Approve monitoring & retention stance | Monitor expired backlog & oldest row age, table/index size, cleanup throughput & failures, Stage B/E 429/503 rates, DB latency & connection pressure; 24 h cleanup target; thresholds derived from load-test evidence | **Documented**; live monitoring & load-test thresholds **outstanding pre-activation** |
| **P7** | Secret provisioning & rotation stance | Preserve ≥ 32 UTF-8 byte rule; cryptographically random, server-only via secret manager/env, never committed/logged/bundled; rotation resets namespace and requires rotation plan | **Length rule preserved in code**; provisioning & rotation plan **outstanding pre-activation** |

**None of D-T3-1…D-T3-5 authorizes migration, deployment, activation, G-1 change, or hosted attestation.**

## 6. Test coverage reconciliation (gaps identified in Phase 04P vs Phase 04Q coverage)

At Phase 04P (`2bfe5c2`), `persistent-rate-limit-config.test.ts` covered only selected invalid values and the legacy `2,147,483,647` int32 timeout cap. **Phase 04Q closes those unit and disposable PostgreSQL 16 integration gaps:**

- **Unit suite (`tests/unit/questions/write-api/persistent-rate-limit-config.test.ts` & `composition.test.ts`):**
  - Exact boundary acceptance (`min`, `max`) and rejection (`min - 1`, `max + 1`) for all six numeric parameters (`1/1,000`, `1,000/86,400,000`, `1,000/5,000`, `1/50`).
  - Rejection of legacy int32-scale values (`5,001`, `2,147,483,647`, `51`, etc.).
  - Table-driven canonical decimal syntax and overflow rejection across all six numeric fields: leading zeros (including in-range `'01000'`, `'050'`, `'007'`), zero, decimal notation, scientific notation, signed numbers, whitespace padding, non-numeric strings, and `Number.MAX_SAFE_INTEGER` / overflow values.
  - Individual missing-variable rejections, empty-environment 8-issue failure, blank `DATABASE_URL`, UTF-8 byte-length enforcement for `STAFF_WRITE_RATE_LIMIT_KEY_SECRET`, exact un-clamped values, and `Object.isFrozen` immutability on config and nested policy objects.
  - Composition fail-closed tests verifying out-of-bounds or non-canonical limiter settings leave both `guard.ipLimiter` and `actorLimiter` absent.
- **PostgreSQL 16 integration suite (`tests/integration/shared/postgres-rate-limiter.test.ts`):**
  - Maximum approved 24-hour window (`86,400,000` ms) consumption, exact `timestamptz(3)` interval (`window_end - window_start = 86,400,000` ms), and denial `Retry-After <= 86,400` on both Stage B and Stage E HTTP 429 projections.
  - Minimum approved 1-second window (`1,000` ms) enforcement, denial within bucket, DB-clock rollover to fresh bucket, and expired row cleanup.
  - Maximum approved cleanup batch (`50`) with 65 seeded expired rows and a row-locked oldest expired row: verifies `SKIP LOCKED` skips the locked row without blocking, deletes exactly 50 unlocked expired rows in `ORDER BY window_end` order, leaves active and remaining expired rows intact, and drains the remainder on the next pass.
  - Cleanup statement timeout / transaction abort (`statementTimeoutMs: 1_000`, `cleanupBatchSize: 50` under `EXCLUSIVE` table lock) fails closed (`unavailable`, Stage B & Stage E `503`), rolls back without deleting expired rows, and never allows the write.
  - Real `loadStaffWriteComposition` + `guardStaffWriteRequest` (Stage B) + `enforceRateLimit` (Stage E) end-to-end integration at approved bounds (429) and out-of-bounds settings (503 fail-closed), alongside preserved T1/T2 lock-wait and retry-hint tests.
- **Explicit performance limitation:** Batch size `50` bounds rows returned/deleted per statement (`LIMIT 50`), **not** necessarily index/heap scan effort under lock contention, dead-tuple bloat, or high insert volume. Passing the batch-50 integration test proves boundedness and `SKIP LOCKED` correctness on disposable PostgreSQL 16, **not** production retention capacity or large-scale cleanup performance.

## 7. Current execution sequence and outstanding gates

1. ~~Owner answers D-T3-1…D-T3-5~~ — **Done (recorded above).**
2. ~~T3 parser/test/documentation implementation (Phase 04Q)~~ — **Done on dedicated branch/PR against `main` (`3913446`) with unit + PostgreSQL 16 CI verification.**
3. **Outstanding before production activation (outside Phase 04Q):**
   - Separate engineering task, implementation, and review for the **scheduled cleanup mechanism** (D-T3-3).
   - Representative staging/load measurement and owner approval of **production quota/window values** (D-T3-4) and **load-test-derived alert thresholds** / 24 h retention monitoring (D-T3-5).
   - Security provisioning of high-entropy **HMAC secret** and documented **rotation plan** (P7).
   - **Hosted Supabase five-point attestation** and **G-1 / B1b / B2** database deployment governance approvals.

*Evidence map: `persistent-rate-limit-config.ts`; `postgres-rate-limit-store.ts`; `postgres-rate-limiter.ts`; `rate-limit.ts`; `composition.ts`; `migration.sql`; `errors.ts`; `.env.example`; `phase-04l-persistent-rate-limiter.md`; `phase-04m-persistent-rate-limiter-operational-readiness-audit.md`; `persistent-rate-limit-config.test.ts`; `composition.test.ts`; `postgres-rate-limit-store.test.ts`; `tests/integration/shared/postgres-rate-limiter.test.ts`.*
