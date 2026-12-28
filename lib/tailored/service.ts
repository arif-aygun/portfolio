import { applicationSchema, type Application, type CreateInput, type UpdateInput } from './schema';
import { createSlug, normalizeSlug } from './slug';
import type { ApplicationStore } from './store';

// arifaygun.com redirects here; links skip that extra step.
const SITE_URL = 'https://www.arifaygun.com';

/** A problem the caller can fix. The message is safe to show. */
export class ApplicationError extends Error {
    override name = 'ApplicationError';
}

export const applicationUrl = (slug: string) => `${SITE_URL}/for/${slug}`;

export function assertKnownProjects(projectIds: readonly string[], known: readonly string[]): void {
    const unknown = projectIds.filter(id => !known.includes(id));
    if (unknown.length > 0) {
        throw new ApplicationError(`Unknown or hidden project ids: ${unknown.join(', ')}. Valid ids: ${known.join(', ')}.`);
    }
}

function assertWorkMatches(work: CreateInput['projectWork'], projectIds: readonly string[]): void {
    const extra = Object.keys(work ?? {}).filter(id => !projectIds.includes(id));
    if (extra.length > 0) {
        throw new ApplicationError(`projectWork has projects that are not in projectIds: ${extra.join(', ')}.`);
    }
}

const notFound = (slug: string) =>
    new ApplicationError(`No application page found for "${slug}". Use list_applications to see the existing ones.`);

/** `null` when the record is missing or no longer matches the schema. */
export async function readApplication(store: ApplicationStore, slug: string): Promise<Application | null> {
    const data = await store.get(slug);
    if (data === null) return null;
    const result = applicationSchema.safeParse(data);
    if (result.success) return result.data;
    console.error(`Invalid application record: ${slug}`);
    return null;
}

export async function createApplication(
    store: ApplicationStore, input: CreateInput, knownIds: readonly string[],
): Promise<Application> {
    assertKnownProjects(input.projectIds, knownIds);
    assertWorkMatches(input.projectWork, input.projectIds);
    const now = new Date().toISOString();
    const app: Application = { ...input, version: 1, slug: createSlug(input.company), createdAt: now, updatedAt: now };
    await store.put(app, { overwrite: false });
    return app;
}

export async function updateApplication(
    store: ApplicationStore, input: UpdateInput, knownIds: readonly string[],
): Promise<Application> {
    const slug = normalizeSlug(input.slug);
    const current = slug && await readApplication(store, slug);
    if (!current) throw notFound(input.slug);
    // Only new choices are checked: an old record may name a project that has left the site.
    if (input.projectIds) assertKnownProjects(input.projectIds, knownIds);
    assertWorkMatches(input.projectWork, input.projectIds ?? current.projectIds);
    const updated: Application = {
        ...current,
        ...input,
        ...(input.projectWork && { projectWork: { ...current.projectWork, ...input.projectWork } }),
        slug: current.slug,
        updatedAt: new Date().toISOString(),
    };
    await store.put(updated, { overwrite: true });
    return updated;
}

export async function listApplications(store: ApplicationStore): Promise<Application[]> {
    const slugs = await store.listSlugs();
    const apps = await Promise.all(slugs.map(slug => readApplication(store, slug)));
    return apps
        .filter(app => app !== null)
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function deleteApplication(store: ApplicationStore, rawSlug: string): Promise<void> {
    const slug = normalizeSlug(rawSlug);
    if (!slug || await store.get(slug) === null) throw notFound(rawSlug);
    await store.remove(slug);
}
