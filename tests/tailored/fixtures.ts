import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach } from 'vitest';
import type { Application, CreateInput } from '@/lib/tailored/schema';

export const input: CreateInput = {
    company: 'Örnek Şirket',
    role: 'Backend Developer',
    defaultLang: 'tr',
    focus: { tr: 'Backend ve Mobil', en: 'Backend & Mobile' },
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
