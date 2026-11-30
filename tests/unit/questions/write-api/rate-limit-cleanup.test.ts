import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { PERSISTENT_RATE_LIMIT_ENV } from '@/server/shared/persistent-rate-limit-config';
import {
  CLEANUP_EXPIRED_RATE_LIMIT_COUNTERS_SQL,
  classifyRateLimitCleanupError,
  cleanupExpiredRateLimitCounters,
  runScheduledRateLimitCleanup,
  type RateLimitCleanupDatabaseClient,
} from '@/server/shared/rate-limit-cleanup';
import { runCleanupCli } from '@/scripts/db/cleanup-rate-limits';
import {
  CLEANUP_CLI_MIN_NODE_VERSION,
  checkCleanupNodeRuntime,
  isSupportedCleanupNodeVersion,
  parseCleanupNodeVersion,
  runCleanupLauncher,
} from '@/scripts/db/cleanup-rate-limits-cli.mjs';

const VALID_CLEANUP_ENV: Record<string, string> = {
  DATABASE_URL: 'postgresql://local:test-password-secret@localhost:5432/ict_atlas_test',
  [PERSISTENT_RATE_LIMIT_ENV.statementTimeoutMs]: '1500',
  [PERSISTENT_RATE_LIMIT_ENV.cleanupBatchSize]: '25',
};

interface FakeTxCapture {
  readonly queries: Array<{ sql: string; args: unknown[] }>;
  readonly options: Array<{ maxWait?: number; timeout?: number } | undefined>;
}

function createFakeDb(handler: (sql: string, args: unknown[]) => Promise<unknown> | unknown): {
  db: RateLimitCleanupDatabaseClient;
  capture: FakeTxCapture;
} {
  const capture: FakeTxCapture = { queries: [], options: [] };
  const db: RateLimitCleanupDatabaseClient = {
    async $transaction(fn, options) {
      capture.options.push(options);
      return fn({
        async $queryRawUnsafe<T = unknown>(sql: string, ...args: unknown[]) {
          capture.queries.push({ sql, args });
          if (sql.includes('set_config')) {
            return [] as unknown as T;
          }
          return (await handler(sql, args)) as T;
        },
      });
    },
  };
  return { db, capture };
}

describe('Phase 04R — scheduled rate-limit cleanup worker', () => {
  let consoleErrorSpy: ReturnType<typeof vi.spyOn>;
  let consoleLogSpy: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    consoleLogSpy = vi.spyOn(console, 'log').mockImplementation(() => undefined);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('uses an index-bounded, ordered, SKIP LOCKED cleanup query without returning key_hash', () => {
    expect(CLEANUP_EXPIRED_RATE_LIMIT_COUNTERS_SQL).toContain('clock_timestamp()');
    expect(CLEANUP_EXPIRED_RATE_LIMIT_COUNTERS_SQL).toContain('DELETE FROM rate_limit_counters');
    expect(CLEANUP_EXPIRED_RATE_LIMIT_COUNTERS_SQL).toContain(
      'WHERE window_end <= (SELECT now FROM db_clock)',
    );
    expect(CLEANUP_EXPIRED_RATE_LIMIT_COUNTERS_SQL).toContain('ORDER BY window_end');
    expect(CLEANUP_EXPIRED_RATE_LIMIT_COUNTERS_SQL).toContain('LIMIT $1::integer');
    expect(CLEANUP_EXPIRED_RATE_LIMIT_COUNTERS_SQL).toContain('FOR UPDATE SKIP LOCKED');
    expect(CLEANUP_EXPIRED_RATE_LIMIT_COUNTERS_SQL).toContain('RETURNING 1');
    expect(CLEANUP_EXPIRED_RATE_LIMIT_COUNTERS_SQL).toContain(
      'SELECT COUNT(*)::integer AS deleted_count',
    );
    expect(CLEANUP_EXPIRED_RATE_LIMIT_COUNTERS_SQL).not.toMatch(/key_hash/i);
  });

  it('fails closed on missing or invalid config without attempting a database connection', async () => {
    const createDb = vi.fn();

    const missing = await runScheduledRateLimitCleanup({ env: {}, createDb });
    expect(missing.ok).toBe(false);
    expect(missing.outcome).toBe('failed');
    if (!missing.ok) {
      expect(missing.errorCategory).toBe('configuration_invalid');
    }

    const malformed = await runScheduledRateLimitCleanup({
      env: {
        ...VALID_CLEANUP_ENV,
        [PERSISTENT_RATE_LIMIT_ENV.cleanupBatchSize]: '05',
      },
      createDb,
    });
    expect(malformed.ok).toBe(false);
    if (!malformed.ok) {
      expect(malformed.errorCategory).toBe('configuration_invalid');
    }

    const outOfRange = await runScheduledRateLimitCleanup({
      env: {
        ...VALID_CLEANUP_ENV,
        [PERSISTENT_RATE_LIMIT_ENV.statementTimeoutMs]: '5001',
      },
      createDb,
    });
    expect(outOfRange.ok).toBe(false);
    if (!outOfRange.ok) {
      expect(outOfRange.errorCategory).toBe('configuration_invalid');
    }

    expect(createDb).not.toHaveBeenCalled();
  });

  it('reports zero eligible expired rows as a truthful no-op success', async () => {
    const { db, capture } = createFakeDb(() => [{ deleted_count: 0 }]);

    const result = await runScheduledRateLimitCleanup({
      env: {
        DATABASE_URL: VALID_CLEANUP_ENV.DATABASE_URL,
        [PERSISTENT_RATE_LIMIT_ENV.statementTimeoutMs]: '1000',
        [PERSISTENT_RATE_LIMIT_ENV.cleanupBatchSize]: '1',
      },
      db,
    });

    expect(result).toMatchObject({
      ok: true,
      outcome: 'no_eligible_rows',
      deletedCount: 0,
      batchSize: 1,
      statementTimeoutMs: 1_000,
    });
    expect(capture.options).toEqual([{ maxWait: 1_000, timeout: 1_000 }]);
    expect(capture.queries[0]).toEqual({
      sql: 'SELECT set_config($1, $2, true)',
      args: ['statement_timeout', '1000ms'],
    });
    expect(capture.queries[1]?.args).toEqual([1]);
  });

  it('deletes a bounded batch at maximum approved settings with unmultiplied transaction timeout', async () => {
    const { db, capture } = createFakeDb(() => [{ deleted_count: 50n }]);
    const warnings: string[] = [];
    const listener = (warning: Error & { name: string }) => {
      if (warning.name === 'TimeoutOverflowWarning') warnings.push(warning.message);
    };
    process.on('warning', listener);

    try {
      const result = await runScheduledRateLimitCleanup({
        env: {
          DATABASE_URL: VALID_CLEANUP_ENV.DATABASE_URL,
          [PERSISTENT_RATE_LIMIT_ENV.statementTimeoutMs]: '5000',
          [PERSISTENT_RATE_LIMIT_ENV.cleanupBatchSize]: '50',
        },
        db,
      });

      expect(result).toMatchObject({
        ok: true,
        outcome: 'deleted',
        deletedCount: 50,
        batchSize: 50,
        statementTimeoutMs: 5_000,
      });
      expect(capture.options).toEqual([{ maxWait: 5_000, timeout: 5_000 }]);
      expect(capture.queries[0]).toEqual({
        sql: 'SELECT set_config($1, $2, true)',
        args: ['statement_timeout', '5000ms'],
      });
      expect(capture.queries[1]?.args).toEqual([50]);
    } finally {
      process.removeListener('warning', listener);
    }

    expect(warnings).toEqual([]);
  });

  it('rejects out-of-bounds inputs even if cleanupExpiredRateLimitCounters is called directly', async () => {
    const { db } = createFakeDb(() => [{ deleted_count: 0 }]);

    await expect(
      cleanupExpiredRateLimitCounters(db, { statementTimeoutMs: 999, cleanupBatchSize: 10 }),
    ).rejects.toThrow(/statementTimeoutMs/i);
    await expect(
      cleanupExpiredRateLimitCounters(db, { statementTimeoutMs: 1_000, cleanupBatchSize: 51 }),
    ).rejects.toThrow(/cleanupBatchSize/i);
  });

  it('fails closed when the SQL response row count or deleted_count exceeds bounds or is malformed', async () => {
    for (const badRows of [
      [],
      [{ deleted_count: 1 }, { deleted_count: 2 }],
      [{ deleted_count: -1 }],
      [{ deleted_count: 26 }],
      [{ deleted_count: 'not-a-number' }],
      [{ deleted_count: null }],
    ]) {
      const { db } = createFakeDb(() => badRows);
      const result = await runScheduledRateLimitCleanup({ env: VALID_CLEANUP_ENV, db });
      expect(result.ok).toBe(false);
      expect(result.outcome).toBe('failed');
      if (!result.ok) {
        expect(result.errorCategory).toBe('query_failed');
      }
    }
  });

  it('classifies statement timeouts, transaction timeouts, connection errors, and unexpected throws safely', () => {
    const statementTimeoutError = Object.assign(
      new Error('canceling statement due to statement timeout'),
      {
        code: 'P2010',
        meta: { driverAdapterError: { cause: { originalCode: '57014' } } },
      },
    );
    expect(classifyRateLimitCleanupError(statementTimeoutError)).toBe('statement_timeout');

    const txTimeoutError = Object.assign(new Error('Transaction already closed'), {
      code: 'P2028',
    });
    expect(classifyRateLimitCleanupError(txTimeoutError)).toBe('transaction_timeout');

    const initError = Object.assign(new Error('connect ECONNREFUSED'), {
      code: 'P1001',
    });
    expect(classifyRateLimitCleanupError(initError)).toBe('database_unavailable');

    const socketError = Object.assign(new Error('connect ECONNREFUSED 127.0.0.1:5432'), {
      code: 'ECONNREFUSED',
    });
    expect(classifyRateLimitCleanupError(socketError)).toBe('database_unavailable');

    const driverAdapterNotReachable = Object.assign(new Error('DatabaseNotReachable'), {
      name: 'DriverAdapterError',
      cause: { kind: 'DatabaseNotReachable', host: '127.0.0.1', port: 1 },
    });
    expect(classifyRateLimitCleanupError(driverAdapterNotReachable)).toBe('database_unavailable');

    const tooManyConnections = Object.assign(new Error('Too many connections'), { code: 'P2037' });
    expect(classifyRateLimitCleanupError(tooManyConnections)).toBe('database_unavailable');

    const queryError = Object.assign(new Error('relation does not exist'), {
      code: 'P2010',
      meta: { driverAdapterError: { cause: { originalCode: '42P01' } } },
    });
    expect(classifyRateLimitCleanupError(queryError)).toBe('query_failed');

    const envError = Object.assign(new Error('Invalid server environment variables'), {
      name: 'EnvValidationError',
    });
    expect(classifyRateLimitCleanupError(envError)).toBe('configuration_invalid');

    expect(classifyRateLimitCleanupError('non-error-value')).toBe('unexpected_error');
  });

  it('always disconnects created database handles and never masks primary errors on disconnect failure', async () => {
    const close = vi.fn(async () => {
      throw new Error('disconnect failed postgresql://u:secret-pw@host/db');
    });
    const { db } = createFakeDb(() => {
      throw Object.assign(new Error('canceling statement due to statement timeout'), {
        code: 'P2010',
        meta: { driverAdapterError: { cause: { originalCode: '57014' } } },
      });
    });

    const result = await runScheduledRateLimitCleanup({
      env: VALID_CLEANUP_ENV,
      createDb: async () => ({ db, close }),
    });

    expect(close).toHaveBeenCalledTimes(1);
    expect(result).toMatchObject({
      ok: false,
      outcome: 'failed',
      errorCategory: 'statement_timeout',
    });
    const logged = consoleErrorSpy.mock.calls.map((args: unknown[]) => String(args[0])).join('\n');
    expect(logged).not.toContain('secret-pw');
    expect(logged).toContain('rate_limit_cleanup.disconnect_failed');
  });

  it('emits sanitized logs with zero secrets, hashes, IPs, actor IDs, request IDs, or SQL parameters', async () => {
    const syntheticHash = 'deadbeefcafebabe0123456789abcdef0123456789abcdef0123456789abcdef';
    const syntheticIp = '203.0.113.42';
    const syntheticActor = 'actor:staff-99:question.publish';
    const syntheticDbPass = 'SuperSecretDatabasePassword123';
    const syntheticHmacSecret = 'SuperSecretHmacKeyThatMustNeverBeLogged0000';

    const { db: successDb } = createFakeDb(() => [{ deleted_count: 7 }]);
    await runScheduledRateLimitCleanup({
      env: {
        DATABASE_URL: `postgresql://admin:${syntheticDbPass}@db.internal:5432/ict_atlas`,
        [PERSISTENT_RATE_LIMIT_ENV.keySecret]: syntheticHmacSecret,
        [PERSISTENT_RATE_LIMIT_ENV.statementTimeoutMs]: '2000',
        [PERSISTENT_RATE_LIMIT_ENV.cleanupBatchSize]: '10',
      },
      db: successDb,
    });

    await runScheduledRateLimitCleanup({
      env: {
        DATABASE_URL: `http://admin:${syntheticDbPass}@db.internal:5432/ict_atlas`,
        [PERSISTENT_RATE_LIMIT_ENV.keySecret]: syntheticHmacSecret,
        [PERSISTENT_RATE_LIMIT_ENV.statementTimeoutMs]: 'not-valid',
      },
    });

    const { db: failingDb } = createFakeDb(() => {
      throw Object.assign(
        new Error(
          `postgresql://admin:${syntheticDbPass}@db.internal/ict Key (key_hash)=(${syntheticHash}) ip=${syntheticIp} ${syntheticActor} SECRET=${syntheticHmacSecret}`,
        ),
        {
          code: 'P2010',
          meta: { driverAdapterError: { cause: { originalCode: '57014' } } },
        },
      );
    });

    await runScheduledRateLimitCleanup({
      env: {
        DATABASE_URL: `postgresql://admin:${syntheticDbPass}@db.internal:5432/ict_atlas`,
        [PERSISTENT_RATE_LIMIT_ENV.statementTimeoutMs]: '1000',
        [PERSISTENT_RATE_LIMIT_ENV.cleanupBatchSize]: '10',
      },
      db: failingDb,
    });

    expect(consoleLogSpy).not.toHaveBeenCalled();
    expect(consoleErrorSpy).toHaveBeenCalledTimes(3);

    const parsedEntries: Array<Record<string, unknown>> = consoleErrorSpy.mock.calls.map(
      (call: unknown[]) => JSON.parse(String(call[0])) as Record<string, unknown>,
    );
    expect(parsedEntries[0]).toMatchObject({
      level: 'info',
      event: 'rate_limit_cleanup.completed',
      outcome: 'deleted',
      deletedCount: 7,
      batchSize: 10,
      statementTimeoutMs: 2_000,
    });
    expect(parsedEntries[1]).toMatchObject({
      level: 'error',
      event: 'rate_limit_cleanup.failed',
      outcome: 'failed',
      errorCategory: 'configuration_invalid',
    });
    expect(parsedEntries[2]).toMatchObject({
      level: 'error',
      event: 'rate_limit_cleanup.failed',
      outcome: 'failed',
      errorCategory: 'statement_timeout',
      errorCode: 'P2010',
      sqlState: '57014',
    });

    const rawSerializedLogs = parsedEntries.map((entry) => JSON.stringify(entry)).join('\n');
    expect(rawSerializedLogs).not.toContain(syntheticDbPass);
    expect(rawSerializedLogs).not.toContain(syntheticHmacSecret);
    expect(rawSerializedLogs).not.toContain(syntheticHash);
    expect(rawSerializedLogs).not.toContain(syntheticIp);
    expect(rawSerializedLogs).not.toContain(syntheticActor);
    expect(rawSerializedLogs).not.toContain('requestId');
    expect(rawSerializedLogs).not.toContain('DELETE FROM');
    expect(rawSerializedLogs).not.toContain('db.internal');
  });

  it('supports CLI invocation without browser APIs and rejects unexpected CLI arguments', async () => {
    const repoRoot = process.cwd();
    for (const rel of [
      'server/shared/persistent-rate-limit-config.ts',
      'server/shared/rate-limit-cleanup.ts',
      'server/shared/logger.ts',
      'scripts/db/cleanup-rate-limits.ts',
      'scripts/db/cleanup-rate-limits-cli.mjs',
    ]) {
      const source = readFileSync(join(repoRoot, rel), 'utf8');
      expect(source).not.toMatch(
        /\b(window\.|document\.|localStorage|sessionStorage|navigator\.|HTMLElement)\b/,
      );
    }

    const pkg = JSON.parse(readFileSync(join(repoRoot, 'package.json'), 'utf8')) as {
      engines?: { node?: string };
      scripts?: Record<string, string>;
    };
    expect(pkg.engines?.node).toBe('>=20.9.0');
    expect(pkg.scripts?.['db:cleanup-rate-limits']).toBe(
      'node scripts/db/cleanup-rate-limits-cli.mjs',
    );

    const { db: okDb } = createFakeDb(() => [{ deleted_count: 3 }]);
    const okRun = await runCleanupCli(['--'], { env: VALID_CLEANUP_ENV, db: okDb });
    expect(okRun.exitCode).toBe(0);
    expect(okRun.result).toMatchObject({ ok: true, outcome: 'deleted', deletedCount: 3 });

    const { db: unusedDb } = createFakeDb(() => [{ deleted_count: 1 }]);
    const badArgs = await runCleanupCli(['--dry-run', 'secret-arg'], {
      env: VALID_CLEANUP_ENV,
      db: unusedDb,
    });
    expect(badArgs.exitCode).toBe(2);
    expect(badArgs.result).toMatchObject({
      ok: false,
      outcome: 'failed',
      errorCategory: 'configuration_invalid',
    });
    const argLogs = consoleErrorSpy.mock.calls.map((c: unknown[]) => String(c[0])).join('\n');
    expect(argLogs).not.toContain('--dry-run');
    expect(argLogs).not.toContain('secret-arg');
  });

  it('declares and enforces the CLI minimum Node runtime contract before DB initialization', async () => {
    expect(CLEANUP_CLI_MIN_NODE_VERSION).toBe('22.18.0');
    expect(parseCleanupNodeVersion('v22.18.0')).toEqual({ major: 22, minor: 18, patch: 0 });
    expect(parseCleanupNodeVersion('v22.18.0-rc.1')).toBeNull();
    expect(parseCleanupNodeVersion('22.18.0-nightly.20261130')).toBeNull();
    expect(parseCleanupNodeVersion('24.0.0-rc.1')).toBeNull();
    expect(parseCleanupNodeVersion('not-a-version')).toBeNull();

    const rejectedPrereleases = [
      '22.18.0-rc.1',
      'v22.18.0-rc.1',
      '22.18.0-nightly.20261130',
      '22.22.3-beta.1',
      '24.0.0-rc.1',
      '24.0.0-nightly.20261130',
      '24.5.0-beta.1',
      '25.0.0-alpha.1',
      '23.6.0-rc.1',
      '23.11.0-rc.1',
    ];

    for (const unsupported of [
      '20.9.0',
      '20.19.0',
      '20.19.5',
      '21.7.0',
      '22.0.0',
      '22.6.0',
      '22.12.0',
      '22.17.9',
      '23.0.0',
      '23.5.0',
      '23.6.0',
      'v23.6.0',
      '23.99.0',
      ...rejectedPrereleases,
      '',
      undefined,
    ]) {
      expect(isSupportedCleanupNodeVersion(unsupported)).toBe(false);
    }

    for (const supported of ['22.18.0', 'v22.18.0', '22.22.3', '24.0.0', '24.5.0', '25.0.0']) {
      expect(isSupportedCleanupNodeVersion(supported)).toBe(true);
      expect(checkCleanupNodeRuntime(supported)).toMatchObject({
        ok: true,
        requiredNode: '22.18.0',
      });
    }

    const createDb = vi.fn();
    const runCliStub = vi.fn();
    const loggedFailures: Array<Record<string, unknown>> = [];

    const launcherRejected = await runCleanupLauncher(['--unexpected'], {
      nodeVersion: '20.9.0',
      env: VALID_CLEANUP_ENV,
      createDb,
      runCli: runCliStub,
      logError: (fields: Record<string, unknown>) => {
        loggedFailures.push(fields);
      },
    });
    expect(launcherRejected.exitCode).toBe(1);
    expect(launcherRejected.result).toMatchObject({
      ok: false,
      outcome: 'failed',
      errorCategory: 'configuration_invalid',
    });
    expect(runCliStub).not.toHaveBeenCalled();
    expect(createDb).not.toHaveBeenCalled();
    expect(loggedFailures[0]).toMatchObject({
      errorCategory: 'configuration_invalid',
      errorName: 'UnsupportedNodeRuntimeError',
      requiredNode: '22.18.0',
      actualNode: '20.9.0',
    });
    expect(JSON.stringify(loggedFailures)).not.toContain('test-password-secret');

    for (const prerelease of [
      '22.18.0-rc.1',
      '22.18.0-nightly.20261130',
      '22.22.3-beta.1',
      '24.0.0-rc.1',
      '24.0.0-nightly.20261130',
      '24.5.0-beta.1',
    ]) {
      const preLogs: Array<Record<string, unknown>> = [];
      const launcherPreRejected = await runCleanupLauncher([], {
        nodeVersion: prerelease,
        env: VALID_CLEANUP_ENV,
        createDb,
        runCli: runCliStub,
        logError: (fields: Record<string, unknown>) => {
          preLogs.push(fields);
        },
      });
      expect(launcherPreRejected.exitCode).toBe(1);
      expect(launcherPreRejected.result).toMatchObject({
        ok: false,
        outcome: 'failed',
        errorCategory: 'configuration_invalid',
      });
      expect(runCliStub).not.toHaveBeenCalled();
      expect(createDb).not.toHaveBeenCalled();
      expect(preLogs[0]).toMatchObject({
        errorCategory: 'configuration_invalid',
        errorName: 'UnsupportedNodeRuntimeError',
        requiredNode: '22.18.0',
        actualNode: prerelease,
      });
      expect(String(preLogs[0]?.issues ?? '')).toContain('prereleases are unsupported');
      expect(JSON.stringify(preLogs)).not.toContain('test-password-secret');

      // Also verify launcher rejects prereleases before dynamic import of cleanup-rate-limits.ts.
      const launcherPreNoStubLogs: Array<Record<string, unknown>> = [];
      const launcherPreNoStub = await runCleanupLauncher([], {
        nodeVersion: prerelease,
        env: VALID_CLEANUP_ENV,
        createDb,
        logError: (fields: Record<string, unknown>) => {
          launcherPreNoStubLogs.push(fields);
        },
      });
      expect(launcherPreNoStub.exitCode).toBe(1);
      expect(createDb).not.toHaveBeenCalled();
      expect(launcherPreNoStubLogs[0]).toMatchObject({
        errorName: 'UnsupportedNodeRuntimeError',
        actualNode: prerelease,
      });

      const cliPreRejected = await runCleanupCli([], {
        nodeVersion: prerelease,
        env: VALID_CLEANUP_ENV,
        createDb,
      });
      expect(cliPreRejected.exitCode).toBe(1);
      expect(cliPreRejected.result).toMatchObject({
        ok: false,
        outcome: 'failed',
        errorCategory: 'configuration_invalid',
      });
      expect(createDb).not.toHaveBeenCalled();
    }

    for (const rejected23 of ['23.0.0', '23.5.0', '23.6.0', '23.99.0']) {
      const node23Logs: Array<Record<string, unknown>> = [];
      const launcher23Rejected = await runCleanupLauncher([], {
        nodeVersion: rejected23,
        env: VALID_CLEANUP_ENV,
        createDb,
        runCli: runCliStub,
        logError: (fields: Record<string, unknown>) => {
          node23Logs.push(fields);
        },
      });
      expect(launcher23Rejected.exitCode).toBe(1);
      expect(launcher23Rejected.result).toMatchObject({
        ok: false,
        outcome: 'failed',
        errorCategory: 'configuration_invalid',
      });
      expect(runCliStub).not.toHaveBeenCalled();
      expect(createDb).not.toHaveBeenCalled();
      expect(node23Logs[0]).toMatchObject({
        errorCategory: 'configuration_invalid',
        errorName: 'UnsupportedNodeRuntimeError',
        requiredNode: '22.18.0',
        actualNode: rejected23,
      });
      expect(String(node23Logs[0]?.issues ?? '')).toContain(
        'Node 23.x and prereleases are unsupported',
      );
      expect(JSON.stringify(node23Logs)).not.toContain('test-password-secret');

      // Also verify direct CLI invocation rejects Node 23.x before DB init.
      const cli23Rejected = await runCleanupCli([], {
        nodeVersion: rejected23,
        env: VALID_CLEANUP_ENV,
        createDb,
      });
      expect(cli23Rejected.exitCode).toBe(1);
      expect(cli23Rejected.result).toMatchObject({
        ok: false,
        outcome: 'failed',
        errorCategory: 'configuration_invalid',
      });
      expect(createDb).not.toHaveBeenCalled();
    }

    // Verify Node 23.6.0 refuses before dynamically importing cleanup-rate-limits.ts
    // even when no runCli stub is supplied.
    const launcher23DirectLogs: Array<Record<string, unknown>> = [];
    const launcher23Direct = await runCleanupLauncher([], {
      nodeVersion: '23.6.0',
      env: VALID_CLEANUP_ENV,
      createDb,
      logError: (fields: Record<string, unknown>) => {
        launcher23DirectLogs.push(fields);
      },
    });
    expect(launcher23Direct.exitCode).toBe(1);
    expect(createDb).not.toHaveBeenCalled();
    expect(launcher23DirectLogs[0]).toMatchObject({
      errorName: 'UnsupportedNodeRuntimeError',
      actualNode: '23.6.0',
    });

    const cliRejected = await runCleanupCli(['--unexpected'], {
      nodeVersion: '22.6.0',
      env: VALID_CLEANUP_ENV,
      createDb,
    });
    expect(cliRejected.exitCode).toBe(1);
    expect(cliRejected.result).toMatchObject({
      ok: false,
      outcome: 'failed',
      errorCategory: 'configuration_invalid',
    });
    expect(createDb).not.toHaveBeenCalled();

    const launcherAccepted = await runCleanupLauncher(['--dry-run'], {
      nodeVersion: '22.18.0',
      env: VALID_CLEANUP_ENV,
      runCli: (argv: readonly string[], options?: Record<string, unknown>) =>
        runCleanupCli(argv, options),
    });
    expect(launcherAccepted.exitCode).toBe(2);

    for (const supportedNode of ['22.18.0', '22.22.3', '24.0.0', '24.5.0', '25.0.0']) {
      const { db: okDb } = createFakeDb(() => [{ deleted_count: 2 }]);
      const cliSupported = await runCleanupCli([], {
        nodeVersion: supportedNode,
        env: VALID_CLEANUP_ENV,
        db: okDb,
      });
      expect(cliSupported.exitCode).toBe(0);
      expect(cliSupported.result).toMatchObject({
        ok: true,
        outcome: 'deleted',
        deletedCount: 2,
      });
    }
  });

  it('can be imported and invoked directly under the supported Node runtime without browser globals', () => {
    const minimalNodeEnv: NodeJS.ProcessEnv = {
      NODE_ENV: 'test',
      PATH: process.env.PATH ?? '',
    };

    const importMjsProbe = spawnSync(
      process.execPath,
      [
        '-e',
        "import('./scripts/db/cleanup-rate-limits-cli.mjs').then(m => { console.log(typeof m.runCleanupLauncher); })",
      ],
      { encoding: 'utf8', env: minimalNodeEnv },
    );
    expect(importMjsProbe.status).toBe(0);
    expect(importMjsProbe.stderr).toBe('');
    expect(importMjsProbe.stdout.trim()).toBe('function');

    const importTsProbe = spawnSync(
      process.execPath,
      [
        '--disable-warning=MODULE_TYPELESS_PACKAGE_JSON',
        '-e',
        "import('./scripts/db/cleanup-rate-limits.ts').then(m => { console.log(typeof m.runCleanupCli); })",
      ],
      { encoding: 'utf8', env: minimalNodeEnv },
    );
    expect(importTsProbe.status).toBe(0);
    expect(importTsProbe.stdout.trim()).toBe('function');

    const mjsMissingEnv = spawnSync(process.execPath, ['scripts/db/cleanup-rate-limits-cli.mjs'], {
      encoding: 'utf8',
      env: minimalNodeEnv,
    });
    expect(mjsMissingEnv.status).toBe(1);
    expect(mjsMissingEnv.stdout).toBe('');
    expect(mjsMissingEnv.stderr.trim().split('\n')).toHaveLength(1);
    const mjsEntry = JSON.parse(mjsMissingEnv.stderr.trim()) as Record<string, unknown>;
    expect(mjsEntry).toMatchObject({
      level: 'error',
      event: 'rate_limit_cleanup.failed',
      outcome: 'failed',
      errorCategory: 'configuration_invalid',
    });

    const cliMissingEnv = spawnSync(
      process.execPath,
      ['--disable-warning=MODULE_TYPELESS_PACKAGE_JSON', 'scripts/db/cleanup-rate-limits.ts'],
      { encoding: 'utf8', env: minimalNodeEnv },
    );
    expect(cliMissingEnv.status).toBe(1);
    expect(cliMissingEnv.stdout).toBe('');
    const entry = JSON.parse(cliMissingEnv.stderr.trim()) as Record<string, unknown>;
    expect(entry).toMatchObject({
      level: 'error',
      event: 'rate_limit_cleanup.failed',
      outcome: 'failed',
      errorCategory: 'configuration_invalid',
    });

    const mjsExtraArgs = spawnSync(
      process.execPath,
      ['scripts/db/cleanup-rate-limits-cli.mjs', '--unexpected'],
      { encoding: 'utf8', env: { ...minimalNodeEnv, ...VALID_CLEANUP_ENV } },
    );
    expect(mjsExtraArgs.status).toBe(2);
    expect(mjsExtraArgs.stderr).not.toContain('--unexpected');

    // Verify in an isolated plain-Node process with TypeScript loading disabled
    // (`--no-experimental-strip-types`) that prerelease rejection inside
    // cleanup-rate-limits-cli.mjs completes before dynamically importing
    // `cleanup-rate-limits.ts` or loading any DB module.
    const prereleaseProcessProbe = spawnSync(
      process.execPath,
      [
        '--no-experimental-strip-types',
        '--input-type=module',
        '-e',
        `
          import { runCleanupLauncher } from './scripts/db/cleanup-rate-limits-cli.mjs';
          for (const ver of ['22.18.0-rc.1', '22.18.0-nightly.20261130', '22.22.3-beta.1', '24.0.0-rc.1', '24.0.0-nightly.20261130', '24.5.0-beta.1']) {
            const logs = [];
            const res = await runCleanupLauncher([], {
              nodeVersion: ver,
              logError: (fields) => logs.push(fields),
            });
            if (res.exitCode !== 1 || logs[0]?.errorName !== 'UnsupportedNodeRuntimeError' || logs[0]?.actualNode !== ver) {
              throw new Error('Expected prerelease rejection for ' + ver);
            }
          }
          console.log('ok');
        `,
      ],
      { encoding: 'utf8', env: minimalNodeEnv },
    );
    expect(prereleaseProcessProbe.status).toBe(0);
    expect(prereleaseProcessProbe.stderr).toBe('');
    expect(prereleaseProcessProbe.stdout.trim()).toBe('ok');
  });
});
