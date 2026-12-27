import type { ReactNode } from 'react';
import { Terminal, Cpu, Braces, Globe, Monitor, Smartphone, Server } from 'lucide-react';

export interface ProjectStyle {
    bg: string;
    border: string;
    shape: string;
    accent: string;
    textColor: string;
    tagStyle: string;
    icon: ReactNode;
    width: string;
}

// Visual style definitions per category
const PROJECT_STYLES: Record<string, ProjectStyle> = {
    'Algorithms': {
        bg: 'bg-[var(--sticker-algo-bg)]',
        border: 'border-2 border-[var(--sticker-algo-border)]',
        shape: 'rounded-none',
        accent: 'text-[var(--sticker-algo-accent)]',
        textColor: 'text-[var(--sticker-algo-text)]',
        tagStyle: 'border-[var(--sticker-algo-border)] text-[var(--sticker-algo-accent)]',
        icon: <Terminal size={14} className="text-[var(--sticker-algo-accent)]" />,
        width: 'w-56',
    },
    'Full Stack': {
        bg: 'bg-[var(--sticker-fs-bg)]', // Switched to solid color for transition
        border: 'border-2 border-[var(--sticker-fs-border)]',
        shape: 'rounded-2xl',
        accent: 'text-[var(--sticker-fs-accent)]',
        textColor: 'text-[var(--sticker-fs-text)]',
        tagStyle: 'border-[var(--sticker-fs-border)] text-[var(--sticker-fs-accent)]',
        icon: <Globe size={14} className="text-[var(--sticker-fs-accent)]" />,
        width: 'w-60',
    },
    'Systems': {
        bg: 'bg-[var(--sticker-sys-bg)]',
        border: 'border-2 border-[var(--sticker-sys-border)]',
        shape: 'rounded-sm',
        accent: 'text-[var(--sticker-sys-accent)]',
        textColor: 'text-[var(--sticker-sys-text)]',
        tagStyle: 'border-[var(--sticker-sys-border)] text-[var(--sticker-sys-accent)]',
        icon: <Cpu size={14} className="text-[var(--sticker-sys-accent)]" />,
        width: 'w-56',
    },
    'Web3': {
        bg: 'bg-[var(--sticker-web3-bg)]',
        border: 'border-2 border-[var(--sticker-web3-border)]',
        shape: 'rounded-3xl',
        accent: 'text-[var(--sticker-web3-accent)]',
        textColor: 'text-[var(--sticker-web3-text)]',
        tagStyle: 'border-[var(--sticker-web3-border)] text-[var(--sticker-web3-accent)]',
        icon: <Braces size={14} className="text-[var(--sticker-web3-accent)]" />,
        width: 'w-52',
    },
    'Desktop': {
        bg: 'bg-[var(--sticker-desktop-bg)]',
        border: 'border-2 border-[var(--sticker-desktop-border)]',
        shape: 'rounded-xl',
        accent: 'text-[var(--sticker-desktop-accent)]',
        textColor: 'text-[var(--sticker-desktop-text)]',
        tagStyle: 'border-[var(--sticker-desktop-border)] text-[var(--sticker-desktop-accent)]',
        icon: <Monitor size={14} className="text-[var(--sticker-desktop-accent)]" />,
        width: 'w-64',
    },
    'Mobile': {
        bg: 'bg-[var(--sticker-mobile-bg)]',
        border: 'border-2 border-[var(--sticker-mobile-border)]',
        shape: 'rounded-[1.75rem]',
        accent: 'text-[var(--sticker-mobile-accent)]',
        textColor: 'text-[var(--sticker-mobile-text)]',
        tagStyle: 'border-[var(--sticker-mobile-border)] text-[var(--sticker-mobile-accent)]',
        icon: <Smartphone size={14} className="text-[var(--sticker-mobile-accent)]" />,
        width: 'w-56',
    },
    'Backend': {
        bg: 'bg-[var(--sticker-backend-bg)]',
        border: 'border-2 border-[var(--sticker-backend-border)]',
        shape: 'rounded-lg',
        accent: 'text-[var(--sticker-backend-accent)]',
        textColor: 'text-[var(--sticker-backend-text)]',
        tagStyle: 'border-[var(--sticker-backend-border)] text-[var(--sticker-backend-accent)]',
        icon: <Server size={14} className="text-[var(--sticker-backend-accent)]" />,
        width: 'w-58',
    },
};

export function getProjectStyle(category: string): ProjectStyle {
    return PROJECT_STYLES[category] ?? PROJECT_STYLES['Desktop'];
}
