import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * Design-token parity & system-preference theme architecture guard.
 *
 * The approved design system (README §17.2, docs/design/design-system.md §3,
 * docs/design/implementation-guidelines.md §2, docs/design/tokens.json) makes
 * OS/browser `prefers-color-scheme` the sole theme authority:
 *   - Light token set in `:root` with `color-scheme: light`
 *   - Dark token set in `@media (prefers-color-scheme: dark)` with `color-scheme: dark`
 *   - Print token set in `@media print` forced to ink-on-paper Light
 *   - Tailwind `darkMode: 'media'`
 *   - No manual ThemeToggle, no localStorage/cookie theme persistence, no
 *     blocking theme init script, no `.dark` class selector, and no client-side
 *     `matchMedia` theme effect.
 */

const repoRoot = join(__dirname, '..', '..');
const read = (relative: string) => readFileSync(join(repoRoot, relative), 'utf8');

interface TokensFile {
  color: {
    palette: {
      light: Record<string, { $value: string }>;
      dark: Record<string, { $value: string }>;
      shared: Record<string, { $value: string }>;
    };
  };
}

const tokens = JSON.parse(read('docs/design/tokens.json')) as TokensFile;
const globals = read('app/globals.css');

const hexToRgbTriplet = (hex: string) => {
  const normalized = hex.replace('#', '');
  return [0, 2, 4]
    .map((index) => Number.parseInt(normalized.slice(index, index + 2), 16))
    .join(' ');
};

const extractBalancedBlock = (source: string, marker: string): string => {
  const markerIndex = source.indexOf(marker);
  if (markerIndex === -1) {
    throw new Error(`app/globals.css is missing block "${marker}"`);
  }
  const openBrace = source.indexOf('{', markerIndex);
  if (openBrace === -1) {
    throw new Error(`app/globals.css has no opening brace after "${marker}"`);
  }
  let depth = 0;
  for (let i = openBrace; i < source.length; i += 1) {
    if (source[i] === '{') depth += 1;
    else if (source[i] === '}') {
      depth -= 1;
      if (depth === 0) {
        return source.slice(markerIndex, i + 1);
      }
    }
  }
  throw new Error(`app/globals.css has unbalanced braces for "${marker}"`);
};

const stripCssComments = (css: string) => css.replace(/\/\*[\s\S]*?\*\//g, '');

const themeBlock = (() => {
  const cleanCss = stripCssComments(globals);
  const darkMarker = '@media (prefers-color-scheme: dark)';
  const printMarker = '@media print';
  const darkStart = cleanCss.indexOf(darkMarker);
  const printStart = cleanCss.indexOf(printMarker);
  if (darkStart === -1) {
    throw new Error('app/globals.css is missing @media (prefers-color-scheme: dark)');
  }
  if (printStart === -1) {
    throw new Error('app/globals.css is missing @media print');
  }
  return {
    light: extractBalancedBlock(cleanCss.slice(0, darkStart), ':root'),
    dark: extractBalancedBlock(cleanCss, darkMarker),
    print: extractBalancedBlock(cleanCss, printMarker),
    darkStart,
    printStart,
  };
})();

const extractCustomPropertyNames = (cssBlock: string): string[] => {
  const matches = cssBlock.matchAll(/^\s*(--[a-z0-9-]+)\s*:/gm);
  return Array.from(new Set(Array.from(matches, (match) => match[1]!))).sort();
};

const collectSourceFiles = (dir: string): string[] => {
  const entries = readdirSync(dir);
  const files: string[] = [];
  for (const entry of entries) {
    const full = join(dir, entry);
    const stat = statSync(full);
    if (stat.isDirectory()) {
      if (entry === 'generated') continue;
      files.push(...collectSourceFiles(full));
    } else if (/\.(ts|tsx|js|jsx|mjs|css)$/.test(entry)) {
      files.push(full);
    }
  }
  return files;
};

// tokens.json palette key -> CSS variable name (documented in tokens.json cssVariable extensions)
const lightVariables: Record<string, string> = {
  canvas: '--canvas',
  surface: '--surface',
  ink: '--ink',
  muted: '--muted',
  mutedStrong: '--muted-strong',
  border: '--border',
  teal: '--teal',
  tealTint: '--teal-tint',
  amber: '--amber',
  red: '--red',
};

const darkVariables: Record<string, string> = { ...lightVariables }; // same names in both themes
delete (darkVariables as Record<string, string>).mutedStrong; // dark strong == muted (approved mirror)

describe('globals.css primitive tokens match tokens.json (light preference / :root)', () => {
  it('sets color-scheme: light on :root for native controls and scrollbars', () => {
    expect(themeBlock.light).toMatch(/\bcolor-scheme:\s*light;/);
  });

  for (const [paletteKey, variable] of Object.entries(lightVariables)) {
    it(`${variable} mirrors ${paletteKey}`, () => {
      const expected = hexToRgbTriplet(tokens.color.palette.light[paletteKey]!.$value);
      expect(themeBlock.light).toContain(`${variable}: ${expected};`);
    });
  }
});

describe('globals.css primitive tokens match tokens.json (dark preference)', () => {
  it('scopes dark overrides to :root inside @media (prefers-color-scheme: dark) with color-scheme: dark', () => {
    expect(themeBlock.dark).toMatch(/@media\s*\(prefers-color-scheme:\s*dark\)\s*\{\s*:root\s*\{/);
    expect(themeBlock.dark).toMatch(/\bcolor-scheme:\s*dark;/);
  });

  for (const [paletteKey, variable] of Object.entries(darkVariables)) {
    it(`${variable} mirrors ${paletteKey}`, () => {
      const expected = hexToRgbTriplet(tokens.color.palette.dark[paletteKey]!.$value);
      expect(themeBlock.dark).toContain(`${variable}: ${expected};`);
    });
  }

  it('--muted-strong mirrors dark muted (documented dark simplification)', () => {
    const expected = hexToRgbTriplet(tokens.color.palette.dark.muted!.$value);
    expect(themeBlock.dark).toContain(`--muted-strong: ${expected};`);
  });
});

describe('semantic token parity and CSS-only theme resolution', () => {
  const typographyVariables = new Set(['--font-bengali', '--font-mono', '--font-sans']);

  it('preserves the exact same color/elevation semantic token names across light, dark and print', () => {
    const lightColorTokens = extractCustomPropertyNames(themeBlock.light).filter(
      (name) => !typographyVariables.has(name),
    );
    const darkColorTokens = extractCustomPropertyNames(themeBlock.dark);
    const printColorTokens = extractCustomPropertyNames(themeBlock.print);

    expect(darkColorTokens).toEqual(lightColorTokens);
    expect(printColorTokens).toEqual(lightColorTokens);
  });

  it('does not depend on any .dark class selector in globals.css', () => {
    expect(stripCssComments(globals)).not.toMatch(/\.dark\b/);
  });

  it('keeps shared constants identical in light, dark and print', () => {
    const expectedElevated = hexToRgbTriplet(tokens.color.palette.shared.elevated!.$value);
    const expectedAccent = hexToRgbTriplet(tokens.color.palette.shared.accent!.$value);
    const expectedCodeInk = hexToRgbTriplet(tokens.color.palette.shared.codeInk!.$value);

    for (const value of [expectedElevated, expectedAccent, expectedCodeInk]) {
      expect(themeBlock.light).toContain(value);
      expect(themeBlock.dark).toContain(value);
      expect(themeBlock.print).toContain(value);
    }
  });
});

describe('print styles remain theme-independent ink-on-paper Light', () => {
  it('places @media print after @media (prefers-color-scheme: dark) so equal :root specificity resolves to Light', () => {
    expect(themeBlock.printStart).toBeGreaterThan(themeBlock.darkStart);
  });

  it('forces color-scheme: light and light ink-on-paper palette tokens inside @media print', () => {
    expect(themeBlock.print).toMatch(/\bcolor-scheme:\s*light;/);
    expect(themeBlock.print).toContain(
      `--surface: ${hexToRgbTriplet(tokens.color.palette.light.surface!.$value)};`,
    );
    expect(themeBlock.print).toContain(
      `--canvas: ${hexToRgbTriplet(tokens.color.palette.light.surface!.$value)};`,
    );
    expect(themeBlock.print).toContain(
      `--ink: ${hexToRgbTriplet(tokens.color.palette.light.ink!.$value)};`,
    );
    expect(themeBlock.print).toContain(
      `--teal: ${hexToRgbTriplet(tokens.color.palette.light.teal!.$value)};`,
    );
    expect(themeBlock.print).toContain('--shadow-popover: none;');
    expect(themeBlock.print).toContain('--shadow-dialog: none;');
    expect(themeBlock.print).toContain('--shadow-drag: none;');
  });
});

describe('no manual theme controls, persistence or pre-hydration scripts', () => {
  it('removes the obsolete ThemeToggle component', () => {
    expect(existsSync(join(repoRoot, 'components/theme-toggle.tsx'))).toBe(false);
  });

  it('contains no blocking theme script or suppressHydrationWarning workaround in app/layout.tsx', () => {
    const layout = read('app/layout.tsx');
    expect(layout).not.toMatch(/themeInitScript/);
    expect(layout).not.toMatch(/dangerouslySetInnerHTML/);
    expect(layout).not.toMatch(/suppressHydrationWarning/);
    expect(layout).not.toMatch(/localStorage/);
    expect(layout).not.toMatch(/ict-atlas-theme/);
  });

  it('contains no manual theme toggle, stored theme key, .dark class toggle or client matchMedia theme listener in application code', () => {
    const appSourceFiles = ['app', 'components', 'lib'].flatMap((dir) =>
      collectSourceFiles(join(repoRoot, dir)),
    );

    for (const file of appSourceFiles) {
      const content = readFileSync(file, 'utf8');
      expect(content, `${file} references ThemeToggle`).not.toMatch(/\bThemeToggle\b/);
      expect(content, `${file} references theme-toggle`).not.toMatch(/theme-toggle/);
      expect(content, `${file} references ict-atlas-theme`).not.toMatch(/ict-atlas-theme/);
      expect(content, `${file} uses localStorage`).not.toMatch(/\blocalStorage\b/);
      expect(content, `${file} uses matchMedia`).not.toMatch(/\bmatchMedia\b/);
      expect(content, `${file} toggles .dark on documentElement`).not.toMatch(
        /classList\.(?:add|remove|toggle|contains)\(\s*['"]dark['"]/,
      );
    }
  });
});

describe('no raw hex colours in application components', () => {
  // app/layout.tsx carries hex values in viewport themeColor metadata and
  // app/icon.svg is a standalone SVG favicon — neither is component styling.
  const filesToScan = ['app/page.tsx', 'app/(admin)/staff/layout.tsx', 'components/brand-mark.tsx'];
  const hexPattern = /#[0-9a-fA-F]{3,8}\b/;

  for (const file of filesToScan) {
    it(`${file} contains no hex literals`, () => {
      expect(read(file)).not.toMatch(hexPattern);
    });
  }
});

describe('tailwind.config.ts keeps the approved mapping strategy', () => {
  it('uses the media-preference darkMode strategy and rgb(var()) alpha-aware colours', async () => {
    const configModule = await import('../../tailwind.config');
    const config = configModule.default;
    expect(config.darkMode).toBe('media');
    const colors = (config.theme?.extend?.colors ?? {}) as Record<string, unknown>;
    for (const key of [
      'canvas',
      'surface',
      'elevated',
      'ink',
      'muted',
      'border',
      'teal',
      'amber',
      'red',
      'accent',
      'code-surface',
      'code-ink',
      'focus',
    ]) {
      expect(colors, `missing color token "${key}"`).toHaveProperty(key);
    }
  });
});
