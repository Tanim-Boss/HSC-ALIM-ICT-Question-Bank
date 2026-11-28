/**
 * Phase 04J — Stage C, bounded body reading and JSON parsing.
 *
 * What is proved here:
 *   · the ceiling is an inclusive byte count measured from the stream, not from
 *     `Content-Length`;
 *   · an oversized body is refused (413) WITHOUT being buffered — the reader is
 *     cancelled at the first chunk past the limit;
 *   · a missing/invalid ceiling configuration fails closed (503), never guessing
 *     a value;
 *   · empty, non-UTF-8 and syntactically invalid bodies are 400;
 *   · parsing happens only after a successful bounded read, and the parsed value
 *     is NOT schema-validated here (that is Stage F).
 */

import { describe, expect, it, vi } from 'vitest';

vi.mock('server-only', () => ({}));

import { guardStaffWriteRequest } from '@/server/questions/write-api/guard';
import {
  parseBoundedJson,
  readBoundedBody,
  readAndParseJsonBody,
} from '@/server/questions/write-api/bounded-body';
import type { WriteRejection } from '@/server/questions/write-api/errors';

import {
  allowingLimiter,
  requestWithUntouchableBody,
  testConfig,
  trackedBody,
  writeHeaders,
  writeRequest,
} from './harness';

const encoder = new TextEncoder();

function rejectionOf(result: Awaited<ReturnType<typeof guardStaffWriteRequest>>): WriteRejection {
  if (result.ok) throw new Error('expected a rejection, got an acceptance');
  return result.rejection;
}

async function guard(
  chunks: readonly (string | Uint8Array)[],
  maxBodyBytes: number,
  headers: Record<string, string | null> = {},
) {
  return guardStaffWriteRequest(writeRequest(chunks, { headers: writeHeaders(headers) }), {
    config: testConfig({ maxBodyBytes }),
    ipLimiter: allowingLimiter().port,
  });
}

describe('Phase 04J — Stage C: accepted bodies', () => {
  it('parses a valid JSON object', async () => {
    const result = await guard(['{"questionId":"abc"}'], 64);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.json).toEqual({ questionId: 'abc' });
  });

  it('accepts a body exactly at the ceiling (inclusive boundary)', async () => {
    const text = '{"a":1}'; // 7 bytes
    expect(encoder.encode(text).byteLength).toBe(7);

    const at = await guard([text], 7);
    expect(at.ok).toBe(true);

    const over = await guard([text], 6);
    expect(rejectionOf(over)).toMatchObject({ code: 'PAYLOAD_TOO_LARGE', status: 413 });
  });

  it('accepts a body split across chunks whose total equals the ceiling', async () => {
    const result = await guard(['{"a"', ':1}'], 7);
    expect(result.ok).toBe(true);
  });

  it('does not schema-validate — Stage C returns whatever JSON parsed', async () => {
    const result = await guard(['[1,2,3]'], 64);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.json).toEqual([1, 2, 3]);
  });

  it('ignores a lying Content-Length in both directions', async () => {
    const smallButClaimsBig = await guard(['{"a":1}'], 64, { 'content-length': '999999' });
    expect(smallButClaimsBig.ok).toBe(true);

    const bigButClaimsSmall = await guard(['x'.repeat(50)], 10, { 'content-length': '5' });
    expect(rejectionOf(bigButClaimsSmall).code).toBe('PAYLOAD_TOO_LARGE');
  });
});

describe('Phase 04J — Stage C: oversized bodies', () => {
  it('rejects a body one byte over the ceiling with 413', async () => {
    const result = await guard(['0123456789A'], 10);
    expect(rejectionOf(result)).toMatchObject({
      code: 'PAYLOAD_TOO_LARGE',
      status: 413,
      reason: 'body_too_large',
    });
  });

  it('does not buffer a large streamed body: it stops at the first chunk past the limit', async () => {
    const chunks = Array.from({ length: 1000 }, () => 'abcdefgh'); // 8 bytes each
    const body = writeRequest(chunks);

    const result = await guardStaffWriteRequest(body, {
      config: testConfig({ maxBodyBytes: 10 }),
      ipLimiter: allowingLimiter().port,
    });

    expect(rejectionOf(result).code).toBe('PAYLOAD_TOO_LARGE');
    // 8 ≤ 10 → accepted; 16 > 10 → refused. A couple of chunks, never 1000.
    expect(body.stats?.delivered).toBeLessThanOrEqual(3);
    expect(body.stats?.cancelled).toBe(true);
  });

  it('cancels the stream and drops the partial buffer', async () => {
    const tracked = trackedBody(['12345678', '87654321']);
    const result = await readBoundedBody(tracked.stream, 10);

    expect(result).toEqual({ ok: false, reason: 'too_large' });
    expect(tracked.stats.cancelled).toBe(true);
  });

  it('refuses an oversized body even when the JSON prefix is valid', async () => {
    const result = await guard(['{"a":1}', 'padding-that-exceeds'], 8);
    expect(rejectionOf(result).code).toBe('PAYLOAD_TOO_LARGE');
  });
});

describe('Phase 04J — Stage C: JSON and encoding', () => {
  it('rejects an empty body', async () => {
    const result = await guard([], 64);
    expect(rejectionOf(result)).toMatchObject({
      code: 'INVALID_REQUEST',
      status: 400,
      reason: 'body_empty',
    });
  });

  it('rejects a missing stream as an empty body', async () => {
    const result = await guardStaffWriteRequest(
      { method: 'POST', headers: writeHeaders(), body: null },
      { config: testConfig(), ipLimiter: allowingLimiter().port },
    );
    expect(rejectionOf(result).reason).toBe('body_empty');
  });

  it.each(['not json', '{"a":', '{"a":1,}', "{'a':1}", 'undefned'])(
    'rejects the malformed JSON %j',
    async (text) => {
      const result = await guard([text], 64);
      expect(rejectionOf(result)).toMatchObject({
        code: 'INVALID_REQUEST',
        status: 400,
        reason: 'body_malformed_json',
      });
    },
  );

  it('rejects invalid UTF-8 rather than replacing bytes', async () => {
    const invalid = new Uint8Array([0x7b, 0x22, 0x61, 0x22, 0x3a, 0x22, 0xff, 0x22, 0x7d]);
    const result = await guard([invalid], 64);
    expect(rejectionOf(result)).toMatchObject({ reason: 'body_encoding', status: 400 });
  });

  it('rejects a truncated multi-byte sequence', async () => {
    const bytes = encoder.encode('{"a":"বাংলা"}');
    const truncated = bytes.slice(0, bytes.byteLength - 1);
    expect(parseBoundedJson(truncated).ok).toBe(false);
  });

  it('reports an unreadable stream as a 400, not a 500', async () => {
    const stream = new ReadableStream<Uint8Array>({
      pull() {
        throw new Error('connection reset by peer');
      },
    });

    const result = await guardStaffWriteRequest(
      { method: 'POST', headers: writeHeaders(), body: stream },
      { config: testConfig(), ipLimiter: allowingLimiter().port },
    );

    const rejection = rejectionOf(result);
    expect(rejection).toMatchObject({ code: 'INVALID_REQUEST', status: 400 });
    expect(rejection.message).not.toMatch(/connection reset/);
  });
});

describe('Phase 04J — Stage C: ceiling configuration fails closed', () => {
  it.each([0, -1, 1.5, Number.NaN, Number.POSITIVE_INFINITY, 2 ** 60])(
    'refuses the unusable ceiling %j with 503, without reading the body',
    async (maxBodyBytes) => {
      // An untouchable body: an unusable ceiling must be refused WITHOUT any
      // attempt to read the payload.
      const result = await guardStaffWriteRequest(requestWithUntouchableBody(), {
        config: testConfig({ maxBodyBytes }),
        ipLimiter: allowingLimiter().port,
      });

      expect(rejectionOf(result)).toMatchObject({
        code: 'SERVICE_UNAVAILABLE',
        status: 503,
        reason: 'body_ceiling_unavailable',
      });
    },
  );

  it('readBoundedBody refuses an unusable ceiling directly', async () => {
    expect(await readBoundedBody(null, 0)).toEqual({
      ok: false,
      reason: 'ceiling_unavailable',
    });
    expect(await readBoundedBody(null, Number.NaN)).toEqual({
      ok: false,
      reason: 'ceiling_unavailable',
    });
  });
});

describe('Phase 04J — Stage C: standalone functions', () => {
  it('readAndParseJsonBody returns the parsed value', async () => {
    const tracked = trackedBody(['{"ok":', 'true}']);
    expect(await readAndParseJsonBody(tracked.stream, 64)).toEqual({
      ok: true,
      value: { ok: true },
    });
  });

  it('parseBoundedJson reports an empty buffer', () => {
    expect(parseBoundedJson(new Uint8Array(0))).toEqual({ ok: false, reason: 'empty' });
  });
});
