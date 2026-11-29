# Phase 04L — Persistent staff-write rate limiter (P5b)

**Status:** implementation added; activation remains configuration- and operations-gated. This page documents the PostgreSQL adapter and migration. It does not set production quotas or authorize deployment/database changes.

## Scope and request flow

The existing Phase 04J/04K security ordering is unchanged:

1. Stage A validates transport metadata.
2. Stage B derives the client address through the trusted-proxy rule and charges the IP limiter before reading the body or resolving identity.
3. Stage C reads only the bounded body.
4. Stage D resolves the authenticated actor once.
5. Stage E charges the actor/action limiter before authorization/domain work proceeds.

The composition root creates two instances of the same `RateLimiterPort` adapter, one at each existing injection point. Each instance receives its own server-side configuration and a fixed HMAC namespace; the adapter does not parse or reinterpret the opaque key. The IP key and actor/action key continue to be composed by the existing trusted server code. Request data cannot select a limiter, policy, key or namespace.

The six declared action classes and their eight operation mappings remain in `server/questions/write-api/action-class.ts`. In particular, `saveDraft` and `createRevision` share `question.edit_draft`, and both archive operations share `question.archive`.

## PostgreSQL algorithm and guarantees

The selected policy is a **fixed window**. For one request, PostgreSQL:

- captures `clock_timestamp()` once up front — this sample selects the fixed window (the linearization point) for the counter charge;
- computes the bucket boundary from that database clock and the configured duration;
- removes at most the configured cleanup batch of expired rows using the `window_end` index and `FOR UPDATE SKIP LOCKED`;
- executes one `INSERT … ON CONFLICT … DO UPDATE … RETURNING` counter operation; and
- returns the counter, and the remaining seconds to the bucket boundary measured against a fresh `clock_timestamp()` evaluated after any same-key row lock — and therefore after any lock wait — resolves. A wait that crosses the sampled window boundary yields `0` remaining seconds (no `Retry-After`), not a stale positive duration; a wait within the window yields the duration remaining at completion time.

A same-key upsert may wait on another transaction's row lock. The fixed-window bucket assignment deliberately follows the sampled database time — moving the charge to the post-wait bucket would change enforcement semantics. The counter decision (count vs. limit) is atomic either way. Only the retry hint is sampled post-wait, because a hint issued at response time must describe the time the caller can actually retry, not the earlier sample.

The unique key is `(key_hash, window_ms, window_start)`. Concurrent requests for the same identity and window contend on PostgreSQL's unique index; the conflict update increments the existing row atomically. There is no read-then-write gap. A count up to and including the configured limit is allowed; subsequent attempts in that bucket are denied. Each denied attempt still increments the bucket, preserving the existing consume-before-decision behavior if the configured allowance changes during a window. The row grows by one counter value only; PostgreSQL overflow is treated as unavailable and therefore fails closed. Different identifiers, action keys, namespaces, or configured window lengths do not share a counter.

`key_hash` is HMAC-SHA-256 over the opaque server-composed key and a fixed namespace. The table never stores raw IP addresses, actor identifiers, action strings or request IDs. The HMAC secret is server-only; rotating it resets effective counters, so rotation must be planned and monitored.

The composite primary-key index serves conflict detection and per-key upsert. A separate B-tree on `window_end` serves bounded expiry selection. Queries run through the existing Prisma client in `lib/db.ts`, in a transaction with a transaction-local PostgreSQL `statement_timeout`, a bounded connection-acquisition wait (`maxWait`) and a Prisma transaction `timeout`. The `maxWait` and transaction `timeout` both use the configured statement timeout directly, unmultiplied: the transaction timeout is armed when the transaction begins — before the counter statement and its own PostgreSQL `statement_timeout` start — and Node's `setTimeout` clamps delays above `2,147,483,647` ms (a 32-bit signed integer) to 1 ms. The configured value is accepted through exactly that bound, so the derived timer is always representable. No separate infrastructure or in-memory store is introduced.

## Schema and migration

Migration `0006_persistent_rate_limit` adds only `rate_limit_counters`, its primary key, expiry index, and checks for digest length, positive window length/count and valid window bounds. It enables RLS with no policies; it adds no client policy, grant, function, or business-table relationship. Client access remains denied by the repository's deny-by-default posture. The `RateLimitCounter` Prisma model describes the new table; raw SQL performs the atomic operation.

Migration 0001–0005 are unchanged. No G-1 composite foreign key is touched. The Phase 04A schema inventory used by migration tests changes only by the dedicated table and its four checks.

### Rollback

Prisma migration history is append-only. Do not edit or delete migration 0006 after it has been applied. To disable limiter use, remove or invalidate the required limiter configuration; the application then fails closed with 503. If a deployed migration must later be removed, first disable writes, then issue a separately reviewed **forward migration** that drops only `rate_limit_counters` after confirming no running application uses it. A disposable local test database may be discarded. No hosted migration is authorized by this implementation task.

## Configuration and activation gate

There are deliberately no defaults for any rate-limit policy or operational setting. All are server-only:

| Variable                                      | Meaning                                                                                       |
| --------------------------------------------- | --------------------------------------------------------------------------------------------- |
| `STAFF_WRITE_RATE_LIMIT_KEY_SECRET`           | Random HMAC key; at least 32 UTF-8 bytes.                                                     |
| `STAFF_WRITE_IP_LIMIT`                        | Owner-supplied IP allowance per fixed window.                                                 |
| `STAFF_WRITE_IP_WINDOW_MS`                    | Owner-supplied IP fixed-window duration.                                                      |
| `STAFF_WRITE_ACTOR_LIMIT`                     | Owner-supplied actor/action allowance per fixed window.                                       |
| `STAFF_WRITE_ACTOR_WINDOW_MS`                 | Owner-supplied actor/action fixed-window duration.                                            |
| `STAFF_WRITE_RATE_LIMIT_STATEMENT_TIMEOUT_MS` | Database statement timeout; positive integer within PostgreSQL's int32-millisecond range. The same value bounds the Prisma transaction `maxWait` and `timeout` (unmultiplied). |
| `STAFF_WRITE_RATE_LIMIT_CLEANUP_BATCH_SIZE`   | Maximum expired rows selected for cleanup per limiter operation; positive PostgreSQL integer. |
| `DATABASE_URL`                                | Existing application PostgreSQL URL, server-side only.                                        |

Missing or malformed values prevent limiter composition. The Stage B guard then refuses before body read and identity resolution; it never uses an in-memory substitute. With valid configuration but a missing table, inaccessible database, query timeout or malformed storage result, the adapter returns `unavailable`; Stage B or Stage E remains fail-closed. A denial maps through the existing `RATE_LIMITED`/429 contract. `Retry-After` is emitted only when the database returned a valid positive duration to the actual window boundary.

**Configuration does not itself activate writes safely.** The adapter can only allow a request when its live atomic database operation succeeds. Before public or staff use, the owner must supply and review the actual allowances, durations, timeout and cleanup batch, provision the server database role/store, confirm production PostgreSQL access and RLS behavior, apply the migration through the approved migration gate, verify cross-instance operation, and approve release monitoring/incident ownership. This code does not make that release decision.

## Operations, retention and limitations

- Monitor sanitized `staff_write_api.rate_limiter_unavailable` logs, database statement/connection timeouts, limiter latency, denied responses, table/index size and cleanup backlog. Unavailable logs include namespace and safe error classification only, never keys or identifiers.
- Decide before activation who owns alerts, thresholds, response and any audit/alert treatment for limit denials (Phase 04I SW-6.5 remains release-only). Do not log raw keys or client IPs.
- Expired counters are eligible for deletion at `window_end`; each request attempts bounded cleanup. With no further traffic, stale rows remain until the next limiter operation. Confirm the configured cleanup batch drains expired rows at expected request volume and monitor table growth.
- Fixed windows permit the usual boundary burst (requests immediately on both sides of a bucket boundary). This is the selected algorithm, not a claim of sliding-window fairness.
- Counter consumption is deliberately outside the business transaction. A request refused at a limiter or later stage has already charged the corresponding counter, matching the existing consume-before-decision behavior.
- HMAC secret rotation changes all digests and effectively starts fresh buckets. Use a controlled rotation plan; no dual-key migration is implemented.
- No database grants, hosted Supabase settings, deployments or hosted migrations were changed by this implementation.

## Verification

The unit suite covers missing/invalid policy configuration (including the largest accepted int32 statement timeout and its rejection one millisecond above), separate adapter namespaces, limit boundaries, truthful retry data, and fail-closed store errors. A dedicated store suite asserts the actual Prisma transaction options generated by the store at the int32 boundary — a `timeout` equal to the configured statement timeout, never a multiple — and the absence of Node `TimeoutOverflowWarning` for the derived delay. Real PostgreSQL integration tests cover the migration catalog, concurrent same-key contention (exactly the allowance succeeds), different keys, cross-instance persistence, bucket expiry/cleanup, a real table-lock timeout, a consume under the maximum accepted int32 statement timeout, and deterministic same-key row-lock waits: a wait crossing the sampled window boundary (asserting no stale `Retry-After` and correct bucket/counter behavior), a wait inside the window, a delayed transaction charging the committed value, cleanup skipping a locked expired row, and both HTTP 429 paths' `Retry-After` projection. Existing Phase 04I–04K tests remain in place for action mapping, IP provenance, guard ordering, actor gating, route envelopes, request IDs and failure translation. PostgreSQL integration claims are valid only when the PostgreSQL 16 integration workflow executes them without a skip.
