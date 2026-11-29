/**
 * Phase 04J B3 / SW-7 — Content-Encoding policy.
 *
 * Approved contract: the write endpoints accept an UNCOMPRESSED body only.
 *
 *   · header absent            → accepted;
 *   · `identity` (any casing)  → accepted (it IS uncompressed);
 *   · anything else (`gzip`, `br`, `deflate`, a chain, an empty value) → 415.
 *
 * There is no decompression code in the application, so accepting `gzip` would
 * mean handing a compressed byte stream to a JSON parser — either a 400 with an
 * obscure message or, worse, a "decompression bomb" if one were ever added
 * without a bound. So the policy is enforced in Stage A: before the body is
 * read, before identity resolution and before the limiter counter is spent.
 */

import { describe, expect, it, vi } from 'vitest';

vi.mock('server-only', () => ({}));

import { guardStaffWriteRequest } from '@/server/questions/write-api/guard';
import { validateStaffWriteMetadata } from '@/server/questions/write-api/metadata';
import type { WriteRejection } from '@/server/questions/write-api/errors';

import {
  PairHeaders,
  allowingLimiter,
  fakeLimiter,
  requestWithUntouchableBody,
  testConfig,
  trackedBody,
  writeHeaders,
} from './harness';

const config = testConfig();

function validate(headers: Headers | PairHeaders) {
  return validateStaffWriteMetadata({ method: 'POST', headers }, config);
}

function rejectionOf(result: ReturnType<typeof validate>): WriteRejection {
  if (result.ok) throw new Error('expected a rejection, got an acceptance');
  return result.rejection;
}

describe('B3 — Stage A accepts only absent or identity Content-Encoding', () => {
  it('accepts an absent header', () => {
    expect(validate(writeHeaders())).toEqual({ ok: true, method: 'POST' });
  });

  it.each(['identity', 'Identity', 'IDENTITY', ' identity '])(
    'accepts the uncompressed marker %j',
    (value) => {
      expect(validate(writeHeaders({ 'content-encoding': value }))).toEqual({
        ok: true,
        method: 'POST',
      });
    },
  );

  it.each(['gzip', 'GZIP', 'br', 'deflate', 'compress', 'zstd', 'gzip, identity'])(
    'rejects %j with 415 and no external detail',
    (value) => {
      const rejection = rejectionOf(validate(writeHeaders({ 'content-encoding': value })));
      expect(rejection).toMatchObject({
        code: 'UNSUPPORTED_CONTENT_ENCODING',
        status: 415,
        message: 'Compressed request bodies are not accepted.',
      });
      // The reason is server-side only: the same 415 answers every form, so a
      // caller cannot probe which encodings are "closer" to being accepted.
      expect(JSON.stringify({ code: rejection.code, message: rejection.message })).not.toContain(
        rejection.reason,
      );
    },
  );

  it('rejects an empty value rather than reading it as absent', () => {
    expect(rejectionOf(validate(writeHeaders({ 'content-encoding': '' })))).toMatchObject({
      code: 'UNSUPPORTED_CONTENT_ENCODING',
      status: 415,
      reason: 'content_encoding_unsupported',
    });
  });

  it('rejects a repeated header as a duplicate, not as a chain to negotiate', () => {
    const headers = new PairHeaders([
      ['host', 'atlas.test'],
      ['origin', 'https://atlas.test'],
      ['sec-fetch-site', 'same-origin'],
      ['content-type', 'application/json'],
      ['x-forwarded-for', '203.0.113.9'],
      ['content-encoding', 'identity'],
      ['content-encoding', 'gzip'],
    ]);
    expect(rejectionOf(validate(headers))).toMatchObject({
      code: 'UNSUPPORTED_CONTENT_ENCODING',
      status: 415,
      reason: 'content_encoding_duplicate',
    });
  });

  it('is checked after Content-Type, so a bad media type is still the answer', () => {
    expect(
      rejectionOf(
        validate(writeHeaders({ 'content-type': 'text/plain', 'content-encoding': 'gzip' })),
      ),
    ).toMatchObject({ code: 'INVALID_CONTENT_TYPE', status: 415 });
  });
});

describe('B3 — the rejection happens before body, identity and limiter', () => {
  it('does not read the body when Content-Encoding is compressed', async () => {
    // `requestWithUntouchableBody` throws if `body` is accessed at all.
    const result = await guardStaffWriteRequest(
      requestWithUntouchableBody({ headers: writeHeaders({ 'content-encoding': 'gzip' }) }),
      { config, ipLimiter: allowingLimiter().port },
    );

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.rejection).toMatchObject({
        code: 'UNSUPPORTED_CONTENT_ENCODING',
        status: 415,
      });
    }
  });

  it('does not spend a limiter unit when Content-Encoding is compressed', async () => {
    const limiter = fakeLimiter(() => ({ outcome: 'allowed' }));

    const result = await guardStaffWriteRequest(
      requestWithUntouchableBody({ headers: writeHeaders({ 'content-encoding': 'br' }) }),
      { config, ipLimiter: limiter.port },
    );

    expect(result.ok).toBe(false);
    expect(limiter.attempts).toHaveLength(0);
  });

  it('consumes the body normally when the encoding is identity', async () => {
    const tracked = trackedBody(['{"ok":true}']);
    const limiter = allowingLimiter();

    const result = await guardStaffWriteRequest(
      {
        method: 'POST',
        headers: writeHeaders({ 'content-encoding': 'Identity' }),
        body: tracked.stream,
      },
      { config, ipLimiter: limiter.port },
    );

    expect(result.ok).toBe(true);
    expect(tracked.stats.delivered).toBeGreaterThan(0);
    expect(limiter.attempts).toHaveLength(1);
  });
});
