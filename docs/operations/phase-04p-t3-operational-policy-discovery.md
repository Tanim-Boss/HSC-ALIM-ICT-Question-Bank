# Phase 04P — T3 Operational Policy Discovery: owner-decision brief

**Date:** 2026-11-29 · **Branch:** `arena/c7c20f5d-hsc-alim-ict-question-bank` @ `2bfe5c21be0efcb686dc4db5e3b7f58cef5c9624`
**Scope:** read-only discovery for T3 ("shape validation is not an operational safety bound", [Phase 04M audit](phase-04m-persistent-rate-limiter-operational-readiness-audit.md#t3--shape-validation-is-not-an-operational-safety-bound)). Not an implementation, not an activation authorization. G-1 unchanged and unassessed here; hosted Supabase remains **NOT VERIFIED — OWNER/OPERATIONS ATTESTATION REQUIRED**. No file outside this brief was modified; no database, secret or environment was accessed.

## 1. Executive verdict

T3 cannot be closed by engineering judgement alone. The persistent limiter ([Phase 04L](../api/phase-04l-persistent-rate-limiter.md)) validates configuration **shape** (digits, safe integers, positivity, int32 caps for the two timeout/batch fields) but enforces **no finite operational ceiling** on the four quota/window values and no operationally meaningful bound on the statement timeout or cleanup batch. Every rate-limit policy value is owner-supplied with no default, and no owner-approved numeric range exists anywhere in the repository. Therefore T3 is a **release/owner policy decision blocked on the designated owner**, not a coding defect. Engineering can implement reviewed ceilings/floors immediately after the owner answers §5; T1/T2 remediations (PR #33) are unaffected. Minimum to close T3: decisions **D-T3-1…D-T3-4** in §5 (plus **D-T3-5** as the operational companion the audit's exit criteria require). Recommended as **release-blocking**: nothing here may be "chosen" by code or by this brief.

## 2. Verified repository baseline

- Branch `arena/c7c20f5d-hsc-alim-ict-question-bank`, HEAD `2bfe5c21be0efcb686dc4db5e3b7f58cef5c9624` = `origin/main` = merge of PR #33 (git log, 2026-11-29). Working tree clean; no open PR from this branch at verification time.
- PR #33 carries the Phase 04N (T1) and Phase 04O (T2) remediations; the repo's [04M audit addendum](phase-04m-persistent-rate-limiter-operational-readiness-audit.md) records both as pending independent review. This brief neither re-verifies nor approves them. **G-1: FAILED and unresolved.** No hosted/staging evidence exists for any release value below.
- Evidence below is source-derived; nothing was executed against any database. Integration behaviour cited from tests is what CI would exercise, not a live observation.

## 3. T3 parameter inventory

All seven limiter variables are server-only, have **no defaults**, and are blank in `.env.example` ("Rate limiting" block). Parser: `server/shared/persistent-rate-limit-config.ts` (`PERSISTENT_RATE_LIMIT_ENV`, L10–17). None has an owner-approved value; none may be invented here.

| # | Parameter (env) | Purpose / consumed at | Accepted today | Too low → | Too high → | Impact |
|---|---|---|---|---|---|---|
| P1 | `STAFF_WRITE_IP_LIMIT` | Pre-auth IP allowance per fixed window. Parser L61–64; adapter `postgres-rate-limiter.ts` (compare `count <= limit`); store upsert. | `1 … 9,007,199,254,740,991` (`Number.MAX_SAFE_INTEGER`); leading zeros accepted (`/^\d+$/`, L38); no upper policy bound, no default. | Campus/NAT authors (SW-6.2) lock themselves out; 429 on legitimate autosave. | Pre-auth budget effectively infinite; limiter theatre. | Security, availability, cost |
| P2 | `STAFF_WRITE_IP_WINDOW_MS` | IP window length. Parser L65–68; SQL L50–56 (`to_timestamp(floor(epoch·1000/$2::numeric)…)`), `$2::bigint`, `$2::double precision * interval '1 millisecond'` (L64); stored `timestamptz(3)` (migration L13–15). | `1 … 2^53−1` ms; no default. | Boundary bursts double; row/cleanup churn; `timestamptz(3)`/interval precision pressure at ~1 ms. | Budget never resets; retention and quota effectively disabled. | Security, availability, DB load/cost |
| P3 | `STAFF_WRITE_ACTOR_LIMIT` | Per-verified-actor, per declared action class allowance (SW-6.1a granularity; SW-6.1b). Parser L69–72. | Same as P1. | Editor workflows 429; availability loss for the common case. | Authenticated abuse (scripted archive/publish) unbounded. | Security, availability |
| P4 | `STAFF_WRITE_ACTOR_WINDOW_MS` | Actor/action window length. Parser L73–76; same SQL path. | Same as P2. | Same hazards as P2 at per-actor scope. | Long-lived quotas; stale budgets; retention ineffective. | Security, DB load, cost |
| P5 | `STAFF_WRITE_RATE_LIMIT_STATEMENT_TIMEOUT_MS` | PostgreSQL `statement_timeout` (transaction-local, `set_config(…, true)`); **also** Prisma `maxWait` and transaction `timeout`, unmultiplied (`postgres-rate-limit-store.ts` L114–127; T1 remediation, unverified). Parser L78–84. | `1 … 2,147,483,647` ms (int32 hard cap; floor 1 ms — no operational floor). No default. | Every limiter call cancels → 503 fail-closed; staff writes unavailable. | A stuck limiter statement holds its transaction open for up to ~24.8 days; pool slots and locks held; timeout abort of a cleanup pass takes the whole limiter operation down (→ 503). | Availability, DB load, cost |
| P6 | `STAFF_WRITE_RATE_LIMIT_CLEANUP_BATCH_SIZE` | Max expired rows deleted per limiter op (`DELETE … WHERE ctid IN (SELECT … ORDER BY window_end LIMIT $3::integer FOR UPDATE SKIP LOCKED)`, store L37–47). Parser L86–92. No independent/scheduled cleanup exists anywhere in the repo (no cron/job found). | `1 … 2,147,483,647` (SQL `integer`). No default. | Expiry backlog outgrows removal; table/index bloat; vacuum pressure. | One statement selects/deletes up to ~2.1B rows with row locks; WAL burst, lock pressure, likely statement-timeout abort → op aborts → 503; **batch bounds rows returned, not scan effort**. | Availability, DB load, cost |
| P7 | `STAFF_WRITE_RATE_LIMIT_KEY_SECRET` | HMAC-SHA-256 key over namespace+NUL+opaque key (`postgres-rate-limiter.ts` ~L58–62); digests are 32 B, `key_hash` never stores IPs/actors. Parser L52–59. | ≥32 UTF-8 bytes after trim; **no entropy check**; no default. | (Below 32 B) parse fails → 503. (Low entropy) digests become dictionary-testable for candidate IPs/actors. | n/a — no max beyond memory; rotation resets counters (documented). | Security |
| P8 | `DATABASE_URL` | Store connectivity. Parser L47–50 (nonblank only); resolved via `lib/env.ts`/`lib/db.ts`. | Non-blank text only; validity enforced later at connect time. No default. | n/a (absence fails closed). | n/a | Availability, security (provisioning) |

Observations carried into §5:
- **O-1 (retry hint):** nothing bounds `retry_after_seconds` emission; `normalizeRetryAfterSeconds` (`server/shared/errors.ts` L167–170) accepts any safe integer > 0, and `counterResult` (store L92–105) likewise. A huge-window denial can emit an absurd `Retry-After` (years). An approved window ceiling (D-T3-1) bounds it implicitly; no separate mechanism is strictly required if that decision is made.
- **O-2 (leading zeros):** limiter parser accepts `007` (→ 7); transport parser requires `/^[1-9][0-9]*$/` (`transport-config.ts`, `POSITIVE_INTEGER_PATTERN`). Inconsistent; harmless to safety, untidy for auditability.
- **O-3 (refusal charging):** denied over-limit attempts still increment the bucket (consume-before-decision); a Stage-C refusal keeps the Stage-B IP charge. That is SW-6.7 (release values), not T3 — flagged so owners do not double-count it.
- **O-4 (window semantics):** fixed window is the recorded algorithm ([04L](../api/phase-04l-persistent-rate-limiter.md) "PostgreSQL algorithm and guarantees"; SW-6.3 lists alternatives). Not a T3 question; reopening it invalidates this brief's math.
- **O-5 (DB checks):** migration `0006_persistent_rate_limit/migration.sql` enforces `window_ms > 0`, `window_end > window_start`, `count > 0`, `octet_length(key_hash) = 32`, PK `(key_hash, window_ms, window_start)`, index on `window_end`, RLS enabled with no policies. `window_ms` BIGINT ≫ parser's `2^53−1` cap (parser is the tighter bound — correct).

## 4. Technical safety bounds vs owner policy decisions

**Technical safety bounds (code/migration-enforced; NOT owner-tunable; must not be weakened):**
- `/^\d+$/` shape; safe integers only; `> 0` (`positiveInteger`, L37–41).
- int32 caps: P5/P6 ≤ 2,147,483,647 (PostgreSQL `int`/`set_config` millisecond ceiling; P5 also equals Node's `setTimeout` ceiling — see T1/PR #33). These are platform limits, not policy.
- Digest length 32 B (migration + HMAC-SHA-256); key cap 512 characters and non-blank (adapter); secret ≥ 32 UTF-8 bytes (parser).
- `timestamptz(3)` storage precision; `window_ms > 0`, `window_end > window_start`, `count > 0`; PK + `window_end` index; RLS enabled, no client policies.
- Fail-closed wiring: composition builds adapters only when the whole config parses; otherwise ports absent → Stage B/E 503; adapter errors/malformed decisions → 503; denial → 429 with `Retry-After` only for positive safe integers (`rate-limit.ts`, `composition.ts`, [04M §Fail-closed](phase-04m-persistent-rate-limiter-operational-readiness-audit.md)). Composition tests cover "both ports absent when config missing" (`composition.test.ts` L35–53); config tests assert 8 issues for empty env (`persistent-rate-limit-config.test.ts` L56–59).

**Owner policy decisions (the T3 gap — no code may default or "pick" these):**
- Actual quotas (P1–P4) and the **finite ceilings/floors** that make them safe to enforce (§5 D-T3-1).
- Operational (not int32) statement-timeout bound (P5; D-T3-2) — code-enforced ceiling below the technical cap.
- Cleanup batch operational bound (P6; D-T3-3) and the embedded-vs-scheduled cleanup acceptance.
- Release values for P1–P6, enforcement readiness, monitoring/retention expectations (D-T3-4, D-T3-5).
- Secret provisioning (P7) — security action (high entropy, server-only, rotation plan), evidenced by owner/security, never a code value.
- SW-6.1b/SW-6.2/SW-6.3/SW-6.5/SW-6.6/SW-6.7 release values (Phase 04I) supply the business context; T3 adds the safety envelope, not the quota.

**Remain configurable:** all of P1–P8 stay env-configurable with **no code defaults**; T3 changes only the parser's acceptance band so out-of-policy values fail closed, exactly as int32 caps do today. **Fixed, never configurable:** every item in the first list above.

## 5. Exact unresolved owner decisions (minimum set)

- **D-T3-1 — Finite policy ceilings/floors (code-enforced):** approve maximum for `STAFF_WRITE_IP_LIMIT` and `STAFF_WRITE_ACTOR_LIMIT`; minimum and maximum for `STAFF_WRITE_IP_WINDOW_MS` and `STAFF_WRITE_ACTOR_WINDOW_MS`. Every accepted value must remain storable/arithmetically sound under O-4's fixed-window math and `timestamptz(3)`. Purpose: quotas meaningful, Retry-After implicitly bounded (O-1), retention windows finite.
- **D-T3-2 — Statement-timeout operational bound (code-enforced):** approve an operational ceiling for `STAFF_WRITE_RATE_LIMIT_STATEMENT_TIMEOUT_MS` (strictly below 2,147,483,647) and an operational floor above 1 ms, knowing Prisma `maxWait`/`timeout` follow it unmultiplied (PR #33 behaviour). Confirm the ceiling so a limiter statement can never hold a transaction open beyond it.
- **D-T3-3 — Cleanup bound (code-enforced) + cleanup model:** approve maximum and minimum `STAFF_WRITE_RATE_LIMIT_CLEANUP_BATCH_SIZE`, sized so the embedded `SKIP LOCKED` delete completes within D-T3-2's statement timeout at the expected expiry rate; and state whether the owner **accepts embedded-only cleanup** (no independent scheduled mechanism) or requires a separately authorized scheduled cleanup (own authorization + review; not T3 scope). Note: batch caps rows returned, not scan effort.
- **D-T3-4 — Release values:** supply the actual P1–P6 for release, or record explicit deferral with a measurement plan (traffic, NAT sharing, autosave cadence). Cross-reference SW-6.1b (actor), SW-6.2 (IP/NAT), SW-6.3 (window semantics — fixed window assumed), SW-6.7 (refusal charging). Values are recorded as approvals, never as invented numbers.
- **D-T3-5 — Retention/backlog operational expectation (companion, audit-required):** approve the monitoring/retention stance for `rate_limit_counters`: backlog age/rows, table/index size, vacuum/bloat, cleanup failure alerts, owner of response (adjacency: SW-6.5 and [04M activation matrix](phase-04m-persistent-rate-limiter-operational-readiness-audit.md#activation-prerequisite-matrix), "Monitoring and incident readiness"). Alternatively record explicit acceptance of best-effort embedded cleanup with no retention target until the release review.

Not owner decisions (engineering, after the above): parser/test implementation, PR, independent review, CI evidence, documentation updates. **None of D-T3-1…D-T3-5 authorizes migration, deployment, activation, G-1 change, or hosted attestation.**

## 6. Test coverage gaps (vs T3 boundaries / fail-closed)

`tests/unit/questions/write-api/persistent-rate-limit-config.test.ts` covers: statement-timeout int32 accept/reject (L34–52), empty-env 8 issues (L54–59), selected invalids via `it.each` (L61–73), freeze (L75–84). It does **not** cover:
- Upper boundary for P1–P4: no test accepts `9007199254740991` / rejects `9007199254740992` for limit/window.
- Upper boundary for P6: no test for `2147483647` (accept) / `2147483648` (reject).
- Leading-zero policy (`'007'` → 7 today); unspecified and untested (O-2).
- Statement-timeout **floor** behaviour (1 ms) and cleanup batch at the int32 ceiling against a real `statement_timeout`.
- SQL conversion extremes: no test executes `to_timestamp(floor(epoch·1000/$2::numeric)…)`, `$2::bigint`, `$2::double precision * interval`, `timestamptz(3)` at window ∈ {1 ms, approved ceiling}; no assertion that `window_end − window_start` is exact.
- Extreme cleanup workload (batch ≈ ceiling vs D-T3-2 timeout) and backlog growth under sustained insert rate.
- Retry hint at an approved window ceiling (would assert emitted `Retry-After` ≤ window seconds).
- Fail-closed on **cleanup abort** (batch too large for statement timeout → transaction abort → 503). Integration tests do cover: table-lock 503 (`tests/integration/shared/postgres-rate-limiter.test.ts` L261–278), SKIP LOCKED deferral (L430–482), 250 ms expiry cleanup (L239–259) — but with small bounds only; cleanupBatchSize 8 in the race test (L484).
Neither suite weakens or bypasses G-1; gaps are absence of coverage, not failing tests.

## 7. Recommended implementation sequence (after D-T3-1…D-T3-5 — not authorized now)

1. Owner answers D-T3-1…D-T3-5; record in a dedicated owner-decision document (repo pattern, e.g. decision-brief/worksheet), security + operations review.
2. T3 change on its own dedicated branch/PR: parser enforces the approved finite ceilings/floors **only** (fail-closed unchanged, int32 caps retained, no new defaults, no behavior change outside the band).
3. Boundary test matrix: accept at max/max−1 and reject at max+1 for each bounded field; safe-integer edges; leading-zero policy test; SQL/interval/`timestamptz(3)` conversion at window floor and ceiling; Retry-After ≤ ceiling-window; cleanup-abort fail-closed test; P5 floor test.
4. Disposable PostgreSQL 16 evidence via the existing authorized CI workflow; extreme-window consume and ceiling-batch cleanup under the approved statement timeout; integration run must not skip.
5. Update Phase 04L record + 04M addendum (T3 status) in the same PR; independent review; release decision remains with the designated owner. G-1, B1b/B2 and the hosted-Supabase five-point attestation stay untouched and open.

*Evidence map: `persistent-rate-limit-config.ts` (L10–17, 37–41, 47–59, 61–92); `postgres-rate-limit-store.ts` (L34–77, 92–105, 108–127); `postgres-rate-limiter.ts`; `rate-limit.ts`; `composition.ts`; `migration.sql` (L10–29); `errors.ts` (L167–170); `.env.example` (Rate limiting); `phase-04l-persistent-rate-limiter.md`; `phase-04m-persistent-rate-limiter-operational-readiness-audit.md` (T3); `persistent-rate-limit-config.test.ts`; `postgres-rate-limit-store.test.ts`; `tests/integration/shared/postgres-rate-limiter.test.ts`.*
