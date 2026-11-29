/**
 * Phase 04J — explicit server-side transport configuration.
 *
 * Nothing has a default. Missing, blank, malformed and duplicated values fail
 * closed, and the parser states no rate-limit threshold, window or body value of
 * its own: the ceiling is validated in shape and supplied by configuration.
 */

import { describe, expect, it } from 'vitest';

import {
  STAFF_WRITE_ENV,
  parseStaffWriteTransportConfig,
} from '@/server/questions/write-api/transport-config';

const VALID_ENV: Record<string, string> = {
  [STAFF_WRITE_ENV.trustedOrigins]: 'https://atlas.test,http://localhost:3000',
  [STAFF_WRITE_ENV.trustedHosts]: 'atlas.test,LOCALHOST:3000',
  [STAFF_WRITE_ENV.maxBodyBytes]: '1048576',
  [STAFF_WRITE_ENV.trustedProxyHops]: '1',
};

describe('Phase 04J — transport configuration: accepted', () => {
  it('parses a complete configuration and normalises hosts', () => {
    const result = parseStaffWriteTransportConfig(VALID_ENV);
    expect(result.ok).toBe(true);
    if (!result.ok) return;

    expect(result.config).toEqual({
      trustedOrigins: ['https://atlas.test', 'http://localhost:3000'],
      trustedHosts: ['atlas.test', 'localhost:3000'],
      maxBodyBytes: 1048576,
      trustedProxyHops: 1,
    });
  });

  it('freezes the parsed configuration', () => {
    const result = parseStaffWriteTransportConfig(VALID_ENV);
    expect(result.ok).toBe(true);
    if (!result.ok) return;

    expect(Object.isFrozen(result.config)).toBe(true);
    expect(Object.isFrozen(result.config.trustedOrigins)).toBe(true);
    expect(Object.isFrozen(result.config.trustedHosts)).toBe(true);
  });

  it('accepts an IPv6 host and an explicit port', () => {
    const result = parseStaffWriteTransportConfig({
      ...VALID_ENV,
      [STAFF_WRITE_ENV.trustedHosts]: '[::1]:3000,atlas.test:8443',
    });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.config.trustedHosts).toEqual(['[::1]:3000', 'atlas.test:8443']);
  });

  it('leaves the proxy hop count absent when it is not configured (Stage B then refuses)', () => {
    const env = { ...VALID_ENV };
    delete env[STAFF_WRITE_ENV.trustedProxyHops];
    const result = parseStaffWriteTransportConfig(env);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.config.trustedProxyHops).toBeUndefined();
  });
});

describe('Phase 04J — transport configuration: rejected, fail closed', () => {
  it('rejects an entirely missing configuration with every required variable named', () => {
    const result = parseStaffWriteTransportConfig({});
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.issues.join('\n')).toMatch(STAFF_WRITE_ENV.trustedOrigins);
    expect(result.issues.join('\n')).toMatch(STAFF_WRITE_ENV.trustedHosts);
    expect(result.issues.join('\n')).toMatch(STAFF_WRITE_ENV.maxBodyBytes);
  });

  it('rejects a blank value rather than treating it as unset-and-defaulted', () => {
    const result = parseStaffWriteTransportConfig({
      ...VALID_ENV,
      [STAFF_WRITE_ENV.trustedOrigins]: '   ',
    });
    expect(result.ok).toBe(false);
  });

  it.each([
    'https://atlas.test/',
    'https://atlas.test/path',
    'https://atlas.test?x=1',
    'https://atlas.test#frag',
    'https://user:pass@atlas.test',
    'ftp://atlas.test',
    'null',
    'atlas.test',
    'https://Atlas.Test',
  ])('rejects the non-canonical origin %j', (origin) => {
    const result = parseStaffWriteTransportConfig({
      ...VALID_ENV,
      [STAFF_WRITE_ENV.trustedOrigins]: origin,
    });
    expect(result.ok).toBe(false);
  });

  it('rejects an empty entry in a list instead of silently dropping it', () => {
    const result = parseStaffWriteTransportConfig({
      ...VALID_ENV,
      [STAFF_WRITE_ENV.trustedOrigins]: 'https://atlas.test,,https://other.test',
    });
    expect(result.ok).toBe(false);
  });

  it('rejects a duplicate origin', () => {
    const result = parseStaffWriteTransportConfig({
      ...VALID_ENV,
      [STAFF_WRITE_ENV.trustedOrigins]: 'https://atlas.test,https://atlas.test',
    });
    expect(result.ok).toBe(false);
  });

  it.each([
    ['atlas.test/evil'],
    ['atlas.test@evil.test'],
    ['atlas.test evil'],
    ['atlas.test:0'],
    ['atlas.test:70000'],
    ['https://atlas.test'],
  ])('rejects the malformed host %j', (host) => {
    const result = parseStaffWriteTransportConfig({
      ...VALID_ENV,
      [STAFF_WRITE_ENV.trustedHosts]: host,
    });
    expect(result.ok).toBe(false);
  });

  it('rejects a duplicate host after normalisation', () => {
    const result = parseStaffWriteTransportConfig({
      ...VALID_ENV,
      [STAFF_WRITE_ENV.trustedHosts]: 'atlas.test,ATLAS.TEST',
    });
    expect(result.ok).toBe(false);
  });

  it.each(['0', '-1', '1.5', 'abc', ' 10', '1e6', '0x10', '99999999999999999999999'])(
    'rejects the unusable body ceiling %j',
    (ceiling) => {
      const result = parseStaffWriteTransportConfig({
        ...VALID_ENV,
        [STAFF_WRITE_ENV.maxBodyBytes]: ceiling,
      });
      expect(result.ok).toBe(false);
    },
  );

  it.each(['0', '-1', '1.5', 'two'])('rejects the unusable proxy hop count %j', (hops) => {
    const result = parseStaffWriteTransportConfig({
      ...VALID_ENV,
      [STAFF_WRITE_ENV.trustedProxyHops]: hops,
    });
    expect(result.ok).toBe(false);
  });
});
