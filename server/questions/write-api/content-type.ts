/**
 * Strict `Content-Type` validation for staff write requests (Phase 04J, SW-7).
 *
 * THE CONTRACT
 * ------------
 *   · exactly the media type `application/json` (case-insensitive, as RFC 9110
 *     requires for type and subtype);
 *   · optionally ONE parameter, `charset=utf-8`, **quoted or unquoted** — both
 *     `charset=utf-8` and `charset="utf-8"` are RFC 9110 parameter forms and
 *     both are accepted (name and value case-insensitive). `utf-8` only: JSON's
 *     only interoperable encoding is UTF-8;
 *   · no media-type suffix (`application/ld+json`,
 *     `application/json-patch+json`), no other parameter, no duplicate
 *     parameter, no duplicate header, no malformed or unbalanced quoting, and no
 *     empty parameter value.
 *
 * WHY THIS IS NOT STRING EQUALITY
 * -------------------------------
 * The earlier decision package recorded the defect explicitly: comparing the raw
 * header to `"application/json"` either rejects the charset form or accepts it by
 * string matching that a second parameter can ride along with. Parsing the value
 * into a media type plus parameters and then accepting exactly one known
 * parameter is the only version that states what it accepts.
 *
 * QUOTED PARAMETER VALUES
 * -----------------------
 * A quoted-string is unquoted first and then validated exactly like the token
 * form: only `utf-8`, only `charset`. Quoting is not a way to smuggle a second
 * value, a backslash escape, an extra `=` or an empty value — each of those is
 * refused, and the raw header is never compared by string equality.
 *
 * DUPLICATE HEADERS
 * -----------------
 * Node folds repeated headers into one comma-joined value before a Route Handler
 * sees them. A `Content-Type` value can never legitimately contain a comma
 * outside a quoted-string, and only one parameter is ever accepted, so a comma
 * is treated as header multiplicity and refused rather than parsed into a
 * "first" value.
 *
 * Pure and dependency-free, so every branch is unit-tested directly.
 */

/** Why a `Content-Type` value was rejected. Server-side only; never serialized. */
export type ContentTypeRejection =
  'missing' | 'duplicate' | 'malformed' | 'media_type' | 'parameter';

export type ContentTypeResult =
  { readonly ok: true } | { readonly ok: false; readonly reason: ContentTypeRejection };

const MEDIA_TYPE_PATTERN = /^[a-z0-9!#$&^_.+-]+\/[a-z0-9!#$&^_.+-]+$/;
const PARAMETER_NAME_PATTERN = /^[a-z0-9!#$&^_.+-]+$/;

const ACCEPTED_MEDIA_TYPE = 'application/json';
const ACCEPTED_PARAMETER = 'charset';
const ACCEPTED_CHARSET = 'utf-8';

/**
 * Accepts a token form (`utf-8`) or exactly one surrounding pair of double
 * quotes (`"utf-8"`). Returns the UNQUOTED, lowercased value.
 *
 * Rejected as malformed: unbalanced quotes, quotes only on one side, an empty
 * value, an empty quoted value, a backslash escape, an embedded quote, an
 * embedded `=` and internal whitespace. Those are not alternative spellings of
 * `utf-8`; they are malformed parameters.
 */
function parseParameterValue(
  raw: string,
):
  | { readonly ok: true; readonly value: string }
  | { readonly ok: false; readonly reason: ContentTypeRejection } {
  if (raw === '') return { ok: false, reason: 'malformed' };

  let value = raw;

  if (value.startsWith('"') || value.endsWith('"')) {
    if (value.length < 2 || !value.startsWith('"') || !value.endsWith('"')) {
      return { ok: false, reason: 'malformed' };
    }
    const inner = value.slice(1, -1);
    if (inner === '') return { ok: false, reason: 'malformed' };
    if (inner.includes('"') || inner.includes('\\') || inner.includes('=')) {
      return { ok: false, reason: 'malformed' };
    }
    value = inner;
  }

  if (/[\s;]/.test(value)) return { ok: false, reason: 'malformed' };

  return { ok: true, value: value.toLowerCase() };
}

/**
 * Validates one raw `Content-Type` header value.
 *
 * Returns a discriminated result rather than throwing: the transport guard turns
 * every rejection into the same `415`, and the reason exists for tests and
 * server-side diagnosis.
 */
export function parseJsonContentType(value: string | null): ContentTypeResult {
  if (value === null) return { ok: false, reason: 'missing' };

  const raw = value.trim();
  if (raw === '') return { ok: false, reason: 'malformed' };

  // Folded duplicates: `application/json, application/json`.
  if (raw.includes(',')) return { ok: false, reason: 'duplicate' };

  const [rawMediaType, ...rawParameters] = raw.split(';');
  const mediaType = (rawMediaType ?? '').trim().toLowerCase();

  if (!MEDIA_TYPE_PATTERN.test(mediaType)) return { ok: false, reason: 'malformed' };
  if (mediaType !== ACCEPTED_MEDIA_TYPE) return { ok: false, reason: 'media_type' };

  if (rawParameters.length === 0) return { ok: true };
  if (rawParameters.length > 1) return { ok: false, reason: 'parameter' };

  const parameter = (rawParameters[0] ?? '').trim();
  const separator = parameter.indexOf('=');
  if (separator <= 0) return { ok: false, reason: 'malformed' };

  const name = parameter.slice(0, separator).trim().toLowerCase();
  // A parameter name is an RFC 9110 token; whitespace or a quote inside it is
  // malformed rather than "an unknown parameter with a strange name".
  if (name === '' || !PARAMETER_NAME_PATTERN.test(name)) return { ok: false, reason: 'malformed' };

  const rawValue = parameter.slice(separator + 1).trim();
  const parsed = parseParameterValue(rawValue);
  if (!parsed.ok) return { ok: false, reason: parsed.reason };

  if (name !== ACCEPTED_PARAMETER) return { ok: false, reason: 'parameter' };
  if (parsed.value !== ACCEPTED_CHARSET) return { ok: false, reason: 'parameter' };

  return { ok: true };
}
