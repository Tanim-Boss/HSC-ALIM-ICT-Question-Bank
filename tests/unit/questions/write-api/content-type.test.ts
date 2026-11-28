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
    'application/json; charset="utf-8"',
    'application/json;charset="UTF-8"',
    'Application/JSON; Charset = "Utf-8"',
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

/**
 * Phase 04J B2 / SW-7 — a quoted `charset` is a legal RFC 9110 parameter form.
 *
 * The correction under test: the header is PARSED (media type + one known
 * parameter, quoted-string unquoted first), never compared by string equality,
 * so `charset="utf-8"` is accepted while malformed quoting stays malformed.
 */
describe('Phase 04J B2 — charset quoting', () => {
  it.each([
    ['bare media type', 'application/json'],
    ['unquoted parameter', 'application/json; charset=utf-8'],
    ['quoted parameter', 'application/json; charset="utf-8"'],
    ['quoted, no space', 'application/json;charset="utf-8"'],
    ['quoted, upper media type', 'Application/Json; charset="UTF-8"'],
    ['quoted, upper parameter name', 'application/json; CHARSET="utf-8"'],
    ['quoted, mixed every case', 'ApPlIcAtIoN/JsOn; cHaRsEt="UtF-8"'],
  ])('accepts %s', (_label, value) => {
    expect(parseJsonContentType(value)).toEqual({ ok: true });
  });

  it.each([
    ['one-sided closing quote', 'application/json; charset=utf-8"'],
    ['one-sided opening quote', 'application/json; charset="utf-8'],
    ['empty quoted value', 'application/json; charset=""'],
    ['embedded quote', 'application/json; charset="ut"f-8"'],
    ['backslash escape', 'application/json; charset="utf-8\\"'],
    ['embedded equals', 'application/json; charset="utf-8=x"'],
    ['internal whitespace', 'application/json; charset="utf 8"'],
  ])('rejects the malformed quoting %s', (_label, value) => {
    expect(parseJsonContentType(value)).toEqual({ ok: false, reason: 'malformed' });
  });

  it('still rejects a quoted value that is not utf-8', () => {
    expect(parseJsonContentType('application/json; charset="utf-16"')).toEqual({
      ok: false,
      reason: 'parameter',
    });
  });

  it('still rejects a duplicate charset parameter, quoted or not', () => {
    expect(parseJsonContentType('application/json; charset="utf-8"; charset="utf-8"')).toEqual({
      ok: false,
      reason: 'parameter',
    });
  });

  it('still rejects a second, unknown parameter after a quoted charset', () => {
    expect(parseJsonContentType('application/json; charset="utf-8"; boundary=x')).toEqual({
      ok: false,
      reason: 'parameter',
    });
  });

  it('quotes do not permit a comma-joined duplicate header', () => {
    expect(
      parseJsonContentType('application/json; charset="utf-8", application/json; charset=utf-8'),
    ).toEqual({ ok: false, reason: 'duplicate' });
  });
});
