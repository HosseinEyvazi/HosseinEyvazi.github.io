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
import { AmbientNeuralGraph } from './components/AmbientNeuralGraph';
import { TiltCard } from './components/TiltCard';
import { NeuralNetwork3DSection } from './components/NeuralNetwork3DSection';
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
        {/* Editorial Split-Screen Hero + Ambient 3D Neural Graph Backdrop */}
        <section className="relative overflow-hidden">
          <AmbientNeuralGraph />

          <div className="relative z-10 mx-auto max-w-6xl px-4 pb-16 pt-10 sm:px-6 lg:px-8 lg:pb-20 lg:pt-14">
            <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12 lg:gap-12">
              {/* Left column: Affiliation kicker, bilingual switch, editorial headline & CTAs */}
              <div className="flex flex-col justify-between lg:col-span-7">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <p className="text-xs font-medium text-[#98A4B8]">
                      {PROFILE.heroKicker[locale]}
                    </p>

                    {/* Clean bilingual toggle prominently accessible above the fold */}
                    <div
                      dir="ltr"
                      className="inline-flex items-center rounded-lg border border-[#1E2634] bg-[#0E1219]/95 p-1"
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

                  <h1 className="mt-8 font-display text-4xl font-semibold leading-[1.08] tracking-tight text-[#E6ECF5] sm:text-5xl lg:text-[3.5rem] text-balance-heading">
                    {PROFILE.heroHeadline[locale]}
                  </h1>

                  <p className="mt-3 font-serif text-xl font-medium text-[#E5A93C] sm:text-2xl">
                    {PROFILE.heroSubtitle[locale]}
                  </p>

                  <p className="mt-5 max-w-[58ch] text-sm leading-relaxed text-[#98A4B8] sm:text-base">
                    {PROFILE.heroSummary[locale]}
                  </p>
                </div>

                <div className="mt-10 border-t border-[#1E2634] pt-7">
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
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#1E2634] bg-[#0E1219]/95 px-4 py-2.5 text-sm font-medium text-[#E6ECF5] transition-colors hover:border-[#2B3547] hover:bg-[#141A24] whitespace-nowrap"
                    >
                      <span>{UI_COPY.hero.viewGithub[locale]}</span>
                      <ArrowUpRight className="h-4 w-4 text-[#98A4B8]" aria-hidden="true" />
                    </a>

                    <a
                      href="#contact"
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#1E2634] bg-[#07090D]/80 px-4 py-2.5 text-sm font-medium text-[#C7D2E4] transition-colors hover:border-[#2B3547] hover:text-[#E6ECF5] whitespace-nowrap"
                    >
                      <Mail className="h-4 w-4 text-[#98A4B8]" aria-hidden="true" />
                      <span>{UI_COPY.hero.getInTouch[locale]}</span>
                    </a>
                  </div>

                  <p className="mt-5 text-xs text-[#68758A]">
                    {PROFILE.location[locale]} ·{' '}
                    <span dir="ltr" className="font-mono text-[#98A4B8]">
                      {PROFILE.email}
                    </span>
                  </p>
                </div>
              </div>

              {/* Right column: Large framed studio portrait with 3D parallax tilt + specular sheen */}
              <div className="lg:col-span-5">
                <TiltCard
                  maxTilt={10}
                  sheenOpacity={0.28}
                  className="h-full rounded-2xl"
                >
                  <figure className="relative h-full min-h-[380px] sm:min-h-[440px] lg:min-h-[470px] w-full overflow-hidden rounded-2xl border border-[#2B3547] bg-[#0E1219] shadow-[0_24px_60px_-24px_rgba(0,0,0,0.85)]">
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
                      <div className="flex h-full min-h-[380px] w-full flex-col items-center justify-center bg-[#0E1219] p-8 text-center">
                        <span className="font-display text-4xl font-semibold tracking-tight text-[#E5A93C]">
                          HE
                        </span>
                        <span className="mt-2 text-sm text-[#98A4B8]">{PROFILE.name[locale]}</span>
                      </div>
                    )}

                    {/* Measured bottom contrast scrim for crisp caption legibility */}
                    <figcaption
                      style={{ transform: 'translateZ(26px)' }}
                      className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#07090D]/95 via-[#07090D]/55 to-transparent px-5 pb-5 pt-16"
                    >
                      <p className="text-xs font-medium text-[#E6ECF5]">
                        {locale === 'fa'
                          ? 'کارشناسی ارشد داده‌کاوی · دانشگاه تربیت مدرس'
                          : 'MSc Data Mining · Tarbiat Modares University'}
                      </p>
                      <p className="mt-0.5 text-xs text-[#98A4B8]">
                        {PROFILE.location[locale]} · @{PROFILE.githubHandle}
                      </p>
                    </figcaption>
                  </figure>
                </TiltCard>
              </div>
            </div>

            {/* Full-width 4-column quantitative proof strip directly below the hero split */}
            <div className="mt-10 grid grid-cols-2 divide-y divide-[#1E2634] rounded-2xl border border-[#1E2634] bg-[#0E1219]/95 sm:grid-cols-4 sm:divide-x sm:divide-y-0 rtl:sm:divide-x-reverse">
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
          </div>
        </section>

        <NeuralNetwork3DSection locale={locale} />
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
