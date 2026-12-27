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
    onOpenGallery: () => void;
}

export function FeaturedProject({ project, lang, work, onOpenGallery }: FeaturedProjectProps) {
    const style = getProjectStyle(project.category);
    const strings = STRINGS[lang];
    const details = projectDetails[project.id];
    const context = [details.context?.[lang], project.status].filter(Boolean).join(' · ');
    const columns = project.preview ? 'xl:grid-cols-[minmax(0,1fr)_360px]' : '';

    return (
        <article className={`grid items-start gap-6 p-5 sm:p-6 ${columns} ${style.bg} ${style.border} ${style.shape} ${style.textColor}`}>
            {project.preview && (
                <button
                    type="button"
                    onClick={onOpenGallery}
                    aria-label={`${strings.openGallery}: ${project.title}`}
                    className="relative block w-full cursor-zoom-in rounded-lg xl:order-last"
                >
                    <PreviewThumb preview={project.preview} large />
                    <span className="absolute bottom-2 right-2 rounded-md bg-black/70 p-1.5 text-white">
                        <Maximize2 size={14} aria-hidden />
                    </span>
                </button>
            )}
            <div className="min-w-0">
                <h3 className="font-space-grotesk text-2xl font-bold leading-tight sm:text-3xl">{project.title}</h3>
                {context && <p className="mt-1 text-sm font-semibold">{context}</p>}
                <ProjectFacts project={project} lang={lang} tagStyle={style.tagStyle}>
                    <div className="mt-3 max-w-[65ch] text-[var(--lp-fg)]">
                        <p className="leading-relaxed">{project.summary}</p>
                        <h4 className="mt-4 font-bold">{strings.problem}</h4>
                        <p className="leading-relaxed">{details.problem[lang]}</p>
                        <h4 className="mt-4 font-bold">{details.team ? strings.myPart : strings.whatIDid}</h4>
                        <WorkList items={work ?? details.work[lang]} />
                    </div>
                </ProjectFacts>
            </div>
        </article>
    );
}
