import { profile, type Project } from '@/data/portfolio';
import { profileTr } from '@/data/portfolio.tr';
import type { CatalogProject } from './catalog';
import type { Lang } from './schema';
import { STRINGS } from './strings';

export interface ProjectSelection {
    featured: CatalogProject[];
    others: CatalogProject[];
}

export interface ProjectLink {
    label: string;
    href: string;
}

const LINK_FIELDS = ['liveUrl', 'siteUrl', 'videoUrl', 'demoUrl', 'downloadUrl', 'href'] as const;

/** Splits the visible projects for a page; `null` when none of the chosen ones exist any more. */
export function selectProjects(projectIds: readonly string[], projects: readonly CatalogProject[]): ProjectSelection | null {
    const featured = projectIds
        .map(id => projects.find(project => project.id === id))
        .filter(project => project !== undefined);
    if (featured.length === 0) return null;
    return { featured, others: projects.filter(project => !featured.includes(project)) };
}

export function localizeProject(project: CatalogProject, lang: Lang): CatalogProject {
    if (lang === 'en') return project;
    const translation = project.tr;
    return {
        ...project,
        summary: translation.summary,
        description: translation.description,
        ...(project.status && { status: translation.status ?? project.status }),
        ...(project.preview && {
            preview: {
                ...project.preview,
                images: project.preview.images.map((image, i) => ({
                    ...image,
                    alt: translation.previewAlts?.[i] ?? image.alt,
                })),
            },
        }),
    };
}

export function localizeProfile(lang: Lang): { name: string; role: string; bio: string } {
    const { role, bio } = lang === 'tr' ? profileTr : profile;
    return { name: profile.name, role, bio };
}

export function projectLinks(project: Project, lang: Lang): ProjectLink[] {
    return LINK_FIELDS.flatMap(field => {
        const href = project[field];
        if (!href) return [];
        const name = field === 'demoUrl' && project.videoUrl ? 'technicalDetails' : field;
        return [{ label: STRINGS[lang][name], href }];
    });
}
