import { projects, type Project } from '@/data/portfolio';
import { projectsTr, type ProjectTranslation } from '@/data/portfolio.tr';
import { projectDetails, type ProjectDetails } from '@/data/project-details';
import type { CatalogRecord, SavedProject } from './project-schema';

/** Cards the home page has room for. `stickerLayout` places this many without overlap. */
export const HOME_LIMIT = 14;

/** A project with everything a page needs in both languages, from the code or from storage. */
export interface CatalogProject extends Project {
    tr: ProjectTranslation;
    details: ProjectDetails;
    placement: SavedProject['placement'];
    hidden: boolean;
}

const fromCode = (project: Project): Omit<CatalogProject, 'hidden'> => ({
    ...project, tr: projectsTr[project.id], details: projectDetails[project.id], placement: 'home',
});

function fromStorage(saved: SavedProject): Omit<CatalogProject, 'hidden'> {
    const { id, title, category, tags, placement, liveUrl, videoUrl, downloadUrl } = saved;
    const { summary, description, status, team, context, problem, work, codeUrl } = saved;
    return {
        id, title, category, tags, placement,
        ...(liveUrl && { liveUrl }),
        ...(videoUrl && { videoUrl }),
        ...(downloadUrl && { downloadUrl }),
        summary: summary.en,
        description: description.en,
        ...(status && { status: status.en }),
        ...(codeUrl && { href: codeUrl }),
        tr: { summary: summary.tr, description: description.tr, ...(status && { status: status.tr }) },
        details: { team, ...(context && { context }), problem, work },
    };
}

/** Built-in projects first, then saved ones in the order they were added. */
export function buildCatalog(record: CatalogRecord | null): CatalogProject[] {
    // A saved project that later moved into the code keeps its id; the code wins.
    const saved = (record?.projects ?? []).filter(({ id }) => !projects.some(project => project.id === id));
    return [...projects.map(fromCode), ...saved.map(fromStorage)]
        .map(project => ({ ...project, hidden: record?.hidden.includes(project.id) ?? false }));
}

export const visibleProjects = (catalog: readonly CatalogProject[]) => catalog.filter(project => !project.hidden);

const isOnHome = (project: CatalogProject) => !project.hidden && project.placement === 'home';

export const isHomeOverfull = (catalog: readonly CatalogProject[]) => catalog.filter(isOnHome).length > HOME_LIMIT;

const NOT_ON_HOME = new Set(['tr', 'details', 'placement', 'hidden']);

/** Projects for the home page, without the parts it does not show. */
export const homeProjects = (catalog: readonly CatalogProject[]): Project[] =>
    catalog.filter(isOnHome)
        .map(project => Object.fromEntries(Object.entries(project).filter(([key]) => !NOT_ON_HOME.has(key))) as unknown as Project);
