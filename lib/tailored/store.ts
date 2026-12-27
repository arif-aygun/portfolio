import { mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { del, get, list, put } from '@vercel/blob';
import type { Application, Knowledge } from './schema';
import { withTimeout } from './timeout';

/** Where applications live. Reads return unvalidated data; callers must check it. */
export interface ApplicationStore {
    get(slug: string): Promise<unknown | null>;
    put(app: Application, options: { overwrite: boolean }): Promise<void>;
    remove(slug: string): Promise<void>;
    listSlugs(): Promise<string[]>;
}

/** Private notes per project, read only by the connector. Never shown on a page. */
export interface KnowledgeStore {
    get(projectId: string): Promise<unknown | null>;
    put(record: Knowledge): Promise<void>;
}

const PREFIX = 'applications/';
const KNOWLEDGE_FOLDER = 'knowledge';
const EXTENSION = '.json';
// Left alone, the Blob SDK retries an outage for many minutes. A visitor waits on reads, Claude on the rest.
const READ_TIMEOUT_MS = 5_000;
const WRITE_TIMEOUT_MS = 10_000;

const blobPath = (slug: string) => `${PREFIX}${slug}${EXTENSION}`;

async function readBlob(path: string): Promise<unknown | null> {
    // The cache may serve an old version for up to a minute after an update.
    return withTimeout(READ_TIMEOUT_MS, async abortSignal => {
        const result = await get(path, { access: 'private', useCache: false, abortSignal });
        return result?.stream ? new Response(result.stream).json() : null;
    });
}

async function writeBlob(path: string, data: unknown, overwrite: boolean): Promise<void> {
    await withTimeout(WRITE_TIMEOUT_MS, abortSignal => put(path, JSON.stringify(data), {
        access: 'private',
        addRandomSuffix: false,
        allowOverwrite: overwrite,
        contentType: 'application/json',
        abortSignal,
    }));
}

export function createBlobKnowledgeStore(): KnowledgeStore {
    const path = (projectId: string) => `${KNOWLEDGE_FOLDER}/${projectId}${EXTENSION}`;
    return {
        get: projectId => readBlob(path(projectId)),
        put: record => writeBlob(path(record.projectId), record, true),
    };
}

export function createBlobStore(): ApplicationStore {
    return {
        get: slug => readBlob(blobPath(slug)),
        put: (app, { overwrite }) => writeBlob(blobPath(app.slug), app, overwrite),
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

async function readJsonFile(path: string): Promise<unknown | null> {
    try {
        return JSON.parse(await readFile(path, 'utf8'));
    } catch (error) {
        if (isMissing(error)) return null;
        throw error;
    }
}

export function createFileKnowledgeStore(dir: string): KnowledgeStore {
    const folder = join(dir, KNOWLEDGE_FOLDER);
    const filePath = (projectId: string) => join(folder, `${projectId}${EXTENSION}`);
    return {
        get: projectId => readJsonFile(filePath(projectId)),
        async put(record) {
            await mkdir(folder, { recursive: true });
            await writeFile(filePath(record.projectId), JSON.stringify(record));
        },
    };
}

/** Folder on disk, for local development and tests. */
export function createFileStore(dir: string): ApplicationStore {
    const filePath = (slug: string) => join(dir, `${slug}${EXTENSION}`);
    return {
        get: slug => readJsonFile(filePath(slug)),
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

export function getKnowledgeStore(): KnowledgeStore {
    const dir = process.env.TAILORED_STORE_DIR;
    return dir ? createFileKnowledgeStore(dir) : createBlobKnowledgeStore();
}
