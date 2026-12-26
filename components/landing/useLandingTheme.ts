import { useCallback, useSyncExternalStore } from 'react';
import { readStored, writeStored } from '@/lib/browserStorage';

export type LandingTheme = 'light' | 'dark';

const STORAGE_KEY = 'landing-theme';
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
    listeners.add(listener);
    return () => { listeners.delete(listener); };
}

// Holds the choice while the page is open when the browser blocks storage.
let unsavedTheme: LandingTheme | null = null;

const readTheme = (): LandingTheme =>
    unsavedTheme ?? (readStored(STORAGE_KEY) === 'dark' ? 'dark' : 'light');

function saveTheme(theme: LandingTheme) {
    unsavedTheme = writeStored(STORAGE_KEY, theme) ? null : theme;
}

const serverTheme = (): LandingTheme => 'light';

/** Light/dark choice shared by the home page and the application pages. */
export function useLandingTheme() {
    const theme = useSyncExternalStore(subscribe, readTheme, serverTheme);
    const toggleTheme = useCallback(() => {
        saveTheme(readTheme() === 'dark' ? 'light' : 'dark');
        listeners.forEach(listener => listener());
    }, []);
    return { theme, toggleTheme };
}
