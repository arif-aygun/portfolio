import type { ReactNode } from 'react';
import { ArrowUpRight } from 'lucide-react';
import type { Project } from '@/data/portfolio';
import type { Lang } from '@/lib/tailored/schema';
import { projectLinks } from '@/lib/tailored/view';

interface ProjectFactsProps {
    project: Project;
    lang: Lang;
    tagStyle: string;
    children?: ReactNode;
}

/** Description (or the given body), tags and links, in the colors of the surrounding card. */
export function ProjectFacts({ project, lang, tagStyle, children }: ProjectFactsProps) {
    const links = projectLinks(project, lang);
    return (
        <>
            {children ?? <p className="leading-relaxed text-[var(--lp-fg)]">{project.description}</p>}
            <ul className="mt-4 flex flex-wrap gap-1.5">
                {project.tags.map(tag => (
                    <li key={tag} className={`rounded-sm border px-2 py-0.5 text-sm ${tagStyle}`}>{tag}</li>
                ))}
            </ul>
            {links.length > 0 && (
                <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-1">
                    {links.map(link => (
                        <li key={link.href}>
                            <a href={link.href} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 py-1 text-sm font-semibold underline underline-offset-4">
                                {link.label}
                                <ArrowUpRight size={14} aria-hidden />
                            </a>
                        </li>
                    ))}
                </ul>
            )}
        </>
    );
}
