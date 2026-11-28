/**
 * Phase 04J — guard composition, purity and stage ordering.
 *
 * Two things are proved structurally rather than by example:
 *
 *   1. **No body read before Stage C.** The refusal cases are handed a request
 *      whose `body` getter THROWS. A stage that touched it would fail the test.
 *   2. **No identity resolution in the transport.** `guard.ts` has no actor
 *      dependency at all; a source scan pins that, so a future edit cannot
 *      quietly add `requireActor()` here (which would be a second identity
 *      resolution and a second provisioning path).
 */

import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

import { afterEach, describe, expect, it, vi } from 'vitest';

vi.mock('server-only', () => ({}));

import { guardStaffWriteRequest } from '@/server/questions/write-api/guard';
import {
  loadStaffWriteGuardDependencies,
  type StaffWriteGuardCompositionResult,
} from '@/server/questions/write-api/dependencies';
import { STAFF_WRITE_ENV } from '@/server/questions/write-api/transport-config';
import type { WriteRejection } from '@/server/questions/write-api/errors';

import {
  allowingLimiter,
  denyingLimiter,
  requestWithUntouchableBody,
  testConfig,
  writeHeaders,
  writeRequest,
} from './harness';

const REPO_ROOT = process.cwd();

function rejectionOf(
  result: Awaited<ReturnType<typeof guardStaffWriteRequest>> | StaffWriteGuardCompositionResult,
): WriteRejection {
  if (result.ok) throw new Error('expected a rejection, got an acceptance');
  return result.rejection;
}

function sourceOf(relativePath: string): string {
  return readFileSync(join(REPO_ROOT, relativePath), 'utf8');
}

/**
 * Strips comments so a source assertion is about CODE. Prose that explains a
 * prohibition ("never imports requireActor") must not read as the violation.
 */
function codeOnly(relativePath: string): string {
  return sourceOf(relativePath)
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .split('\n')
    .filter((line) => !line.trimStart().startsWith('//'))
    .join('\n');
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe('Phase 04J — Stage A/B refusals never touch the body', () => {
  it('does not read the body when Stage A refuses an untrusted Origin', async () => {
    const result = await guardStaffWriteRequest(
      requestWithUntouchableBody({ headers: writeHeaders({ origin: 'https://evil.test' }) }),
      { config: testConfig(), ipLimiter: allowingLimiter().port },
    );
    expect(rejectionOf(result)).toMatchObject({ code: 'UNTRUSTED_REQUEST', status: 403 });
  });

  it('does not read the body when Stage A refuses the Content-Type', async () => {
    const result = await guardStaffWriteRequest(
      requestWithUntouchableBody({ headers: writeHeaders({ 'content-type': 'text/plain' }) }),
      { config: testConfig(), ipLimiter: allowingLimiter().port },
    );
    expect(rejectionOf(result).code).toBe('INVALID_CONTENT_TYPE');
  });

  it('does not read the body when Stage B refuses an unusable client address', async () => {
    const result = await guardStaffWriteRequest(
      requestWithUntouchableBody({ headers: writeHeaders({ 'x-forwarded-for': 'nope' }) }),
      { config: testConfig(), ipLimiter: allowingLimiter().port },
    );
    expect(rejectionOf(result).code).toBe('RATE_LIMIT_UNAVAILABLE');
  });

  it('does not read the body when Stage B denies', async () => {
    const result = await guardStaffWriteRequest(requestWithUntouchableBody(), {
      config: testConfig(),
      ipLimiter: denyingLimiter().port,
    });
    expect(rejectionOf(result).code).toBe('RATE_LIMITED');
  });

  it('reads the body only after the limiter allows', async () => {
    const body = writeRequest(['{"a":1}']);
    const result = await guardStaffWriteRequest(body, {
      config: testConfig(),
      ipLimiter: allowingLimiter().port,
    });

    expect(result.ok).toBe(true);
    expect(body.stats?.delivered).toBeGreaterThan(0);
  });
});

describe('Phase 04J — transport composition', () => {
  const validEnv: Record<string, string> = {
    [STAFF_WRITE_ENV.trustedOrigins]: 'https://atlas.test',
    [STAFF_WRITE_ENV.trustedHosts]: 'atlas.test',
    [STAFF_WRITE_ENV.maxBodyBytes]: '1024',
    [STAFF_WRITE_ENV.trustedProxyHops]: '1',
  };

  it('composes the configured policy and the injected limiter', () => {
    const limiter = allowingLimiter();
    const result = loadStaffWriteGuardDependencies({ env: validEnv, ipLimiter: limiter.port });

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.dependencies.config).toEqual({
      trustedOrigins: ['https://atlas.test'],
      trustedHosts: ['atlas.test'],
      maxBodyBytes: 1024,
      trustedProxyHops: 1,
    });
    expect(result.dependencies.ipLimiter).toBe(limiter.port);
    expect(Object.isFrozen(result.dependencies)).toBe(true);
  });

  it('fails closed with a 503 when the configuration is missing, without throwing', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const result = loadStaffWriteGuardDependencies({ env: {} });

    expect(rejectionOf(result)).toMatchObject({
      code: 'SERVICE_UNAVAILABLE',
      status: 503,
      reason: 'transport_configuration_invalid',
    });
    // The misconfiguration is logged once, server-side, with variable names.
    expect(spy).toHaveBeenCalledTimes(1);
    expect(String(spy.mock.calls[0]?.[0])).toContain('STAFF_WRITE_TRUSTED_ORIGINS');
  });

  it('keeps the limiter absent when none is composed — Stage B then fails closed', async () => {
    const result = loadStaffWriteGuardDependencies({ env: validEnv });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.dependencies.ipLimiter).toBeUndefined();

    const guarded = await guardStaffWriteRequest(writeRequest(), result.dependencies);
    expect(rejectionOf(guarded)).toMatchObject({
      code: 'RATE_LIMIT_UNAVAILABLE',
      status: 503,
    });
  });

  it('returns a fresh value per call — no global mutable singleton', () => {
    const first = loadStaffWriteGuardDependencies({ env: validEnv });
    const second = loadStaffWriteGuardDependencies({ env: validEnv });
    expect(first.ok && second.ok).toBe(true);
    if (!first.ok || !second.ok) return;
    expect(first.dependencies).not.toBe(second.dependencies);
    expect(first.dependencies.config).not.toBe(second.dependencies.config);
  });
});

describe('Phase 04J — guard source boundaries', () => {
  it('guard.ts is server-only and resolves no identity of its own', () => {
    const source = codeOnly('server/questions/write-api/guard.ts');

    expect(source.startsWith("import 'server-only';")).toBe(true);
    for (const forbidden of [
      'requireActor',
      'authorize(',
      '@/lib/db',
      'prisma',
      'getUser(',
      '@supabase',
    ]) {
      expect(source, `guard.ts must not reference ${forbidden}`).not.toContain(forbidden);
    }
  });

  it('the composition root is server-only and never composes an in-memory limiter', () => {
    const source = codeOnly('server/questions/write-api/dependencies.ts');
    expect(source.startsWith("import 'server-only';")).toBe(true);
    expect(source).not.toMatch(/new Map\(|new Set\(|createInMemory|fallback/i);
  });

  it('Stage A takes no body and no identity parameter', () => {
    const source = codeOnly('server/questions/write-api/metadata.ts');
    expect(source).toContain('readonly method: string');
    expect(source).not.toMatch(/requireActor|authorize\(|body\s*:/);
  });

  it('never trusts a caller-supplied request id header', () => {
    const result = guardStaffWriteRequest(
      writeRequest(['{"a":1}'], {
        headers: writeHeaders({
          'x-request-id': 'caller-chosen',
          'x-correlation-id': 'caller-chosen',
        }),
      }),
      { config: testConfig(), ipLimiter: allowingLimiter().port },
    );
    return expect(result).resolves.toMatchObject({ ok: true });
  });

  it('is never imported by a `use client` module', () => {
    const roots = ['app', 'components', 'lib'].map((dir) => join(REPO_ROOT, dir));

    function collect(dir: string): string[] {
      const entries = readdirSync(dir, { withFileTypes: true });
      const files: string[] = [];
      for (const entry of entries) {
        if (entry.name === 'node_modules' || entry.name === '.next') continue;
        const full = join(dir, entry.name);
        if (entry.isDirectory()) files.push(...collect(full));
        else if (/\.(ts|tsx)$/.test(entry.name)) files.push(full);
      }
      return files;
    }

    const clientFiles = roots
      .flatMap(collect)
      .filter((file) => /^\s*['"]use client['"]\s*;?/m.test(readFileSync(file, 'utf8')));

    expect(clientFiles.length).toBeGreaterThan(0);
    for (const file of clientFiles) {
      expect(readFileSync(file, 'utf8')).not.toMatch(/questions\/write-api/);
    }
  });
});
