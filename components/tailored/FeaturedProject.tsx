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

    return (
        <article className={`p-5 sm:p-6 ${style.bg} ${style.border} ${style.shape} ${style.textColor}`}>
            {project.preview && (
                <button
                    type="button"
                    onClick={onOpenGallery}
                    aria-label={`${strings.openGallery}: ${project.title}`}
                    className="relative float-right mb-2 ml-4 block w-20 cursor-zoom-in rounded-lg sm:w-[140px]"
                >
                    <PreviewThumb preview={project.preview} small />
                    <span className="absolute bottom-1 right-1 rounded bg-black/70 p-1 text-white">
                        <Maximize2 size={12} aria-hidden />
                    </span>
                </button>
            )}
            <div>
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
