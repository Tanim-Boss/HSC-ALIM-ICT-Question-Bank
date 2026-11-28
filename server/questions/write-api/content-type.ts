/**
 * Strict `Content-Type` validation for staff write requests (Phase 04J, SW-7).
 *
 * THE CONTRACT
 * ------------
 *   · exactly the media type `application/json` (case-insensitive, as RFC 9110
 *     requires for type and subtype);
 *   · optionally ONE parameter, `charset=utf-8` (name and value
 *     case-insensitive; `utf-8` only — no other charset, because JSON's only
 *     interoperable encoding is UTF-8);
 *   · no media-type suffix (`application/ld+json`,
 *     `application/json-patch+json`), no other parameter, no duplicate
 *     parameter, no duplicate header, no malformed value.
 *
 * WHY THIS IS NOT STRING EQUALITY
 * -------------------------------
 * The earlier decision package recorded the defect explicitly: comparing the raw
 * header to `"application/json"` either rejects the charset form or accepts it by
 * string matching that a second parameter can ride along with. Parsing the value
 * into a media type plus parameters and then accepting exactly one known
 * parameter is the only version that states what it accepts.
 *
 * DUPLICATE HEADERS
 * -----------------
 * Node folds repeated headers into one comma-joined value before a Route Handler
 * sees them. A `Content-Type` value can never legitimately contain a comma
 * (quoted parameter values could, but every parameter other than `charset=utf-8`
 * is rejected), so a comma is treated as header multiplicity and refused rather
 * than parsed into a "first" value.
 *
 * Pure and dependency-free, so every branch is unit-tested directly.
 */

/** Why a `Content-Type` value was rejected. Server-side only; never serialized. */
export type ContentTypeRejection =
  'missing' | 'duplicate' | 'malformed' | 'media_type' | 'parameter';

export type ContentTypeResult =
  { readonly ok: true } | { readonly ok: false; readonly reason: ContentTypeRejection };

/** RFC 9110 token characters — enough for `application/json` and no more. */
const MEDIA_TYPE_PATTERN = /^[a-z0-9!#$&^_.+-]+\/[a-z0-9!#$&^_.+-]+$/;

const ACCEPTED_MEDIA_TYPE = 'application/json';
const ACCEPTED_PARAMETER = 'charset';
const ACCEPTED_CHARSET = 'utf-8';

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
  const parameterValue = parameter
    .slice(separator + 1)
    .trim()
    .toLowerCase();

  // A quoted value (`charset="utf-8"`) is deliberately not accepted: the
  // approved contract names one parameter form, and accepting several spellings
  // widens what a caller may send for no benefit.
  if (name !== ACCEPTED_PARAMETER) return { ok: false, reason: 'parameter' };
  if (parameterValue !== ACCEPTED_CHARSET) return { ok: false, reason: 'parameter' };

  return { ok: true };
}
