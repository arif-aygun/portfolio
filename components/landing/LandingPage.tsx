'use client';

import type { Project } from '@/data/portfolio';
import { StickerCanvas } from './StickerCanvas';
import { useLandingTheme } from './useLandingTheme';
import { Moon, Sun } from 'lucide-react';

interface LandingPageProps {
    projects: Project[];
    onEnterIde: () => void;
}

export function LandingPage({ projects, onEnterIde }: LandingPageProps) {
    const { theme, toggleTheme } = useLandingTheme();

    return (
        <main className="h-[100dvh] w-full overflow-hidden bg-[var(--lp-bg)] transition-colors duration-300" data-theme={theme}>
            <StickerCanvas projects={projects} />

            {/* Theme Toggle */}
            <button
                onClick={toggleTheme}
                className="fixed top-6 right-6 z-50 p-3 rounded-full bg-[var(--glass-bg)] hover:bg-[var(--glass-hover)] border border-[var(--glass-border)] backdrop-blur-md transition-all text-[var(--lp-fg)]"
                aria-label="Toggle theme"
            >
                {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
            </button>
        </main>
    );
}

