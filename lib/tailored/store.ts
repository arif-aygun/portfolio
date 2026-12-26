import { mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { del, get, list, put } from '@vercel/blob';
import type { Application } from './schema';
import { withTimeout } from './timeout';

/** Where applications live. Reads return unvalidated data; callers must check it. */
export interface ApplicationStore {
    get(slug: string): Promise<unknown | null>;
    put(app: Application, options: { overwrite: boolean }): Promise<void>;
    remove(slug: string): Promise<void>;
    listSlugs(): Promise<string[]>;
}

const PREFIX = 'applications/';
const EXTENSION = '.json';
// Left alone, the Blob SDK retries an outage for many minutes. A visitor waits on reads, Claude on the rest.
const READ_TIMEOUT_MS = 5_000;
const WRITE_TIMEOUT_MS = 10_000;

const blobPath = (slug: string) => `${PREFIX}${slug}${EXTENSION}`;

export function createBlobStore(): ApplicationStore {
    return {
        async get(slug) {
            // The cache may serve an old version for up to a minute after an update.
            return withTimeout(READ_TIMEOUT_MS, async abortSignal => {
                const result = await get(blobPath(slug), { access: 'private', useCache: false, abortSignal });
                return result?.stream ? new Response(result.stream).json() : null;
            });
        },
        async put(app, { overwrite }) {
            await withTimeout(WRITE_TIMEOUT_MS, abortSignal => put(blobPath(app.slug), JSON.stringify(app), {
                access: 'private',
                addRandomSuffix: false,
                allowOverwrite: overwrite,
                contentType: 'application/json',
                abortSignal,
            }));
        },
        async remove(slug) {
            await withTimeout(WRITE_TIMEOUT_MS, abortSignal => del(blobPath(slug), { abortSignal }));
        },
        async listSlugs() {
            const paths: string[] = [];
            let cursor: string | undefined;
            do {
                const page = await withTimeout(WRITE_TIMEOUT_MS, abortSignal =>
                    list({ prefix: PREFIX, ...(cursor && { cursor }), abortSignal }));
                paths.push(...page.blobs.map(blob => blob.pathname));
                cursor = page.hasMore ? page.cursor : undefined;
            } while (cursor);
            return paths
                .filter(path => path.endsWith(EXTENSION))
                .map(path => path.slice(PREFIX.length, -EXTENSION.length));
        },
    };
}

const isMissing = (error: unknown) => (error as NodeJS.ErrnoException).code === 'ENOENT';

/** Folder on disk, for local development and tests. */
export function createFileStore(dir: string): ApplicationStore {
    const filePath = (slug: string) => join(dir, `${slug}${EXTENSION}`);
    return {
        async get(slug) {
            try {
                return JSON.parse(await readFile(filePath(slug), 'utf8'));
            } catch (error) {
                if (isMissing(error)) return null;
                throw error;
            }
        },
        async put(app, { overwrite }) {
            await mkdir(dir, { recursive: true });
            await writeFile(filePath(app.slug), JSON.stringify(app), { flag: overwrite ? 'w' : 'wx' });
        },
        async remove(slug) {
            await rm(filePath(slug), { force: true });
        },
        async listSlugs() {
            try {
                const names = await readdir(dir);
                return names.filter(name => name.endsWith(EXTENSION)).map(name => name.slice(0, -EXTENSION.length));
            } catch (error) {
                if (isMissing(error)) return [];
                throw error;
            }
        },
    };
}

export function getStore(): ApplicationStore {
    const dir = process.env.TAILORED_STORE_DIR;
    return dir ? createFileStore(dir) : createBlobStore();
}
