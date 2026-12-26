import { expect, test } from 'vitest';
import { isAuthorized } from '@/lib/tailored/auth';

const KEY = 'k'.repeat(43);

test.each([`Bearer ${KEY}`, `bearer ${KEY}`])('accepts the key as %s', header => {
    expect(isAuthorized(header, KEY)).toBe(true);
});

test.each([
    ['no header', null],
    ['empty header', ''],
    ['key without a scheme', KEY],
    ['another scheme', `Basic ${KEY}`],
    ['wrong key', `Bearer ${'x'.repeat(43)}`],
    ['longer key', `Bearer ${KEY}x`],
    ['empty key', 'Bearer '],
])('rejects %s', (_name, header) => {
    expect(isAuthorized(header, KEY)).toBe(false);
});

test.each([undefined, '', 'k'.repeat(42)])('rejects everything when the configured key is %j', key => {
    expect(isAuthorized(`Bearer ${key ?? ''}`, key)).toBe(false);
});
