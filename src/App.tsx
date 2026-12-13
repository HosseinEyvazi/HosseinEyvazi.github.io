/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useState } from 'react';
import { ArrowUpRight, Check, Download, Mail } from 'lucide-react';
import {
  CV_DOWNLOAD_FILENAME,
  CV_PDF_URL,
  Locale,
  PORTRAIT_URL,
  PROFILE,
  UI_COPY,
} from './data/resumeData';
import { Navbar, Theme } from './components/Navbar';
import { AmbientNeuralGraph } from './components/AmbientNeuralGraph';
import { TiltCard } from './components/TiltCard';
import { PublicationsSection } from './components/PublicationsSection';
import { CareerAndSkillsSection } from './components/CareerAndSkillsSection';
import { ContactFooter } from './components/ContactFooter';

const LOCALE_STORAGE_KEY = 'hossein_eyvazi_locale';
const THEME_STORAGE_KEY = 'hossein_eyvazi_theme';

function readInitialLocale(): Locale {
  try {
    const saved = window.localStorage.getItem(LOCALE_STORAGE_KEY);
    if (saved === 'fa' || saved === 'en') return saved;
  } catch {
    // ignore storage restrictions
  }
  return 'en';
}

function readInitialTheme(): Theme {
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'light' || saved === 'dark') return saved;
  } catch {
    // ignore storage restrictions
  }
  return 'dark';
}

export default function App() {
  const [locale, setLocale] = useState<Locale>(readInitialLocale);
  const [theme, setTheme] = useState<Theme>(readInitialTheme);
  const [toast, setToast] = useState<string | null>(null);
  const [portraitError, setPortraitError] = useState<boolean>(false);

  useEffect(() => {
    const html = document.documentElement;
    html.lang = locale;
    html.dir = locale === 'fa' ? 'rtl' : 'ltr';
    document.title =
      locale === 'fa'
        ? 'حسین عیوضی — دانشمند داده و پژوهشگر هوش مصنوعی'
        : 'Hossein Eyvazi — Data Scientist & AI Researcher';
    try {
      window.localStorage.setItem(LOCALE_STORAGE_KEY, locale);
    } catch {
      // ignore storage restrictions
    }
  }, [locale]);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // ignore storage restrictions
    }
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const notify = useCallback((message: string) => {
    setToast(message);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 2600);
    return () => window.clearTimeout(timer);
  }, [toast]);

  return (
    <div id="top" className="min-h-screen bg-canvas text-ink">
      <Navbar
        locale={locale}
        onLocaleChange={setLocale}
        theme={theme}
        onToggleTheme={toggleTheme}
      />

      <main>
        {/* Editorial Split-Screen Hero + Ambient Neural Backdrop */}
        <section className="relative overflow-hidden">
          <AmbientNeuralGraph theme={theme} />

          <div className="relative z-10 mx-auto max-w-6xl px-4 pb-14 pt-10 sm:px-6 lg:px-8 lg:pb-16 lg:pt-14">
            <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12 lg:gap-12">
              {/* Left column: Affiliation kicker, bilingual switch, editorial headline & CTAs */}
              <div className="flex flex-col justify-between lg:col-span-7">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <p className="text-xs font-medium text-ink-muted">
                      {PROFILE.heroKicker[locale]}
                    </p>

                    <div
                      dir="ltr"
                      className="inline-flex items-center rounded-lg border border-hairline bg-surface/95 p-1"
                      role="group"
                      aria-label="Language switcher"
                    >
                      <button
                        type="button"
                        onClick={() => setLocale('en')}
                        className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                          locale === 'en'
                            ? 'bg-surface-active text-ink'
                            : 'text-ink-muted hover:text-ink'
                        }`}
                      >
                        EN
                      </button>
                      <button
                        type="button"
                        onClick={() => setLocale('fa')}
                        className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                          locale === 'fa'
                            ? 'bg-surface-active text-ink'
                            : 'text-ink-muted hover:text-ink'
                        }`}
                      >
                        فارسی
                      </button>
                    </div>
                  </div>

                  <h1
                    key={locale}
                    className="mt-8 font-display text-4xl font-semibold leading-[1.08] tracking-tight text-ink sm:text-5xl lg:text-[3.5rem] text-balance-heading"
                  >
                    <span className="inline-flex flex-wrap gap-x-[0.28em]">
                      {PROFILE.heroHeadline[locale].split(' ').map((word, idx) => (
                        <span
                          key={`${locale}-${idx}`}
                          className="animate-hero-word"
                          style={{ animationDelay: `${idx * 120}ms` }}
                        >
                          {word}
                        </span>
                      ))}
                    </span>
                    <span
                      aria-hidden="true"
                      className="animate-hero-underline mt-3 block h-[2px] w-14 rounded-full bg-accent origin-left rtl:origin-right"
                    />
                  </h1>

                  <p className="mt-3 font-serif text-xl font-medium text-accent sm:text-2xl">
                    {PROFILE.heroSubtitle[locale]}
                  </p>

                  <p className="mt-5 max-w-[58ch] text-sm leading-relaxed text-ink-muted sm:text-base">
                    {PROFILE.heroSummary[locale]}
                  </p>
                </div>

                <div className="mt-10 border-t border-hairline pt-7">
                  <div className="flex flex-wrap items-center gap-3">
                    <a
                      href={CV_PDF_URL}
                      download={CV_DOWNLOAD_FILENAME}
                      className="inline-flex items-center gap-2 rounded-lg bg-accent px-5 py-2.5 text-sm font-semibold text-accent-ink transition-colors hover:bg-accent-hover whitespace-nowrap"
                    >
                      <Download className="h-4 w-4" aria-hidden="true" />
                      <span>{UI_COPY.hero.downloadCvPdf[locale]}</span>
                    </a>

                    <a
                      href={PROFILE.githubUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-lg border border-hairline bg-surface/95 px-4 py-2.5 text-sm font-medium text-ink transition-colors hover:border-hairline-strong hover:bg-surface-hover whitespace-nowrap"
                    >
                      <span>{UI_COPY.hero.viewGithub[locale]}</span>
                      <ArrowUpRight className="h-4 w-4 text-ink-muted" aria-hidden="true" />
                    </a>

                    <a
                      href={PROFILE.scholarUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-lg border border-hairline bg-surface/95 px-4 py-2.5 text-sm font-medium text-ink transition-colors hover:border-hairline-strong hover:bg-surface-hover whitespace-nowrap"
                    >
                      <span>{UI_COPY.hero.viewScholar[locale]}</span>
                      <ArrowUpRight className="h-4 w-4 text-accent" aria-hidden="true" />
                    </a>

                    <a
                      href="#contact"
                      className="inline-flex items-center gap-1.5 rounded-lg border border-hairline bg-canvas/80 px-4 py-2.5 text-sm font-medium text-ink-body transition-colors hover:border-hairline-strong hover:text-ink whitespace-nowrap"
                    >
                      <Mail className="h-4 w-4 text-ink-muted" aria-hidden="true" />
                      <span>{UI_COPY.hero.getInTouch[locale]}</span>
                    </a>
                  </div>

                  <p className="mt-5 text-xs text-ink-subtle">
                    {PROFILE.location[locale]} · {PROFILE.militaryService[locale]} ·{' '}
                    <span dir="ltr" className="font-mono text-ink-muted">
                      {PROFILE.email}
                    </span>
                  </p>
                </div>
              </div>

              {/* Right column: Large framed studio portrait with subtle 3D parallax tilt + sheen */}
              <div className="lg:col-span-5">
                <TiltCard
                  maxTilt={6.5}
                  sheenOpacity={theme === 'dark' ? 0.16 : 0.12}
                  className="h-full rounded-2xl"
                >
                  <figure
                    className={`relative h-full min-h-[380px] sm:min-h-[440px] lg:min-h-[470px] w-full overflow-hidden rounded-2xl border border-hairline-strong ${
                      theme === 'dark'
                        ? 'bg-[radial-gradient(ellipse_at_50%_26%,_#1E283B_0%,_#101622_56%,_#090C12_100%)] shadow-[0_24px_60px_-24px_rgba(0,0,0,0.85)]'
                        : 'bg-[radial-gradient(ellipse_at_50%_26%,_#EEF2F8_0%,_#DCE4F0_58%,_#C9D5E6_100%)] shadow-[0_24px_56px_-28px_rgba(15,23,36,0.28)]'
                    }`}
                  >
                    {!portraitError ? (
                      <img
                        src={PORTRAIT_URL}
                        alt={
                          locale === 'fa'
                            ? 'پرتره حسین عیوضی، دانشمند داده و پژوهشگر هوش مصنوعی'
                            : 'Portrait of Hossein Eyvazi, Data Scientist and AI/ML Researcher'
                        }
                        referrerPolicy="no-referrer"
                        onError={() => setPortraitError(true)}
                        className="h-full w-full object-cover object-top"
                      />
                    ) : (
                      <div className="flex h-full min-h-[380px] w-full flex-col items-center justify-center bg-surface p-8 text-center">
                        <span className="font-display text-4xl font-semibold tracking-tight text-accent">
                          HE
                        </span>
                        <span className="mt-2 text-sm text-ink-muted">{PROFILE.name[locale]}</span>
                      </div>
                    )}

                    <figcaption
                      style={{ transform: 'translateZ(20px)' }}
                      className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#07090D]/90 via-[#07090D]/50 to-transparent px-5 pb-5 pt-16"
                    >
                      <p className="text-xs font-medium text-[#E6ECF5]">
                        {locale === 'fa'
                          ? 'کارشناسی ارشد داده‌کاوی · دانشگاه تربیت مدرس'
                          : 'MSc Data Mining · Tarbiat Modares University'}
                      </p>
                      <p className="mt-0.5 text-xs text-[#C7D2E4]">
                        {PROFILE.location[locale]} · @{PROFILE.githubHandle}
                      </p>
                    </figcaption>
                  </figure>
                </TiltCard>
              </div>
            </div>
          </div>
        </section>

        <PublicationsSection locale={locale} onNotify={notify} />
        <CareerAndSkillsSection locale={locale} />
      </main>

      <ContactFooter locale={locale} onLocaleChange={setLocale} onNotify={notify} />

      {/* Subtle completion toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2 rounded-xl border border-hairline-strong bg-surface-hover px-4 py-2.5 text-xs font-medium text-ink shadow-xl"
        >
          <Check className="h-4 w-4 text-accent shrink-0" aria-hidden="true" />
          <span className="max-w-[80vw] truncate">{toast}</span>
        </div>
      )}
    </div>
  );
}
