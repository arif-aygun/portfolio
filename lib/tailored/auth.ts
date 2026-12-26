import { createHash, timingSafeEqual } from 'node:crypto';

// 32 random bytes in base64url. A shorter key is treated as a missing one.
const MIN_KEY_LENGTH = 43;
const BEARER = /^bearer (.+)$/i;

const digest = (value: string) => createHash('sha256').update(value).digest();

/** Checks an Authorization header against the configured key in constant time. */
export function isAuthorized(header: string | null, key: string | undefined): boolean {
    if (!key || key.length < MIN_KEY_LENGTH) return false;
    const token = BEARER.exec(header ?? '')?.[1];
    return token !== undefined && timingSafeEqual(digest(token), digest(key));
}
