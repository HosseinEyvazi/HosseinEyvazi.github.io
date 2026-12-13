import { useState } from 'react';
import { ArrowUpRight, Check, Copy, Download } from 'lucide-react';
import {
  CV_DOWNLOAD_FILENAME,
  CV_PDF_URL,
  Locale,
  PORTRAIT_URL,
  PROFILE,
  UI_COPY,
} from '../data/resumeData';

interface ContactFooterProps {
  locale: Locale;
  onLocaleChange: (next: Locale) => void;
  onNotify: (message: string) => void;
}

export function ContactFooter({ locale, onLocaleChange, onNotify }: ContactFooterProps) {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [avatarError, setAvatarError] = useState<boolean>(false);

  const handleCopy = async (key: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      onNotify(`${UI_COPY.actions.copiedEmail[locale]}: ${value}`);
      window.setTimeout(() => {
        setCopiedKey((current) => (current === key ? null : current));
      }, 2000);
    } catch {
      onNotify(value);
    }
  };

  const contacts = [
    {
      key: 'email',
      label: locale === 'en' ? 'Primary Email' : 'ایمیل اصلی',
      value: PROFILE.email,
      href: `mailto:${PROFILE.email}`,
    },
    {
      key: 'academic',
      label: locale === 'en' ? 'Academic Email' : 'ایمیل دانشگاهی',
      value: PROFILE.academicEmail,
      href: `mailto:${PROFILE.academicEmail}`,
    },
    {
      key: 'phone',
      label: locale === 'en' ? 'Phone' : 'تلفن تماس',
      value: PROFILE.phone,
      href: `tel:${PROFILE.phone.replace(/\s+/g, '')}`,
    },
  ];

  return (
    <footer id="contact" className="border-t border-hairline bg-footer">
      <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-6">
            <p className="text-xs font-semibold text-accent">
              {UI_COPY.sections.contactIndex[locale]}
            </p>
            <h2 className="mt-3 font-display text-2xl font-semibold tracking-tight text-ink sm:text-3xl text-balance-heading">
              {UI_COPY.sections.contactHeading[locale]}
            </h2>

            <div className="mt-5 flex items-center gap-3.5">
              <div className="h-12 w-12 shrink-0 overflow-hidden rounded-xl border border-hairline-strong bg-surface-active">
                {!avatarError ? (
                  <img
                    src={PORTRAIT_URL}
                    alt={PROFILE.name[locale]}
                    referrerPolicy="no-referrer"
                    onError={() => setAvatarError(true)}
                    className="h-full w-full object-cover object-top"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center font-display text-sm font-semibold text-accent">
                    HE
                  </div>
                )}
              </div>
              <p className="text-sm text-ink-muted">
                <span className="block font-medium text-ink">{PROFILE.name[locale]}</span>
                <span>
                  {PROFILE.location[locale]} · {PROFILE.militaryService[locale]} · GitHub{' '}
                  <a
                    href={PROFILE.githubUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-ink-body underline-offset-4 hover:text-accent hover:underline"
                  >
                    @{PROFILE.githubHandle}
                  </a>
                </span>
              </p>
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <a
                href={CV_PDF_URL}
                download={CV_DOWNLOAD_FILENAME}
                className="inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2.5 text-xs font-semibold text-accent-ink transition-colors hover:bg-accent-hover whitespace-nowrap"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                <span>{UI_COPY.hero.downloadCvPdf[locale]}</span>
              </a>

              <a
                href={PROFILE.githubUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-hairline bg-surface px-4 py-2.5 text-xs font-medium text-ink transition-colors hover:border-hairline-strong hover:bg-surface-hover whitespace-nowrap"
              >
                <span>{UI_COPY.hero.viewGithub[locale]}</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>

              <a
                href={PROFILE.scholarUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-hairline bg-surface px-4 py-2.5 text-xs font-medium text-ink transition-colors hover:border-hairline-strong hover:bg-surface-hover whitespace-nowrap"
              >
                <span>{UI_COPY.hero.viewScholar[locale]}</span>
                <ArrowUpRight className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
              </a>
            </div>
          </div>

          <div className="divide-y divide-hairline rounded-2xl border border-hairline bg-surface lg:col-span-6">
            {contacts.map((item) => {
              const isCopied = copiedKey === item.key;
              return (
                <div
                  key={item.key}
                  className="flex flex-wrap items-center justify-between gap-3 px-5 py-4"
                >
                  <div className="min-w-0">
                    <p className="text-xs text-ink-muted">{item.label}</p>
                    <a
                      href={item.href}
                      dir="ltr"
                      className="mt-0.5 block truncate font-mono text-sm text-ink transition-colors hover:text-accent"
                    >
                      {item.value}
                    </a>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleCopy(item.key, item.value)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-hairline px-3 py-1.5 text-xs font-medium text-ink-body transition-colors hover:border-hairline-strong hover:bg-surface-hover hover:text-ink whitespace-nowrap shrink-0"
                  >
                    {isCopied ? (
                      <Check className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                    <span>{UI_COPY.actions.copy[locale]}</span>
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Quiet footer bottom row */}
        <div className="mt-14 flex flex-col items-start justify-between gap-4 border-t border-hairline pt-8 sm:flex-row sm:items-center">
          <p className="text-xs text-ink-subtle">
            © {new Date().getFullYear()} {PROFILE.name[locale]} · HosseinEyvazi.github.io
          </p>

          <div
            dir="ltr"
            className="inline-flex items-center rounded-lg border border-hairline bg-surface p-1"
            role="group"
            aria-label="Language switch"
          >
            <button
              type="button"
              onClick={() => onLocaleChange('en')}
              className={`rounded-md px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                locale === 'en' ? 'bg-surface-active text-ink' : 'text-ink-muted hover:text-ink'
              }`}
            >
              English
            </button>
            <button
              type="button"
              onClick={() => onLocaleChange('fa')}
              className={`rounded-md px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                locale === 'fa' ? 'bg-surface-active text-ink' : 'text-ink-muted hover:text-ink'
              }`}
            >
              فارسی
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
