import { useState } from 'react';
import { Download, Menu, X } from 'lucide-react';
import {
  CV_DOWNLOAD_FILENAME,
  CV_PDF_URL,
  Locale,
  PROFILE,
  UI_COPY,
} from '../data/resumeData';

interface NavbarProps {
  locale: Locale;
  onLocaleChange: (next: Locale) => void;
}

export function Navbar({ locale, onLocaleChange }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinks = [
    { href: '#publications', label: UI_COPY.nav.publications[locale] },
    { href: '#projects', label: UI_COPY.nav.projects[locale] },
    { href: '#experience', label: UI_COPY.nav.experience[locale] },
    { href: '#skills', label: UI_COPY.nav.skills[locale] },
    { href: '#contact', label: UI_COPY.nav.contact[locale] },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-[#1E2634] bg-[#07090D]/95">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Single text element wordmark */}
        <a
          href="#top"
          className="font-display text-base font-semibold tracking-tight text-[#E6ECF5] transition-colors hover:text-[#E5A93C] whitespace-nowrap shrink-0"
        >
          {PROFILE.name[locale]}
        </a>

        {/* Zone 2: 5 clean single-line text navigation links */}
        <nav
          aria-label="Primary"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#98A4B8]"
        >
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="py-1 transition-colors hover:text-[#E6ECF5] hover:underline underline-offset-8 decoration-[#E5A93C]/70 whitespace-nowrap shrink-0"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: 1 primary action on desktop, compact menu trigger on mobile */}
        <div className="flex items-center gap-3 shrink-0">
          <a
            href={CV_PDF_URL}
            download={CV_DOWNLOAD_FILENAME}
            className="hidden sm:inline-flex items-center gap-2 rounded-lg bg-[#E5A93C] px-4 py-2 text-xs font-semibold text-[#07090D] transition-colors hover:bg-[#F0BC5E] whitespace-nowrap shrink-0"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{UI_COPY.nav.downloadCv[locale]}</span>
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#1E2634] text-[#C7D2E4] transition-colors hover:border-[#2B3547] hover:text-[#E6ECF5] md:hidden"
            aria-label={UI_COPY.nav.menu[locale]}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileOpen && (
        <div className="border-t border-[#1E2634] bg-[#0B0F17] px-4 py-4 md:hidden">
          <nav className="flex flex-col gap-1">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2.5 text-sm font-medium text-[#C7D2E4] transition-colors hover:bg-[#141A24] hover:text-[#E6ECF5]"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="mt-4 flex items-center justify-between gap-3 border-t border-[#1E2634] pt-4">
            <div
              dir="ltr"
              className="inline-flex items-center rounded-lg border border-[#1E2634] bg-[#07090D] p-1"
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
                  locale === 'en' ? 'bg-[#141A24] text-[#E6ECF5]' : 'text-[#98A4B8]'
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
                  locale === 'fa' ? 'bg-[#141A24] text-[#E6ECF5]' : 'text-[#98A4B8]'
                }`}
              >
                فارسی
              </button>
            </div>

            <a
              href={CV_PDF_URL}
              download={CV_DOWNLOAD_FILENAME}
              className="inline-flex items-center gap-2 rounded-lg bg-[#E5A93C] px-4 py-2 text-xs font-semibold text-[#07090D] whitespace-nowrap"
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
