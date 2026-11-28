/**
 * Stage C — bounded body reading and JSON parsing (Phase 04J, SW-7).
 *
 * ONE JOB: consume at most the configured number of bytes, then parse.
 *
 *   · It does NOT validate a schema. Required fields, UUIDs, enums, content
 *     profiles and every other business rule stay in the domain service (Stage
 *     F), after identity and authorization.
 *   · It does NOT trust `Content-Length`. A declared length is a claim; the
 *     counter here is the measurement. A body that lies about being small is
 *     refused at the byte where it crosses the ceiling, not after it is fully
 *     buffered.
 *   · It does NOT buffer the whole body first. Chunks are counted as they
 *     arrive; the reader is cancelled on the first chunk that makes the total
 *     exceed the ceiling, and the partial buffer is dropped. `413` therefore
 *     costs the attacker at most one chunk past the limit.
 *
 * THE BOUNDARY IS INCLUSIVE (fixed implementation convention, §4.2):
 *
 *   bodyBytes <= configuredLimit   → accepted
 *   bodyBytes  > configuredLimit   → rejected with 413, stream cancelled
 *
 * The VALUE of `configuredLimit` is owner-supplied configuration. It has no
 * default here: a missing or invalid ceiling is `ceiling_unavailable`, which the
 * transport projects as a fail-closed 503 rather than guessing a number.
 *
 * JSON is parsed only after a successful bounded read. Invalid UTF-8 and invalid
 * syntax are refused as 400; the body's decoded value is returned unvalidated.
 *
 * No `server-only`: the functions take a `ReadableStream` and a number, so they
 * are unit-testable without a request, a file or a database.
 */

export type BoundedBodyFailure = 'too_large' | 'unreadable' | 'ceiling_unavailable';

export type BoundedBodyResult =
  | { readonly ok: true; readonly bytes: Uint8Array }
  | { readonly ok: false; readonly reason: BoundedBodyFailure };

export type BoundedJsonFailure = 'empty' | 'encoding' | 'malformed';

export type BoundedJsonResult =
  | { readonly ok: true; readonly value: unknown }
  | { readonly ok: false; readonly reason: BoundedJsonFailure };

/**
 * A ceiling is usable only when it is a positive whole number of bytes.
 *
 * Exported so the guard can refuse an unusable configuration BEFORE it touches
 * the request body at all: reading the body to discover that the ceiling is
 * missing would defeat the point of the ceiling.
 */
export function isUsableBodyCeiling(maxBytes: number): boolean {
  return Number.isSafeInteger(maxBytes) && maxBytes > 0;
}

/** Best-effort cancellation; a stream that cannot be cancelled is still refused. */
async function cancelQuietly(reader: ReadableStreamDefaultReader<Uint8Array>): Promise<void> {
  try {
    await reader.cancel();
  } catch {
    // The outcome (413) does not depend on the cancellation succeeding.
  }
}

/**
 * Reads at most `maxBytes` from `body`.
 *
 * `null` (no body) is an empty body, not an error at this layer: the JSON step
 * refuses it as `empty`, because an empty document is not valid JSON.
 */
export async function readBoundedBody(
  body: ReadableStream<Uint8Array> | null,
  maxBytes: number,
): Promise<BoundedBodyResult> {
  if (!isUsableBodyCeiling(maxBytes)) return { ok: false, reason: 'ceiling_unavailable' };
  if (body === null) return { ok: true, bytes: new Uint8Array(0) };

  let reader: ReadableStreamDefaultReader<Uint8Array>;
  try {
    reader = body.getReader();
  } catch {
    return { ok: false, reason: 'unreadable' };
  }

  const chunks: Uint8Array[] = [];
  let total = 0;

  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      // Cross-realm safe: a `Uint8Array` created by a different realm (the
      // undici stream implementation, a test environment, a worker) is still a
      // valid byte chunk, and `instanceof` alone would reject it.
      if (Object.prototype.toString.call(value) !== '[object Uint8Array]') {
        await cancelQuietly(reader);
        return { ok: false, reason: 'unreadable' };
      }
      total += value.byteLength;
      if (total > maxBytes) {
        // Abort immediately: the point of the ceiling is to NOT consume the
        // rest of an arbitrarily large body.
        chunks.length = 0;
        await cancelQuietly(reader);
        return { ok: false, reason: 'too_large' };
      }
      chunks.push(value);
    }
  } catch {
    await cancelQuietly(reader);
    return { ok: false, reason: 'unreadable' };
  } finally {
    try {
      reader.releaseLock();
    } catch {
      // Already released or the stream is locked elsewhere; nothing to do.
    }
  }

  const bytes = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return { ok: true, bytes };
}

/**
 * Parses a bounded buffer as UTF-8 JSON.
 *
 * A fatal decoder is used deliberately: silently replacing invalid bytes would
 * let two different byte strings decode to the same document.
 */
export function parseBoundedJson(bytes: Uint8Array): BoundedJsonResult {
  if (bytes.byteLength === 0) return { ok: false, reason: 'empty' };

  let text: string;
  try {
    text = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  } catch {
    return { ok: false, reason: 'encoding' };
  }

  try {
    return { ok: true, value: JSON.parse(text) as unknown };
  } catch {
    return { ok: false, reason: 'malformed' };
  }
}

/** The Stage C pipeline: bounded read, then parse. */
export async function readAndParseJsonBody(
  body: ReadableStream<Uint8Array> | null,
  maxBytes: number,
): Promise<
  | { readonly ok: true; readonly value: unknown }
  | {
      readonly ok: false;
      readonly reason: BoundedBodyFailure | BoundedJsonFailure;
    }
> {
  const bounded = await readBoundedBody(body, maxBytes);
  if (!bounded.ok) return bounded;
  return parseBoundedJson(bounded.bytes);
}
