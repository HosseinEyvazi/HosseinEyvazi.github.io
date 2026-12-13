import { useState } from 'react';
import { ArrowUpRight, Check, ChevronDown, Copy } from 'lucide-react';
import {
  Locale,
  PROFILE,
  PUBLICATIONS,
  PublicationType,
  UI_COPY,
} from '../data/resumeData';

interface PublicationsSectionProps {
  locale: Locale;
  onNotify: (message: string) => void;
}

type FilterKey = 'all' | PublicationType;

export function PublicationsSection({ locale, onNotify }: PublicationsSectionProps) {
  const [filter, setFilter] = useState<FilterKey>('all');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const counts = {
    all: PUBLICATIONS.length,
    journal: PUBLICATIONS.filter((p) => p.type === 'journal').length,
    conference: PUBLICATIONS.filter((p) => p.type === 'conference').length,
    preprint: PUBLICATIONS.filter((p) => p.type === 'preprint').length,
  };

  const filtered =
    filter === 'all' ? PUBLICATIONS : PUBLICATIONS.filter((p) => p.type === filter);

  const filterTabs: Array<{ id: FilterKey; label: string; count: number }> = [
    { id: 'all', label: UI_COPY.filters.all[locale], count: counts.all },
    { id: 'journal', label: UI_COPY.filters.journal[locale], count: counts.journal },
    { id: 'conference', label: UI_COPY.filters.conference[locale], count: counts.conference },
    { id: 'preprint', label: UI_COPY.filters.preprint[locale], count: counts.preprint },
  ];

  const handleCopyBibtex = async (id: string, bibtex: string) => {
    try {
      await navigator.clipboard.writeText(bibtex);
      setCopiedId(id);
      onNotify(UI_COPY.actions.copiedBibtex[locale]);
      window.setTimeout(() => {
        setCopiedId((current) => (current === id ? null : current));
      }, 2000);
    } catch {
      onNotify(bibtex.slice(0, 60));
    }
  };

  const typeLabel = (type: PublicationType) => {
    if (type === 'journal') return locale === 'en' ? 'Journal' : 'ژورنال';
    if (type === 'conference') return locale === 'en' ? 'Conference' : 'کنفرانس';
    return locale === 'en' ? 'Preprint' : 'پیش‌انتشار';
  };

  return (
    <section id="publications" className="border-t border-hairline py-16 lg:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div>
            <h2 className="font-display text-2xl font-semibold tracking-tight text-ink sm:text-3xl text-balance-heading">
              {UI_COPY.sections.publicationsIndex[locale]}
            </h2>
            <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-ink-subtle">
              <p>
                {locale === 'fa'
                  ? 'برای مشاهده چکیده و استناد BibTeX روی هر مقاله کلیک کنید.'
                  : 'Select any paper to expand its abstract and BibTeX citation.'}
              </p>
              <span aria-hidden="true">·</span>
              <a
                href={PROFILE.scholarUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 font-medium text-accent transition-colors hover:text-accent-hover whitespace-nowrap"
              >
                <span>{UI_COPY.hero.viewScholar[locale]}</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>

          <div
            className="inline-flex flex-wrap items-center gap-1 rounded-xl border border-hairline bg-surface p-1"
            role="tablist"
            aria-label="Filter publications"
          >
            {filterTabs.map((tab) => {
              const active = filter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setFilter(tab.id);
                    setExpandedId(null);
                  }}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 tabular-nums ${
                    active
                      ? 'bg-surface-active text-ink'
                      : 'text-ink-muted hover:text-ink'
                  }`}
                >
                  {tab.label} ({tab.count})
                </button>
              );
            })}
          </div>
        </div>

        {/* Clean click-to-expand publication rows — all collapsed by default */}
        <ol className="mt-8 divide-y divide-hairline border-y border-hairline">
          {filtered.map((pub) => {
            const isExpanded = expandedId === pub.id;
            const isCopied = copiedId === pub.id;

            return (
              <li key={pub.id} className="transition-colors hover:bg-surface-hover/70">
                <button
                  type="button"
                  onClick={() => setExpandedId(isExpanded ? null : pub.id)}
                  aria-expanded={isExpanded}
                  className="flex w-full items-start justify-between gap-4 px-2 py-4 text-start sm:px-3 sm:py-5"
                >
                  <div className="flex min-w-0 flex-1 items-baseline gap-4">
                    <span className="hidden font-mono text-xs text-ink-subtle sm:inline tabular-nums shrink-0">
                      {pub.number}
                    </span>

                    <div className="min-w-0 flex-1">
                      <h3
                        dir="ltr"
                        className={`font-serif text-base font-medium leading-snug text-ink sm:text-lg ${
                          locale === 'fa' ? 'text-right' : 'text-left'
                        }`}
                      >
                        {pub.title}
                      </h3>

                      {/* Concise 1-line balanced metadata */}
                      <p className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-ink-muted">
                        <span>{typeLabel(pub.type)}</span>
                        <span aria-hidden="true">·</span>
                        <span dir="ltr" className="truncate max-w-full">
                          {pub.venue}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums text-ink-subtle">{pub.year}</span>
                        {pub.highlight && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="font-medium text-accent">
                              {pub.highlight[locale]}
                            </span>
                          </>
                        )}
                      </p>
                    </div>
                  </div>

                  <ChevronDown
                    className={`mt-1 h-4 w-4 shrink-0 text-ink-subtle transition-transform duration-200 ${
                      isExpanded ? 'rotate-180 text-accent' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>

                {isExpanded && (
                  <div className="px-2 pb-5 pt-1 sm:px-10">
                    <div className="rounded-xl border border-hairline bg-surface p-4 sm:p-5">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <p className="text-xs text-ink-muted">
                          <span dir="ltr">{pub.authors}</span>
                          <span className="mx-1.5" aria-hidden="true">
                            ·
                          </span>
                          <span>{pub.date[locale]}</span>
                          {pub.venueLocation && (
                            <>
                              <span className="mx-1.5" aria-hidden="true">
                                ·
                              </span>
                              <span>{pub.venueLocation[locale]}</span>
                            </>
                          )}
                        </p>

                        <button
                          type="button"
                          onClick={() => handleCopyBibtex(pub.id, pub.bibtex)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-hairline bg-code px-3 py-1.5 text-xs font-medium text-accent transition-colors hover:border-accent/50 whitespace-nowrap shrink-0"
                        >
                          {isCopied ? (
                            <Check className="h-3.5 w-3.5" aria-hidden="true" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                          )}
                          <span>{UI_COPY.actions.copyBibtex[locale]}</span>
                        </button>
                      </div>

                      <p className="mt-3 text-sm leading-relaxed text-ink-body">
                        {pub.summary[locale]}
                      </p>

                      <pre
                        dir="ltr"
                        className="mt-4 overflow-x-auto rounded-lg bg-code p-3 font-mono text-[11px] leading-relaxed text-ink-muted"
                      >
                        <code>{pub.bibtex}</code>
                      </pre>
                    </div>
                  </div>
                )}
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
