import { Maximize2 } from 'lucide-react';
import type { Project } from '@/data/portfolio';
import { projectDetails } from '@/data/project-details';
import { PreviewThumb } from '@/components/landing/PreviewThumb';
import { getProjectStyle } from '@/components/landing/projectStyles';
import type { Lang } from '@/lib/tailored/schema';
import { STRINGS } from '@/lib/tailored/strings';
import { ProjectFacts } from './ProjectFacts';
import { WorkList } from './WorkList';

interface FeaturedProjectProps {
    project: Project;
    lang: Lang;
    /** Written for the job ad; the general list is shown without it. */
    work?: string[];
    onOpenGallery: (thumbnail: HTMLElement) => void;
}

export function FeaturedProject({ project, lang, work, onOpenGallery }: FeaturedProjectProps) {
    const { accent } = getProjectStyle(project.category);
    const strings = STRINGS[lang];
    const details = projectDetails[project.id];
    const context = [details.context?.[lang], project.status].filter(Boolean).join(' · ');

    return (
        <article className="flow-root border-t border-[var(--lp-card-border)] py-5">
            {project.preview && (
                <button
                    type="button"
                    onClick={(e) => onOpenGallery(e.currentTarget)}
                    aria-label={`${strings.openGallery}: ${project.title}`}
                    className="relative float-right mb-2 ml-4 block w-20 cursor-zoom-in rounded-lg sm:w-[140px]"
                >
                    <PreviewThumb preview={project.preview} small />
                    <span className="absolute bottom-1 right-1 hidden rounded bg-black/70 p-1 text-white sm:block">
                        <Maximize2 size={12} aria-hidden />
                    </span>
                </button>
            )}
            <h3 className={`font-space-grotesk text-xl font-bold leading-tight ${accent}`}>{project.title}</h3>
            {context && <p className="mt-0.5 text-sm font-semibold">{context}</p>}
            <div className="mt-2 max-w-[70ch]">
                <p className="mb-1.5 leading-relaxed">{project.summary}</p>
                <WorkList items={work ?? details.work[lang]} />
            </div>
            <ProjectFacts project={project} lang={lang} />
        </article>
    );
}
