import { useState } from 'react';
import { Download, Menu, Moon, Sun, X } from 'lucide-react';
import {
  CV_DOWNLOAD_FILENAME,
  CV_PDF_URL,
  Locale,
  PROFILE,
  UI_COPY,
} from '../data/resumeData';

export type Theme = 'dark' | 'light';

interface NavbarProps {
  locale: Locale;
  onLocaleChange: (next: Locale) => void;
  theme: Theme;
  onToggleTheme: () => void;
}

export function Navbar({ locale, onLocaleChange, theme, onToggleTheme }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinks = [
    { href: '#publications', label: UI_COPY.nav.publications[locale] },
    { href: '#experience', label: UI_COPY.nav.experience[locale] },
    { href: '#skills', label: UI_COPY.nav.skills[locale] },
    { href: '#contact', label: UI_COPY.nav.contact[locale] },
  ];

  const themeAriaLabel =
    theme === 'dark'
      ? locale === 'fa'
        ? 'تغییر به تم روشن'
        : 'Switch to light theme'
      : locale === 'fa'
        ? 'تغییر به تم تیره'
        : 'Switch to dark theme';

  return (
    <header className="sticky top-0 z-40 border-b border-hairline bg-canvas/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-6 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Single text element wordmark */}
        <a
          href="#top"
          className="font-display text-base font-semibold tracking-tight text-ink transition-colors hover:text-accent whitespace-nowrap shrink-0"
        >
          {PROFILE.name[locale]}
        </a>

        {/* Zone 2: Clean single-line text navigation links */}
        <nav
          aria-label="Primary"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-ink-muted"
        >
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="py-1 transition-colors hover:text-ink hover:underline underline-offset-8 decoration-accent/70 whitespace-nowrap shrink-0"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Theme toggle + Download CV + Mobile menu */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={themeAriaLabel}
            title={themeAriaLabel}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-hairline bg-surface text-ink-body transition-colors hover:border-hairline-strong hover:text-accent"
          >
            {theme === 'dark' ? (
              <Sun className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Moon className="h-4 w-4" aria-hidden="true" />
            )}
          </button>

          <a
            href={CV_PDF_URL}
            download={CV_DOWNLOAD_FILENAME}
            className="hidden sm:inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2 text-xs font-semibold text-accent-ink transition-colors hover:bg-accent-hover whitespace-nowrap shrink-0"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{UI_COPY.nav.downloadCv[locale]}</span>
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-hairline text-ink-body transition-colors hover:border-hairline-strong hover:text-ink md:hidden"
            aria-label={UI_COPY.nav.menu[locale]}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileOpen && (
        <div className="border-t border-hairline bg-surface px-4 py-4 md:hidden">
          <nav className="flex flex-col gap-1">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2.5 text-sm font-medium text-ink-body transition-colors hover:bg-surface-hover hover:text-ink"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="mt-4 flex items-center justify-between gap-3 border-t border-hairline pt-4">
            <div
              dir="ltr"
              className="inline-flex items-center rounded-lg border border-hairline bg-canvas p-1"
              role="group"
              aria-label="Language"
            >
              <button
                type="button"
                onClick={() => {
                  onLocaleChange('en');
                  setMobileOpen(false);
                }}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  locale === 'en' ? 'bg-surface-active text-ink' : 'text-ink-muted'
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => {
                  onLocaleChange('fa');
                  setMobileOpen(false);
                }}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  locale === 'fa' ? 'bg-surface-active text-ink' : 'text-ink-muted'
                }`}
              >
                فارسی
              </button>
            </div>

            <a
              href={CV_PDF_URL}
              download={CV_DOWNLOAD_FILENAME}
              className="inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2 text-xs font-semibold text-accent-ink whitespace-nowrap"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{UI_COPY.nav.downloadCv[locale]}</span>
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
