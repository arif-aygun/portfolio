import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import * as blob from '@vercel/blob';
import { projects } from '@/data/portfolio';
import { readKnowledge as read, saveKnowledge as save } from '@/lib/tailored/knowledge';
import type { SaveKnowledgeInput } from '@/lib/tailored/schema';
import { ApplicationError } from '@/lib/tailored/service';
import {
    createBlobKnowledgeStore, createFileKnowledgeStore, createFileStore, type KnowledgeStore,
} from '@/lib/tailored/store';
import { tempDir } from './fixtures';

vi.mock('@vercel/blob', () => ({ put: vi.fn(), get: vi.fn(), del: vi.fn(), list: vi.fn() }));

const IDS = projects.map(project => project.id);
const readKnowledge = (from: KnowledgeStore, ids: string[]) => read(from, ids, IDS);
const saveKnowledge = (to: KnowledgeStore, values: SaveKnowledgeInput) => save(to, values, IDS);

let dir: string;
let store: KnowledgeStore;

beforeEach(async () => {
    vi.resetAllMocks();
    vi.useFakeTimers({ toFake: ['Date'], now: new Date('2026-12-28T10:00:00Z') });
    dir = await tempDir();
    store = createFileKnowledgeStore(dir);
});
afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
});

test('saves the text of a project and reads it back', async () => {
    const saved = await saveKnowledge(store, { projectId: 'crema', text: 'Express API.' });
    expect(saved).toEqual({ version: 1, projectId: 'crema', text: 'Express API.', updatedAt: '2026-12-28T10:00:00.000Z' });
    expect(await readKnowledge(store, ['crema', 'lanista'])).toEqual([saved]);
});

test('an existing text is replaced only with its current updatedAt', async () => {
    const first = await saveKnowledge(store, { projectId: 'crema', text: 'Eski.' });
    vi.setSystemTime(new Date('2026-12-28T11:00:00Z'));
    for (const updatedAt of [undefined, '2026-12-01T00:00:00.000Z']) {
        await expect(saveKnowledge(store, { projectId: 'crema', text: 'x', updatedAt })).rejects.toThrow(/get_project_knowledge/);
    }
    expect((await readKnowledge(store, ['crema']))[0].text).toBe('Eski.');
    await saveKnowledge(store, { projectId: 'crema', text: 'Yeni.', updatedAt: first.updatedAt });
    expect((await readKnowledge(store, ['crema']))[0].text).toBe('Yeni.');
});

test('unknown projects are refused before touching the store', async () => {
    const spy = { get: vi.fn(), put: vi.fn() };
    await expect(saveKnowledge(spy, { projectId: '../applications/x', text: 'x' })).rejects.toBeInstanceOf(ApplicationError);
    await expect(readKnowledge(spy, ['nope'])).rejects.toBeInstanceOf(ApplicationError);
    expect(spy.get).not.toHaveBeenCalled();
    expect(spy.put).not.toHaveBeenCalled();
});

test('a broken record is reported instead of being treated as empty', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const broken = { get: async () => ({ version: 9 }), put: vi.fn() };
    await expect(readKnowledge(broken, ['crema'])).rejects.toThrow();
    await expect(saveKnowledge(broken, { projectId: 'crema', text: 'x' })).rejects.toThrow();
    expect(broken.put).not.toHaveBeenCalled();
});

test('knowledge in the local folder is not listed as an application', async () => {
    await saveKnowledge(store, { projectId: 'crema', text: 'x' });
    expect(await createFileStore(dir).listSlugs()).toEqual([]);
});

test('the blob store keeps knowledge private, apart from applications', async () => {
    const record = { version: 1 as const, projectId: 'crema', text: 'x', updatedAt: '2026-12-28T10:00:00.000Z' };
    await createBlobKnowledgeStore().put(record);
    expect(blob.put).toHaveBeenCalledWith('knowledge/crema.json', JSON.stringify(record), expect.objectContaining({
        access: 'private', addRandomSuffix: false, allowOverwrite: true,
    }));
    vi.mocked(blob.get).mockResolvedValue(null);
    expect(await createBlobKnowledgeStore().get('crema')).toBeNull();
    expect(blob.get).toHaveBeenCalledWith('knowledge/crema.json', expect.objectContaining({ access: 'private', useCache: false }));
});
