'use client';

import { AnimatePresence, motion, useMotionValue } from 'framer-motion';
import { Terminal, Cpu, Braces, Globe, Monitor, Smartphone, Server, Code, Download, Maximize2, Play } from 'lucide-react';
import { useState, useRef } from 'react';
import type { Project } from '@/data/portfolio';
import { PreviewThumb } from './PreviewThumb';
import { EXPANDED_W, FEATURED_W } from './stickerLayout';

interface DraggableStickerProps {
    project: Project;
    initialX: number;
    initialY: number;
    initialRotate: number;
    zIndex: number;
    onFocus: () => void;
    onOpenPreview: () => void;
}

// Visual style definitions per category
const STICKER_STYLES: Record<string, {
    bg: string;
    border: string;
    shape: string;
    accent: string;
    textColor: string;
    tagStyle: string;
    icon: React.ReactNode;
    width: string;
}> = {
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

// Snappy expand/collapse. Ease-out on open so it arrives quickly, ease-in on
// close so it accelerates away instead of vanishing.
const EXPAND_TRANSITION = {
    height: { duration: 0.22, ease: [0.16, 1, 0.3, 1] as const },
    opacity: { duration: 0.16, ease: 'easeOut' as const },
};
const COLLAPSE_TRANSITION = {
    height: { duration: 0.18, ease: [0.7, 0, 0.84, 0] as const },
    opacity: { duration: 0.12, ease: 'easeIn' as const },
};

// Cards with a preview also widen, evenly to both sides.
const COMPACT_PREVIEW_W = 232;
const getPreviewWidth = (collapsedW: number, isExpanded: boolean) => isExpanded
    ? { width: EXPANDED_W, marginLeft: (collapsedW - EXPANDED_W) / 2 }
    : { width: collapsedW, marginLeft: 0 };
const WIDTH_TRANSITION = { duration: 0.22, ease: [0.16, 1, 0.3, 1] as const };

const DEFAULT_STYLE = STICKER_STYLES['Desktop'];

export function DraggableSticker({
    project,
    initialX,
    initialY,
    initialRotate,
    zIndex,
    onFocus,
    onOpenPreview
}: DraggableStickerProps) {
    const [isExpanded, setIsExpanded] = useState(false);
    const isDragging = useRef(false);
    const style = STICKER_STYLES[project.category] || DEFAULT_STYLE;

    const collapsedW = project.featured ? FEATURED_W : COMPACT_PREVIEW_W;

    // Collapsed: the click bubbles and expands the card like any other.
    // Expanded: the image opens the gallery.
    const previewButton = project.preview && (
        <button
            type="button"
            aria-label={isExpanded ? `Open ${project.title} gallery` : `Show ${project.title} details`}
            className={`pointer-events-auto relative mb-3 block w-full rounded-lg ${isExpanded ? 'cursor-zoom-in' : 'cursor-[inherit]'}`}
            onClick={(e) => {
                if (!isExpanded) return;
                e.stopPropagation();
                onFocus();
                if (!isDragging.current) onOpenPreview();
            }}
        >
            <PreviewThumb preview={project.preview} />
            {isExpanded && (
                <span className="absolute bottom-2 right-2 rounded-md bg-black/70 p-1.5 text-white">
                    <Maximize2 size={14} />
                </span>
            )}
        </button>
    );

    // Use motion values to track position independently of renders
    const x = useMotionValue(initialX);
    const y = useMotionValue(initialY);

    return (
        <motion.div
            drag
            dragMomentum={false}
            onDragStart={() => { isDragging.current = true; }}
            onDragEnd={() => {
                setTimeout(() => { isDragging.current = false; }, 0);
            }}
            className={`absolute p-4 ${style.bg} ${style.border} ${style.shape} ${project.preview ? '' : style.width} backdrop-blur-sm transition-[background-color,background-image,border-color,color,box-shadow] duration-300`}
            style={{
                x,
                y,
                touchAction: 'none',
                zIndex,
                boxShadow: 'var(--sticker-shadow)'
            }}
            initial={{
                rotate: initialRotate,
                scale: 0.8,
                opacity: 0,
                ...(project.preview && getPreviewWidth(collapsedW, false)),
            }}
            animate={{
                scale: isExpanded && !project.preview ? 1.08 : 1,
                opacity: 1,
                ...(project.preview && getPreviewWidth(collapsedW, isExpanded)),
            }}
            transition={{ width: WIDTH_TRANSITION, marginLeft: WIDTH_TRANSITION }}
            whileHover={{ scale: isExpanded ? (project.preview ? 1.02 : 1.12) : 1.04, cursor: 'grab' }}
            whileDrag={{ scale: 1.08, cursor: 'grabbing', userSelect: 'none' }}
            onClick={() => {
                onFocus();
                if (!isDragging.current) {
                    setIsExpanded(!isExpanded);
                }
            }}
            data-interactive="true"
        >
            {/* Category header with unique icon */}
            <div className="flex justify-between items-center mb-3 pointer-events-none">
                <div className="flex items-center gap-1.5">
                    {style.icon}
                    <span className={`text-[10px] font-mono uppercase ${style.accent} opacity-70`}>
                        {project.category}
                    </span>
                </div>
                <div className="flex items-center gap-2">
                    {project.badge && (
                        <span className="flex items-center gap-1">
                            <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                            <span className={`text-[9px] font-bold ${style.accent} opacity-50`}>{project.badge}</span>
                        </span>
                    )}
                    {project.liveUrl && (
                        <a
                            href={project.liveUrl}
                            target="_blank"
                            className="pointer-events-auto flex items-center gap-1"
                            onClick={(e) => e.stopPropagation()}
                        >
                            <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
                            <span className={`text-[9px] font-bold ${style.accent} opacity-50 hover:opacity-100 transition-opacity`}>LIVE</span>
                        </a>
                    )}
                    {project.demoUrl && (
                        <a
                            href={project.demoUrl}
                            target="_blank"
                            className="pointer-events-auto flex items-center gap-1"
                            onClick={(e) => e.stopPropagation()}
                            title="Demo video and technical details"
                        >
                            <Play size={10} className={`${style.accent} opacity-50 hover:opacity-100 transition-opacity`} />
                            <span className={`text-[9px] font-bold ${style.accent} opacity-50 hover:opacity-100 transition-opacity`}>DEMO</span>
                        </a>
                    )}
                    {project.downloadUrl && (
                        <a
                            href={project.downloadUrl}
                            target="_blank"
                            className="pointer-events-auto flex items-center gap-1"
                            onClick={(e) => e.stopPropagation()}
                            title="Download Release"
                        >
                            <Download size={11} className={`${style.accent} opacity-50 hover:opacity-100 transition-opacity`} />
                            <span className={`text-[9px] font-bold ${style.accent} opacity-50 hover:opacity-100 transition-opacity`}>DOWNLOAD</span>
                        </a>
                    )}
                    {project.href && (
                        <a
                            href={project.href}
                            target="_blank"
                            className="pointer-events-auto flex items-center gap-1"
                            onClick={(e) => e.stopPropagation()}
                            title="View Source Code"
                        >
                            <Code size={11} className={`${style.accent} opacity-50 hover:opacity-100 transition-opacity`} />
                            <span className={`text-[9px] font-bold ${style.accent} opacity-50 hover:opacity-100 transition-opacity`}>CODE</span>
                        </a>
                    )}
                </div>
            </div>

            {project.featured && previewButton}

            {/* Title */}
            <h3 className={`text-lg font-bold font-space-grotesk ${style.textColor} mb-1 leading-tight pointer-events-none`}>
                {project.title}
            </h3>

            {/* Expanded details */}
            <AnimatePresence initial={false}>
                {isExpanded && (
                    <motion.div
                        key="details"
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto', transition: EXPAND_TRANSITION }}
                        exit={{ opacity: 0, height: 0, transition: COLLAPSE_TRANSITION }}
                        className="overflow-hidden pointer-events-none mt-2"
                    >
                        {!project.featured && previewButton}
                        <p className="text-[11px] text-concrete/80 leading-relaxed mb-3">
                            {project.description}
                        </p>
                        {project.status && (
                            <p className="text-[10px] text-concrete/70 mb-2 font-mono">
                                Status: {project.status}
                            </p>
                        )}
                        <div className="flex flex-wrap gap-1">
                            {project.tags.map(tag => (
                                <span key={tag} className={`text-[9px] font-mono border ${style.tagStyle} px-1.5 py-0.5 rounded-sm`}>
                                    {tag}
                                </span>
                            ))}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Collapsed indicator — kept mounted and faded so collapsing does not
                jump when it reappears */}
            <motion.div
                className={`h-0.5 w-6 ${style.accent} mt-2`}
                animate={{ opacity: isExpanded ? 0 : 0.2 }}
                transition={{ duration: 0.15 }}
            />
        </motion.div>
    );
}
