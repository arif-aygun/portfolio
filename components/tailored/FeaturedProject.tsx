import { Maximize2 } from 'lucide-react';
import type { Project } from '@/data/portfolio';
import { PreviewThumb } from '@/components/landing/PreviewThumb';
import { getProjectStyle } from '@/components/landing/projectStyles';
import type { Lang } from '@/lib/tailored/schema';
import { STRINGS } from '@/lib/tailored/strings';
import { ProjectFacts } from './ProjectFacts';

interface FeaturedProjectProps {
    project: Project;
    lang: Lang;
    onOpenGallery: () => void;
}

export function FeaturedProject({ project, lang, onOpenGallery }: FeaturedProjectProps) {
    const style = getProjectStyle(project.category);
    const strings = STRINGS[lang];
    const columns = project.preview ? 'xl:grid-cols-[minmax(0,1fr)_440px]' : '';

    return (
        <article className={`grid items-center gap-6 p-5 shadow-[var(--sticker-shadow)] sm:p-6 ${columns} ${style.bg} ${style.border} ${style.shape} ${style.textColor}`}>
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
                <h2 className="text-2xl font-bold leading-tight sm:text-3xl">{project.title}</h2>
                {project.status && (
                    <p className={`mt-1 font-mono text-xs ${style.accent}`}>{strings.status}: {project.status}</p>
                )}
                <div className="mt-3">
                    <ProjectFacts project={project} lang={lang} tagStyle={style.tagStyle} />
                </div>
            </div>
        </article>
    );
}
