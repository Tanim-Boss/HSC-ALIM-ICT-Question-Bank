/**
 * Stage A — pure request-metadata validation for staff write requests (Phase 04J).
 *
 * WHAT THIS STAGE IS ALLOWED TO TOUCH
 * -----------------------------------
 * The HTTP method, the `Host` header, the `Origin` header, `Sec-Fetch-Site`, the
 * `Content-Type` header, the `Content-Encoding` header and the server-owned
 * configuration allowlists. Nothing else. In particular it does NOT:
 *
 *   · read the request body (not one byte — the body is not even a parameter);
 *   · resolve identity, touch a session, or provision a profile;
 *   · write to a database or increment a limiter counter;
 *   · consult the clock, the network, or a `Referer` fallback.
 *
 * That is why the signature takes a method string and a header accessor rather
 * than a `Request`: the type makes the forbidden operations impossible, and a
 * test can prove the body stream was never pulled by handing in a stream that
 * throws if touched.
 *
 * THE CHECKS, IN ORDER
 * --------------------
 *   1. method          POST / PATCH only                                   405 + Allow
 *   2. Host            exact match against the server allowlist             403 FORBIDDEN
 *   3. Origin          exact match; missing / `null` / malformed → reject   403 FORBIDDEN
 *   4. Sec-Fetch-Site  exactly `same-origin`; missing / other → reject      403 FORBIDDEN
 *   5. Content-Type    exactly `application/json` (+ optional charset)      415
 *   6. Content-Encoding absent or `identity`; anything else rejected        415
 *
 * ORDER MATTERS FOR DISCLOSURE, NOT FOR STRENGTH
 * ----------------------------------------------
 * A request that fails several checks is reported for the first one, so a
 * caller cannot use the response to learn about the later checks until the
 * earlier ones pass. The wire sees one generic `FORBIDDEN` / 403 for checks 2–4;
 * the specific reason stays server-side.

 * CONTENT-ENCODING
 * ----------------
 * Only an absent header or `identity` is accepted. Compressed bodies are refused
 * before a byte is read, because this deployment has no approved decompression
 * proxy: accepting `gzip` would mean either buffering an unbounded compressed
 * payload ahead of the byte ceiling or decoding data the server never agreed to
 * decode. No decompression support exists, and none is implied by this check.
 *
 * NO DERIVED EXPECTATIONS
 * -----------------------
 * `Host` is never used to compute the expected Origin, and `X-Forwarded-Host`
 * is never read at all. A request that supplies a trusted `Host` header and an
 * attacker-chosen `X-Forwarded-Host` is accepted only if its real `Host` and
 * `Origin` are trusted; the forwarded header is simply invisible here.
 *
 * Pure and dependency-free (it imports only the config type, the content-type
 * parser and the rejection constructor), so every branch is unit-tested directly.
 */

import type { StaffWriteTransportConfig } from './transport-config';
import { parseJsonContentType } from './content-type';
import {
  writeRejection,
  type WriteRejection,
  type StaffWriteMethod,
  type WriteRejectionReason,
} from './errors';

/** The header accessor this stage needs. `Headers` satisfies it structurally. */
export interface HeaderSource {
  get(name: string): string | null;
}

export interface WriteMetadataInput {
  readonly method: string;
  readonly headers: HeaderSource;
}

export type WriteMetadataResult =
  | { readonly ok: true; readonly method: StaffWriteMethod }
  | { readonly ok: false; readonly rejection: WriteRejection };

type SingleHeader =
  | { readonly state: 'present'; readonly value: string }
  | { readonly state: 'missing' }
  | { readonly state: 'ambiguous' };

/**
 * One header value, with multiplicity detected.
 *
 * A folded duplicate arrives as `"a, b"`. None of the headers this stage reads
 * can legitimately contain a comma — `Sec-Fetch-Site` is a single token, Host has
 * no commas, Origin is a serialized origin, and the only accepted Content-Type
 * parameter is `charset=utf-8` — so a comma means two headers were combined and
 * the request is refused rather than parsed into a "first" value.
 */
function readSingleHeader(headers: HeaderSource, name: string): SingleHeader {
  const raw = headers.get(name);
  if (raw === null) return { state: 'missing' };
  if (raw.includes(',')) return { state: 'ambiguous' };
  const value = raw.trim();
  if (value === '') return { state: 'missing' };
  return { state: 'present', value };
}

function reject(reason: WriteRejectionReason): WriteMetadataResult {
  return { ok: false, rejection: writeRejection(reason) };
}

/**
 * `Host` must be an exact (case-insensitive, port included) member of the
 * configured allowlist. A value that cannot be a host at all is distinguished
 * from a well-formed but untrusted one for diagnosis only; both are 403.
 */
function validateHost(
  headers: HeaderSource,
  config: StaffWriteTransportConfig,
): WriteRejectionReason | null {
  const host = readSingleHeader(headers, 'host');
  if (host.state === 'missing') return 'host_missing';
  if (host.state === 'ambiguous') return 'host_duplicate';

  const value = host.value.toLowerCase();
  if (value.includes('/') || value.includes('@') || /\s/.test(value)) return 'host_malformed';

  return config.trustedHosts.includes(value) ? null : 'host_untrusted';
}

/**
 * An origin is `scheme://host[:port]` with no path, query, fragment or
 * credentials. Anything else is malformed; a well-formed origin outside the
 * allowlist is untrusted. Both are 403, and neither is compared against a value
 * derived from `Host`.
 */
function isCanonicalOrigin(value: string): boolean {
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    return false;
  }
  if (url.protocol !== 'https:' && url.protocol !== 'http:') return false;
  if (url.username !== '' || url.password !== '') return false;
  if (url.pathname !== '/' || url.search !== '' || url.hash !== '') return false;
  return url.origin === value;
}

function validateOrigin(
  headers: HeaderSource,
  config: StaffWriteTransportConfig,
): WriteRejectionReason | null {
  const origin = readSingleHeader(headers, 'origin');
  if (origin.state === 'missing') return 'origin_missing';
  if (origin.state === 'ambiguous') return 'origin_duplicate';

  // The literal `null` origin (sandboxed iframe, `data:` document, cross-origin
  // redirect) is never trusted. There is no Referer fallback: a request without
  // a usable Origin is refused, not reinterpreted.
  if (origin.value.toLowerCase() === 'null') return 'origin_null';
  if (!isCanonicalOrigin(origin.value)) return 'origin_malformed';

  return config.trustedOrigins.includes(origin.value) ? null : 'origin_untrusted';
}

/**
 * Cookie-authenticated browser writes must be same-origin. `same-site` is not
 * enough (a sibling subdomain is a different origin), `cross-site` and `none`
 * are not enough, and a missing value is not "probably fine": non-browser
 * clients do not send it, and they have no cookie to protect with it.
 */
function validateSecFetchSite(headers: HeaderSource): WriteRejectionReason | null {
  const site = readSingleHeader(headers, 'sec-fetch-site');
  if (site.state === 'missing') return 'sec_fetch_site_missing';
  if (site.state === 'ambiguous') return 'sec_fetch_site_duplicate';
  return site.value.toLowerCase() === 'same-origin' ? null : 'sec_fetch_site_unsupported';
}

const CONTENT_TYPE_REASONS = {
  missing: 'content_type_missing',
  duplicate: 'content_type_duplicate',
  malformed: 'content_type_malformed',
  media_type: 'content_type_media_type',
  parameter: 'content_type_parameter',
} as const;

function validateContentType(headers: HeaderSource): WriteRejectionReason | null {
  const result = parseJsonContentType(headers.get('content-type'));
  return result.ok ? null : CONTENT_TYPE_REASONS[result.reason];
}

/**
 * `Content-Encoding` must be absent or exactly `identity` (case-insensitive).
 *
 * The raw value is inspected directly rather than through `readSingleHeader`,
 * because an EMPTY header is present-but-invalid, not absent: a proxy that sends
 * `Content-Encoding:` with no value has not asserted an identity encoding.
 * A folded duplicate (`identity, gzip`) is refused as multiplicity.
 */
function validateContentEncoding(headers: HeaderSource): WriteRejectionReason | null {
  const raw = headers.get('content-encoding');
  if (raw === null) return null;
  if (raw.includes(',')) return 'content_encoding_duplicate';

  const value = raw.trim().toLowerCase();
  return value === 'identity' ? null : 'content_encoding_unsupported';
}

/**
 * Stage A. Returns the accepted method or a pre-domain refusal. Performs no I/O
 * of any kind.
 */
export function validateStaffWriteMetadata(
  input: WriteMetadataInput,
  config: StaffWriteTransportConfig,
): WriteMetadataResult {
  // 1. Method. No write endpoint accepts anything but POST / PATCH; OPTIONS,
  //    HEAD and GET are refused here rather than reaching any later stage.
  if (input.method !== 'POST' && input.method !== 'PATCH') return reject('method_not_allowed');

  // 2. Host. Configured allowlist only — never derived from the request.
  const hostReason = validateHost(input.headers, config);
  if (hostReason !== null) return reject(hostReason);

  // 3. Origin. Missing / `null` / malformed are all refused; no Referer fallback.
  const originReason = validateOrigin(input.headers, config);
  if (originReason !== null) return reject(originReason);

  // 4. Sec-Fetch-Site. Exactly `same-origin`.
  const fetchSiteReason = validateSecFetchSite(input.headers);
  if (fetchSiteReason !== null) return reject(fetchSiteReason);

  // 5. Content-Type. Strict media type + one optional `charset=utf-8`.
  const contentTypeReason = validateContentType(input.headers);
  if (contentTypeReason !== null) return reject(contentTypeReason);

  // 6. Content-Encoding. Absent / `identity` only; no decompression exists.
  const contentEncodingReason = validateContentEncoding(input.headers);
  if (contentEncodingReason !== null) return reject(contentEncodingReason);

  return { ok: true, method: input.method };
}
