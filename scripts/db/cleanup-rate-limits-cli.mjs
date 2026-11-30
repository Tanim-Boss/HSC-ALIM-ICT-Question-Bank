/**
 * Phase 04R — runtime-guarded launcher for the standalone rate-limit cleanup CLI.
 *
 * The Next.js web application supports Node.js >=20.9.0 (`package.json#engines`),
 * whereas `scripts/db/cleanup-rate-limits.ts` executes directly via Node's
 * unflagged built-in TypeScript type stripping (`>=22.18.0` in 22.x or `>=24.0.0`)
 * and `@prisma/client@7.10.1` (`^20.19 || ^22.12 || >=24.0`). Node 23.x is
 * outside `@prisma/client`'s declared engine range and is rejected entirely.
 *
 * Keeping this entrypoint in plain ESM JavaScript (with no Node-22-only CLI
 * flags in `package.json`) ensures unsupported runtimes such as Node 20.x,
 * Node 22.0–22.17.x, and Node 23.x fail closed with a structured configuration
 * error before attempting TypeScript loading or database initialization.
 */

import { realpathSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const CLEANUP_CLI_MIN_NODE_VERSION = '22.18.0';
export const CLEANUP_CLI_MIN_NODE_RANGE =
  '>=22.18.0 <23.0.0 || >=24.0.0 (stable Node 22.18.0+ or >=24.0.0; Node 23.x and prereleases are unsupported)';

const NODE_SEMVER_RE = /^v?(\d+)\.(\d+)\.(\d+)(?:-([^\s+]+))?(?:\+([0-9A-Za-z.-]+))?$/;

/**
 * Parse a stable Node.js semantic version string.
 * Prerelease versions (e.g. `-rc.1`, `-beta.1`, `-nightly.20261130`) are
 * explicitly rejected (`null`) so they are never treated as stable releases.
 * @param {string | undefined} version
 * @returns {{ readonly major: number; readonly minor: number; readonly patch: number } | null}
 */
export function parseCleanupNodeVersion(version) {
  if (typeof version !== 'string') return null;
  const match = NODE_SEMVER_RE.exec(version.trim());
  if (!match) return null;
  const prerelease = match[4];
  if (prerelease !== undefined) return null;
  const major = Number(match[1]);
  const minor = Number(match[2]);
  const patch = Number(match[3]);
  if (
    !Number.isSafeInteger(major) ||
    !Number.isSafeInteger(minor) ||
    !Number.isSafeInteger(patch)
  ) {
    return null;
  }
  return Object.freeze({ major, minor, patch });
}

/**
 * Return true when the Node.js runtime satisfies both unflagged built-in
 * TypeScript type stripping (`>=22.18.0`) and `@prisma/client@7.10.1`
 * declared engine compatibility (`^20.19 || ^22.12 || >=24.0`):
 * Node `22.18.0+` (within 22.x) or `>=24.0.0`. Every Node `23.x` release
 * is rejected because it falls outside Prisma's declared engine range.
 * @param {string | undefined} version
 * @returns {boolean}
 */
export function isSupportedCleanupNodeVersion(version) {
  const parsed = parseCleanupNodeVersion(version);
  if (!parsed) return false;
  if (parsed.major === 22) return parsed.minor >= 18;
  return parsed.major >= 24;
}

/**
 * Validate the Node.js runtime contract for `db:cleanup-rate-limits`.
 * @param {string | undefined} [version]
 * @returns {
 *   | { readonly ok: true; readonly actualNode: string; readonly requiredNode: string }
 *   | { readonly ok: false; readonly actualNode: string; readonly requiredNode: string; readonly issues: string }
 * }
 */
export function checkCleanupNodeRuntime(version = process.versions.node) {
  const actualNode =
    typeof version === 'string' && version.trim().length > 0 ? version.trim() : 'unknown';
  if (isSupportedCleanupNodeVersion(actualNode)) {
    return Object.freeze({
      ok: true,
      actualNode,
      requiredNode: CLEANUP_CLI_MIN_NODE_VERSION,
    });
  }
  return Object.freeze({
    ok: false,
    actualNode,
    requiredNode: CLEANUP_CLI_MIN_NODE_VERSION,
    issues:
      `NODE_VERSION: db:cleanup-rate-limits requires Node.js ${CLEANUP_CLI_MIN_NODE_RANGE} ` +
      `for unflagged built-in TypeScript execution and @prisma/client compatibility; found ${actualNode}`,
  });
}

/**
 * @param {Record<string, string | number | boolean | null | undefined>} fields
 */
function emitFailureJson(fields) {
  /** @type {Record<string, string | number | boolean | null | undefined>} */
  const entry = {};
  for (const [key, value] of Object.entries(fields)) {
    if (value !== undefined) entry[key] = value;
  }
  entry['level'] = 'error';
  entry['time'] = new Date().toISOString();
  entry['event'] = 'rate_limit_cleanup.failed';
  console.error(JSON.stringify(entry));
}

/**
 * Suppresses `MODULE_TYPELESS_PACKAGE_JSON` emitted when Node imports `.ts`
 * modules inside a package without `"type": "module"`, while keeping the
 * Node invocation compatible with older runtimes that lack `--disable-warning`.
 * @template T
 * @param {() => Promise<T>} fn
 * @returns {Promise<T>}
 */
async function withSuppressedTypelessModuleWarning(fn) {
  const originalEmitWarning = process.emitWarning.bind(process);
  /**
   * @param {string | Error} warning
   * @param {...unknown} args
   */
  process.emitWarning = (warning, ...args) => {
    const first = args[0];
    const second = args[1];
    const code =
      typeof second === 'string'
        ? second
        : typeof first === 'object' && first !== null && 'code' in first
          ? /** @type {{ code?: unknown }} */ (first).code
          : typeof warning === 'object' && warning !== null && 'code' in warning
            ? /** @type {{ code?: unknown }} */ (warning).code
            : undefined;
    if (code === 'MODULE_TYPELESS_PACKAGE_JSON') {
      return;
    }
    return /** @type {(...a: unknown[]) => void} */ (originalEmitWarning)(warning, ...args);
  };
  try {
    return await fn();
  } finally {
    process.emitWarning = originalEmitWarning;
  }
}

/**
 * @typedef {{
 *   readonly nodeVersion?: string;
 *   readonly env?: Record<string, string | undefined>;
 *   readonly db?: unknown;
 *   readonly createDb?: unknown;
 *   readonly runCli?: (
 *     argv: readonly string[],
 *     options?: Record<string, unknown>,
 *   ) => Promise<{ readonly exitCode: number; readonly result: Record<string, unknown> }>;
 *   readonly logError?: (fields: Record<string, string | number | boolean | null | undefined>) => void;
 * }} CleanupLauncherOptions
 */

/**
 * Enforce the CLI's minimum Node runtime before importing TypeScript modules or
 * reading database configuration, then delegate to `cleanup-rate-limits.ts`.
 * @param {readonly string[]} [argv]
 * @param {CleanupLauncherOptions} [options]
 * @returns {Promise<{ readonly exitCode: number; readonly result: Record<string, unknown> }>}
 */
export async function runCleanupLauncher(argv = [], options = {}) {
  const runtime = checkCleanupNodeRuntime(options.nodeVersion ?? process.versions.node);
  if (!runtime.ok) {
    const logError = options.logError ?? emitFailureJson;
    logError({
      outcome: 'failed',
      errorCategory: 'configuration_invalid',
      durationMs: 0,
      errorName: 'UnsupportedNodeRuntimeError',
      requiredNode: runtime.requiredNode,
      actualNode: runtime.actualNode,
      invalidConfigCount: 1,
      issues: runtime.issues,
    });
    return {
      exitCode: 1,
      result: {
        ok: false,
        outcome: 'failed',
        errorCategory: 'configuration_invalid',
        durationMs: 0,
      },
    };
  }

  if (options.runCli) {
    return options.runCli(argv, options);
  }

  return withSuppressedTypelessModuleWarning(async () => {
    const { runCleanupCli } = await import('./cleanup-rate-limits.ts');
    return runCleanupCli(argv, /** @type {Record<string, unknown>} */ (options));
  });
}

function isMainEntrypoint() {
  const entry = process.argv[1];
  if (!entry) return false;
  try {
    return realpathSync(resolve(entry)) === realpathSync(fileURLToPath(import.meta.url));
  } catch {
    return false;
  }
}

if (isMainEntrypoint()) {
  runCleanupLauncher(process.argv.slice(2)).then(
    ({ exitCode }) => {
      process.exit(exitCode);
    },
    (error) => {
      const errorName =
        error instanceof Error
          ? error.constructor.name === 'Error'
            ? error.name
            : error.constructor.name
          : typeof error;
      emitFailureJson({
        outcome: 'failed',
        errorCategory: 'unexpected_error',
        durationMs: 0,
        errorName,
      });
      process.exit(1);
    },
  );
}
