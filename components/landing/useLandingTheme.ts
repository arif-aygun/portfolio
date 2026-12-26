import { useCallback, useSyncExternalStore } from 'react';

export type LandingTheme = 'light' | 'dark';

const STORAGE_KEY = 'landing-theme';
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
    listeners.add(listener);
    return () => { listeners.delete(listener); };
}

const readTheme = (): LandingTheme => localStorage.getItem(STORAGE_KEY) === 'dark' ? 'dark' : 'light';
const serverTheme = (): LandingTheme => 'light';

/** Light/dark choice shared by the home page and the application pages. */
export function useLandingTheme() {
    const theme = useSyncExternalStore(subscribe, readTheme, serverTheme);
    const toggleTheme = useCallback(() => {
        localStorage.setItem(STORAGE_KEY, readTheme() === 'dark' ? 'light' : 'dark');
        listeners.forEach(listener => listener());
    }, []);
    return { theme, toggleTheme };
}
