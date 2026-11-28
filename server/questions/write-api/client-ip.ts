/**
 * Trusted client-address resolution for Stage B (Phase 04J, SW-3.5).
 *
 * THE RULE
 * --------
 * The pre-authentication IP limiter must key on an address that a TRUSTED hop
 * reported, never on one the client chose. That rules out reading a forwarding
 * header at face value: `X-Forwarded-For` is attacker-controlled text unless the
 * deployment declares how many proxies append to it.
 *
 * So the deployment supplies `trustedProxyHops = N` — the number of reverse
 * proxies in front of the application — and this module reads the Nth entry from
 * the RIGHT of the `X-Forwarded-For` list. Entries further left were written by
 * parties the deployment has not vouched for and are ignored entirely.
 *
 *   client → edge proxy → app          hops = 1 → XFF = "<client>"        → take [len-1]
 *   client → cdn → edge → app          hops = 2 → XFF = "<cdn-seen>, <edge-seen>"
 *
 * If the chain is shorter than the configured hop count, the header is missing,
 * or the selected entry is not a bare IPv4/IPv6 address, the answer is "no
 * trusted address" — and Stage B then refuses the write. It never falls back to
 * the raw header, to a socket address, to `X-Real-IP`, or to `Forwarded`.
 *
 * If no hop count is configured, NO address is trusted. That is not a
 * development convenience: it is the fail-closed reading of "trusted-proxy
 * configuration is absent".
 *
 * Normalisation is limited to what makes two spellings of the same address
 * compare equal: trimming, lowercasing IPv6, and unwrapping an IPv4-mapped IPv6
 * address (`::ffff:203.0.113.7` → `203.0.113.7`). Ports, brackets, zone ids and
 * anything else are rejected rather than stripped, because stripping them would
 * accept input a proxy would never produce.
 *
 * Pure apart from `node:net`'s address predicate; it reads no request object and
 * writes nothing.
 */

import { isIP } from 'node:net';

import type { HeaderSource } from './metadata';
import type { WriteRejectionReason } from './errors';

export type ClientIpResult =
  | { readonly ok: true; readonly ip: string }
  | { readonly ok: false; readonly reason: WriteRejectionReason };

const FORWARDED_FOR_HEADER = 'x-forwarded-for';

/** The IPv4 form embedded in an IPv4-mapped IPv6 address. */
const IPV4_MAPPED = /^::ffff:(\d{1,3}(?:\.\d{1,3}){3})$/;

function normalizeAddress(raw: string): string | undefined {
  const value = raw.trim();
  if (value === '') return undefined;
  // A zone id (`fe80::1%eth0`), a port, brackets or any other decoration is not
  // an address a trusted proxy emits, and `net.isIP` accepts some of them. A
  // forwarding header entry is either a bare address or it is unusable.
  if (/[^0-9a-fA-F:.]/.test(value)) return undefined;
  if (isIP(value) === 0) return undefined;

  const lower = value.toLowerCase();
  const mapped = IPV4_MAPPED.exec(lower);
  if (mapped !== null) {
    const ipv4 = mapped[1] as string;
    return isIP(ipv4) === 4 ? ipv4 : undefined;
  }
  return lower;
}

/**
 * Resolves the client address from the trusted suffix of `X-Forwarded-For`.
 *
 * `trustedProxyHops` is configuration, never request input. A non-positive,
 * fractional or non-finite hop count is treated as "not configured".
 */
export function resolveTrustedClientIp(
  headers: HeaderSource,
  trustedProxyHops: number | undefined,
): ClientIpResult {
  if (
    trustedProxyHops === undefined ||
    !Number.isSafeInteger(trustedProxyHops) ||
    trustedProxyHops < 1
  ) {
    return { ok: false, reason: 'proxy_unconfigured' };
  }

  const raw = headers.get(FORWARDED_FOR_HEADER);
  if (raw === null || raw.trim() === '') return { ok: false, reason: 'client_ip_missing' };

  const entries = raw.split(',').map((entry) => entry.trim());
  // A trailing comma produces an empty entry; that is a malformed chain, not a
  // shorter one.
  if (entries.some((entry) => entry === '')) return { ok: false, reason: 'client_ip_invalid' };
  if (entries.length < trustedProxyHops) return { ok: false, reason: 'client_ip_chain_too_short' };

  const candidate = entries[entries.length - trustedProxyHops];
  if (candidate === undefined) return { ok: false, reason: 'client_ip_chain_too_short' };

  const ip = normalizeAddress(candidate);
  if (ip === undefined) return { ok: false, reason: 'client_ip_invalid' };

  return { ok: true, ip };
}
