import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import * as blob from '@vercel/blob';
import { projects } from '@/data/portfolio';
import { projectsTr } from '@/data/portfolio.tr';
import { HOME_LIMIT, buildCatalog, homeProjects, visibleProjects } from '@/lib/tailored/catalog';
import { addProject, loadCatalog, readCatalog, setProjectHidden, updateProject } from '@/lib/tailored/catalog-service';
import { addProjectInputSchema } from '@/lib/tailored/project-schema';
import { ApplicationError } from '@/lib/tailored/service';
import { createBlobCatalogStore, createFileCatalogStore, createFileStore, type CatalogStore } from '@/lib/tailored/store';
import { localizeProject, projectLinks, selectProjects } from '@/lib/tailored/view';
import { newProject, tempDir } from './fixtures';

vi.mock('@vercel/blob', () => ({
    put: vi.fn(), get: vi.fn(), del: vi.fn(), list: vi.fn(), BlobPreconditionFailedError: class extends Error {},
}));

let dir: string;
let store: CatalogStore;
const ids = (list: { id: string }[]) => list.map(project => project.id);
const BUILT_IN = ids(projects);

beforeEach(async () => {
    vi.resetAllMocks();
    dir = await tempDir();
    store = createFileCatalogStore(dir);
});
afterEach(() => vi.restoreAllMocks());

test('without a saved record the site has its built-in projects', async () => {
    expect(ids(visibleProjects(await readCatalog(store)))).toEqual(BUILT_IN);
    expect(homeProjects(buildCatalog(null))).toEqual(projects);
});

test('an added project comes last, on application pages only unless home is chosen', async () => {
    expect((await addProject(store, newProject)).id).toBe('hava-durumu-api');
    await addProject(store, { ...newProject, title: 'Second', placement: 'home' });
    const catalog = await readCatalog(store);
    expect(ids(visibleProjects(catalog))).toEqual([...BUILT_IN, 'hava-durumu-api', 'second']);
    expect(ids(homeProjects(catalog))).toEqual([...BUILT_IN, 'second']);
});

test('an added project works on a page in both languages', async () => {
    await addProject(store, newProject);
    const { featured } = selectProjects(['hava-durumu-api'], visibleProjects(await readCatalog(store)))!;
    const tr = localizeProject(featured[0], 'tr');
    const en = localizeProject(featured[0], 'en');
    expect([tr.summary, en.summary]).toEqual([newProject.summary.tr, newProject.summary.en]);
    expect([tr.status, en.status]).toEqual(['Geliştiriliyor', 'In development']);
    expect(tr.details.work).toEqual(newProject.work);
    expect(projectLinks(tr, 'tr')).toEqual([
        { label: 'Siteyi aç', href: 'https://example.com' },
        { label: 'Kaynak kod', href: 'https://github.com/example/api' },
    ]);
});

test('a title that is already taken is refused, also by a built-in project', async () => {
    await addProject(store, newProject);
    await expect(addProject(store, newProject)).rejects.toThrow(/already/);
    await expect(addProject(store, { ...newProject, title: 'Lanista' })).rejects.toBeInstanceOf(ApplicationError);
    await expect(addProject(store, { ...newProject, title: '???' })).rejects.toBeInstanceOf(ApplicationError);
});

test('an update changes the given fields, null removes one and the id stays', async () => {
    await addProject(store, newProject);
    const updated = await updateProject(store, { projectId: 'hava-durumu-api', title: 'Yeni Ad', codeUrl: null });
    expect(updated).toMatchObject({ id: 'hava-durumu-api', title: 'Yeni Ad', summary: newProject.summary });
    expect(updated).not.toHaveProperty('codeUrl');
    expect(visibleProjects(await readCatalog(store)).at(-1)).toMatchObject({ title: 'Yeni Ad', liveUrl: 'https://example.com' });
});

test('built-in texts cannot be changed and unknown projects are named', async () => {
    await expect(updateProject(store, { projectId: 'crema', title: 'x' })).rejects.toThrow(/site's code/);
    await expect(updateProject(store, { projectId: 'nope', title: 'x' })).rejects.toThrow(/nope/);
    await expect(setProjectHidden(store, 'nope', true)).rejects.toThrow(/nope/);
});

test('built-in and added projects can be hidden everywhere and shown again', async () => {
    await addProject(store, { ...newProject, placement: 'home' });
    for (const id of ['crema', 'hava-durumu-api']) {
        await setProjectHidden(store, id, true);
        const hidden = await readCatalog(store);
        expect(ids(visibleProjects(hidden))).not.toContain(id);
        expect(ids(homeProjects(hidden))).not.toContain(id);
        await setProjectHidden(store, id, false);
        expect(ids(homeProjects(await readCatalog(store)))).toContain(id);
    }
});

test('a full home page refuses another project, however it would get there', async () => {
    for (let i = projects.length; i < HOME_LIMIT; i++) await addProject(store, { ...newProject, title: `Card ${i}`, placement: 'home' });
    await expect(addProject(store, { ...newProject, placement: 'home' })).rejects.toThrow(/full/);
    await addProject(store, newProject);
    await expect(updateProject(store, { projectId: 'hava-durumu-api', placement: 'home' })).rejects.toThrow(/full/);
    await setProjectHidden(store, 'charityzone', true);
    await updateProject(store, { projectId: 'hava-durumu-api', placement: 'home' });
    await expect(setProjectHidden(store, 'charityzone', false)).rejects.toThrow(/full/);
    // Changing the text of a card that is already there is fine.
    await updateProject(store, { projectId: 'hava-durumu-api', title: 'Yeni Ad' });
});

test('two projects added at the same moment are both kept', async () => {
    const other = { ...newProject, title: 'Other' };
    let interrupted = false;
    const racing: CatalogStore = {
        read: () => store.read(),
        async write(record, etag) {
            if (!interrupted) {
                interrupted = true;
                await addProject(store, other);
            }
            return store.write(record, etag);
        },
    };
    await addProject(racing, newProject);
    expect(ids(visibleProjects(await readCatalog(store))).slice(-2)).toEqual(['other', 'hava-durumu-api']);
});

test('a project that has moved into the code is not shown twice', () => {
    const saved = { ...newProject, id: 'crema', createdAt: '2026-12-28T10:00:00.000Z' };
    const catalog = buildCatalog({ version: 1, projects: [saved], hidden: [] });
    expect(ids(catalog)).toEqual(BUILT_IN);
    expect(catalog.find(p => p.id === 'crema')?.tr).toEqual(projectsTr.crema);
});

test('visitors get the built-in projects when storage fails, the connector gets the error', async () => {
    const logged = vi.spyOn(console, 'error').mockImplementation(() => {});
    for (const read of [async () => { throw new Error('down'); }, async () => ({ data: { version: 9 }, etag: 'x' })]) {
        const broken: CatalogStore = { read, write: vi.fn() };
        expect(ids(visibleProjects(await loadCatalog(broken)))).toEqual(BUILT_IN);
        await expect(readCatalog(broken)).rejects.toThrow();
        await expect(addProject(broken, newProject)).rejects.toThrow();
        expect(broken.write).not.toHaveBeenCalled();
    }
    expect(logged).toHaveBeenCalledTimes(2);
});

test.each([
    ['a script link', { liveUrl: 'javascript:alert(1)' }],
    ['an http link', { videoUrl: 'http://example.com' }],
    ['a missing language', { summary: { tr: 'Tek dil.' } }],
    ['different numbers of work items', { work: { tr: ['a', 'b'], en: ['a'] } }],
    ['an unknown category', { category: 'Other' }],
])('refuses %s', (_, change) => {
    expect(addProjectInputSchema.safeParse(newProject).success).toBe(true);
    expect(addProjectInputSchema.safeParse({ ...newProject, ...change }).success).toBe(false);
});

test('a project is only on application pages unless asked otherwise', () => {
    expect(addProjectInputSchema.parse({ ...newProject, placement: undefined }).placement).toBe('applications');
});

test('the catalog in the local folder is not listed as an application', async () => {
    await addProject(store, newProject);
    expect(await createFileStore(dir).listSlugs()).toEqual([]);
});

const record = { version: 1 as const, projects: [], hidden: ['crema'] };
const PATH = 'catalog/projects.json';

test('the blob store writes only over the version that was read', async () => {
    const catalogStore = createBlobCatalogStore();
    vi.mocked(blob.get).mockResolvedValue({ stream: new Response(JSON.stringify(record)).body, blob: { etag: 'e1' } } as never);
    expect(await catalogStore.read()).toEqual({ data: record, etag: 'e1' });
    expect(blob.get).toHaveBeenCalledWith(PATH, expect.objectContaining({ access: 'private', useCache: false }));
    expect(await catalogStore.write(record, 'e1')).toBe(true);
    expect(blob.put).toHaveBeenLastCalledWith(PATH, JSON.stringify(record), expect.objectContaining({ access: 'private', allowOverwrite: true, ifMatch: 'e1' }));
    expect(await catalogStore.write(record, null)).toBe(true);
    expect(vi.mocked(blob.put).mock.lastCall![2]).toMatchObject({ allowOverwrite: false });
});

test('the blob store reports a conflict and passes on other failures', async () => {
    const catalogStore = createBlobCatalogStore();
    vi.mocked(blob.put).mockRejectedValueOnce(new blob.BlobPreconditionFailedError());
    expect(await catalogStore.write(record, 'old')).toBe(false);
    vi.mocked(blob.put).mockRejectedValueOnce(new Error('Vercel Blob: This blob already exists, use `allowOverwrite: true`'));
    expect(await catalogStore.write(record, null)).toBe(false);
    vi.mocked(blob.put).mockRejectedValueOnce(new Error('down'));
    await expect(catalogStore.write(record, 'e1')).rejects.toThrow('down');
});

test('the local folder keeps every project when several are added at once', async () => {
    const titles = ['One', 'Two', 'Three'];
    await Promise.all(titles.map(title => addProject(createFileCatalogStore(dir), { ...newProject, title })));
    expect(ids(visibleProjects(await readCatalog(store))).slice(BUILT_IN.length).sort()).toEqual(['one', 'three', 'two']);
});
