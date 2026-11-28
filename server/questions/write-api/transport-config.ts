/**
 * Server-owned configuration for the staff write transport guard (Phase 04J).
 *
 * EVERY VALUE IS EXPLICIT; NOTHING HAS A DEFAULT
 * ----------------------------------------------
 * The approved decisions require:
 *
 *   · an exact-match, server-configured Origin allowlist;
 *   · a server-configured trusted Host allowlist;
 *   · a body-size ceiling supplied through explicit configuration;
 *   · a trusted-proxy declaration, without which no client address may be
 *     believed;
 *   · no automatic fallback when configuration is missing.
 *
 * So this module supplies no default for any of them. A missing, blank,
 * malformed or duplicated value is reported as an issue and the caller fails
 * closed. In particular there is no `http://localhost` development default and
 * no "allow anything" mode: a development environment is configured exactly
 * like production, with values of its own.
 *
 * WHAT IT DELIBERATELY DOES NOT CONTAIN
 * -------------------------------------
 *   · No rate-limit threshold, window or burst. Those belong to the limiter
 *     adapter (P5b, separately gated); the application never invents a number.
 *   · No derived origin. Host and `X-Forwarded-Host` are never used to compute
 *     an expected Origin, because an attacker who controls the Host header
 *     would then control the expectation as well.
 *   · No forwarding-header name chosen by the request. The trusted-proxy hop
 *     count is configuration; the header itself (`X-Forwarded-For`) is handled
 *     by `client-ip.ts`, and only its trusted suffix is read.
 *
 * Pure and dependency-free: no `server-only`, no I/O. It receives an
 * environment-shaped record, so the tests can exercise every failure without
 * touching `process.env`.
 */

/** The validated, server-owned transport policy. All arrays are frozen. */
export interface StaffWriteTransportConfig {
  /** Exact Origin strings permitted on a cookie-authenticated write request. */
  readonly trustedOrigins: readonly string[];
  /** Lowercased `host[:port]` values permitted in the `Host` header. */
  readonly trustedHosts: readonly string[];
  /** Inclusive body ceiling in bytes (`bodyBytes <= maxBodyBytes` is accepted). */
  readonly maxBodyBytes: number;
  /**
   * How many trusted reverse proxies sit in front of the application.
   *
   * Absent means "no trusted proxy is configured", which is NOT "trust the
   * client": Stage B then refuses every write, because a client address cannot
   * be established safely.
   */
  readonly trustedProxyHops?: number;
}

/** Configuration failure. Issues name the variable and the rule, never a secret. */
export interface StaffWriteTransportConfigFailure {
  readonly ok: false;
  readonly issues: readonly string[];
}

export type StaffWriteTransportConfigResult =
  | { readonly ok: true; readonly config: StaffWriteTransportConfig }
  | StaffWriteTransportConfigFailure;

/** Environment variable names. Server-only; never `NEXT_PUBLIC_`. */
export const STAFF_WRITE_ENV = Object.freeze({
  trustedOrigins: 'STAFF_WRITE_TRUSTED_ORIGINS',
  trustedHosts: 'STAFF_WRITE_TRUSTED_HOSTS',
  maxBodyBytes: 'STAFF_WRITE_MAX_BODY_BYTES',
  trustedProxyHops: 'STAFF_WRITE_TRUSTED_PROXY_HOPS',
});

/** `host` or `host:port`; IPv6 literals in brackets. Port validated separately. */
const HOST_PATTERN =
  /^([a-z0-9](?:[a-z0-9-]*[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]*[a-z0-9])?)*|\[[0-9a-f:.]+\])(?::([0-9]{1,5}))?$/;

/** A positive whole number written in decimal, with no sign, spaces or digits after a point. */
const POSITIVE_INTEGER_PATTERN = /^[1-9][0-9]*$/;

function positiveInteger(raw: string): number | undefined {
  if (!POSITIVE_INTEGER_PATTERN.test(raw)) return undefined;
  const value = Number(raw);
  return Number.isSafeInteger(value) ? value : undefined;
}

/**
 * Splits a comma-separated list, rejecting blank entries.
 *
 * A blank entry (`"a,,b"` or a trailing comma) is a configuration mistake, not
 * something to skip: silently dropping it makes the effective allowlist differ
 * from the written one.
 */
function splitList(raw: string): string[] | undefined {
  const entries = raw.split(',').map((entry) => entry.trim());
  if (entries.some((entry) => entry === '')) return undefined;
  return entries;
}

/**
 * Accepts only a canonical origin: `scheme://host[:port]` with an http(s)
 * scheme, no credentials, no path beyond `/`, no query and no fragment.
 *
 * The value must equal `URL.origin` exactly, so `https://App.example/`,
 * `https://app.example/path` and `https://app.example?x=1` are rejected rather
 * than normalised into an allowlist entry the operator did not write.
 */
function canonicalOrigin(raw: string): string | undefined {
  if (raw === '' || raw === 'null') return undefined;
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    return undefined;
  }
  if (url.protocol !== 'https:' && url.protocol !== 'http:') return undefined;
  if (url.username !== '' || url.password !== '') return undefined;
  if (url.search !== '' || url.hash !== '') return undefined;
  if (url.pathname !== '/') return undefined;
  return url.origin === raw ? raw : undefined;
}

/** Accepts `host` or `host:port`, lowercased, with a valid port when present. */
function canonicalHost(raw: string): string | undefined {
  const value = raw.trim().toLowerCase();
  if (value === '' || value.includes('@') || value.includes('/')) return undefined;
  const match = HOST_PATTERN.exec(value);
  if (match === null) return undefined;
  const port = match[2];
  if (port !== undefined) {
    const portNumber = Number(port);
    if (!Number.isSafeInteger(portNumber) || portNumber < 1 || portNumber > 65535) {
      return undefined;
    }
  }
  return value;
}

function unique(values: readonly string[]): boolean {
  return new Set(values).size === values.length;
}

/**
 * Parses and validates the transport configuration.
 *
 * All issues are collected (rather than failing on the first) so an operator
 * sees the whole misconfiguration in one pass. The result is a discriminated
 * union: callers must handle `ok: false` by failing closed.
 */
export function parseStaffWriteTransportConfig(
  input: Record<string, string | undefined>,
): StaffWriteTransportConfigResult {
  const issues: string[] = [];

  // ── Trusted origins ──────────────────────────────────────────────────────
  const rawOrigins = input[STAFF_WRITE_ENV.trustedOrigins];
  const trustedOrigins: string[] = [];
  if (rawOrigins === undefined || rawOrigins.trim() === '') {
    issues.push(`${STAFF_WRITE_ENV.trustedOrigins}: required`);
  } else {
    const entries = splitList(rawOrigins);
    if (entries === undefined) {
      issues.push(`${STAFF_WRITE_ENV.trustedOrigins}: contains an empty entry`);
    } else {
      for (const entry of entries) {
        const origin = canonicalOrigin(entry);
        if (origin === undefined) {
          issues.push(
            `${STAFF_WRITE_ENV.trustedOrigins}: "${entry}" is not a canonical http(s) origin`,
          );
        } else {
          trustedOrigins.push(origin);
        }
      }
      if (!unique(trustedOrigins)) {
        issues.push(`${STAFF_WRITE_ENV.trustedOrigins}: contains a duplicate origin`);
      }
    }
  }

  // ── Trusted hosts ────────────────────────────────────────────────────────
  const rawHosts = input[STAFF_WRITE_ENV.trustedHosts];
  const trustedHosts: string[] = [];
  if (rawHosts === undefined || rawHosts.trim() === '') {
    issues.push(`${STAFF_WRITE_ENV.trustedHosts}: required`);
  } else {
    const entries = splitList(rawHosts);
    if (entries === undefined) {
      issues.push(`${STAFF_WRITE_ENV.trustedHosts}: contains an empty entry`);
    } else {
      for (const entry of entries) {
        const host = canonicalHost(entry);
        if (host === undefined) {
          issues.push(`${STAFF_WRITE_ENV.trustedHosts}: "${entry}" is not a valid host[:port]`);
        } else {
          trustedHosts.push(host);
        }
      }
      if (!unique(trustedHosts)) {
        issues.push(`${STAFF_WRITE_ENV.trustedHosts}: contains a duplicate host`);
      }
    }
  }

  // ── Body ceiling ─────────────────────────────────────────────────────────
  // Owner-supplied (SW-7); this parse validates shape only and states no value.
  const rawCeiling = input[STAFF_WRITE_ENV.maxBodyBytes];
  const maxBodyBytes = rawCeiling === undefined ? undefined : positiveInteger(rawCeiling);
  if (rawCeiling === undefined || rawCeiling === '') {
    issues.push(`${STAFF_WRITE_ENV.maxBodyBytes}: required`);
  } else if (maxBodyBytes === undefined) {
    issues.push(
      `${STAFF_WRITE_ENV.maxBodyBytes}: must be a positive whole number of bytes (no default exists)`,
    );
  }

  // ── Trusted proxy hops ───────────────────────────────────────────────────
  // Optional at parse time, but a write without it is refused at Stage B —
  // absence is never interpreted as "trust the request".
  const rawHops = input[STAFF_WRITE_ENV.trustedProxyHops];
  let trustedProxyHops: number | undefined;
  if (rawHops !== undefined && rawHops !== '') {
    trustedProxyHops = positiveInteger(rawHops);
    if (trustedProxyHops === undefined) {
      issues.push(`${STAFF_WRITE_ENV.trustedProxyHops}: must be a positive whole number of hops`);
    }
  }

  if (issues.length > 0) {
    return { ok: false, issues };
  }

  return {
    ok: true,
    config: Object.freeze({
      trustedOrigins: Object.freeze(trustedOrigins),
      trustedHosts: Object.freeze(trustedHosts),
      maxBodyBytes: maxBodyBytes as number,
      ...(trustedProxyHops === undefined ? {} : { trustedProxyHops }),
    }),
  };
}
