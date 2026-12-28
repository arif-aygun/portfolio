import { randomInt } from 'node:crypto';

// No 0/o, 1/l/i: the code may be read aloud or typed by hand.
const CODE_ALPHABET = 'abcdefghjkmnpqrstuvwxyz23456789';
const CODE_LENGTH = 6;
const MAX_NAME_LENGTH = 40;
const FALLBACK_NAME = 'company';

const SLUG_PATTERN = /^([a-z0-9]+(?:-[a-z0-9]+)*)-[a-hjkmnp-z2-9]{6}$/;
// Checked before the patterns run, which are slow on very long input.
const MAX_RAW_LENGTH = 100;
// What sticks to a link when it is copied out of a sentence, an email or a form.
const TRAILING_PUNCTUATION = /[\s.,;:!?)\]>*'"’”»…]+$/;

/** Lowercase letters, digits and hyphens; empty when nothing usable is left. */
export function slugifyName(name: string): string {
    return name
        .toLowerCase()
        .replace(/ı/g, 'i')
        .normalize('NFD')
        .replace(/\p{M}/gu, '')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+/, '')
        .slice(0, MAX_NAME_LENGTH)
        .replace(/-+$/, '');
}

/** Readable name plus a random code, so addresses cannot be guessed from a company name. */
export function createSlug(company: string): string {
    const code = Array.from({ length: CODE_LENGTH }, () => CODE_ALPHABET[randomInt(CODE_ALPHABET.length)]).join('');
    return `${slugifyName(company) || FALLBACK_NAME}-${code}`;
}

/** Cleans up a slug from a pasted link; `null` when it cannot be one of ours. */
export function normalizeSlug(raw: string): string | null {
    if (raw.length > MAX_RAW_LENGTH) return null;
    const slug = raw.toLowerCase().replace(TRAILING_PUNCTUATION, '');
    const name = SLUG_PATTERN.exec(slug)?.[1];
    return name && name.length <= MAX_NAME_LENGTH ? slug : null;
}
