import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('server-only', () => ({}));

const { getPrismaMock, transactionMock } = vi.hoisted(() => ({
  getPrismaMock: vi.fn(),
  transactionMock: vi.fn(),
}));

vi.mock('@/lib/db', () => ({ getPrisma: getPrismaMock }));

import { PrismaPostgresRateLimitCounterStore } from '@/server/shared/postgres-rate-limit-store';
import { PostgresRateLimiter } from '@/server/shared/postgres-rate-limiter';

/** Node's setTimeout ceiling: a 32-bit signed integer, in milliseconds. */
const NODE_MAX_TIMER_MS = 2_147_483_647;
/** PostgreSQL's statement_timeout is an int32 millisecond setting. */
const POSTGRES_MAX_STATEMENT_TIMEOUT_MS = 2_147_483_647;

type CounterRow = {
  count: string | bigint;
  retry_after_seconds: number | bigint | null;
};

function createFakeTransaction(rows: CounterRow[]) {
  const $queryRawUnsafe = vi.fn(async (sql: string, ..._args: unknown[]) => {
    if (sql.includes('set_config')) return [];
    return rows;
  });
  return { $queryRawUnsafe };
}

function wireFakePrisma(fakeTransaction: unknown) {
  transactionMock.mockImplementation(async (callback: (tx: unknown) => Promise<unknown>) =>
    callback(fakeTransaction),
  );
  getPrismaMock.mockReturnValue({ $transaction: transactionMock });
}

function captureOptions() {
  const options = transactionMock.mock.calls[0]?.[1] as {
    maxWait: number;
    timeout: number;
  };
  return options;
}

const INPUT = {
  keyHash: Buffer.alloc(32, 7),
  windowMs: 60_000,
  cleanupBatchSize: 16,
} as const;

describe('PrismaPostgresRateLimitCounterStore transaction options', () => {
  beforeEach(() => {
    getPrismaMock.mockReset();
    transactionMock.mockReset();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('generates overflow-safe transaction options at the largest accepted int32 statement timeout', async () => {
    const fakeTransaction = createFakeTransaction([{ count: '1', retry_after_seconds: 30 }]);
    wireFakePrisma(fakeTransaction);
    const store = new PrismaPostgresRateLimitCounterStore();

    await store.increment({ ...INPUT, statementTimeoutMs: POSTGRES_MAX_STATEMENT_TIMEOUT_MS });

    const options = captureOptions();
    expect(options).toEqual({
      maxWait: POSTGRES_MAX_STATEMENT_TIMEOUT_MS,
      timeout: POSTGRES_MAX_STATEMENT_TIMEOUT_MS,
    });
    // Proof the generated timeout cannot overflow the runtime timer range:
    // every derived value must be a safe integer within Node's ceiling.
    expect(Number.isSafeInteger(options.maxWait)).toBe(true);
    expect(Number.isSafeInteger(options.timeout)).toBe(true);
    expect(options.timeout).toBeLessThanOrEqual(NODE_MAX_TIMER_MS);
    expect(options.maxWait).toBeLessThanOrEqual(NODE_MAX_TIMER_MS);
    // Guard against a regression to multiplication: twice the maximum accepted
    // value overflows the timer, the configured value must not.
    expect(options.timeout * 2).toBeGreaterThan(NODE_MAX_TIMER_MS);
    expect(options.timeout).not.toBe(POSTGRES_MAX_STATEMENT_TIMEOUT_MS * 2);
  });

  it('does not emit Node TimeoutOverflowWarning for the generated transaction timeout', async () => {
    const fakeTransaction = createFakeTransaction([{ count: '1', retry_after_seconds: null }]);
    wireFakePrisma(fakeTransaction);
    const store = new PrismaPostgresRateLimitCounterStore();

    const warnings: string[] = [];
    const listener = (warning: Error & { name: string }) => {
      if (warning.name === 'TimeoutOverflowWarning') warnings.push(warning.message);
    };
    process.on('warning', listener);
    try {
      await store.increment({ ...INPUT, statementTimeoutMs: POSTGRES_MAX_STATEMENT_TIMEOUT_MS });
      const options = captureOptions();
      // Probe the runtime with the exact derived delay, then clear it again.
      const timer = setTimeout(() => undefined, options.timeout);
      clearTimeout(timer);
      const maxTimer = setTimeout(() => undefined, NODE_MAX_TIMER_MS);
      clearTimeout(maxTimer);
    } finally {
      process.removeListener('warning', listener);
    }
    expect(warnings).toEqual([]);
  });

  it('schedules a normal timeout unchanged for small configured values', async () => {
    const fakeTransaction = createFakeTransaction([{ count: '2', retry_after_seconds: 42 }]);
    wireFakePrisma(fakeTransaction);
    const store = new PrismaPostgresRateLimitCounterStore();

    const result = await store.increment({ ...INPUT, statementTimeoutMs: 1_500 });

    expect(captureOptions()).toEqual({ maxWait: 1_500, timeout: 1_500 });
    expect(result).toEqual({ count: 2n, retryAfterSeconds: 42 });
  });

  it('keeps PostgreSQL statement_timeout transaction-local at the maximum accepted value', async () => {
    const fakeTransaction = createFakeTransaction([{ count: '1', retry_after_seconds: 1 }]);
    wireFakePrisma(fakeTransaction);
    const store = new PrismaPostgresRateLimitCounterStore();

    await store.increment({ ...INPUT, statementTimeoutMs: POSTGRES_MAX_STATEMENT_TIMEOUT_MS });

    const [sql, settingName, settingValue, ...rest] = fakeTransaction.$queryRawUnsafe.mock
      .calls[0] as [string, string, string];
    expect(sql).toContain('set_config($1, $2, true)');
    expect(settingName).toBe('statement_timeout');
    expect(settingValue).toBe('2147483647ms');
    // Exactly two bound parameters; the transaction-local `true` is literal SQL.
    expect(rest).toEqual([]);
  });

  it('rejects when the transaction fails and surfaces no decision (fail closed)', async () => {
    transactionMock.mockRejectedValue(new Error('transaction timed out'));
    getPrismaMock.mockReturnValue({ $transaction: transactionMock });
    const store = new PrismaPostgresRateLimitCounterStore();

    await expect(store.increment({ ...INPUT, statementTimeoutMs: 100 })).rejects.toThrow(
      'transaction timed out',
    );

    // The adapter maps the store failure onto the fail-closed unavailable outcome.
    const limiter = new PostgresRateLimiter(
      {
        namespace: 'staff-write-ip',
        keySecret: 'unit-test-secret-only-not-a-production-value-0000',
        limit: 1,
        windowMs: 60_000,
        cleanupBatchSize: 16,
        statementTimeoutMs: 100,
      },
      store,
    );
    expect(await limiter.consume({ key: 'ip:203.0.113.9' })).toEqual({ outcome: 'unavailable' });
  });

  it('rejects when a database operation inside the transaction fails (fail closed)', async () => {
    const $queryRawUnsafe = vi.fn(async (sql: string) => {
      if (sql.includes('set_config')) return [];
      throw new Error('canceling statement due to statement timeout');
    });
    const fakeTransaction = { $queryRawUnsafe };
    wireFakePrisma(fakeTransaction);
    const limiter = new PostgresRateLimiter(
      {
        namespace: 'staff-write-actor-action',
        keySecret: 'unit-test-secret-only-not-a-production-value-0000',
        limit: 1,
        windowMs: 60_000,
        cleanupBatchSize: 16,
        statementTimeoutMs: 75,
      },
      new PrismaPostgresRateLimitCounterStore(),
    );

    expect(await limiter.consume({ key: 'actor:user:question.publish' })).toEqual({
      outcome: 'unavailable',
    });
  });

  it('rejects when the counter upsert returns an unexpected row count (fail closed)', async () => {
    const fakeTransaction = createFakeTransaction([]);
    wireFakePrisma(fakeTransaction);
    const limiter = new PostgresRateLimiter(
      {
        namespace: 'staff-write-ip',
        keySecret: 'unit-test-secret-only-not-a-production-value-0000',
        limit: 1,
        windowMs: 60_000,
        cleanupBatchSize: 16,
        statementTimeoutMs: 100,
      },
      new PrismaPostgresRateLimitCounterStore(),
    );

    expect(await limiter.consume({ key: 'ip:203.0.113.10' })).toEqual({ outcome: 'unavailable' });
  });
});
