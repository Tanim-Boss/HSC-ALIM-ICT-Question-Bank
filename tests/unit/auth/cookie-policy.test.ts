/**
 * Phase 04J — the approved authentication cookie policy (SW-4).
 *
 * `Secure`, `HttpOnly`, `SameSite=Lax`, no `Domain`. The pinned `@supabase/ssr`
 * defaults are `httpOnly: false` with NO `secure` attribute, so the policy must be
 * passed explicitly by BOTH server-side clients; relying on library defaults is
 * the defect this test pins shut.
 */

import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

import { AUTH_COOKIE_POLICY, SUPABASE_AUTH_COOKIE_OPTIONS } from '@/lib/supabase/cookie-policy';

const REPO_ROOT = process.cwd();

function sourceOf(relativePath: string): string {
  return readFileSync(join(REPO_ROOT, relativePath), 'utf8');
}

/** Comments may NAME a prohibited thing; the assertion is about code. */
function codeOnly(relativePath: string): string {
  return sourceOf(relativePath)
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .split('\n')
    .filter((line) => !line.trimStart().startsWith('//'))
    .join('\n');
}

describe('Phase 04J — auth cookie policy', () => {
  it('is exactly Secure, HttpOnly, SameSite=Lax, path=/, with no Domain', () => {
    expect(AUTH_COOKIE_POLICY).toEqual({
      path: '/',
      secure: true,
      httpOnly: true,
      sameSite: 'lax',
    });
    expect(Object.keys(AUTH_COOKIE_POLICY).sort()).toEqual(
      ['httpOnly', 'path', 'sameSite', 'secure'].sort(),
    );
    expect(AUTH_COOKIE_POLICY).not.toHaveProperty('domain');
    expect(SUPABASE_AUTH_COOKIE_OPTIONS).toBe(AUTH_COOKIE_POLICY);
  });

  it('is frozen, so a call site cannot widen it at runtime', () => {
    expect(Object.isFrozen(AUTH_COOKIE_POLICY)).toBe(true);
  });

  it.each(['lib/supabase/server.ts', 'lib/supabase/proxy.ts'])(
    '%s passes the policy to createServerClient',
    (file) => {
      const source = sourceOf(file);
      expect(source).toContain('cookieOptions: SUPABASE_AUTH_COOKIE_OPTIONS');
      expect(source).toContain(
        "import { SUPABASE_AUTH_COOKIE_OPTIONS } from '@/lib/supabase/cookie-policy'",
      );
    },
  );

  it('does not introduce client-side authentication for staff routes', () => {
    const source = sourceOf('lib/supabase/cookie-policy.ts');
    expect(source).not.toMatch(/^\s*['"]use client['"]/m);
    expect(source).not.toContain('createBrowserClient');
  });

  it('keeps privileged credentials out of every browser-reachable module', () => {
    const roots = ['app', 'components', 'lib'];

    function collect(dir: string): string[] {
      const files: string[] = [];
      for (const entry of readdirSync(join(REPO_ROOT, dir), { withFileTypes: true })) {
        if (entry.name === 'node_modules' || entry.name === '.next' || entry.name === 'generated') {
          continue;
        }
        const relative = join(dir, entry.name);
        if (entry.isDirectory()) files.push(...collect(relative));
        else if (/\.(ts|tsx)$/.test(entry.name)) files.push(relative);
      }
      return files;
    }

    const clientFiles = roots
      .flatMap(collect)
      .filter((file) => /^\s*['"]use client['"]\s*;?/m.test(sourceOf(file)));

    expect(clientFiles.length).toBeGreaterThan(0);
    for (const file of clientFiles) {
      const source = codeOnly(file);
      expect(source, `${file} must not reference the service-role key`).not.toContain(
        'SUPABASE_SERVICE_ROLE_KEY',
      );
      expect(source, `${file} must not import the server Supabase client`).not.toMatch(
        /lib\/supabase\/server|cookie-policy/,
      );
    }
  });
});
