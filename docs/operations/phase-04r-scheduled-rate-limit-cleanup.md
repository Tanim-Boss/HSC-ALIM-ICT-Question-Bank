# Phase 04R — Scheduled Persistent Rate-Limit Cleanup Worker

**Date:** 2026-11-29
**Status:** Worker, cleanup config validation, tests, and runbook implemented; production scheduling, quota selection (**D-T3-4**), alert threshold calibration (**D-T3-5**), secret provisioning (**P7**), hosted Supabase verification, and **G-1** resolution remain **NOT COMPLETED / DEFERRED**.
**References:**
- [Phase 04P / 04Q T3 Operational Policy & Bounds](phase-04p-t3-operational-policy-discovery.md)
- [Phase 04L Persistent Rate Limiter](../api/phase-04l-persistent-rate-limiter.md)
- [Phase 04M Operational Readiness Audit](phase-04m-persistent-rate-limiter-operational-readiness-audit.md)
- [Deployment Architecture](../deployment/deployment-architecture.md)

---

## 1. Scope Boundary: Implemented vs. Not Completed by Phase 04R

### Implemented in Phase 04R

- **Shared cleanup configuration parser (`parsePersistentRateLimitCleanupConfig`):** Added to `server/shared/persistent-rate-limit-config.ts`, reusing the canonical integer and safety-bound helpers (`PERSISTENT_RATE_LIMIT_BOUNDS`) without weakening or duplicating existing rules. Requires only `DATABASE_URL`, `STAFF_WRITE_RATE_LIMIT_STATEMENT_TIMEOUT_MS` (`1,000–5,000` ms), and `STAFF_WRITE_RATE_LIMIT_CLEANUP_BATCH_SIZE` (`1–50`), and intentionally does **not** require deferred IP/actor quotas (**D-T3-4**) or `STAFF_WRITE_RATE_LIMIT_KEY_SECRET` (**P7**).
- **Bounded cleanup worker (`server/shared/rate-limit-cleanup.ts`):** Executes one bounded transaction per invocation (`LIMIT $1::integer`, `<= cleanupBatchSize <= 50`) deleting only rows on `rate_limit_counters` where `window_end <= clock_timestamp()` (database clock), ordered by expiry (`ORDER BY window_end`), using `ix_rate_limit_counters_window_end` and `FOR UPDATE SKIP LOCKED`, with transaction-local `statement_timeout` and unmultiplied Prisma `maxWait` / `timeout`.
- **Server-only Next.js wrapper (`server/shared/postgres-rate-limit-cleanup.ts`):** Protected by `import 'server-only';` and wired to `getPrisma()` (`@/lib/db`) so Next.js client bundles cannot import cleanup code.
- **Standalone Node CLI entry point (`scripts/db/cleanup-rate-limits-cli.mjs` -> `scripts/db/cleanup-rate-limits.ts`, `npm run db:cleanup-rate-limits`):** Independently invocable server-side process with a plain-JS ESM runtime guard enforcing Node `22.18.0+` (within 22.x) or `24.0.0+` (rejecting all `23.x` versions) prior to TypeScript execution, with no HTTP route, no staff session, no browser APIs, and no provider-specific cron assumptions.
- **Sanitized observability (`server/shared/logger.ts` + worker logging):** Added `logger.info` and structured `rate_limit_cleanup.completed` / `rate_limit_cleanup.failed` JSON-line events on `stderr` reporting outcome (`deleted` | `no_eligible_rows` | `failed`), `deletedCount`, safe duration, and safe error classification without logging secrets, `key_hash`, IPs, actor IDs, request IDs, or SQL parameters/connection strings.
- **Unit & PostgreSQL 16 integration suites:** Added `tests/unit/questions/write-api/rate-limit-cleanup.test.ts`, expanded `persistent-rate-limit-config.test.ts`, `server-only.test.ts`, and `shared-logger.test.ts`, and added PostgreSQL 16 integration coverage in `tests/integration/shared/rate-limit-cleanup.test.ts`.

### Not Completed by Phase 04R

- **No production scheduler or hosting cron config:** No `vercel.json`, Supabase Cron / `pg_cron` job, GitHub scheduled production trigger, or unauthenticated HTTP cron endpoint was added. The repository contains no verified production scheduler topology (`docs/deployment/deployment-architecture.md` records Vercel/Supabase as unconfirmed blueprint recommendations only).
- **No production schedule frequency chosen:** Because host topology and production request volume are unconfirmed, Phase 04R does not invent or hardcode a cron interval.
- **No alert thresholds invented:** Monitoring signals required by **D-T3-5** are documented below; numeric alert thresholds must be derived from staging/load-test evidence prior to production activation.
- **No deferred quotas, secrets, or schema changes:** **D-T3-4** production IP/actor quotas, **P7** secret provisioning/rotation, database migrations/grants/RLS changes, hosted Supabase access, and **G-1** resolution remain untouched and outside Phase 04R.

---

## 2. Invocation, Runtime & Deployment Prerequisites

### Exact Invocation Command

```bash
npm run db:cleanup-rate-limits
```

This executes the `package.json` script:

```text
node scripts/db/cleanup-rate-limits-cli.mjs
```

`scripts/db/cleanup-rate-limits-cli.mjs` enforces the CLI's runtime contract (`Node 22.18.0+` within 22.x, or `Node 24.0.0+`; all `Node 23.x` versions rejected) before dynamically loading `scripts/db/cleanup-rate-limits.ts` via Node's unflagged built-in TypeScript type stripping. Running `node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON scripts/db/cleanup-rate-limits.ts` directly (or with `--conditions=react-server`) is also supported on Node `22.18.0+` or `24.0.0+` and checks the exact same runtime contract before reading database configuration.

Core cleanup modules (`server/shared/rate-limit-cleanup.ts`, `server/shared/persistent-rate-limit-config.ts`, `server/shared/logger.ts`) use relative `.ts` imports and omit `server-only` (matching `server/auth/bootstrap.ts` and `scripts/db/bootstrap-super-admin.ts`) so Node's built-in type stripping can execute the standalone CLI without requiring a bundler or `@/` path-alias loader. `server/shared/postgres-rate-limit-cleanup.ts` preserves `import 'server-only';` for Next.js application imports.

### Runtime Prerequisites

1. **CLI Node.js runtime (`22.18.0+` within 22.x, or `24.0.0+`):** `db:cleanup-rate-limits` requires **Node.js `22.18.0+`** (within 22.x) or **Node.js `24.0.0+`** (`>=22.18.0 <23.0.0 || >=24.0.0`).
   - While `package.json` keeps `"engines": { "node": ">=20.9.0" }` for the Next.js web application, standalone CLI execution relies on both unflagged built-in TypeScript execution (added in Node `22.18.0` for 22.x; Node `22.6.0`–`22.17.x` only had experimental `--experimental-strip-types`) and `@prisma/client@7.10.1` (whose own package metadata declares `^20.19 || ^22.12 || >=24.0` and generates `.ts` modules under `lib/generated/prisma/`).
   - **Node `23.x` is explicitly unsupported** (every `23.x` version, including `23.6.0+`) because Node `23.x` is outside `@prisma/client@7.10.1`'s declared `^20.19 || ^22.12 || >=24.0` engine range. Node `20.x` (including `20.19.x`) is also rejected for this CLI because it lacks Node's unflagged TypeScript execution.
   - **Prerelease builds are unsupported:** Any Node version with a prerelease suffix (e.g., `22.18.0-rc.1`, `22.18.0-nightly.20261130`, `22.22.3-beta.1`, `24.0.0-rc.1`) is rejected explicitly even when its numeric `major.minor.patch` meets the stable minimum.
   - Running `npm run db:cleanup-rate-limits` on an unsupported Node version (`20.9.0`, `20.19.x`, `22.6.0`–`22.17.x`, any `23.x` release, or any prerelease build) fails closed cleanly with exit code `1` and a structured `rate_limit_cleanup.failed` (`UnsupportedNodeRuntimeError` / `configuration_invalid`) JSON log on `stderr` before loading TypeScript or contacting PostgreSQL.
   - CI tests the rejected runtimes (`20.9.0`, `22.6.0`, and `23.6.0`) and the exact declared minimum CLI runtime (`22.18.0`) against live PostgreSQL 16 alongside Node `22`.
2. **Installed dependencies & generated Prisma client:** The target runtime/build environment must have `npm ci` and `npm run db:generate` (`./node_modules/.bin/prisma generate`) completed so git-ignored `lib/generated/prisma/client.ts` exists.
3. **Database schema applied:** Migrations `0001` through `0006_persistent_rate_limit` must already be applied to the target PostgreSQL database (`rate_limit_counters` table and `ix_rate_limit_counters_window_end` index).
4. **Server-only PostgreSQL role:** `DATABASE_URL` must connect as the existing server-only PostgreSQL application role (per `prisma/migrations/0006_persistent_rate_limit/migration.sql`, `rate_limit_counters` enables RLS with zero Data API policies, so unprivileged/Data API roles cannot access it).
5. **No HTTP route or client access:** Cleanup is invoked only in a server-side job runner/container/CLI environment with server secrets. No HTTP endpoint exists.

---

## 3. Configuration Contract

Only three server-only environment variables are read by `parsePersistentRateLimitCleanupConfig`:

| Variable | Requirement | Approved Bounds / Format | Default | Notes |
|---|---|---|---|---|
| `DATABASE_URL` | Required | Non-blank valid `postgresql://` or `postgres://` URL | None | Never returned in config objects or logged |
| `STAFF_WRITE_RATE_LIMIT_STATEMENT_TIMEOUT_MS` | Required | Canonical integer `/^[1-9][0-9]*$/`, `1,000`–`5,000` ms (**D-T3-2**) | None | Applied transaction-locally and as unmultiplied Prisma `maxWait` / `timeout` |
| `STAFF_WRITE_RATE_LIMIT_CLEANUP_BATCH_SIZE` | Required | Canonical integer `/^[1-9][0-9]*$/`, `1`–`50` rows (**D-T3-3**) | None | Passed as `$1::integer` to `LIMIT` |

### Explicitly Not Required for Cleanup

The following deferred **D-T3-4** / **P7** variables are **not** required to run cleanup:

- `STAFF_WRITE_RATE_LIMIT_KEY_SECRET`
- `STAFF_WRITE_IP_LIMIT`
- `STAFF_WRITE_IP_WINDOW_MS`
- `STAFF_WRITE_ACTOR_LIMIT`
- `STAFF_WRITE_ACTOR_WINDOW_MS`

### Fail-Closed Rules

- Missing, blank, malformed, non-canonical (`007`, `+1000`, `1000.0`, ` 1000`, `1e3`, `1_000`), unsafe integers, or out-of-range values fail closed (`errorCategory: 'configuration_invalid'`, exit code `1`) before any database connection is opened.
- No defaults are supplied and no values are clamped.
- Passing unexpected CLI arguments fails closed with exit code `2` without echoing arguments or touching the database.

---

## 4. Database Operation, Truthful Outcomes & Concurrency

### Cleanup Statement Semantics

Each invocation executes **one** bounded transaction:

1. `SELECT set_config('statement_timeout', '<ms>ms', true)` — transaction-local (`is_local = true`), preventing timeout leakage onto pooled connections.
2. Bounded CTE delete:
   - Samples current database time once via `clock_timestamp()` (`db_clock`).
   - Selects up to `$1::integer` (`cleanupBatchSize`, max `50`) rows from `rate_limit_counters` matching `window_end <= (SELECT now FROM db_clock)` ordered by `window_end` (oldest expired rows first), matching `ix_rate_limit_counters_window_end`.
   - Acquires row locks with `FOR UPDATE SKIP LOCKED` so concurrent cleanup workers or active transactions holding row locks are skipped without blocking.
   - Deletes only those locked rows with `RETURNING 1` and returns `COUNT(*)::integer AS deleted_count`.
   - Never selects or returns `key_hash` or any identity metadata.
3. Active windows (`window_end > clock_timestamp()`) and existing inline request-path limiter behavior (`INCREMENT_COUNTER_SQL`, fixed-window charging, Stage B / Stage E enforcement) remain untouched.

### Structured Results & Process Exit Codes

| Result `ok` | `outcome` | Exit Code | Meaning |
|---|---|---|---|
| `true` | `deleted` | `0` | Transaction committed cleanly and deleted `1..cleanupBatchSize` expired rows. |
| `true` | `no_eligible_rows` | `0` | Transaction committed cleanly; zero unlocked expired rows existed. |
| `false` | `failed` | `1` | Failed closed (`configuration_invalid`, `database_unavailable`, `statement_timeout`, `transaction_timeout`, `query_failed`, or `unexpected_error`). Transaction rolled back or never started. |
| `false` | `failed` | `2` | Invalid CLI arguments rejected prior to execution. |

### Safe Retry & Concurrency Guarantees

- **Idempotent & crash-safe:** All deletions commit atomically or roll back completely. If an invocation exits `1`, retrying it is safe and loses no active rate-limit state.
- **Concurrent execution safe:** Acquiring locks in `ORDER BY window_end` order with `FOR UPDATE SKIP LOCKED` prevents row-lock deadlocks and double-counting across overlapping runs.
- **Bounded work:** Each invocation runs at most one bounded batch (`<= 50` rows). Draining a large backlog requires repeated bounded invocations rather than an unbounded single-transaction loop.

---

## 5. External Scheduler Obligations for D-T3-5 (24-Hour Target)

Because Phase 04R implements the standalone worker without binding to an unconfirmed hosting provider, the **external scheduler** selected by deployment owners must satisfy:

1. **Authenticated, server-side execution only:** Invoke `npm run db:cleanup-rate-limits` (or an equivalent server-only runner wrapping the exact same environment contract) in a private server runtime with `DATABASE_URL` — never expose a public HTTP trigger.
2. **Throughput capacity for the 24-hour D-T3-5 retention target:** Because each invocation deletes at most `cleanupBatchSize` (`<= 50`) rows, the scheduler's sustained cadence must exceed peak expired-bucket accumulation:
   `invocations_per_24h * cleanupBatchSize > expired_buckets_created_per_24h` (with margin for transient failures or skipped locked rows).
3. **Failure & overlap handling:** Alert on non-zero exit codes (`1` or `2`), treat exit `0` (`deleted` or `no_eligible_rows`) as healthy, and configure retry/overlap behavior knowing concurrent runs are safe via `SKIP LOCKED` while overlapping runs consume DB pool slots.

---

## 6. Observability & D-T3-5 Signals

### Emitted Structured Telemetry (`stderr` JSON lines via `server/shared/logger.ts`)

- **Success (`rate_limit_cleanup.completed`, `level: "info"`):**
  `outcome` (`"deleted"` | `"no_eligible_rows"`), `deletedCount`, `batchSize`, `statementTimeoutMs`, `durationMs`, `time`, `event`.
- **Failure (`rate_limit_cleanup.failed`, `level: "error"`):**
  `outcome: "failed"`, `errorCategory`, `durationMs`, `time`, `event`, plus safe classification metadata (`errorName`, `errorCode`, `sqlState`, or static `invalidConfigCount` / `issues` naming invalid env keys only).
- **Explicit exclusions:** Logs never contain `DATABASE_URL` connection strings/passwords, `STAFF_WRITE_RATE_LIMIT_KEY_SECRET`, `key_hash` values, IP addresses, actor IDs, `requestId` values, raw SQL statements, raw SQL parameters, or raw unredacted exception messages/stacks.

### Required Pre-Activation Monitoring Signals (D-T3-5)

Deployment owners must wire platform monitoring for all **D-T3-5** signals before production activation, with alert thresholds calibrated from staging/load-test evidence (no arbitrary thresholds are invented here):

| Signal | Source / Inspection Method | Purpose |
|---|---|---|
| **Expired counter backlog** | `SELECT COUNT(*) FROM rate_limit_counters WHERE window_end <= clock_timestamp();` | Tracks stale rows awaiting cleanup |
| **Oldest expired-row age** | `SELECT EXTRACT(EPOCH FROM (clock_timestamp() - MIN(window_end))) AS oldest_expired_seconds FROM rate_limit_counters WHERE window_end <= clock_timestamp();` | Verifies compliance with D-T3-5 **24-hour** expiration target |
| **Table & index size** | `SELECT pg_total_relation_size('rate_limit_counters'), pg_relation_size('ix_rate_limit_counters_window_end');` | Detects table/index bloat or autovacuum lag |
| **Cleanup throughput & failures** | Structured logs (`rate_limit_cleanup.completed` / `rate_limit_cleanup.failed`) + scheduler exit codes | Tracks deleted rows/run, duration, and failure categories |
| **Stage B / Stage E 429 & 503 rates** | Existing `staff_write_api.limiter_outcome` & `staff_write_api.rate_limiter_unavailable` logs / HTTP status metrics | Detects limiter saturation or fail-closed DB pressure |
| **DB latency & connection pressure** | PostgreSQL / pooler metrics + `durationMs` / `statement_timeout` / `database_unavailable` events | Ensures cleanup cadence and batch size do not contend with live requests |

---

## 7. Remaining Pre-Activation Decisions Outside Phase 04R

1. Confirm hosting runtime and external scheduler platform, and select an invocation schedule sized to observed expired-row volume (**D-T3-3**, **D-T3-5**).
2. Measure staging/load traffic and ratify **D-T3-4** production IP/actor quotas and **D-T3-5** alert thresholds.
3. Provision **P7** `STAFF_WRITE_RATE_LIMIT_KEY_SECRET` and worker env vars in the deployment secret manager with an operational rotation plan.
4. Complete hosted Supabase operational attestation and resolve **G-1** / migration deployment governance before production activation.
