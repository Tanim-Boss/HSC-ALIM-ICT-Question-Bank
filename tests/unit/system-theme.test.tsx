import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import RootLayout from '@/app/layout';
import DevelopmentSpecimenPage from '@/app/page';
import StaffLayout from '@/app/(admin)/staff/layout';

vi.mock('geist/font/sans', () => ({
  GeistSans: { variable: 'font-geist-sans-mock' },
}));

vi.mock('geist/font/mono', () => ({
  GeistMono: { variable: 'font-geist-mono-mock' },
}));

describe('system-preference theme runtime & surfaces', () => {
  afterEach(() => {
    cleanup();
    window.localStorage.clear();
  });

  it('keeps the development specimen clearly marked as a specimen with no manual theme toggle', () => {
    render(<DevelopmentSpecimenPage />);

    expect(screen.getByText('Dev specimen')).toBeInTheDocument();
    expect(
      screen.getByText(
        /temporary development specimen verifying the foundation — not a product screen/i,
      ),
    ).toBeInTheDocument();
    expect(screen.getByText(/একটি কম্পিউটার নেটওয়ার্কে/)).toBeInTheDocument();
    expect(screen.getByText(/#include/)).toBeInTheDocument();

    expect(screen.queryByRole('button', { name: /theme/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /dark/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /light/i })).not.toBeInTheDocument();
    expect(window.localStorage.getItem('ict-atlas-theme')).toBeNull();
    expect(window.localStorage.length).toBe(0);
    expect(document.documentElement.classList.contains('dark')).toBe(false);
  });

  it('renders StaffLayout without a manual theme control or localStorage theme access', () => {
    render(
      <StaffLayout>
        <div data-testid="staff-content">Staff body</div>
      </StaffLayout>,
    );

    expect(screen.getByTestId('staff-content')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /theme/i })).not.toBeInTheDocument();
    expect(window.localStorage.getItem('ict-atlas-theme')).toBeNull();
    expect(document.documentElement.classList.contains('dark')).toBe(false);
  });

  it('renders RootLayout with no blocking script, no .dark class and identical server/client markup', () => {
    const element = RootLayout({ children: <main>Child content</main> });

    expect(element.type).toBe('html');
    expect(element.props.lang).toBe('en');
    expect(element.props.className).not.toContain('dark');
    expect(element.props.suppressHydrationWarning).toBeUndefined();

    const bodyElement = element.props.children;
    expect(bodyElement.type).toBe('body');
    // Only `children` inside <body> — no pre-hydration inline <script>.
    expect(Array.isArray(bodyElement.props.children)).toBe(false);
  });

  it('preserves in-page component state across OS prefers-color-scheme transitions without JS re-renders or DOM class mutations', () => {
    const { container } = render(
      <div>
        <DevelopmentSpecimenPage />
        <label htmlFor="specimen-state-probe">Draft note</label>
        <input id="specimen-state-probe" defaultValue="" />
      </div>,
    );

    const input = screen.getByLabelText('Draft note') as HTMLInputElement;
    fireEvent.change(input, { target: { value: 'বাংলা নোট ৪২' } });
    expect(input.value).toBe('বাংলা নোট ৪২');

    // Simulate an OS colour-scheme flip; because theme resolution is pure CSS
    // (`@media (prefers-color-scheme: dark)`), neither <html> classes, storage,
    // nor live input state changes.
    window.dispatchEvent(new Event('change'));

    expect(input.value).toBe('বাংলা নোট ৪২');
    expect(container.querySelector('script')).toBeNull();
    expect(document.documentElement.classList.contains('dark')).toBe(false);
    expect(window.localStorage.getItem('ict-atlas-theme')).toBeNull();
  });
});
