import { useState } from 'react';
import { ArrowUpRight, ChevronDown } from 'lucide-react';
import {
  CERTIFICATE,
  EDUCATION,
  EXPERIENCES,
  Locale,
  SKILL_GROUPS,
  SPOKEN_LANGUAGES,
  UI_COPY,
} from '../data/resumeData';

interface CareerAndSkillsSectionProps {
  locale: Locale;
}

export function CareerAndSkillsSection({ locale }: CareerAndSkillsSectionProps) {
  const [expandedExpId, setExpandedExpId] = useState<string | null>(null);
  const [expandedEduId, setExpandedEduId] = useState<string | null>(null);

  const industryExperiences = EXPERIENCES.filter((exp) => exp.category === 'industry');
  const academicExperiences = EXPERIENCES.filter((exp) => exp.category !== 'industry');

  const renderExperienceRow = (exp: (typeof EXPERIENCES)[number]) => {
    const isExpanded = expandedExpId === exp.id;
    return (
      <div key={exp.id} className="transition-colors hover:bg-surface-hover/70">
        <button
          type="button"
          onClick={() => setExpandedExpId(isExpanded ? null : exp.id)}
          aria-expanded={isExpanded}
          className="flex w-full items-start justify-between gap-4 px-2 py-4 text-start"
        >
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h4 className="font-display text-base font-semibold text-ink">
                {exp.role[locale]}
              </h4>
              <span className="font-mono text-xs text-ink-subtle tabular-nums shrink-0">
                {exp.period[locale]}
              </span>
            </div>

            <p className="mt-1 text-xs text-ink-muted">
              <span className="text-ink-body">{exp.organization[locale]}</span>
              <span className="mx-1.5 text-ink-subtle" aria-hidden="true">
                ·
              </span>
              <span>{exp.location[locale]}</span>
            </p>

            {/* Balanced 1-line summary preview when collapsed */}
            {!isExpanded && (
              <p className="mt-1.5 line-clamp-1 text-xs text-ink-subtle">
                {exp.bullets[locale][0]}
              </p>
            )}
          </div>

          <ChevronDown
            className={`mt-1 h-4 w-4 shrink-0 text-ink-subtle transition-transform duration-200 ${
              isExpanded ? 'rotate-180 text-accent' : ''
            }`}
            aria-hidden="true"
          />
        </button>

        {isExpanded && (
          <div className="px-2 pb-4">
            <ul className="space-y-2 rounded-xl border border-hairline bg-surface p-4 text-sm leading-relaxed text-ink-muted">
              {exp.bullets[locale].map((bullet, idx) => (
                <li key={idx} className="flex gap-2.5">
                  <span className="text-accent" aria-hidden="true">
                    —
                  </span>
                  <span>{bullet}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    );
  };

  return (
    <>
      {/* 02. Experience, Service & Education — Click-to-Expand */}
      <section id="experience" className="border-t border-hairline py-16 lg:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div>
            <h2 className="font-display text-2xl font-semibold tracking-tight text-ink sm:text-3xl text-balance-heading">
              {UI_COPY.sections.experienceIndex[locale]}
            </h2>
            <p className="mt-2 text-xs text-ink-subtle">
              {locale === 'fa'
                ? 'برای مشاهده جزئیات مسئولیت‌ها و پایان‌نامه روی هر ردیف کلیک کنید.'
                : 'Select any role or degree to view responsibilities and thesis details.'}
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12">
            {/* Industry & Academic Experience separated into clear groups */}
            <div className="space-y-10 lg:col-span-7">
              <div>
                <h3 className="text-xs font-semibold tracking-wide text-accent">
                  {UI_COPY.actions.industryColumn[locale]}
                </h3>
                <div className="mt-4 divide-y divide-hairline border-y border-hairline">
                  {industryExperiences.map(renderExperienceRow)}
                </div>
              </div>

              <div>
                <h3 className="text-xs font-semibold tracking-wide text-accent">
                  {UI_COPY.actions.academicColumn[locale]}
                </h3>
                <div className="mt-4 divide-y divide-hairline border-y border-hairline">
                  {academicExperiences.map(renderExperienceRow)}
                </div>
              </div>
            </div>

            {/* Education */}
            <div className="lg:col-span-5">
              <h3 className="text-xs font-semibold tracking-wide text-accent">
                {UI_COPY.actions.educationColumn[locale]}
              </h3>

              <div className="mt-4 divide-y divide-hairline border-y border-hairline">
                {EDUCATION.map((edu) => {
                  const isExpanded = expandedEduId === edu.id;
                  return (
                    <div key={edu.id} className="transition-colors hover:bg-surface-hover/70">
                      <button
                        type="button"
                        onClick={() => setExpandedEduId(isExpanded ? null : edu.id)}
                        aria-expanded={isExpanded}
                        className="flex w-full items-start justify-between gap-4 px-2 py-4 text-start"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-baseline justify-between gap-2">
                            <h4 className="font-display text-base font-semibold text-ink">
                              {edu.degree[locale]}
                            </h4>
                            <span className="font-mono text-xs text-accent tabular-nums shrink-0">
                              {edu.period}
                            </span>
                          </div>

                          <p className="mt-1 text-xs text-ink-muted">
                            <span className="text-ink-body">{edu.institution[locale]}</span>
                            <span className="mx-1.5 text-ink-subtle" aria-hidden="true">
                              ·
                            </span>
                            <span>{edu.location[locale]}</span>
                          </p>

                          {!isExpanded && (
                            <p className="mt-1.5 line-clamp-1 text-xs text-ink-subtle">
                              {edu.thesis ? edu.thesis[locale] : edu.notes[locale][0]}
                            </p>
                          )}
                        </div>

                        <ChevronDown
                          className={`mt-1 h-4 w-4 shrink-0 text-ink-subtle transition-transform duration-200 ${
                            isExpanded ? 'rotate-180 text-accent' : ''
                          }`}
                          aria-hidden="true"
                        />
                      </button>

                      {isExpanded && (
                        <div className="px-2 pb-4">
                          <div className="rounded-xl border border-hairline bg-surface p-4">
                            {edu.thesis && (
                              <div>
                                <p className="text-xs font-medium text-accent">
                                  {UI_COPY.actions.thesisLabel[locale]}
                                </p>
                                <p className="mt-1 text-sm leading-relaxed text-ink">
                                  “{edu.thesis[locale]}”
                                </p>
                              </div>
                            )}

                            <ul
                              className={`space-y-1.5 text-xs leading-relaxed text-ink-muted ${
                                edu.thesis ? 'mt-3 border-t border-hairline pt-3' : ''
                              }`}
                            >
                              {edu.notes[locale].map((note, idx) => (
                                <li key={idx}>{note}</li>
                              ))}
                            </ul>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 03. Technical Stack, Certificates & Languages */}
      <section id="skills" className="border-t border-hairline py-16 lg:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <h2 className="font-display text-2xl font-semibold tracking-tight text-ink sm:text-3xl text-balance-heading">
            {UI_COPY.sections.skillsIndex[locale]}
          </h2>

          <div className="mt-8 divide-y divide-hairline border-y border-hairline">
            {SKILL_GROUPS.map((group) => (
              <div
                key={group.id}
                className="grid grid-cols-1 gap-2 py-4 md:grid-cols-12 md:items-baseline"
              >
                <h3 className="text-sm font-semibold text-ink md:col-span-4">
                  {group.title[locale]}
                </h3>
                <p
                  dir="ltr"
                  className={`text-sm leading-relaxed text-ink-muted md:col-span-8 ${
                    locale === 'fa' ? 'md:text-right' : 'md:text-left'
                  }`}
                >
                  {group.items.join(' · ')}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2">
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-hairline bg-surface px-5 py-4">
              <div>
                <p className="text-xs text-ink-subtle">{UI_COPY.actions.certificatesLabel[locale]}</p>
                <h3 className="mt-1 font-display text-base font-semibold text-ink">
                  {CERTIFICATE.title[locale]}
                </h3>
                <p className="mt-0.5 text-xs text-ink-muted">
                  {CERTIFICATE.issuer} ·{' '}
                  <span className="font-mono text-ink-body">{CERTIFICATE.verificationCode}</span>
                </p>
              </div>

              <a
                href={CERTIFICATE.verificationUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-xs font-semibold text-accent transition-colors hover:text-accent-hover whitespace-nowrap"
              >
                <span>{UI_COPY.actions.verifyCertificate[locale]}</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>

            <div className="rounded-xl border border-hairline bg-surface px-5 py-4">
              <p className="text-xs text-ink-subtle">{UI_COPY.actions.languagesLabel[locale]}</p>
              <p className="mt-2 text-sm text-ink-body">
                {SPOKEN_LANGUAGES.map((lang) => `${lang.name[locale]} (${lang.level[locale]})`).join(
                  ' · ',
                )}
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
