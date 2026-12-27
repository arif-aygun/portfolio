import { ChevronDown } from 'lucide-react';
import type { Project } from '@/data/portfolio';
import { getProjectStyle } from '@/components/landing/projectStyles';
import type { Lang } from '@/lib/tailored/schema';
import { STRINGS } from '@/lib/tailored/strings';
import { ProjectFacts } from './ProjectFacts';

/** Name and one sentence; each one opens in place, also without JavaScript. */
export function OtherProjects({ projects, lang }: { projects: Project[]; lang: Lang }) {
    if (projects.length === 0) return null;
    return (
        <section className="mt-6">
            <h2 className="mb-5 font-space-grotesk text-2xl font-bold">{STRINGS[lang].otherProjects}</h2>
            <div className="border-b border-[var(--lp-card-border)]">
                {projects.map(project => {
                    const { accent } = getProjectStyle(project.category);
                    return (
                        <details key={project.id} className="group border-t border-[var(--lp-card-border)]">
                            <summary className="flex cursor-pointer list-none items-start justify-between gap-3 py-2.5 [&::-webkit-details-marker]:hidden">
                                <span className="grid min-w-0 gap-x-6 sm:grid-cols-[220px_minmax(0,1fr)] sm:items-baseline">
                                    <span className={`font-space-grotesk font-bold ${accent}`}>{project.title}</span>
                                    <span className="text-base">{project.summary}</span>
                                </span>
                                <ChevronDown size={18} aria-hidden className="mt-0.5 shrink-0 transition-transform group-open:rotate-180 motion-reduce:transition-none" />
                            </summary>
                            <div className="max-w-[70ch] pb-4 sm:pl-[244px]">
                                <p className="leading-relaxed">{project.description}</p>
                                <ProjectFacts project={project} lang={lang} />
                            </div>
                        </details>
                    );
                })}
            </div>
        </section>
    );
}
