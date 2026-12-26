import type { Project } from '@/data/portfolio';
import { getProjectStyle } from '@/components/landing/projectStyles';
import type { Lang } from '@/lib/tailored/schema';
import { STRINGS } from '@/lib/tailored/strings';
import { ProjectFacts } from './ProjectFacts';

/** Names only; each one opens in place, also without JavaScript. */
export function OtherProjects({ projects, lang }: { projects: Project[]; lang: Lang }) {
    if (projects.length === 0) return null;
    return (
        <section className="mt-4">
            <h2 className="mb-4 text-2xl font-bold">{STRINGS[lang].otherProjects}</h2>
            <div className="flex flex-wrap items-start gap-3">
                {projects.map(project => {
                    const style = getProjectStyle(project.category);
                    return (
                        <details key={project.id} className={`max-w-full open:w-full ${style.bg} ${style.border} ${style.shape} ${style.textColor}`}>
                            <summary className="cursor-pointer list-none px-4 py-2.5 font-space-grotesk font-bold [&::-webkit-details-marker]:hidden">
                                {project.title}
                            </summary>
                            <div className="max-w-[65ch] px-4 pb-4 text-sm">
                                <ProjectFacts project={project} lang={lang} tagStyle={style.tagStyle} />
                            </div>
                        </details>
                    );
                })}
            </div>
        </section>
    );
}
