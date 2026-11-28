/**
 * Phase 04J — Stage A, pure request-metadata validation.
 *
 * Every case here runs against a controlled configuration and a request that
 * passes every check except the one under test. The stage receives only a method
 * and a header accessor: it has no body, no session and no database, which is the
 * structural reason it cannot read a body or resolve an actor.
 */

import { describe, expect, it } from 'vitest';

import { validateStaffWriteMetadata } from '@/server/questions/write-api/metadata';
import type { WriteRejection } from '@/server/questions/write-api/errors';

import { PairHeaders, TRUSTED_HOST, TRUSTED_ORIGIN, testConfig, writeHeaders } from './harness';

const config = testConfig();

function validate(method: string, headers: Headers | PairHeaders) {
  return validateStaffWriteMetadata({ method, headers }, config);
}

function rejectionOf(result: ReturnType<typeof validate>): WriteRejection {
  if (result.ok) throw new Error('expected a rejection, got an acceptance');
  return result.rejection;
}

describe('Phase 04J — Stage A method', () => {
  it.each(['POST', 'PATCH'])('accepts %s', (method) => {
    expect(validate(method, writeHeaders())).toEqual({ ok: true, method });
  });

  it.each(['GET', 'PUT', 'DELETE', 'OPTIONS', 'HEAD', 'post', 'PATCH '])(
    'rejects %j with 405 and an Allow header',
    (method) => {
      const rejection = rejectionOf(validate(method, writeHeaders()));
      expect(rejection).toMatchObject({
        code: 'METHOD_NOT_ALLOWED',
        status: 405,
        reason: 'method_not_allowed',
        allow: 'POST, PATCH',
      });
    },
  );

  it('checks the method before anything else, so a bad method is not a hint about Origin', () => {
    const rejection = rejectionOf(validate('GET', writeHeaders({ origin: 'https://evil.test' })));
    expect(rejection.reason).toBe('method_not_allowed');
  });
});

describe('Phase 04J — Stage A Host', () => {
  it('accepts the configured host', () => {
    expect(validate('POST', writeHeaders())).toEqual({ ok: true, method: 'POST' });
  });

  it('accepts the configured host case-insensitively', () => {
    expect(validate('POST', writeHeaders({ host: 'ATLAS.TEST' })).ok).toBe(true);
  });

  it('rejects a missing Host', () => {
    expect(rejectionOf(validate('POST', writeHeaders({ host: null }))).reason).toBe('host_missing');
  });

  it('rejects an empty Host as missing', () => {
    expect(rejectionOf(validate('POST', writeHeaders({ host: '   ' }))).reason).toBe(
      'host_missing',
    );
  });

  it('rejects a duplicate Host header', () => {
    const headers = writeHeaders();
    headers.append('host', 'evil.test');
    const rejection = rejectionOf(validate('POST', headers));
    expect(rejection.reason).toBe('host_duplicate');
    expect(rejection).toMatchObject({ code: 'UNTRUSTED_REQUEST', status: 403 });
  });

  it('rejects an untrusted Host with a generic 403', () => {
    const rejection = rejectionOf(validate('POST', writeHeaders({ host: 'evil.test' })));
    expect(rejection).toMatchObject({
      code: 'UNTRUSTED_REQUEST',
      status: 403,
      reason: 'host_untrusted',
    });
    expect(rejection.message).not.toMatch(/host|origin|sec-fetch/i);
  });

  it.each(['atlas.test/evil', 'atlas.test@evil.test', 'atlas.test evil', 'atlas.test:99999'])(
    'rejects the malformed Host %j',
    (host) => {
      const rejection = rejectionOf(validate('POST', writeHeaders({ host })));
      expect(rejection.code).toBe('UNTRUSTED_REQUEST');
      expect(['host_malformed', 'host_untrusted']).toContain(rejection.reason);
    },
  );

  it('never derives the expected origin from X-Forwarded-Host', () => {
    // A trusted Host with an attacker-chosen forwarded host still passes...
    const accepted = validate(
      'POST',
      writeHeaders({ 'x-forwarded-host': 'evil.test', 'x-forwarded-proto': 'https' }),
    );
    expect(accepted.ok).toBe(true);

    // ...and an untrusted Host is still refused even with a trusted forwarded host.
    const rejected = rejectionOf(
      validate('POST', writeHeaders({ host: 'evil.test', 'x-forwarded-host': TRUSTED_HOST })),
    );
    expect(rejected.reason).toBe('host_untrusted');
  });
});

describe('Phase 04J — Stage A Origin', () => {
  it('accepts the exact trusted origin', () => {
    expect(validate('POST', writeHeaders()).ok).toBe(true);
  });

  it('rejects a missing Origin — there is no Referer fallback', () => {
    const rejection = rejectionOf(
      validate('POST', writeHeaders({ origin: null, referer: `${TRUSTED_ORIGIN}/staff` })),
    );
    expect(rejection).toMatchObject({
      code: 'UNTRUSTED_REQUEST',
      status: 403,
      reason: 'origin_missing',
    });
  });

  it('rejects the literal null Origin', () => {
    expect(rejectionOf(validate('POST', writeHeaders({ origin: 'null' }))).reason).toBe(
      'origin_null',
    );
    expect(rejectionOf(validate('POST', writeHeaders({ origin: 'NULL' }))).reason).toBe(
      'origin_null',
    );
  });

  it('rejects a duplicate Origin header', () => {
    const headers = writeHeaders();
    headers.append('origin', 'https://evil.test');
    expect(rejectionOf(validate('POST', headers)).reason).toBe('origin_duplicate');
  });

  it.each([
    'atlas.test',
    'https://atlas.test/',
    'https://atlas.test/staff/questions',
    'https://atlas.test?x=1',
    'https://atlas.test#frag',
    'https://user:pass@atlas.test',
    'ftp://atlas.test',
    'javascript:alert(1)',
    'not a url',
  ])('rejects the malformed Origin %j', (origin) => {
    expect(rejectionOf(validate('POST', writeHeaders({ origin }))).reason).toBe('origin_malformed');
  });

  it.each(['https://evil.test', 'http://atlas.test', 'https://atlas.test:8443'])(
    'rejects the untrusted Origin %j',
    (origin) => {
      const rejection = rejectionOf(validate('POST', writeHeaders({ origin })));
      expect(rejection).toMatchObject({
        code: 'UNTRUSTED_REQUEST',
        status: 403,
        reason: 'origin_untrusted',
      });
    },
  );

  it('matches exactly — a subdomain of the trusted origin is not trusted', () => {
    expect(
      rejectionOf(validate('POST', writeHeaders({ origin: `https://app.${TRUSTED_HOST}` }))).reason,
    ).toBe('origin_untrusted');
  });
});

describe('Phase 04J — Stage A Sec-Fetch-Site', () => {
  it('accepts same-origin', () => {
    expect(validate('POST', writeHeaders({ 'sec-fetch-site': 'same-origin' })).ok).toBe(true);
  });

  it('accepts same-origin case-insensitively', () => {
    expect(validate('POST', writeHeaders({ 'sec-fetch-site': 'Same-Origin' })).ok).toBe(true);
  });

  it('rejects a missing Sec-Fetch-Site', () => {
    expect(rejectionOf(validate('POST', writeHeaders({ 'sec-fetch-site': null }))).reason).toBe(
      'sec_fetch_site_missing',
    );
  });

  it.each(['same-site', 'cross-site', 'none', 'SAME-SITE', '', 'origin'])(
    'rejects the unsupported value %j',
    (value) => {
      const rejection = rejectionOf(validate('POST', writeHeaders({ 'sec-fetch-site': value })));
      expect(['sec_fetch_site_unsupported', 'sec_fetch_site_missing']).toContain(rejection.reason);
    },
  );

  it('rejects a duplicate Sec-Fetch-Site header', () => {
    const headers = writeHeaders();
    headers.append('sec-fetch-site', 'cross-site');
    expect(rejectionOf(validate('POST', headers)).reason).toBe('sec_fetch_site_duplicate');
  });
});

describe('Phase 04J — Stage A Content-Type', () => {
  it('accepts application/json and the charset form', () => {
    expect(validate('POST', writeHeaders()).ok).toBe(true);
    expect(
      validate('POST', writeHeaders({ 'content-type': 'application/json; charset=utf-8' })).ok,
    ).toBe(true);
  });

  it('rejects a missing Content-Type with 415', () => {
    const rejection = rejectionOf(validate('POST', writeHeaders({ 'content-type': null })));
    expect(rejection).toMatchObject({
      code: 'INVALID_CONTENT_TYPE',
      status: 415,
      reason: 'content_type_missing',
    });
  });

  it('rejects a duplicate Content-Type header with 415', () => {
    const headers = writeHeaders();
    headers.append('content-type', 'text/plain');
    expect(rejectionOf(validate('POST', headers))).toMatchObject({
      code: 'INVALID_CONTENT_TYPE',
      status: 415,
      reason: 'content_type_duplicate',
    });
  });

  it.each([
    ['text/plain', 'content_type_media_type'],
    ['application/ld+json', 'content_type_media_type'],
    ['application/json; boundary=x', 'content_type_parameter'],
    ['garbage', 'content_type_malformed'],
  ] as const)('rejects %j', (value, reason) => {
    expect(rejectionOf(validate('POST', writeHeaders({ 'content-type': value }))).reason).toBe(
      reason,
    );
  });
});

describe('Phase 04J — Stage A header multiplicity via raw pairs', () => {
  it('detects a genuinely repeated Origin header', () => {
    const headers = new PairHeaders([
      ['host', TRUSTED_HOST],
      ['origin', TRUSTED_ORIGIN],
      ['origin', 'https://evil.test'],
      ['sec-fetch-site', 'same-origin'],
      ['content-type', 'application/json'],
    ]);
    expect(rejectionOf(validate('POST', headers)).reason).toBe('origin_duplicate');
  });

  it('detects a genuinely repeated Host header', () => {
    const headers = new PairHeaders([
      ['host', TRUSTED_HOST],
      ['host', 'evil.test'],
      ['origin', TRUSTED_ORIGIN],
      ['sec-fetch-site', 'same-origin'],
      ['content-type', 'application/json'],
    ]);
    expect(rejectionOf(validate('POST', headers)).reason).toBe('host_duplicate');
  });
});

describe('Phase 04J — Stage A is pure', () => {
  it('ignores a caller-supplied request id header', () => {
    const accepted = validate(
      'POST',
      writeHeaders({ 'x-request-id': 'caller-chosen-id', 'x-correlation-id': 'caller-chosen' }),
    );
    expect(accepted.ok).toBe(true);
  });
});
