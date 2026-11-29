/**
 * Phase 04J — server-only enforcement for the write transport.
 *
 * The guard reads request bodies and consults a server-side limiter; the
 * composition root reads server environment variables. Neither may ever be
 * bundled into a Client Component. This file does NOT mock `server-only`, so the
 * import must throw in the jsdom (non-`react-server`) graph.
 */

import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

const REPO_ROOT = process.cwd();

const SERVER_ONLY_MODULES = [
  'server/questions/write-api/guard.ts',
  'server/questions/write-api/dependencies.ts',
];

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
});
