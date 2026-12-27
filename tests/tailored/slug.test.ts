import { expect, test } from 'vitest';
import { createSlug, normalizeSlug } from '@/lib/tailored/slug';

const CODE = '[a-hjkmnp-z2-9]{6}';

test.each([
    ['Örnek Şirket', 'ornek-sirket'],
    ['İĞÜŞÖÇ ığüşöç', 'igusoc-igusoc'],
    ['A & B  (Türkiye) A.Ş.', 'a-b-turkiye-a-s'],
    ['株式会社', 'company'],
    ['---', 'company'],
])('createSlug turns %s into a readable address', (name, base) => {
    expect(createSlug(name)).toMatch(new RegExp(`^${base}-${CODE}$`));
});

test('the name part is cut to 40 characters without a trailing dash', () => {
    expect(createSlug(`${'a'.repeat(39)} bbb`).slice(0, -7)).toBe('a'.repeat(39));
});

test('codes differ for the same company', () => {
    expect(new Set(Array.from({ length: 200 }, () => createSlug('x'))).size).toBe(200);
});

test('every created slug is accepted back', () => {
    for (const name of ['Örnek Şirket', '株式会社', 'x'.repeat(80), '3M']) {
        const slug = createSlug(name);
        expect(normalizeSlug(slug)).toBe(slug);
    }
});

test.each(['ornek-sirket-k7d2mx', 'Ornek-Sirket-K7D2MX', 'ornek-sirket-k7d2mx.', 'ornek-sirket-k7d2mx),',
    'ornek-sirket-k7d2mx!', 'ornek-sirket-k7d2mx:', 'ornek-sirket-k7d2mx">', 'ornek-sirket-k7d2mx’ ', 'ornek-sirket-k7d2mx]*'])(
    'normalizeSlug accepts %s', raw => {
        expect(normalizeSlug(raw)).toBe('ornek-sirket-k7d2mx');
    });

test.each(['', 'k7d2mx', 'ornek-sirket', 'ornek-sirket-k7d2m0', '../secret-k7d2mx', 'a/b-k7d2mx', `${'a'.repeat(41)}-k7d2mx`])(
    'normalizeSlug rejects %j', raw => {
        expect(normalizeSlug(raw)).toBeNull();
    });

test('normalizeSlug stays fast on very long input', () => {
    const start = performance.now();
    expect(normalizeSlug(`${'.'.repeat(40_000)}a`)).toBeNull();
    expect(performance.now() - start).toBeLessThan(100);
});
