import { ArrowUpRight } from 'lucide-react';
import type { Project } from '@/data/portfolio';
import type { Lang } from '@/lib/tailored/schema';
import { projectLinks } from '@/lib/tailored/view';

/** Technologies and links on one line. */
export function ProjectFacts({ project, lang }: { project: Project; lang: Lang }) {
    return (
        <div className="mt-2 flex flex-wrap items-baseline gap-x-5 text-sm">
            <p>{project.tags.join(', ')}</p>
            {projectLinks(project, lang).map(link => (
                <a key={link.href} href={link.href} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 py-1 font-semibold underline underline-offset-4">
                    {link.label}
                    <ArrowUpRight size={14} aria-hidden />
                </a>
            ))}
        </div>
    );
}
