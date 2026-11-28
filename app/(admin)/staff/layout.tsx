import type { Metadata } from 'next';

import { BrandMark } from '@/components/brand-mark';
import { ThemeToggle } from '@/components/theme-toggle';

export const metadata: Metadata = {
  title: {
    default: 'Staff workspace',
    template: '%s · ICT Atlas',
  },
  description: 'Staff-only workspace for the ICT Atlas question bank.',
  // Staff surfaces must never be indexed.
  robots: { index: false, follow: false },
};

/**
 * Shell for the staff (administrative) surface.
 *
 * Authorization is NOT decided here — the page-level content loads through
 * the staff API, which enforces authentication and `question.read_staff` on
 * every request. This shell contributes chrome only: brand, section label,
 * theme control and a consistent landmark structure.
 */
export default function StaffLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:start-4 focus:top-4 focus:z-50 focus:rounded-control focus:bg-surface focus:px-4 focus:py-2 focus:text-button focus:text-ink focus:shadow-popover"
      >
        Skip to content
      </a>

      <header className="sticky top-0 z-40 border-b border-border bg-surface/95 backdrop-blur-sm">
        <div className="mx-auto flex h-14 max-w-app-shell items-center justify-between gap-3 px-4 sm:h-topbar sm:px-6 xl:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <BrandMark className="h-6 w-6 shrink-0 text-ink" />
            <p className="truncate text-button font-heading tracking-tight">
              <span className="font-strong">ICT</span> Atlas
            </p>
            <span aria-hidden="true" className="hidden h-5 w-px bg-border sm:block" />
            <p className="hidden text-label uppercase tracking-wide text-muted-strong sm:block">
              Staff <span lang="bn">· স্টাফ</span>
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <span className="hidden rounded-micro border border-border bg-canvas px-2 py-1 text-micro font-medium uppercase tracking-wide text-muted-strong md:inline-block">
              Read-only
            </span>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main
        id="main"
        className="mx-auto w-full max-w-app-shell flex-1 px-4 py-6 sm:px-6 sm:py-8 xl:px-8"
      >
        {children}
      </main>

      <footer className="border-t border-border bg-surface">
        <div className="mx-auto flex max-w-app-shell flex-wrap items-center justify-between gap-2 px-4 py-3 sm:px-6 xl:px-8">
          <p className="text-micro text-muted-strong">ICT Atlas · staff workspace · read-only</p>
          <p className="text-micro text-muted-strong">
            Answer keys are visible to authorized staff only
          </p>
        </div>
      </footer>
    </div>
  );
}
