'use client';

import { AnimatePresence, motion, useMotionValue } from 'framer-motion';
import { Code, Download, Maximize2, Play } from 'lucide-react';
import { useState, useRef } from 'react';
import type { Project } from '@/data/portfolio';
import { PreviewThumb } from './PreviewThumb';
import { getProjectStyle } from './projectStyles';
import { EXPANDED_W, FEATURED_W } from './stickerLayout';

interface DraggableStickerProps {
    project: Project;
    initialX: number;
    initialY: number;
    initialRotate: number;
    onOpenPreview: (thumbnail: HTMLElement) => void;
}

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

export function DraggableSticker({
    project,
    initialX,
    initialY,
    initialRotate,
    onOpenPreview
}: DraggableStickerProps) {
    const [isExpanded, setIsExpanded] = useState(false);
    const isDragging = useRef(false);
    const style = getProjectStyle(project.category);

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
                if (!isDragging.current) onOpenPreview(e.currentTarget);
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
                    {project.videoUrl && (
                        <a
                            href={project.videoUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="pointer-events-auto flex items-center gap-1"
                            onClick={(e) => e.stopPropagation()}
                            title="Product video"
                        >
                            <Play size={10} className={`${style.accent} opacity-50 hover:opacity-100 transition-opacity`} />
                            <span className={`text-[9px] font-bold ${style.accent} opacity-50 hover:opacity-100 transition-opacity`}>VIDEO</span>
                        </a>
                    )}
                    {project.demoUrl && (
                        <a
                            href={project.demoUrl}
                            target="_blank"
                            className="pointer-events-auto flex items-center gap-1"
                            onClick={(e) => e.stopPropagation()}
                            title={project.videoUrl ? 'Technical details' : 'Demo video and technical details'}
                        >
                            {!project.videoUrl && <Play size={10} className={`${style.accent} opacity-50 hover:opacity-100 transition-opacity`} />}
                            <span className={`text-[9px] font-bold ${style.accent} opacity-50 hover:opacity-100 transition-opacity`}>{project.videoUrl ? 'DETAILS' : 'DEMO'}</span>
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
