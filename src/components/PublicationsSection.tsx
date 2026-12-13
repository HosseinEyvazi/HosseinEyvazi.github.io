import { useState } from 'react';
import { Check, ChevronDown, ChevronUp, Copy } from 'lucide-react';
import {
  Locale,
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
  const [expandedId, setExpandedId] = useState<string | null>('moga-dbscan-mlkd-2024');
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
    if (type === 'journal') return locale === 'en' ? 'Journal Article' : 'مقاله ژورنالی';
    if (type === 'conference') return locale === 'en' ? 'Conference Paper' : 'مقاله کنفرانسی';
    return locale === 'en' ? 'Preprint' : 'پیش‌انتشار';
  };

  return (
    <section id="publications" className="border-t border-[#1E2634] py-20 lg:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <h2 className="font-display text-2xl font-semibold tracking-tight text-[#E6ECF5] sm:text-3xl text-balance-heading">
              {UI_COPY.sections.publicationsIndex[locale]}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#98A4B8] sm:text-base">
              {UI_COPY.sections.publicationsDesc[locale]}
            </p>
          </div>

          {/* Interactive segmented filter tabs */}
          <div
            className="inline-flex flex-wrap items-center gap-1 rounded-xl border border-[#1E2634] bg-[#0E1219] p-1"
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
                  onClick={() => setFilter(tab.id)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 tabular-nums ${
                    active
                      ? 'bg-[#1A2230] text-[#E6ECF5]'
                      : 'text-[#98A4B8] hover:text-[#E6ECF5]'
                  }`}
                >
                  {tab.label} ({tab.count})
                </button>
              );
            })}
          </div>
        </div>

        {/* Scholarly monograph list separated by crisp hairlines */}
        <ol className="mt-10 divide-y divide-[#1E2634] border-y border-[#1E2634]">
          {filtered.map((pub) => {
            const isExpanded = expandedId === pub.id;
            const isCopied = copiedId === pub.id;
            return (
              <li key={pub.id} className="py-6 transition-colors hover:bg-[#0E1219]/50 sm:px-3">
                <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-start">
                  {/* Editorial index + date */}
                  <div className="flex items-baseline gap-3 lg:col-span-2 lg:flex-col lg:gap-1">
                    <span className="font-mono text-xs text-[#68758A] tabular-nums">
                      {pub.number}
                    </span>
                    <span className="text-xs font-medium text-[#98A4B8] tabular-nums">
                      {pub.date[locale]}
                    </span>
                  </div>

                  {/* Title, authors, venue & expandable research note */}
                  <div className="lg:col-span-7">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#98A4B8]">
                      <span>{typeLabel(pub.type)}</span>
                      <span aria-hidden="true">·</span>
                      <span dir="ltr">{pub.authors}</span>
                      {pub.highlight && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-medium text-[#E5A93C]">
                            {pub.highlight[locale]}
                          </span>
                        </>
                      )}
                    </div>

                    <h3
                      dir="ltr"
                      className={`mt-2 font-serif text-lg font-medium leading-snug text-[#E6ECF5] sm:text-[1.2rem] ${
                        locale === 'fa' ? 'text-right' : 'text-left'
                      }`}
                    >
                      {pub.title}
                    </h3>

                    <p className="mt-1.5 text-sm text-[#98A4B8]">
                      <span dir="ltr">{pub.venue}</span>
                      {pub.venueLocation && (
                        <>
                          <span className="mx-1.5" aria-hidden="true">
                            ·
                          </span>
                          <span>{pub.venueLocation[locale]}</span>
                        </>
                      )}
                    </p>

                    {isExpanded && (
                      <div className="mt-4 rounded-xl border border-[#1E2634] bg-[#0E1219] p-4">
                        <p className="text-sm leading-relaxed text-[#C7D2E4]">
                          {pub.summary[locale]}
                        </p>
                        <pre
                          dir="ltr"
                          className="mt-3 overflow-x-auto rounded-lg bg-[#07090D] p-3 font-mono text-[11px] leading-relaxed text-[#98A4B8]"
                        >
                          <code>{pub.bibtex}</code>
                        </pre>
                      </div>
                    )}
                  </div>

                  {/* Interactive controls */}
                  <div className="flex flex-wrap items-center gap-2 lg:col-span-3 lg:justify-end">
                    <button
                      type="button"
                      onClick={() => setExpandedId(isExpanded ? null : pub.id)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#1E2634] px-3 py-1.5 text-xs font-medium text-[#C7D2E4] transition-colors hover:border-[#2B3547] hover:bg-[#141A24] hover:text-[#E6ECF5] whitespace-nowrap shrink-0"
                      aria-expanded={isExpanded}
                    >
                      {isExpanded ? (
                        <>
                          <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{UI_COPY.actions.hideDetails[locale]}</span>
                        </>
                      ) : (
                        <>
                          <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{UI_COPY.actions.details[locale]}</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleCopyBibtex(pub.id, pub.bibtex)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#1E2634] bg-[#0E1219] px-3 py-1.5 text-xs font-medium text-[#E5A93C] transition-colors hover:border-[#E5A93C]/50 hover:bg-[#141A24] whitespace-nowrap shrink-0"
                    >
                      {isCopied ? (
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                      <span>{UI_COPY.actions.copyBibtex[locale]}</span>
                    </button>
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
