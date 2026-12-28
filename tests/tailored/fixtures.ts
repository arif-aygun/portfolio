import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach } from 'vitest';
import type { AddProjectInput } from '@/lib/tailored/project-schema';
import type { Application, CreateInput } from '@/lib/tailored/schema';

export const input: CreateInput = {
    company: 'Örnek Şirket',
    role: 'Backend Developer',
    defaultLang: 'tr',
    intro: { tr: 'Kısa giriş.', en: 'Short intro.' },
    projectIds: ['crema', 'lanista', 'midnight-guardian'],
};

export const application: Application = {
    ...input,
    version: 1,
    slug: 'ornek-sirket-k7d2mx',
    createdAt: '2026-12-26T10:00:00.000Z',
    updatedAt: '2026-12-26T10:00:00.000Z',
};

export const newProject: AddProjectInput = {
    title: 'Hava Durumu API',
    category: 'Backend',
    summary: { tr: 'Hava durumu verisi sunan API.', en: 'API that serves weather data.' },
    description: { tr: 'Türkçe açıklama.', en: 'English description.' },
    tags: ['Node.js', 'Redis'],
    team: false,
    status: { tr: 'Geliştiriliyor', en: 'In development' },
    problem: { tr: 'Sorun.', en: 'Problem.' },
    work: { tr: ['API yazdım.'], en: ['Wrote the API.'] },
    liveUrl: 'https://example.com',
    codeUrl: 'https://github.com/example/api',
    placement: 'applications',
};

const dirs: string[] = [];

/** A new empty folder, removed after the test. */
export async function tempDir(): Promise<string> {
    const dir = await mkdtemp(join(tmpdir(), 'tailored-'));
    dirs.push(dir);
    return dir;
}

afterEach(async () => {
    await Promise.all(dirs.splice(0).map(dir => rm(dir, { recursive: true, force: true })));
});
