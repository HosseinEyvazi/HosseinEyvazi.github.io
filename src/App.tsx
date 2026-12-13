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
  METRICS,
  PORTRAIT_URL,
  PROFILE,
  UI_COPY,
} from './data/resumeData';
import { Navbar } from './components/Navbar';
import { HeroClusterViewport } from './components/HeroClusterViewport';
import { PublicationsSection } from './components/PublicationsSection';
import { ProjectsSection } from './components/ProjectsSection';
import { CareerAndSkillsSection } from './components/CareerAndSkillsSection';
import { ContactFooter } from './components/ContactFooter';

const LOCALE_STORAGE_KEY = 'hossein_eyvazi_locale';

function readInitialLocale(): Locale {
  try {
    const saved = window.localStorage.getItem(LOCALE_STORAGE_KEY);
    if (saved === 'fa' || saved === 'en') return saved;
  } catch {
    // ignore storage restrictions
  }
  return 'en';
}

export default function App() {
  const [locale, setLocale] = useState<Locale>(readInitialLocale);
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

  const notify = useCallback((message: string) => {
    setToast(message);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 2600);
    return () => window.clearTimeout(timer);
  }, [toast]);

  return (
    <div id="top" className="min-h-screen bg-[#07090D] text-[#E6ECF5]">
      <Navbar locale={locale} onLocaleChange={setLocale} />

      <main>
        {/* Split-Screen Hero + Full-Width Proof Strip */}
        <section className="mx-auto max-w-6xl px-4 pb-16 pt-10 sm:px-6 lg:px-8 lg:pb-20 lg:pt-14">
          <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12 lg:gap-10">
            {/* Left column: Portrait identity lockup, bilingual switch, typography & CTAs */}
            <div className="flex flex-col justify-between lg:col-span-6">
              <div>
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div className="h-16 w-16 sm:h-20 sm:w-20 shrink-0 overflow-hidden rounded-xl border border-[#2B3547] bg-[#0E1219]">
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
                        <div className="flex h-full w-full items-center justify-center font-display text-lg font-semibold text-[#E5A93C]">
                          HE
                        </div>
                      )}
                    </div>

                    <div className="min-w-0">
                      <p className="font-display text-base font-semibold text-[#E6ECF5]">
                        {PROFILE.name[locale]}
                      </p>
                      <p className="mt-0.5 text-xs font-medium text-[#E5A93C]">
                        {PROFILE.role[locale]}
                      </p>
                      <p className="mt-1 text-xs text-[#98A4B8]">
                        {PROFILE.heroKicker[locale]}
                      </p>
                    </div>
                  </div>

                  {/* Clean bilingual toggle prominently accessible above the fold */}
                  <div
                    dir="ltr"
                    className="inline-flex items-center rounded-lg border border-[#1E2634] bg-[#0E1219] p-1"
                    role="group"
                    aria-label="Language switcher"
                  >
                    <button
                      type="button"
                      onClick={() => setLocale('en')}
                      className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                        locale === 'en'
                          ? 'bg-[#1A2230] text-[#E6ECF5]'
                          : 'text-[#98A4B8] hover:text-[#E6ECF5]'
                      }`}
                    >
                      EN
                    </button>
                    <button
                      type="button"
                      onClick={() => setLocale('fa')}
                      className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                        locale === 'fa'
                          ? 'bg-[#1A2230] text-[#E6ECF5]'
                          : 'text-[#98A4B8] hover:text-[#E6ECF5]'
                      }`}
                    >
                      فارسی
                    </button>
                  </div>
                </div>

                <h1 className="mt-7 font-display text-3xl font-semibold leading-[1.15] tracking-tight text-[#E6ECF5] sm:text-4xl lg:text-[2.75rem] text-balance-heading">
                  {PROFILE.heroHeadline[locale]}
                </h1>

                <p className="mt-5 max-w-[60ch] text-sm leading-relaxed text-[#98A4B8] sm:text-base">
                  {PROFILE.heroSummary[locale]}
                </p>
              </div>

              <div className="mt-8 border-t border-[#1E2634] pt-7">
                <div className="flex flex-wrap items-center gap-3">
                  <a
                    href={CV_PDF_URL}
                    download={CV_DOWNLOAD_FILENAME}
                    className="inline-flex items-center gap-2 rounded-lg bg-[#E5A93C] px-5 py-2.5 text-sm font-semibold text-[#07090D] transition-colors hover:bg-[#F0BC5E] whitespace-nowrap"
                  >
                    <Download className="h-4 w-4" aria-hidden="true" />
                    <span>{UI_COPY.hero.downloadCvPdf[locale]}</span>
                  </a>

                  <a
                    href={PROFILE.githubUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#1E2634] bg-[#0E1219] px-4 py-2.5 text-sm font-medium text-[#E6ECF5] transition-colors hover:border-[#2B3547] hover:bg-[#141A24] whitespace-nowrap"
                  >
                    <span>{UI_COPY.hero.viewGithub[locale]}</span>
                    <ArrowUpRight className="h-4 w-4 text-[#98A4B8]" aria-hidden="true" />
                  </a>

                  <a
                    href="#contact"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#1E2634] px-4 py-2.5 text-sm font-medium text-[#C7D2E4] transition-colors hover:border-[#2B3547] hover:text-[#E6ECF5] whitespace-nowrap"
                  >
                    <Mail className="h-4 w-4 text-[#98A4B8]" aria-hidden="true" />
                    <span>{UI_COPY.hero.getInTouch[locale]}</span>
                  </a>
                </div>

                <p className="mt-5 text-xs text-[#68758A]">
                  {PROFILE.role[locale]} · {PROFILE.location[locale]} ·{' '}
                  <span dir="ltr" className="font-mono text-[#98A4B8]">
                    {PROFILE.email}
                  </span>
                </p>
              </div>
            </div>

            {/* Right column: Lightweight, mobile-friendly Three.js spatial clustering sculpture */}
            <div className="lg:col-span-6">
              <HeroClusterViewport locale={locale} />
            </div>
          </div>

          {/* Full-width 4-column quantitative proof strip directly below the hero split */}
          <div className="mt-10 grid grid-cols-2 divide-y divide-[#1E2634] rounded-2xl border border-[#1E2634] bg-[#0E1219] sm:grid-cols-4 sm:divide-x sm:divide-y-0 rtl:sm:divide-x-reverse">
            {METRICS.map((item) => (
              <div key={item.value} className="p-5 sm:p-6">
                <p
                  dir="ltr"
                  className={`font-mono text-2xl font-semibold tracking-tight text-[#E6ECF5] sm:text-3xl tabular-nums ${
                    locale === 'fa' ? 'text-right' : 'text-left'
                  }`}
                >
                  {item.value}
                </p>
                <p className="mt-1.5 text-xs font-semibold text-[#C7D2E4]">
                  {item.label[locale]}
                </p>
                <p className="mt-1 text-[11px] text-[#68758A]">{item.context[locale]}</p>
              </div>
            ))}
          </div>
        </section>

        <PublicationsSection locale={locale} onNotify={notify} />
        <ProjectsSection locale={locale} />
        <CareerAndSkillsSection locale={locale} />
      </main>

      <ContactFooter locale={locale} onLocaleChange={setLocale} onNotify={notify} />

      {/* Subtle completion toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2 rounded-xl border border-[#2B3547] bg-[#141A24] px-4 py-2.5 text-xs font-medium text-[#E6ECF5] shadow-xl"
        >
          <Check className="h-4 w-4 text-[#E5A93C] shrink-0" aria-hidden="true" />
          <span className="max-w-[80vw] truncate">{toast}</span>
        </div>
      )}
    </div>
  );
}
