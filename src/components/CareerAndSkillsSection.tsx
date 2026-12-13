import { ArrowUpRight } from 'lucide-react';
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
  return (
    <>
      {/* 03. Experience, Service & Education */}
      <section id="experience" className="border-t border-[#1E2634] py-20 lg:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <h2 className="font-display text-2xl font-semibold tracking-tight text-[#E6ECF5] sm:text-3xl text-balance-heading">
              {UI_COPY.sections.experienceIndex[locale]}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#98A4B8] sm:text-base">
              {UI_COPY.sections.experienceDesc[locale]}
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-12 lg:grid-cols-12">
            {/* Career & Academic Service */}
            <div className="lg:col-span-7">
              <h3 className="text-xs font-semibold tracking-wide text-[#E5A93C]">
                {UI_COPY.actions.careerColumn[locale]}
              </h3>

              <div className="mt-5 divide-y divide-[#1E2634] border-t border-[#1E2634]">
                {EXPERIENCES.map((exp) => (
                  <article key={exp.id} className="py-6">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h4 className="font-display text-lg font-semibold text-[#E6ECF5]">
                        {exp.role[locale]}
                      </h4>
                      <span className="font-mono text-xs text-[#98A4B8] tabular-nums">
                        {exp.period[locale]}
                      </span>
                    </div>

                    <p className="mt-1 text-sm text-[#C7D2E4]">
                      <span>{exp.organization[locale]}</span>
                      <span className="mx-2 text-[#68758A]" aria-hidden="true">
                        ·
                      </span>
                      <span className="text-[#98A4B8]">{exp.location[locale]}</span>
                    </p>

                    <ul className="mt-4 space-y-2 text-sm leading-relaxed text-[#98A4B8]">
                      {exp.bullets[locale].map((bullet, idx) => (
                        <li key={idx} className="flex gap-2.5">
                          <span className="text-[#68758A]" aria-hidden="true">
                            —
                          </span>
                          <span>{bullet}</span>
                        </li>
                      ))}
                    </ul>
                  </article>
                ))}
              </div>
            </div>

            {/* Education */}
            <div className="lg:col-span-5">
              <h3 className="text-xs font-semibold tracking-wide text-[#E5A93C]">
                {UI_COPY.actions.educationColumn[locale]}
              </h3>

              <div className="mt-5 space-y-5">
                {EDUCATION.map((edu) => (
                  <article
                    key={edu.id}
                    className="rounded-2xl border border-[#1E2634] bg-[#0E1219] p-6"
                  >
                    <div className="flex items-baseline justify-between gap-3">
                      <span className="text-xs text-[#98A4B8]">{edu.location[locale]}</span>
                      <span className="font-mono text-xs text-[#E5A93C] tabular-nums">
                        {edu.period}
                      </span>
                    </div>

                    <h4 className="mt-2 font-display text-lg font-semibold text-[#E6ECF5]">
                      {edu.degree[locale]}
                    </h4>
                    <p className="mt-1 text-sm font-medium text-[#C7D2E4]">
                      {edu.institution[locale]}
                    </p>

                    {edu.thesis && (
                      <div className="mt-4 border-t border-[#1E2634] pt-4">
                        <p className="text-xs font-medium text-[#98A4B8]">
                          {UI_COPY.actions.thesisLabel[locale]}
                        </p>
                        <p className="mt-1.5 text-sm leading-relaxed text-[#E6ECF5]">
                          “{edu.thesis[locale]}”
                        </p>
                      </div>
                    )}

                    <ul className="mt-4 space-y-2 border-t border-[#1E2634] pt-4 text-xs leading-relaxed text-[#98A4B8]">
                      {edu.notes[locale].map((note, idx) => (
                        <li key={idx}>{note}</li>
                      ))}
                    </ul>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 04. Technical Stack, Certificates & Languages */}
      <section id="skills" className="border-t border-[#1E2634] py-20 lg:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <h2 className="font-display text-2xl font-semibold tracking-tight text-[#E6ECF5] sm:text-3xl text-balance-heading">
            {UI_COPY.sections.skillsIndex[locale]}
          </h2>

          {/* Structured typographic skill rows — zero tag pill clouds */}
          <div className="mt-10 divide-y divide-[#1E2634] border-y border-[#1E2634]">
            {SKILL_GROUPS.map((group) => (
              <div
                key={group.id}
                className="grid grid-cols-1 gap-3 py-5 md:grid-cols-12 md:items-baseline"
              >
                <h3 className="text-sm font-semibold text-[#E6ECF5] md:col-span-4">
                  {group.title[locale]}
                </h3>
                <p
                  dir="ltr"
                  className={`text-sm leading-relaxed text-[#98A4B8] md:col-span-8 ${
                    locale === 'fa' ? 'md:text-right' : 'md:text-left'
                  }`}
                >
                  {group.items.join(' · ')}
                </p>
              </div>
            ))}
          </div>

          {/* Certificates & Spoken Languages */}
          <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2">
            <div className="rounded-2xl border border-[#1E2634] bg-[#0E1219] p-6">
              <p className="text-xs font-medium text-[#98A4B8]">
                {UI_COPY.actions.certificatesLabel[locale]}
              </p>
              <h3 className="mt-2 font-display text-lg font-semibold text-[#E6ECF5]">
                {CERTIFICATE.title[locale]}
              </h3>
              <p className="mt-1 text-sm text-[#98A4B8]">
                {CERTIFICATE.issuer} ·{' '}
                <span className="font-mono text-xs text-[#C7D2E4]">
                  {CERTIFICATE.verificationCode}
                </span>
              </p>
              <a
                href={CERTIFICATE.verificationUrl}
                target="_blank"
                rel="noreferrer"
                className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#E5A93C] transition-colors hover:text-[#F0BC5E]"
              >
                <span>{UI_COPY.actions.verifyCertificate[locale]}</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>

            <div className="rounded-2xl border border-[#1E2634] bg-[#0E1219] p-6">
              <p className="text-xs font-medium text-[#98A4B8]">
                {UI_COPY.actions.languagesLabel[locale]}
              </p>
              <dl className="mt-3 divide-y divide-[#1E2634]">
                {SPOKEN_LANGUAGES.map((lang) => (
                  <div
                    key={lang.name.en}
                    className="flex flex-wrap items-baseline justify-between gap-2 py-2.5 first:pt-0 last:pb-0"
                  >
                    <dt className="text-sm font-semibold text-[#E6ECF5]">{lang.name[locale]}</dt>
                    <dd className="text-xs text-[#98A4B8]">{lang.level[locale]}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
