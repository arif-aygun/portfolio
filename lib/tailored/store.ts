import { mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { del, get, list, put } from '@vercel/blob';
import type { Application } from './schema';

/** Where applications live. Reads return unvalidated data; callers must check it. */
export interface ApplicationStore {
    get(slug: string): Promise<unknown | null>;
    put(app: Application, options: { overwrite: boolean }): Promise<void>;
    remove(slug: string): Promise<void>;
    listSlugs(): Promise<string[]>;
}

const PREFIX = 'applications/';
const EXTENSION = '.json';

const blobPath = (slug: string) => `${PREFIX}${slug}${EXTENSION}`;

export function createBlobStore(): ApplicationStore {
    return {
        async get(slug) {
            // The cache may serve an old version for up to a minute after an update.
            const result = await get(blobPath(slug), { access: 'private', useCache: false });
            return result?.stream ? new Response(result.stream).json() : null;
        },
        async put(app, { overwrite }) {
            await put(blobPath(app.slug), JSON.stringify(app), {
                access: 'private',
                addRandomSuffix: false,
                allowOverwrite: overwrite,
                contentType: 'application/json',
            });
        },
        async remove(slug) {
            await del(blobPath(slug));
        },
        async listSlugs() {
            const paths: string[] = [];
            let cursor: string | undefined;
            do {
                const page = await list({ prefix: PREFIX, ...(cursor && { cursor }) });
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
