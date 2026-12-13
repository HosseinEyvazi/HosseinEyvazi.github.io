import { useEffect, useState } from 'react';
import { ArrowUpRight, X } from 'lucide-react';
import {
  Locale,
  PROJECTS,
  ProjectCategory,
  ProjectItem,
  UI_COPY,
} from '../data/resumeData';
import { TiltCard } from './TiltCard';

interface ProjectsSectionProps {
  locale: Locale;
}

type ProjectFilter = 'all' | ProjectCategory;

export function ProjectsSection({ locale }: ProjectsSectionProps) {
  const [filter, setFilter] = useState<ProjectFilter>('all');
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);

  useEffect(() => {
    if (!selectedProject) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedProject(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedProject]);

  const filterTabs: Array<{ id: ProjectFilter; label: string }> = [
    { id: 'all', label: UI_COPY.filters.all[locale] },
    { id: 'research', label: UI_COPY.filters.research[locale] },
    { id: 'vision', label: UI_COPY.filters.vision[locale] },
    { id: 'nlp', label: UI_COPY.filters.nlp[locale] },
    { id: 'speech', label: UI_COPY.filters.speech[locale] },
    { id: 'mlops', label: UI_COPY.filters.mlops[locale] },
  ];

  const filtered =
    filter === 'all' ? PROJECTS : PROJECTS.filter((p) => p.category === filter);

  return (
    <section id="projects" className="border-t border-[#1E2634] py-20 lg:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <h2 className="font-display text-2xl font-semibold tracking-tight text-[#E6ECF5] sm:text-3xl text-balance-heading">
              {UI_COPY.sections.projectsIndex[locale]}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#98A4B8] sm:text-base">
              {UI_COPY.sections.projectsDesc[locale]}
            </p>
          </div>

          <div
            className="inline-flex flex-wrap items-center gap-1 rounded-xl border border-[#1E2634] bg-[#0E1219] p-1"
            role="tablist"
            aria-label="Filter projects"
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
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[#1A2230] text-[#E6ECF5]'
                      : 'text-[#98A4B8] hover:text-[#E6ECF5]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Asymmetric editorial Bento grid with subtle 3D parallax tilt + sheen */}
        <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-6">
          {filtered.map((project, idx) => {
            const isWide = filter === 'all' && idx < 2;
            const spanClass = isWide ? 'md:col-span-3' : 'md:col-span-2';
            return (
              <TiltCard
                key={project.id}
                maxTilt={7}
                sheenOpacity={0.2}
                className={`${spanClass} rounded-2xl`}
              >
                <article className="group flex h-full flex-col justify-between rounded-2xl border border-[#1E2634] bg-[#0E1219] p-6 transition-colors hover:border-[#2B3547]">
                  <div>
                    <div className="flex items-center justify-between gap-3 text-xs text-[#98A4B8]">
                      <span className="truncate">{project.subtitle[locale]}</span>
                      <span className="font-mono text-[#68758A] shrink-0 tabular-nums">
                        {project.year}
                      </span>
                    </div>

                    <h3 className="mt-3 font-display text-lg font-semibold tracking-tight text-[#E6ECF5] sm:text-xl">
                      {project.title[locale]}
                    </h3>

                    {project.metric && (
                      <p className="mt-2 text-xs font-medium text-[#E5A93C]">
                        {project.metric[locale]}
                      </p>
                    )}

                    <p className="mt-3 text-sm leading-relaxed text-[#98A4B8]">
                      {project.summary[locale]}
                    </p>
                  </div>

                  <div className="mt-6 border-t border-[#1E2634] pt-4">
                    {/* Unboxed typographic stack metadata */}
                    <p dir="ltr" className="font-mono text-[11px] leading-relaxed text-[#68758A]">
                      {project.technologies.join(' · ')}
                    </p>

                    <div className="mt-4 flex items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => setSelectedProject(project)}
                        className="text-xs font-semibold text-[#E6ECF5] underline-offset-4 transition-colors hover:text-[#E5A93C] hover:underline whitespace-nowrap"
                      >
                        {UI_COPY.actions.inspectProject[locale]}
                      </button>

                      <a
                        href={project.githubUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-medium text-[#98A4B8] transition-colors hover:text-[#E6ECF5] whitespace-nowrap"
                      >
                        <span>{project.repoName ?? 'GitHub'}</span>
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    </div>
                  </div>
                </article>
              </TiltCard>
            );
          })}
        </div>
      </div>

      {/* Project Architecture Detail Modal */}
      {selectedProject && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="project-modal-title"
          onClick={() => setSelectedProject(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#2B3547] bg-[#0E1219] p-6 sm:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs text-[#98A4B8]">
                  {selectedProject.subtitle[locale]} ·{' '}
                  <span className="font-mono tabular-nums">{selectedProject.year}</span>
                </p>
                <h3
                  id="project-modal-title"
                  className="mt-2 font-display text-xl font-semibold text-[#E6ECF5] sm:text-2xl"
                >
                  {selectedProject.title[locale]}
                </h3>
                {selectedProject.metric && (
                  <p className="mt-2 text-xs font-medium text-[#E5A93C]">
                    {selectedProject.metric[locale]}
                  </p>
                )}
              </div>

              <button
                type="button"
                onClick={() => setSelectedProject(null)}
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#1E2634] text-[#98A4B8] transition-colors hover:border-[#2B3547] hover:text-[#E6ECF5] shrink-0"
                aria-label={UI_COPY.actions.close[locale]}
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <p className="mt-5 text-sm leading-relaxed text-[#C7D2E4]">
              {selectedProject.summary[locale]}
            </p>

            <ul className="mt-6 space-y-3 border-t border-[#1E2634] pt-6">
              {selectedProject.highlights[locale].map((point, index) => (
                <li key={index} className="flex gap-3 text-sm leading-relaxed text-[#C7D2E4]">
                  <span className="font-mono text-xs text-[#E5A93C] tabular-nums pt-0.5">
                    0{index + 1}
                  </span>
                  <span>{point}</span>
                </li>
              ))}
            </ul>

            <div className="mt-6 border-t border-[#1E2634] pt-5">
              <p dir="ltr" className="font-mono text-xs text-[#98A4B8]">
                {selectedProject.technologies.join(' · ')}
              </p>

              <div className="mt-6 flex flex-wrap items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setSelectedProject(null)}
                  className="rounded-lg border border-[#1E2634] px-4 py-2 text-xs font-medium text-[#C7D2E4] transition-colors hover:border-[#2B3547] hover:text-[#E6ECF5]"
                >
                  {UI_COPY.actions.close[locale]}
                </button>
                <a
                  href={selectedProject.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#E5A93C] px-4 py-2 text-xs font-semibold text-[#07090D] transition-colors hover:bg-[#F0BC5E]"
                >
                  <span>{UI_COPY.actions.openGithub[locale]}</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
