/**
 * Phase 04J — trusted client-address resolution (Stage B precondition).
 *
 * The address must come from the trusted suffix of `X-Forwarded-For`, selected by
 * a configured hop count. Anything else — no hop count, a short chain, a token
 * that is not a bare IP, a partially trusted left-hand entry — yields "no
 * trusted address", and Stage B then refuses the write.
 */

import { describe, expect, it } from 'vitest';

import { resolveTrustedClientIp } from '@/server/questions/write-api/client-ip';
import { writeHeaders } from './harness';

describe('Phase 04J — trusted client IP', () => {
  it('reads the only entry when one proxy is trusted', () => {
    expect(resolveTrustedClientIp(writeHeaders(), 1)).toEqual({
      ok: true,
      ip: '203.0.113.9',
    });
  });

  it('reads the Nth entry from the right, ignoring untrusted left-hand entries', () => {
    const headers = writeHeaders({
      'x-forwarded-for': '10.0.0.1, 198.51.100.7, 203.0.113.9',
    });
    expect(resolveTrustedClientIp(headers, 2)).toEqual({ ok: true, ip: '198.51.100.7' });
    expect(resolveTrustedClientIp(headers, 1)).toEqual({ ok: true, ip: '203.0.113.9' });
  });

  it('does not let a client prepend an address to escape its own key', () => {
    // The client sends "1.2.3.4"; the trusted proxy appends the real peer. With
    // one trusted hop the real peer is used, never the attacker's text.
    const headers = writeHeaders({ 'x-forwarded-for': '1.2.3.4, 203.0.113.9' });
    expect(resolveTrustedClientIp(headers, 1)).toEqual({ ok: true, ip: '203.0.113.9' });
  });

  it('accepts and normalises IPv6', () => {
    const headers = writeHeaders({ 'x-forwarded-for': '2001:DB8::1' });
    expect(resolveTrustedClientIp(headers, 1)).toEqual({ ok: true, ip: '2001:db8::1' });
  });

  it('unwraps an IPv4-mapped IPv6 address so one client is one key', () => {
    const headers = writeHeaders({ 'x-forwarded-for': '::ffff:203.0.113.9' });
    expect(resolveTrustedClientIp(headers, 1)).toEqual({ ok: true, ip: '203.0.113.9' });
  });

  it('refuses when no trusted proxy hop count is configured', () => {
    expect(resolveTrustedClientIp(writeHeaders(), undefined)).toEqual({
      ok: false,
      reason: 'proxy_unconfigured',
    });
  });

  it.each([0, -1, 1.5, Number.NaN, Number.POSITIVE_INFINITY])(
    'refuses the invalid hop count %j',
    (hops) => {
      expect(resolveTrustedClientIp(writeHeaders(), hops)).toEqual({
        ok: false,
        reason: 'proxy_unconfigured',
      });
    },
  );

  it('refuses a missing X-Forwarded-For', () => {
    expect(resolveTrustedClientIp(writeHeaders({ 'x-forwarded-for': null }), 1)).toEqual({
      ok: false,
      reason: 'client_ip_missing',
    });
  });

  it('refuses a chain shorter than the configured hop count', () => {
    expect(resolveTrustedClientIp(writeHeaders({ 'x-forwarded-for': '203.0.113.9' }), 2)).toEqual({
      ok: false,
      reason: 'client_ip_chain_too_short',
    });
  });

  it.each(['not-an-ip', '203.0.113.9:443', '[2001:db8::1]', 'fe80::1%eth0', '203.0.113.9,', '  '])(
    'refuses the unusable address %j',
    (value) => {
      const result = resolveTrustedClientIp(writeHeaders({ 'x-forwarded-for': value }), 1);
      expect(result.ok).toBe(false);
    },
  );

  it('ignores X-Real-IP and Forwarded entirely', () => {
    const headers = writeHeaders({ 'x-real-ip': '10.9.9.9', forwarded: 'for=10.8.8.8' });
    expect(resolveTrustedClientIp(headers, 1)).toEqual({ ok: true, ip: '203.0.113.9' });
  });
});
