import { describe, expect, it } from 'vitest';

import {
  parsePersistentRateLimitCleanupConfig,
  parsePersistentRateLimitConfig,
  PERSISTENT_RATE_LIMIT_BOUNDS,
  PERSISTENT_RATE_LIMIT_ENV,
} from '@/server/shared/persistent-rate-limit-config';

const VALID_ENV: Record<string, string> = {
  DATABASE_URL: 'postgresql://local:test@localhost:5432/ict_atlas_test',
  [PERSISTENT_RATE_LIMIT_ENV.keySecret]: 'x'.repeat(48),
  [PERSISTENT_RATE_LIMIT_ENV.ipLimit]: '9',
  [PERSISTENT_RATE_LIMIT_ENV.ipWindowMs]: '30000',
  [PERSISTENT_RATE_LIMIT_ENV.actorLimit]: '12',
  [PERSISTENT_RATE_LIMIT_ENV.actorWindowMs]: '60000',
  [PERSISTENT_RATE_LIMIT_ENV.statementTimeoutMs]: '1500',
  [PERSISTENT_RATE_LIMIT_ENV.cleanupBatchSize]: '17',
};

type NumericEnvKey =
  | typeof PERSISTENT_RATE_LIMIT_ENV.ipLimit
  | typeof PERSISTENT_RATE_LIMIT_ENV.ipWindowMs
  | typeof PERSISTENT_RATE_LIMIT_ENV.actorLimit
  | typeof PERSISTENT_RATE_LIMIT_ENV.actorWindowMs
  | typeof PERSISTENT_RATE_LIMIT_ENV.statementTimeoutMs
  | typeof PERSISTENT_RATE_LIMIT_ENV.cleanupBatchSize;

interface BoundaryCase {
  readonly label: string;
  readonly envKey: NumericEnvKey;
  readonly min: number;
  readonly max: number;
  readonly readValue: (
    config: Extract<ReturnType<typeof parsePersistentRateLimitConfig>, { ok: true }>['config'],
  ) => number;
}

const NUMERIC_BOUNDARY_CASES: readonly BoundaryCase[] = [
  {
    label: 'IP limit (D-T3-1)',
    envKey: PERSISTENT_RATE_LIMIT_ENV.ipLimit,
    min: 1,
    max: 1_000,
    readValue: (config) => config.ip.limit,
  },
  {
    label: 'actor limit (D-T3-1)',
    envKey: PERSISTENT_RATE_LIMIT_ENV.actorLimit,
    min: 1,
    max: 1_000,
    readValue: (config) => config.actor.limit,
  },
  {
    label: 'IP window ms (D-T3-1)',
    envKey: PERSISTENT_RATE_LIMIT_ENV.ipWindowMs,
    min: 1_000,
    max: 86_400_000,
    readValue: (config) => config.ip.windowMs,
  },
  {
    label: 'actor window ms (D-T3-1)',
    envKey: PERSISTENT_RATE_LIMIT_ENV.actorWindowMs,
    min: 1_000,
    max: 86_400_000,
    readValue: (config) => config.actor.windowMs,
  },
  {
    label: 'statement timeout ms (D-T3-2)',
    envKey: PERSISTENT_RATE_LIMIT_ENV.statementTimeoutMs,
    min: 1_000,
    max: 5_000,
    readValue: (config) => config.statementTimeoutMs,
  },
  {
    label: 'cleanup batch size (D-T3-3)',
    envKey: PERSISTENT_RATE_LIMIT_ENV.cleanupBatchSize,
    min: 1,
    max: 50,
    readValue: (config) => config.cleanupBatchSize,
  },
];

const MALFORMED_SYNTAX_AND_OVERFLOW_VALUES: readonly [string, string][] = [
  ['leading zeros (small)', '007'],
  ['leading zero (single digit)', '01'],
  ['leading zero (in-range 1000)', '01000'],
  ['leading zero (in-range 50)', '050'],
  ['zero', '0'],
  ['double zero', '00'],
  ['decimal .0', '7.0'],
  ['decimal 1000.0', '1000.0'],
  ['decimal fraction', '1.5'],
  ['trailing dot', '1000.'],
  ['leading dot', '.5'],
  ['scientific notation 7e0', '7e0'],
  ['scientific notation 1e3', '1e3'],
  ['scientific notation uppercase 1E3', '1E3'],
  ['plus-signed +7', '+7'],
  ['plus-signed +1000', '+1000'],
  ['negative -1', '-1'],
  ['negative -1000', '-1000'],
  ['leading space', ' 1000'],
  ['trailing space', '1000 '],
  ['both-sides spaces', ' 1000 '],
  ['leading tab', '\t1000'],
  ['trailing newline', '1000\n'],
  ['internal space', '1 000'],
  ['empty string', ''],
  ['whitespace only', '   '],
  ['alphabetic', 'abc'],
  ['unit suffix', '1000ms'],
  ['hexadecimal', '0x3e8'],
  ['underscore separator', '1_000'],
  ['comma separator', '1,000'],
  ['NaN', 'NaN'],
  ['Infinity', 'Infinity'],
  ['Number.MAX_SAFE_INTEGER', '9007199254740991'],
  ['exceeds Number.MAX_SAFE_INTEGER (+1)', '9007199254740992'],
  ['far exceeds Number.MAX_SAFE_INTEGER', '99999999999999999999999'],
];

const ALL_REQUIRED_KEYS = [
  'DATABASE_URL',
  PERSISTENT_RATE_LIMIT_ENV.keySecret,
  PERSISTENT_RATE_LIMIT_ENV.ipLimit,
  PERSISTENT_RATE_LIMIT_ENV.ipWindowMs,
  PERSISTENT_RATE_LIMIT_ENV.actorLimit,
  PERSISTENT_RATE_LIMIT_ENV.actorWindowMs,
  PERSISTENT_RATE_LIMIT_ENV.statementTimeoutMs,
  PERSISTENT_RATE_LIMIT_ENV.cleanupBatchSize,
] as const;

describe('persistent rate-limit configuration', () => {
  it('parses separate IP and actor policies with exact numeric values and no defaults', () => {
    const result = parsePersistentRateLimitConfig(VALID_ENV);
    expect(result).toEqual({
      ok: true,
      config: {
        keySecret: 'x'.repeat(48),
        statementTimeoutMs: 1500,
        cleanupBatchSize: 17,
        ip: { limit: 9, windowMs: 30000 },
        actor: { limit: 12, windowMs: 60000 },
      },
    });
  });

  it('exposes the exact approved safety bounds without mutation', () => {
    expect(PERSISTENT_RATE_LIMIT_BOUNDS).toEqual({
      ipLimit: { min: 1, max: 1_000 },
      ipWindowMs: { min: 1_000, max: 86_400_000 },
      actorLimit: { min: 1, max: 1_000 },
      actorWindowMs: { min: 1_000, max: 86_400_000 },
      statementTimeoutMs: { min: 1_000, max: 5_000 },
      cleanupBatchSize: { min: 1, max: 50 },
    });
    expect(Object.isFrozen(PERSISTENT_RATE_LIMIT_BOUNDS)).toBe(true);
    for (const bounds of Object.values(PERSISTENT_RATE_LIMIT_BOUNDS)) {
      expect(Object.isFrozen(bounds)).toBe(true);
    }
  });

  describe('approved inclusive safety boundaries (exact accept and out-of-range reject)', () => {
    it.each(NUMERIC_BOUNDARY_CASES)(
      '$label accepts exact min ($min) and max ($max), and rejects min-1 and max+1',
      ({ envKey, min, max, readValue }) => {
        const atMin = parsePersistentRateLimitConfig({ ...VALID_ENV, [envKey]: String(min) });
        expect(atMin.ok).toBe(true);
        if (atMin.ok) {
          expect(readValue(atMin.config)).toBe(min);
        }

        const atMax = parsePersistentRateLimitConfig({ ...VALID_ENV, [envKey]: String(max) });
        expect(atMax.ok).toBe(true);
        if (atMax.ok) {
          expect(readValue(atMax.config)).toBe(max);
        }

        const belowMin = parsePersistentRateLimitConfig({
          ...VALID_ENV,
          [envKey]: String(min - 1),
        });
        expect(belowMin.ok).toBe(false);
        if (!belowMin.ok) {
          expect(belowMin.issues).toHaveLength(1);
          expect(belowMin.issues[0]).toContain(envKey);
        }

        const aboveMax = parsePersistentRateLimitConfig({
          ...VALID_ENV,
          [envKey]: String(max + 1),
        });
        expect(aboveMax.ok).toBe(false);
        if (!aboveMax.ok) {
          expect(aboveMax.issues).toHaveLength(1);
          expect(aboveMax.issues[0]).toContain(envKey);
        }
      },
    );

    it('accepts a complete configuration with every parameter at its approved minimum', () => {
      const result = parsePersistentRateLimitConfig({
        DATABASE_URL: VALID_ENV.DATABASE_URL,
        [PERSISTENT_RATE_LIMIT_ENV.keySecret]: 'a'.repeat(32),
        [PERSISTENT_RATE_LIMIT_ENV.ipLimit]: '1',
        [PERSISTENT_RATE_LIMIT_ENV.ipWindowMs]: '1000',
        [PERSISTENT_RATE_LIMIT_ENV.actorLimit]: '1',
        [PERSISTENT_RATE_LIMIT_ENV.actorWindowMs]: '1000',
        [PERSISTENT_RATE_LIMIT_ENV.statementTimeoutMs]: '1000',
        [PERSISTENT_RATE_LIMIT_ENV.cleanupBatchSize]: '1',
      });
      expect(result).toEqual({
        ok: true,
        config: {
          keySecret: 'a'.repeat(32),
          statementTimeoutMs: 1_000,
          cleanupBatchSize: 1,
          ip: { limit: 1, windowMs: 1_000 },
          actor: { limit: 1, windowMs: 1_000 },
        },
      });
    });

    it('accepts a complete configuration with every parameter at its approved maximum', () => {
      const result = parsePersistentRateLimitConfig({
        DATABASE_URL: VALID_ENV.DATABASE_URL,
        [PERSISTENT_RATE_LIMIT_ENV.keySecret]: 'z'.repeat(64),
        [PERSISTENT_RATE_LIMIT_ENV.ipLimit]: '1000',
        [PERSISTENT_RATE_LIMIT_ENV.ipWindowMs]: '86400000',
        [PERSISTENT_RATE_LIMIT_ENV.actorLimit]: '1000',
        [PERSISTENT_RATE_LIMIT_ENV.actorWindowMs]: '86400000',
        [PERSISTENT_RATE_LIMIT_ENV.statementTimeoutMs]: '5000',
        [PERSISTENT_RATE_LIMIT_ENV.cleanupBatchSize]: '50',
      });
      expect(result).toEqual({
        ok: true,
        config: {
          keySecret: 'z'.repeat(64),
          statementTimeoutMs: 5_000,
          cleanupBatchSize: 50,
          ip: { limit: 1_000, windowMs: 86_400_000 },
          actor: { limit: 1_000, windowMs: 86_400_000 },
        },
      });
    });

    it('rejects legacy int32-scale values previously accepted before Phase 04Q', () => {
      for (const value of ['5001', '10000', '2147483647', '2147483648', '4294967295']) {
        const result = parsePersistentRateLimitConfig({
          ...VALID_ENV,
          [PERSISTENT_RATE_LIMIT_ENV.statementTimeoutMs]: value,
        });
        expect(result.ok).toBe(false);
      }
      for (const value of ['51', '100', '2147483647']) {
        const result = parsePersistentRateLimitConfig({
          ...VALID_ENV,
          [PERSISTENT_RATE_LIMIT_ENV.cleanupBatchSize]: value,
        });
        expect(result.ok).toBe(false);
      }
    });
  });

  describe('canonical decimal syntax and safe-integer rejection across all numeric fields', () => {
    const syntaxMatrix = NUMERIC_BOUNDARY_CASES.flatMap(({ envKey }) =>
      MALFORMED_SYNTAX_AND_OVERFLOW_VALUES.map(([kind, raw]) => ({ envKey, kind, raw })),
    );

    it.each(syntaxMatrix)('rejects $envKey when given $kind ($raw)', ({ envKey, raw }) => {
      const result = parsePersistentRateLimitConfig({ ...VALID_ENV, [envKey]: raw });
      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.issues.some((issue) => issue.includes(envKey))).toBe(true);
      }
    });
  });

  describe('required variables, no defaults, DATABASE_URL, and HMAC secret validation', () => {
    it('rejects an empty environment with all 8 required issues and no numeric defaults', () => {
      const result = parsePersistentRateLimitConfig({});
      expect(result.ok).toBe(false);
      if (result.ok) return;
      expect(result.issues).toHaveLength(8);
      expect(Object.isFrozen(result.issues)).toBe(true);
      const joined = result.issues.join('\n');
      for (const key of ALL_REQUIRED_KEYS) {
        expect(joined).toContain(key);
      }
    });

    it.each(ALL_REQUIRED_KEYS)('rejects missing %s without supplying a fallback default', (key) => {
      const env: Record<string, string | undefined> = { ...VALID_ENV };
      delete env[key];
      const result = parsePersistentRateLimitConfig(env);
      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.issues).toHaveLength(1);
        expect(result.issues[0]).toContain(key);
      }
    });

    it('rejects blank DATABASE_URL', () => {
      for (const value of ['', '   ', '\t\n']) {
        const result = parsePersistentRateLimitConfig({ ...VALID_ENV, DATABASE_URL: value });
        expect(result.ok).toBe(false);
      }
    });

    it('enforces the minimum 32 UTF-8 byte HMAC secret requirement', () => {
      for (const shortSecret of ['', '   ', 'short', 'x'.repeat(31), `${'é'.repeat(15)}a`]) {
        const result = parsePersistentRateLimitConfig({
          ...VALID_ENV,
          [PERSISTENT_RATE_LIMIT_ENV.keySecret]: shortSecret,
        });
        expect(result.ok).toBe(false);
      }

      const ascii32 = parsePersistentRateLimitConfig({
        ...VALID_ENV,
        [PERSISTENT_RATE_LIMIT_ENV.keySecret]: ` ${'x'.repeat(32)} `,
      });
      expect(ascii32.ok).toBe(true);
      if (ascii32.ok) {
        expect(ascii32.config.keySecret).toBe('x'.repeat(32));
      }

      const utf8Bytes32 = parsePersistentRateLimitConfig({
        ...VALID_ENV,
        [PERSISTENT_RATE_LIMIT_ENV.keySecret]: 'é'.repeat(16),
      });
      expect(utf8Bytes32.ok).toBe(true);
    });
  });

  it('freezes a valid parsed configuration and its nested policy objects', () => {
    const result = parsePersistentRateLimitConfig(VALID_ENV);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(Object.isFrozen(result.config)).toBe(true);
    expect(Object.isFrozen(result.config.ip)).toBe(true);
    expect(Object.isFrozen(result.config.actor)).toBe(true);
  });
});

const VALID_CLEANUP_ENV: Record<string, string> = {
  DATABASE_URL: 'postgresql://local:test@localhost:5432/ict_atlas_test',
  [PERSISTENT_RATE_LIMIT_ENV.statementTimeoutMs]: '1500',
  [PERSISTENT_RATE_LIMIT_ENV.cleanupBatchSize]: '17',
};

const CLEANUP_REQUIRED_KEYS = [
  'DATABASE_URL',
  PERSISTENT_RATE_LIMIT_ENV.statementTimeoutMs,
  PERSISTENT_RATE_LIMIT_ENV.cleanupBatchSize,
] as const;

describe('Phase 04R — scheduled rate-limit cleanup configuration', () => {
  it('accepts valid cleanup settings without deferred IP/actor quotas or the HMAC secret', () => {
    const result = parsePersistentRateLimitCleanupConfig(VALID_CLEANUP_ENV);
    expect(result).toEqual({
      ok: true,
      config: {
        statementTimeoutMs: 1500,
        cleanupBatchSize: 17,
      },
    });
    if (result.ok) {
      expect(Object.isFrozen(result.config)).toBe(true);
      expect(result.config).not.toHaveProperty('databaseUrl');
      expect(result.config).not.toHaveProperty('keySecret');
    }
  });

  it('accepts inclusive min and max approved bounds without silent clamping or defaults', () => {
    const atMin = parsePersistentRateLimitCleanupConfig({
      DATABASE_URL: 'postgres://stub/db',
      [PERSISTENT_RATE_LIMIT_ENV.statementTimeoutMs]: '1000',
      [PERSISTENT_RATE_LIMIT_ENV.cleanupBatchSize]: '1',
    });
    expect(atMin).toEqual({
      ok: true,
      config: { statementTimeoutMs: 1_000, cleanupBatchSize: 1 },
    });

    const atMax = parsePersistentRateLimitCleanupConfig({
      DATABASE_URL: 'postgresql:///ict_atlas?host=/var/run/postgresql',
      [PERSISTENT_RATE_LIMIT_ENV.statementTimeoutMs]: '5000',
      [PERSISTENT_RATE_LIMIT_ENV.cleanupBatchSize]: '50',
    });
    expect(atMax).toEqual({
      ok: true,
      config: { statementTimeoutMs: 5_000, cleanupBatchSize: 50 },
    });

    for (const [envKey, badValue] of [
      [PERSISTENT_RATE_LIMIT_ENV.statementTimeoutMs, '999'],
      [PERSISTENT_RATE_LIMIT_ENV.statementTimeoutMs, '5001'],
      [PERSISTENT_RATE_LIMIT_ENV.cleanupBatchSize, '0'],
      [PERSISTENT_RATE_LIMIT_ENV.cleanupBatchSize, '51'],
    ] as const) {
      const rejected = parsePersistentRateLimitCleanupConfig({
        ...VALID_CLEANUP_ENV,
        [envKey]: badValue,
      });
      expect(rejected.ok).toBe(false);
      if (!rejected.ok) {
        expect(rejected.issues).toHaveLength(1);
        expect(rejected.issues[0]).toContain(envKey);
      }
    }
  });

  it('rejects empty env and each missing required cleanup variable without defaults', () => {
    const empty = parsePersistentRateLimitCleanupConfig({});
    expect(empty.ok).toBe(false);
    if (!empty.ok) {
      expect(empty.issues).toHaveLength(3);
      expect(Object.isFrozen(empty.issues)).toBe(true);
      for (const key of CLEANUP_REQUIRED_KEYS) {
        expect(empty.issues.join('\n')).toContain(key);
      }
    }

    for (const key of CLEANUP_REQUIRED_KEYS) {
      const env: Record<string, string | undefined> = { ...VALID_CLEANUP_ENV };
      delete env[key];
      const missing = parsePersistentRateLimitCleanupConfig(env);
      expect(missing.ok).toBe(false);
      if (!missing.ok) {
        expect(missing.issues).toHaveLength(1);
        expect(missing.issues[0]).toContain(key);
      }
    }
  });

  it('rejects blank and malformed DATABASE_URL values without echoing credentials', () => {
    const malformedUrls = [
      '',
      '   ',
      '\t\n',
      'not-a-url',
      'http://user:SuperSecretPassword@localhost:5432/ict_atlas',
      'mysql://user:SuperSecretPassword@localhost:3306/ict_atlas',
      'postgresql://',
      'postgres://',
      'postgresql://@:5432/ict_atlas',
    ];
    for (const rawUrl of malformedUrls) {
      const result = parsePersistentRateLimitCleanupConfig({
        ...VALID_CLEANUP_ENV,
        DATABASE_URL: rawUrl,
      });
      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.issues.join('\n')).toContain('DATABASE_URL');
        expect(result.issues.join('\n')).not.toContain('SuperSecretPassword');
      }
    }
  });

  describe('rejects non-canonical numeric syntax and overflow values', () => {
    const cleanupKeys = [
      PERSISTENT_RATE_LIMIT_ENV.statementTimeoutMs,
      PERSISTENT_RATE_LIMIT_ENV.cleanupBatchSize,
    ] as const;
    const cases = cleanupKeys.flatMap((envKey) =>
      MALFORMED_SYNTAX_AND_OVERFLOW_VALUES.map(([kind, raw]) => ({ envKey, kind, raw })),
    );

    it.each(cases)('rejects $envKey when given $kind ($raw)', ({ envKey, raw }) => {
      const result = parsePersistentRateLimitCleanupConfig({
        ...VALID_CLEANUP_ENV,
        [envKey]: raw,
      });
      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.issues.some((issue) => issue.includes(envKey))).toBe(true);
      }
    });
  });
});
