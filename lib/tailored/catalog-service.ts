import { projects } from '@/data/portfolio';
import { buildCatalog, HOME_LIMIT, isHomeOverfull, type CatalogProject } from './catalog';
import {
    catalogRecordSchema, type AddProjectInput, type CatalogRecord, type SavedProject, type UpdateProjectInput,
} from './project-schema';
import { ApplicationError } from './service';
import { slugifyName } from './slug';
import type { CatalogStore } from './store';

const EMPTY: CatalogRecord = { version: 1, projects: [], hidden: [] };
// Claude may add several projects at once; each lost race means another one got through.
const MAX_ATTEMPTS = 8;

async function readRecord(store: CatalogStore): Promise<{ record: CatalogRecord; etag: string | null }> {
    const found = await store.read();
    return found ? { record: catalogRecordSchema.parse(found.data), etag: found.etag } : { record: EMPTY, etag: null };
}

/** Every project, hidden ones included. Throws when storage fails or the record is broken. */
export async function readCatalog(store: CatalogStore): Promise<CatalogProject[]> {
    return buildCatalog((await readRecord(store)).record);
}

/** For visitors: the built-in projects when the saved ones cannot be read. */
export async function loadCatalog(store: CatalogStore): Promise<CatalogProject[]> {
    try {
        return await readCatalog(store);
    } catch (error) {
        console.error('Could not read the saved projects, showing the built-in ones:', error);
        return buildCatalog(null);
    }
}

/** Applies `change` to the newest record, again if someone else saved in between. */
async function changeRecord(store: CatalogStore, change: (record: CatalogRecord) => CatalogRecord): Promise<void> {
    for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
        const { record, etag } = await readRecord(store);
        const next = change(record);
        const [before, after] = [buildCatalog(record), buildCatalog(next)];
        if (isHomeOverfull(after) && !isHomeOverfull(before)) {
            throw new ApplicationError(
                `The home page is full: it has room for ${HOME_LIMIT} projects. Ask the user which one to hide, `
                + 'or keep this one on application pages only.',
            );
        }
        if (await store.write(next, etag)) return;
    }
    throw new Error('The project list kept changing while saving');
}

const isBuiltIn = (id: string) => projects.some(project => project.id === id);

function assertExists(record: CatalogRecord, id: string): void {
    if (isBuiltIn(id) || record.projects.some(project => project.id === id)) return;
    throw new ApplicationError(`Unknown project id: ${id}. Use list_projects to see the existing ones.`);
}

export async function addProject(store: CatalogStore, input: AddProjectInput): Promise<SavedProject> {
    const id = slugifyName(input.title);
    if (!id) throw new ApplicationError('The title needs at least one letter or digit.');
    const saved: SavedProject = { ...input, id, createdAt: new Date().toISOString() };
    await changeRecord(store, record => {
        if (isBuiltIn(id) || record.projects.some(project => project.id === id)) {
            throw new ApplicationError(`There is already a project with the id "${id}". Change it with update_project or use another title.`);
        }
        return { ...record, projects: [...record.projects, saved] };
    });
    return saved;
}

/** Changes the given fields; `null` removes an optional one. The id stays, so application pages keep working. */
export async function updateProject(store: CatalogStore, { projectId, ...changes }: UpdateProjectInput): Promise<SavedProject> {
    if (isBuiltIn(projectId)) {
        throw new ApplicationError(
            `The texts of "${projectId}" are in the site's code and can only be changed there. `
            + 'set_project_visibility and save_project_knowledge do work for it.',
        );
    }
    let updated: SavedProject | undefined;
    await changeRecord(store, record => {
        assertExists(record, projectId);
        return {
            ...record,
            projects: record.projects.map(project => {
                if (project.id !== projectId) return project;
                const kept = Object.entries({ ...project, ...changes }).filter(([, value]) => value !== null && value !== undefined);
                updated = Object.fromEntries(kept) as SavedProject;
                return updated;
            }),
        };
    });
    return updated!;
}

export async function setProjectHidden(store: CatalogStore, projectId: string, hidden: boolean): Promise<void> {
    await changeRecord(store, record => {
        assertExists(record, projectId);
        const others = record.hidden.filter(id => id !== projectId);
        return { ...record, hidden: hidden ? [...others, projectId] : others };
    });
}
