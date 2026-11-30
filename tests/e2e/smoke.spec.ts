import { expect, test } from '@playwright/test';

/**
 * Application-shell smoke test (not a product flow).
 * Verifies:
 *   - boot, document title, single H1, Bengali + English + mixed-script C code rendering
 *   - OS/browser `prefers-color-scheme` resolution (light, dark, live change)
 *   - `color-scheme` parity for native controls and scrollbars
 *   - absence of manual theme controls, stored theme keys, blocking theme scripts
 *     and `.dark` class dependencies
 *   - zero hydration warnings or console/page errors
 *   - theme-independent ink-on-paper Light print rendering regardless of OS theme
 *
 * WHY THIS RUNS AGAINST THE PRODUCTION BUNDLE IN CI
 * -------------------------------------------------
 * `playwright.config.ts` builds and serves the production bundle (`next build`
 * + `next start`) in CI, where no dev-only HMR websocket client exists, so a
 * failure here means the shipped application is broken.
 */
test.describe('application shell', () => {
  test('resolves light, dark and print themes solely from system preference with no manual toggle, storage or hydration mismatch', async ({
    page,
  }) => {
    const consoleIssues: string[] = [];
    const pageErrors: string[] = [];

    page.on('console', (msg) => {
      const text = msg.text();
      if (msg.type() === 'error' || /hydration|did not match|server-rendered html/i.test(text)) {
        consoleIssues.push(`[${msg.type()}] ${text}`);
      }
    });
    page.on('pageerror', (err) => {
      pageErrors.push(err.message);
    });

    // 1. Start under explicit dark OS preference to verify first-paint dark resolution
    //    without any hydration mismatch or flash workaround.
    await page.emulateMedia({ colorScheme: 'dark', media: 'screen' });
    await page.goto('/');

    await expect(page).toHaveTitle(/ICT Atlas/);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(page.getByText('Dev specimen')).toBeVisible();

    // Bengali fixture from docs/design/typography.md renders as text (not rasterized).
    await expect(page.getByText(/একটি কম্পিউটার নেটওয়ার্কে/)).toBeVisible();
    // Geist Mono code surface renders the C fixture with a Bengali comment.
    await expect(page.getByText(/#include/)).toBeVisible();

    // No manual theme toggle button anywhere in the DOM.
    await expect(page.getByRole('button', { name: /theme/i })).toHaveCount(0);

    // No `.dark` class on <html>, no stored theme key, no inline theme bootstrap script.
    const darkDiagnostics = await page.evaluate(() => {
      const rootStyle = window.getComputedStyle(document.documentElement);
      const bodyStyle = window.getComputedStyle(document.body);
      const codePre = document.querySelector('pre.code-surface');
      const codeStyle = codePre ? window.getComputedStyle(codePre) : null;
      const inlineScripts = Array.from(document.querySelectorAll('body script')).filter((script) =>
        /ict-atlas-theme|localStorage|classList\.(add|remove|toggle)\(['"]dark['"]/.test(
          script.textContent ?? '',
        ),
      );
      return {
        hasDarkClass: document.documentElement.classList.contains('dark'),
        colorScheme: rootStyle.colorScheme,
        canvasVar: rootStyle.getPropertyValue('--canvas').trim(),
        inkVar: rootStyle.getPropertyValue('--ink').trim(),
        bodyBg: bodyStyle.backgroundColor,
        bodyColor: bodyStyle.color,
        codeBg: codeStyle?.backgroundColor ?? null,
        codeColor: codeStyle?.color ?? null,
        storedTheme: window.localStorage.getItem('ict-atlas-theme'),
        storageKeys: Object.keys(window.localStorage),
        cookies: document.cookie,
        themeBootstrapScripts: inlineScripts.length,
      };
    });

    expect(darkDiagnostics.hasDarkClass).toBe(false);
    expect(darkDiagnostics.colorScheme).toBe('dark');
    expect(darkDiagnostics.canvasVar).toBe('9 11 13');
    expect(darkDiagnostics.inkVar).toBe('242 244 245');
    expect(darkDiagnostics.bodyBg).toBe('rgb(9, 11, 13)');
    expect(darkDiagnostics.bodyColor).toBe('rgb(242, 244, 245)');
    expect(darkDiagnostics.codeBg).toBe('rgb(27, 32, 36)');
    expect(darkDiagnostics.codeColor).toBe('rgb(242, 244, 245)');
    expect(darkDiagnostics.storedTheme).toBeNull();
    expect(darkDiagnostics.storageKeys).toEqual([]);
    expect(darkDiagnostics.cookies).not.toContain('theme');
    expect(darkDiagnostics.themeBootstrapScripts).toBe(0);

    // Record live DOM reference + scroll/selection state before flipping OS preference
    // to verify live preference updates happen without reload or state loss.
    await page.evaluate(() => {
      (window as unknown as { __specimenProbe?: string }).__specimenProbe = 'preserved-view-state';
    });

    // 2. Flip OS preference to light live while the page is open.
    await page.emulateMedia({ colorScheme: 'light', media: 'screen' });

    const lightDiagnostics = await page.evaluate(() => {
      const rootStyle = window.getComputedStyle(document.documentElement);
      const bodyStyle = window.getComputedStyle(document.body);
      const codePre = document.querySelector('pre.code-surface');
      const codeStyle = codePre ? window.getComputedStyle(codePre) : null;
      return {
        hasDarkClass: document.documentElement.classList.contains('dark'),
        colorScheme: rootStyle.colorScheme,
        canvasVar: rootStyle.getPropertyValue('--canvas').trim(),
        inkVar: rootStyle.getPropertyValue('--ink').trim(),
        bodyBg: bodyStyle.backgroundColor,
        bodyColor: bodyStyle.color,
        codeBg: codeStyle?.backgroundColor ?? null,
        codeColor: codeStyle?.color ?? null,
        storedTheme: window.localStorage.getItem('ict-atlas-theme'),
        probe: (window as unknown as { __specimenProbe?: string }).__specimenProbe,
      };
    });

    expect(lightDiagnostics.hasDarkClass).toBe(false);
    expect(lightDiagnostics.colorScheme).toBe('light');
    expect(lightDiagnostics.canvasVar).toBe('250 250 250');
    expect(lightDiagnostics.inkVar).toBe('23 25 27');
    expect(lightDiagnostics.bodyBg).toBe('rgb(250, 250, 250)');
    expect(lightDiagnostics.bodyColor).toBe('rgb(23, 25, 27)');
    // Code surface remains dark in both themes (README §17.2).
    expect(lightDiagnostics.codeBg).toBe('rgb(27, 32, 36)');
    expect(lightDiagnostics.codeColor).toBe('rgb(242, 244, 245)');
    expect(lightDiagnostics.storedTheme).toBeNull();
    expect(lightDiagnostics.probe).toBe('preserved-view-state');

    // 3. Print styles remain theme-independent ink-on-paper Light even when OS prefers dark.
    await page.emulateMedia({ colorScheme: 'dark', media: 'print' });

    const printDiagnostics = await page.evaluate(() => {
      const rootStyle = window.getComputedStyle(document.documentElement);
      const bodyStyle = window.getComputedStyle(document.body);
      return {
        colorScheme: rootStyle.colorScheme,
        canvasVar: rootStyle.getPropertyValue('--canvas').trim(),
        surfaceVar: rootStyle.getPropertyValue('--surface').trim(),
        inkVar: rootStyle.getPropertyValue('--ink').trim(),
        bodyBg: bodyStyle.backgroundColor,
        bodyColor: bodyStyle.color,
      };
    });

    expect(printDiagnostics.colorScheme).toBe('light');
    expect(printDiagnostics.canvasVar).toBe('255 255 255');
    expect(printDiagnostics.surfaceVar).toBe('255 255 255');
    expect(printDiagnostics.inkVar).toBe('23 25 27');
    expect(printDiagnostics.bodyBg).toBe('rgb(255, 255, 255)');
    expect(printDiagnostics.bodyColor).toBe('rgb(23, 25, 27)');

    expect(consoleIssues).toEqual([]);
    expect(pageErrors).toEqual([]);
  });
});
