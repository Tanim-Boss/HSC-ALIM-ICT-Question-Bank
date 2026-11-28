/**
 * Phase 04J — strict JSON Content-Type parsing (SW-7).
 *
 * The approved contract is exact: the media type must be `application/json`
 * (type/subtype case-insensitive) with at most one parameter, `charset=utf-8`.
 * No suffix media type, no other parameter, no duplicate parameter and no folded
 * duplicate header may pass.
 */

import { describe, expect, it } from 'vitest';

import { parseJsonContentType } from '@/server/questions/write-api/content-type';

describe('Phase 04J — Content-Type: accepted forms', () => {
  it.each([
    'application/json',
    'Application/JSON',
    'APPLICATION/JSON',
    ' application/json ',
    'application/json; charset=utf-8',
    'application/json;charset=utf-8',
    'application/json ; charset = utf-8',
    'application/json; charset=UTF-8',
    'Application/Json; Charset=Utf-8',
  ])('accepts %j', (value) => {
    expect(parseJsonContentType(value)).toEqual({ ok: true });
  });
});

describe('Phase 04J — Content-Type: rejected forms', () => {
  it('rejects a missing header', () => {
    expect(parseJsonContentType(null)).toEqual({ ok: false, reason: 'missing' });
  });

  it('rejects a blank value as malformed', () => {
    expect(parseJsonContentType('   ')).toEqual({ ok: false, reason: 'malformed' });
  });

  it('rejects a folded duplicate header rather than parsing the first value', () => {
    expect(parseJsonContentType('application/json, application/json')).toEqual({
      ok: false,
      reason: 'duplicate',
    });
    expect(parseJsonContentType('application/json, text/plain')).toEqual({
      ok: false,
      reason: 'duplicate',
    });
  });

  it.each([
    ['text/plain', 'media_type'],
    ['application/ld+json', 'media_type'],
    ['application/json-patch+json', 'media_type'],
    ['application/vnd.api+json', 'media_type'],
    ['multipart/form-data', 'media_type'],
    ['application/x-www-form-urlencoded', 'media_type'],
  ] as const)('rejects the media type %j', (value, reason) => {
    expect(parseJsonContentType(value)).toEqual({ ok: false, reason });
  });

  it.each([
    ['application/json; charset=iso-8859-1', 'parameter'],
    ['application/json; charset=utf-16', 'parameter'],
    ['application/json; charset="utf-8"', 'parameter'],
    ['application/json; boundary=x', 'parameter'],
    ['application/json; profile="x"', 'parameter'],
    ['application/json; charset=utf-8; boundary=x', 'parameter'],
    ['application/json; charset=utf-8; charset=utf-8', 'parameter'],
  ] as const)('rejects the unsupported parameter form %j', (value, reason) => {
    expect(parseJsonContentType(value)).toEqual({ ok: false, reason });
  });

  it.each([
    'json',
    'application',
    'application/',
    '/json',
    'application/json;',
    'application/json; charset',
    'application/json; =utf-8',
    'application json',
    'application/json; charset=utf-8=x',
  ])('rejects the malformed value %j', (value) => {
    const result = parseJsonContentType(value);
    expect(result.ok).toBe(false);
  });

  it('never treats a comma as a parameter separator', () => {
    // A quoted parameter value containing a comma would be the only legal use;
    // every parameter other than charset is refused, so a comma is multiplicity.
    expect(parseJsonContentType('application/json; foo="a,b"')).toEqual({
      ok: false,
      reason: 'duplicate',
    });
  });
});
