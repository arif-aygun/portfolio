import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import * as blob from '@vercel/blob';
import { createBlobStore, createFileStore, getStore } from '@/lib/tailored/store';
import { application as app, tempDir } from './fixtures';

vi.mock('@vercel/blob', () => ({ put: vi.fn(), get: vi.fn(), del: vi.fn(), list: vi.fn() }));

const PATH = 'applications/ornek-sirket-k7d2mx.json';
const found = (body: string) => ({ statusCode: 200, stream: new Response(body).body }) as never;

beforeEach(() => vi.resetAllMocks());
afterEach(() => {
    vi.unstubAllEnvs();
    vi.useRealTimers();
});

const signal = expect.any(AbortSignal);

test('blob store writes a private file at a fixed path', async () => {
    await createBlobStore().put(app, { overwrite: false });
    expect(blob.put).toHaveBeenCalledWith(PATH, JSON.stringify(app), {
        access: 'private', addRandomSuffix: false, allowOverwrite: false, contentType: 'application/json', abortSignal: signal,
    });
});

test('blob store reads past the cache', async () => {
    vi.mocked(blob.get).mockResolvedValue(found(JSON.stringify(app)));
    expect(await createBlobStore().get(app.slug)).toEqual(app);
    expect(blob.get).toHaveBeenCalledWith(PATH, { access: 'private', useCache: false, abortSignal: signal });
});

test('blob store returns null for a missing file and throws on broken JSON', async () => {
    vi.mocked(blob.get).mockResolvedValueOnce(null);
    expect(await createBlobStore().get(app.slug)).toBeNull();
    vi.mocked(blob.get).mockResolvedValueOnce(found('{'));
    await expect(createBlobStore().get(app.slug)).rejects.toThrow();
});

test('blob store lists every page and ignores other files', async () => {
    vi.mocked(blob.list)
        .mockResolvedValueOnce({ blobs: [{ pathname: PATH }, { pathname: 'applications/note.txt' }], hasMore: true, cursor: 'c1' } as never)
        .mockResolvedValueOnce({ blobs: [{ pathname: 'applications/b-k7d2my.json' }], hasMore: false } as never);
    expect(await createBlobStore().listSlugs()).toEqual(['ornek-sirket-k7d2mx', 'b-k7d2my']);
    expect(blob.list).toHaveBeenLastCalledWith({ prefix: 'applications/', cursor: 'c1', abortSignal: signal });
});

test('blob store deletes by path', async () => {
    await createBlobStore().remove(app.slug);
    expect(blob.del).toHaveBeenCalledWith(PATH, { abortSignal: signal });
});

// The SDK retries an outage for many minutes, longer than anyone waits for an answer.
test.each([
    ['put', () => createBlobStore().put(app, { overwrite: false }), 10_000],
    ['del', () => createBlobStore().remove(app.slug), 10_000],
    ['list', () => createBlobStore().listSlugs(), 10_000],
    ['get', () => createBlobStore().get(app.slug), 5_000],
] as const)('blob store gives up when %s hangs', async (name, run, limit) => {
    vi.useFakeTimers();
    vi.mocked(blob[name]).mockReturnValue(new Promise(() => {}) as never);
    const settled = vi.fn();
    const result = run().then(settled, settled);
    await vi.advanceTimersByTimeAsync(limit - 1);
    expect(settled).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(1);
    await Promise.race([result, Promise.resolve()]);
    expect(settled).toHaveBeenCalledWith(expect.any(Error));
    expect(vi.mocked(blob[name]).mock.calls[0].at(-1)).toMatchObject({ abortSignal: { aborted: true } });
});

test('file store keeps, lists and removes applications', async () => {
    const store = createFileStore(await tempDir());
    expect(await store.listSlugs()).toEqual([]);
    expect(await store.get(app.slug)).toBeNull();
    await store.put(app, { overwrite: false });
    expect(await store.get(app.slug)).toEqual(app);
    expect(await store.listSlugs()).toEqual([app.slug]);
    await expect(store.put(app, { overwrite: false })).rejects.toThrow();
    await store.put({ ...app, company: 'Yeni' }, { overwrite: true });
    expect(await store.get(app.slug)).toMatchObject({ company: 'Yeni' });
    await store.remove(app.slug);
    expect(await store.get(app.slug)).toBeNull();
});

test('getStore uses the folder only when TAILORED_STORE_DIR is set', async () => {
    vi.mocked(blob.get).mockResolvedValue(null);
    await getStore().get(app.slug);
    expect(blob.get).toHaveBeenCalledTimes(1);
    vi.stubEnv('TAILORED_STORE_DIR', await tempDir());
    await getStore().get(app.slug);
    expect(blob.get).toHaveBeenCalledTimes(1);
});
