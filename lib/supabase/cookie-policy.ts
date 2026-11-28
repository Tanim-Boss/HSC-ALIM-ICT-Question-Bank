/**
 * The approved authentication cookie policy (Phase 04J, SW-4).
 *
 * THE POLICY
 * ----------
 *   · `Secure`      — never sent over a plaintext connection;
 *   · `HttpOnly`    — never readable from JavaScript, so an XSS cannot exfiltrate
 *                     the session token;
 *   · `SameSite=Lax`— not sent on cross-site subrequests, which is the second
 *                     line of defence behind the Origin / `Sec-Fetch-Site` checks;
 *   · no `Domain`   — a host-only cookie, not shared with sibling subdomains.
 *
 * `path: '/'` is the library default and is stated explicitly so the effective
 * policy is readable in one object rather than inferred from a dependency's
 * defaults.
 *
 * WHY IT IS EXPLICIT
 * ------------------
 * The pinned `@supabase/ssr@0.12.7` defaults are
 * `{ path: '/', sameSite: 'lax', httpOnly: false, maxAge: 400 days }` with NO
 * `secure` attribute (see the Phase 04I brief, Appendix B). Relying on those
 * defaults means the session cookie is JavaScript-readable and may travel over a
 * transport the application never asserted as TLS-only — not a defensible basis
 * for a write API whose forged action publishes an immutable answer key.
 *
 * WHAT IT DOES NOT DO
 * -------------------
 *   · It does not set `Domain`, so cookies stay host-only.
 *   · It does not change `maxAge`; session lifetime is an existing library
 *     behaviour and is not this phase's decision.
 *   · It does not touch hosted Supabase settings. This is application-side
 *     configuration only: it says what the app asks a browser to store, not what
 *     a hosted project enforces.
 *   · It does not introduce client-side authentication on staff routes. Staff
 *     routes authenticate server-side; `HttpOnly` makes the cookie unusable to
 *     browser code by design.
 *
 * Local development consequence, stated honestly: `Secure` means the session
 * cookie is only stored over HTTPS. A developer running plain-HTTP `next dev`
 * must use an HTTPS local origin (or the browser will drop the cookie), which is
 * the correct trade for a policy that must be identical in every environment.
 */

import type { CookieOptions } from '@supabase/ssr';

/** The single source of truth for auth cookie attributes. No `domain` key. */
export const AUTH_COOKIE_POLICY = Object.freeze({
  path: '/',
  secure: true,
  httpOnly: true,
  sameSite: 'lax',
} satisfies CookieOptions);

/** Alias used by the Supabase clients, so the call sites read as intent. */
export const SUPABASE_AUTH_COOKIE_OPTIONS: CookieOptions = AUTH_COOKIE_POLICY;
