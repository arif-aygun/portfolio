// Strict privacy settings and some in-app browsers block storage: even touching localStorage throws.
// Preferences are then simply not remembered; the page must keep working.

export function readStored(key: string): string | null {
    try {
        return localStorage.getItem(key);
    } catch {
        return null;
    }
}

/** Returns whether the value was kept. */
export function writeStored(key: string, value: string): boolean {
    try {
        localStorage.setItem(key, value);
        return true;
    } catch {
        return false;
    }
}
