import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { normalizeSlug } from '@/lib/tailored/slug';
import { createFileStore, type ApplicationStore } from '@/lib/tailored/store';
import {
    ApplicationError, applicationUrl, createApplication as create, deleteApplication, listApplications,
    readApplication, updateApplication as update,
} from '@/lib/tailored/service';
import { projects } from '@/data/portfolio';
import type { CreateInput, UpdateInput } from '@/lib/tailored/schema';
import { application, input, tempDir } from './fixtures';

const IDS = projects.map(project => project.id);
const createApplication = (to: ApplicationStore, values: CreateInput) => create(to, values, IDS);
const updateApplication = (to: ApplicationStore, values: UpdateInput) => update(to, values, IDS);

let store: ApplicationStore;
let logged: ReturnType<typeof vi.spyOn>;

beforeEach(async () => {
    vi.useFakeTimers({ toFake: ['Date'], now: new Date('2026-12-26T10:00:00Z') });
    store = createFileStore(await tempDir());
    logged = vi.spyOn(console, 'error').mockImplementation(() => {});
});
afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
});

test('create saves a versioned record that can be read back', async () => {
    const app = await createApplication(store, input);
    expect(app).toMatchObject({ ...input, version: 1, createdAt: '2026-12-26T10:00:00.000Z', updatedAt: '2026-12-26T10:00:00.000Z' });
    expect(normalizeSlug(app.slug)).toBe(app.slug);
    expect(await readApplication(store, app.slug)).toEqual(app);
});

test('create rejects unknown projects, names the valid ids and saves nothing', async () => {
    const attempt = createApplication(store, { ...input, projectIds: ['crema', 'midnight-guardian', 'nope'] });
    await expect(attempt).rejects.toBeInstanceOf(ApplicationError);
    await expect(attempt).rejects.toThrow(/nope[\s\S]*crema/);
    expect(await store.listSlugs()).toEqual([]);
});

test('update changes only the given fields', async () => {
    const before = await createApplication(store, input);
    vi.setSystemTime(new Date('2026-12-27T10:00:00Z'));
    const after = await updateApplication(store, { slug: before.slug, company: 'Başka Ad', intro: { tr: 'Yeni.', en: 'New.' } });
    expect(after).toEqual({ ...before, company: 'Başka Ad', intro: { tr: 'Yeni.', en: 'New.' }, updatedAt: '2026-12-27T10:00:00.000Z' });
    expect(await readApplication(store, before.slug)).toEqual(after);
});

test('update rejects unknown projects', async () => {
    const { slug } = await createApplication(store, input);
    await expect(updateApplication(store, { slug, projectIds: ['a', 'b', 'c'] })).rejects.toBeInstanceOf(ApplicationError);
});

test('the intro can still be updated after a project left the site', async () => {
    await store.put({ ...application, projectIds: ['gone', 'crema', 'midnight-guardian'] }, { overwrite: false });
    const updated = await updateApplication(store, { slug: application.slug, intro: { tr: 'Yeni.', en: 'New.' } });
    expect(updated.intro.en).toBe('New.');
    expect(updated.projectIds).toEqual(['gone', 'crema', 'midnight-guardian']);
});

test('update and delete explain a missing or malformed slug', async () => {
    for (const slug of ['yok-k7d2mx', '../x']) {
        await expect(updateApplication(store, { slug, company: 'x' })).rejects.toBeInstanceOf(ApplicationError);
        await expect(deleteApplication(store, slug)).rejects.toBeInstanceOf(ApplicationError);
    }
});

test('delete removes the record', async () => {
    const { slug } = await createApplication(store, input);
    await deleteApplication(store, slug);
    expect(await readApplication(store, slug)).toBeNull();
});

test('list returns the newest first and skips broken records', async () => {
    const old = await createApplication(store, input);
    vi.setSystemTime(new Date('2026-12-28T10:00:00Z'));
    const recent = await createApplication(store, input);
    await store.put({ ...application, slug: 'broken-k7d2mx', projectIds: [] }, { overwrite: false });
    expect((await listApplications(store)).map(a => a.slug)).toEqual([recent.slug, old.slug]);
    expect(logged).toHaveBeenCalledTimes(1);
});

test('an invalid record reads as missing and only its slug is logged', async () => {
    await store.put({ ...application, version: 9 } as never, { overwrite: false });
    expect(await readApplication(store, application.slug)).toBeNull();
    const text = JSON.stringify(logged.mock.calls);
    expect(text).toContain(application.slug);
    expect(text).not.toContain('Kısa giriş');
});

test('links use the www address', () => {
    expect(applicationUrl('ornek-sirket-k7d2mx')).toBe('https://www.arifaygun.com/for/ornek-sirket-k7d2mx');
});

test('work can only be written for the chosen projects', async () => {
    const text = { tr: ['Metin.'], en: ['Text.'] };
    await expect(createApplication(store, { ...input, projectWork: { charityzone: text } })).rejects.toThrow(/charityzone/);
    expect(await store.listSlugs()).toEqual([]);
});

test('updating the work of one project keeps the others', async () => {
    const text = { tr: ['Metin.'], en: ['Text.'] };
    const changed = { tr: ['Yeni.'], en: ['New.'] };
    const { slug } = await createApplication(store, { ...input, projectWork: { crema: text, lanista: text } });
    const updated = await updateApplication(store, { slug, projectWork: { crema: changed } });
    expect(updated.projectWork).toEqual({ crema: changed, lanista: text });
});

test('records with the earlier single text per project still open', async () => {
    const record = { ...application, projectTexts: { crema: { tr: 'Eski.', en: 'Old.' } } };
    await store.put(record, { overwrite: false });
    expect(await readApplication(store, application.slug)).toEqual(record);
});

test('records saved before project texts existed still open', async () => {
    await store.put(application, { overwrite: false });
    expect(await readApplication(store, application.slug)).toEqual(application);
});
