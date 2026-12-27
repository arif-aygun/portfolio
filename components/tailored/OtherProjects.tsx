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
            <div className="grid items-start gap-3 sm:grid-cols-2">
                {projects.map(project => {
                    const style = getProjectStyle(project.category);
                    return (
                        <details key={project.id} className={`group min-w-0 ${style.bg} ${style.border} ${style.shape} ${style.textColor}`}>
                            <summary className="flex cursor-pointer list-none items-start justify-between gap-3 px-4 py-3 [&::-webkit-details-marker]:hidden">
                                <span className="min-w-0">
                                    <span className="block font-space-grotesk font-bold">{project.title}</span>
                                    <span className="mt-0.5 block text-[15px] text-[var(--lp-fg)]">{project.summary}</span>
                                </span>
                                <ChevronDown size={18} aria-hidden className="mt-0.5 shrink-0 transition-transform group-open:rotate-180 motion-reduce:transition-none" />
                            </summary>
                            <div className="max-w-[65ch] px-4 pb-4">
                                <ProjectFacts project={project} lang={lang} tagStyle={style.tagStyle} />
                            </div>
                        </details>
                    );
                })}
            </div>
        </section>
    );
}
