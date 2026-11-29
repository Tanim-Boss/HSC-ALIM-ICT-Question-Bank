-- =====================================================================
-- Migration 0006 — persistent staff-write fixed-window counters (Phase 04L)
--
-- This migration adds only the dedicated, server-owned limiter table. It does
-- not change the Phase 04A composite foreign keys (G-1), business tables,
-- grants, RLS policies, or functions. Application keys are HMAC digests; raw IP
-- and actor/action identifiers are not stored.
-- =====================================================================

CREATE TABLE "rate_limit_counters" (
  "key_hash" BYTEA NOT NULL,
  "window_ms" BIGINT NOT NULL,
  "window_start" TIMESTAMPTZ(3) NOT NULL,
  "window_end" TIMESTAMPTZ(3) NOT NULL,
  "count" BIGINT NOT NULL,
  CONSTRAINT "pk_rate_limit_counters" PRIMARY KEY ("key_hash", "window_ms", "window_start"),
  CONSTRAINT "ck_rate_limit_counters_key_hash_len" CHECK (octet_length("key_hash") = 32),
  CONSTRAINT "ck_rate_limit_counters_window_ms_positive" CHECK ("window_ms" > 0),
  CONSTRAINT "ck_rate_limit_counters_window_bounds" CHECK ("window_end" > "window_start"),
  CONSTRAINT "ck_rate_limit_counters_count_positive" CHECK ("count" > 0)
);

CREATE INDEX "ix_rate_limit_counters_window_end"
  ON "rate_limit_counters" ("window_end");

-- Match the repository's migration-0004 deny-by-default posture. No Data API
-- policy or grant is introduced. The server connects through the existing
-- server-only PostgreSQL role.
ALTER TABLE "rate_limit_counters" ENABLE ROW LEVEL SECURITY;
