import { expect, test } from 'vitest';
import { applicationSchema, createInputSchema, updateInputSchema } from '@/lib/tailored/schema';

const valid = {
    company: 'Örnek Şirket',
    role: 'Backend Developer',
    defaultLang: 'tr',
    focus: { tr: 'Backend ve Mobil', en: 'Backend & Mobile' },
    intro: { tr: 'Kısa giriş.', en: 'Short intro.' },
    projectIds: ['crema', 'lanista', 'rise'],
};

test('accepts a complete input and one at the limits', () => {
    expect(createInputSchema.parse(valid)).toEqual(valid);
    expect(createInputSchema.safeParse({
        ...valid,
        company: 'c'.repeat(80),
        role: 'r'.repeat(120),
        focus: { tr: 'f'.repeat(40), en: 'f'.repeat(40) },
        intro: { tr: 'i'.repeat(320), en: 'i'.repeat(320) },
        projectIds: ['a', 'b', 'c', 'd', 'e'],
    }).success).toBe(true);
});

test('trims texts and allows a missing role', () => {
    const { role: _role, ...noRole } = valid;
    expect(createInputSchema.parse({ ...noRole, company: '  Örnek Şirket ' }).company).toBe('Örnek Şirket');
});

test.each([
    ['blank company', { company: '  ' }],
    ['long company', { company: 'c'.repeat(81) }],
    ['long role', { role: 'r'.repeat(121) }],
    ['long focus', { focus: { tr: 'f'.repeat(41), en: 'x' } }],
    ['long intro', { intro: { tr: 'x', en: 'i'.repeat(321) } }],
    ['intro in one language', { intro: { en: 'x' } }],
    ['unsupported language', { defaultLang: 'de' }],
    ['two projects', { projectIds: ['a', 'b'] }],
    ['six projects', { projectIds: ['a', 'b', 'c', 'd', 'e', 'f'] }],
    ['repeated project', { projectIds: ['a', 'b', 'a'] }],
    ['unknown field', { html: '<b>' }],
])('rejects %s', (_name, change) => {
    expect(createInputSchema.safeParse({ ...valid, ...change }).success).toBe(false);
});

test('update needs a slug and takes any subset of fields', () => {
    expect(updateInputSchema.safeParse({ slug: 'ornek-sirket-k7d2mx', intro: valid.intro }).success).toBe(true);
    expect(updateInputSchema.safeParse({ intro: valid.intro }).success).toBe(false);
    expect(updateInputSchema.safeParse({ slug: 'ornek-sirket-k7d2mx', intro: { en: 'x' } }).success).toBe(false);
});

test('a stored application needs version 1, slug and ISO dates', () => {
    const now = '2026-12-26T10:00:00.000Z';
    const app = { ...valid, version: 1, slug: 'ornek-sirket-k7d2mx', createdAt: now, updatedAt: now };
    expect(applicationSchema.safeParse(app).success).toBe(true);
    expect(applicationSchema.safeParse({ ...app, version: 2 }).success).toBe(false);
    expect(applicationSchema.safeParse({ ...app, createdAt: 'yesterday' }).success).toBe(false);
});
