/**
 * Phase 04J — server-only enforcement for the write transport.
 *
 * The guard reads request bodies and consults a server-side limiter; the
 * composition root reads server environment variables. Neither may ever be
 * bundled into a Client Component. This file does NOT mock `server-only`, so the
 * import must throw in the jsdom (non-`react-server`) graph.
 */

import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

const REPO_ROOT = process.cwd();

const SERVER_ONLY_MODULES = [
  'server/questions/write-api/guard.ts',
  'server/questions/write-api/dependencies.ts',
  'server/shared/postgres-rate-limit-cleanup.ts',
];

function collectFiles(relativeDir: string): string[] {
  const absoluteDir = join(REPO_ROOT, relativeDir);
  let entries: string[];
  try {
    entries = readdirSync(absoluteDir);
  } catch {
    return [];
  }
  const files: string[] = [];
  for (const entry of entries) {
    const rel = join(relativeDir, entry);
    const full = join(REPO_ROOT, rel);
    if (statSync(full).isDirectory()) {
      files.push(...collectFiles(rel));
    } else if (/\.(ts|tsx|js|jsx|mjs|cjs)$/.test(entry)) {
      files.push(rel);
    }
  }
  return files;
}

describe('Phase 04J — write transport server-only protection', () => {
  it.each(SERVER_ONLY_MODULES)("%s begins with `import 'server-only'`", (relativePath) => {
    const source = readFileSync(join(REPO_ROOT, relativePath), 'utf8');
    expect(source.startsWith("import 'server-only';")).toBe(true);
  });

  it('the guard cannot be imported outside a react-server environment', async () => {
    await expect(import('@/server/questions/write-api/guard')).rejects.toThrow(
      /cannot be imported from a Client Component module/i,
    );
  });

  it('the composition root cannot be imported outside a react-server environment', async () => {
    await expect(import('@/server/questions/write-api/dependencies')).rejects.toThrow(
      /cannot be imported from a Client Component module/i,
    );
  });

  it('the server-only rate-limit cleanup wrapper cannot be imported outside a react-server environment', async () => {
    await expect(import('@/server/shared/postgres-rate-limit-cleanup')).rejects.toThrow(
      /cannot be imported from a Client Component module/i,
    );
  });

  it('no client or app module imports cleanup workers or exposes a cleanup route', () => {
    const files = [...collectFiles('app'), ...collectFiles('components'), ...collectFiles('lib')];
    for (const rel of files) {
      const source = readFileSync(join(REPO_ROOT, rel), 'utf8');
      expect(source).not.toMatch(/rate-limit-cleanup|cleanup-rate-limits/);
    }
  });
});
