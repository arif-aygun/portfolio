'use client';

import { useState, useRef, useCallback, useEffect } from 'react';
import { DraggableSticker } from './DraggableSticker';
import { ProfileCard } from './ProfileStack';
import { ProjectDialog } from './ProjectDialog';
import { generateSlots, getLayoutMode, orderProjects, PROFILE_HALF_H, type LayoutMode, type Slot } from './stickerLayout';
import { useGallery } from './useGallery';
import type { Project } from '@/data/portfolio';

export function StickerCanvas({ projects }: { projects: Project[] }) {
    // Fixed for the visit: slots, layers and moved cards are tied to this order.
    const [orderedProjects] = useState(() => orderProjects(projects));
    /** The profile deck's place in the layer list, after the project cards. */
    const deckLayer = orderedProjects.length;
    const [layers, setLayers] = useState<number[]>(() => [...orderedProjects.map(() => 20), 10]);
    const [layout, setLayout] = useState<{ mode: LayoutMode; slots: Slot[] } | null>(null);
    const gallery = useGallery<Project>();
    const [hasInteracted, setHasInteracted] = useState(false);

    const [scale, setScale] = useState(1);
    const [pan, setPan] = useState({ x: 0, y: 0 });

    // Interaction refs
    const isPanning = useRef(false);
    const isPinching = useRef(false);
    const panStart = useRef({ x: 0, y: 0 }); // Current pan finger pos
    const panOrigin = useRef({ x: 0, y: 0 }); // Pan value at start

    // Pinch refs
    const pinchStartDist = useRef(0);
    const pinchStartScale = useRef(1);
    const pinchStartPan = useRef({ x: 0, y: 0 });
    const pinchStartCenter = useRef({ x: 0, y: 0 }); // Screen coordinates of midpoint

    useEffect(() => {
        // Keep the current slots while the mode is unchanged, so resizing does not
        // throw away cards the visitor has moved.
        const updateLayout = () => {
            const mode = getLayoutMode(window.innerWidth);
            setLayout(prev => prev?.mode === mode ? prev : { mode, slots: generateSlots(mode, orderedProjects) });
        };

        updateLayout();
        window.addEventListener('resize', updateLayout);
        return () => window.removeEventListener('resize', updateLayout);
    }, [orderedProjects]);

    const handleMouseDown = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
        // Pan on any click that's NOT on a sticker or the profile card
        const target = e.target as HTMLElement;
        if (!target.closest('[data-interactive]')) {
            isPanning.current = true;
            setHasInteracted(true);
            panStart.current = { x: e.clientX, y: e.clientY };
            panOrigin.current = { ...pan };
            e.preventDefault();
        }
    }, [pan]);

    const handleMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
        if (!isPanning.current) return;
        const dx = e.clientX - panStart.current.x;
        const dy = e.clientY - panStart.current.y;
        setPan({
            x: panOrigin.current.x + dx,
            y: panOrigin.current.y + dy,
        });
    }, []);

    const handleMouseUp = useCallback(() => {
        isPanning.current = false;
    }, []);

    // Helper to get distance between two touches
    const getTouchDist = (touches: React.TouchList) => {
        const dx = touches[0].clientX - touches[1].clientX;
        const dy = touches[0].clientY - touches[1].clientY;
        return Math.sqrt(dx * dx + dy * dy);
    };

    // Helper to get center of two touches
    const getTouchCenter = (touches: React.TouchList) => {
        return {
            x: (touches[0].clientX + touches[1].clientX) / 2,
            y: (touches[0].clientY + touches[1].clientY) / 2,
        };
    };

    // Touch handlers for mobile panning & zooming
    const handleTouchStart = useCallback((e: React.TouchEvent<HTMLDivElement>) => {
        const target = e.target as HTMLElement;

        // Check for 2-finger pinch first
        if (e.touches.length === 2) {
            isPinching.current = true;
            isPanning.current = false; // Cancel pan if pinching

            pinchStartDist.current = getTouchDist(e.touches);
            pinchStartScale.current = scale;
            pinchStartPan.current = { ...pan };
            pinchStartCenter.current = getTouchCenter(e.touches);

            return;
        }

        if (!target.closest('[data-interactive]') && e.touches.length === 1) {
            isPanning.current = true;
            isPinching.current = false;
            setHasInteracted(true);
            panStart.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
            panOrigin.current = { ...pan };
        }
    }, [pan, scale]);

    const handleTouchMove = useCallback((e: React.TouchEvent<HTMLDivElement>) => {
        // Handle Pinch
        if (isPinching.current && e.touches.length === 2) {
            e.preventDefault(); // Prevent default browser zoom actions

            const dist = getTouchDist(e.touches);
            const scaleFactor = dist / pinchStartDist.current;

            // Calculate new clamped scale
            const rawNewScale = pinchStartScale.current * scaleFactor;
            const newScale = Math.min(Math.max(rawNewScale, 0.5), 3);

            // Calculate Focal Zoom Pan Adjustment
            const currentCenter = getTouchCenter(e.touches);
            const windowCenterX = window.innerWidth / 2;
            const windowCenterY = window.innerHeight / 2;

            // Coordinate of the pinch center relative to the screen center
            const fStartRel = {
                x: pinchStartCenter.current.x - windowCenterX,
                y: pinchStartCenter.current.y - windowCenterY
            };
            const fCurrRel = {
                x: currentCenter.x - windowCenterX,
                y: currentCenter.y - windowCenterY
            };

            // "World" point that was under the start pinch center
            // W = (F_start_rel - P_start) / S_start
            const worldPoint = {
                x: (fStartRel.x - pinchStartPan.current.x) / pinchStartScale.current,
                y: (fStartRel.y - pinchStartPan.current.y) / pinchStartScale.current
            };

            // Calculate new Pan to keep World Point under Current Pinch Center
            // P_new = F_curr_rel - (W * S_new)
            const newPanX = fCurrRel.x - (worldPoint.x * newScale);
            const newPanY = fCurrRel.y - (worldPoint.y * newScale);

            setScale(newScale);
            setPan({ x: newPanX, y: newPanY });

            return;
        }

        // Handle Pan
        if (isPanning.current && e.touches.length === 1) {
            const dx = e.touches[0].clientX - panStart.current.x;
            const dy = e.touches[0].clientY - panStart.current.y;
            setPan({
                x: panOrigin.current.x + dx,
                y: panOrigin.current.y + dy,
            });
        }
    }, [scale]); // Depend on scale for correct updates if needed, though mostly using refs

    const handleTouchEnd = useCallback(() => {
        if (isPinching.current) {
            isPinching.current = false;
        }
        isPanning.current = false;
    }, []);

    const bringToFront = (index: number) => {
        setLayers(prev => {
            const highestOther = Math.max(...prev.filter((_, i) => i !== index));
            return prev[index] > highestOther ? prev : prev.map((layer, i) => i === index ? highestOther + 1 : layer);
        });
    };

    /** Whatever the visitor touches, scrolls or tabs to is on top from that moment. */
    const raiseOnUse = (index: number) => ({
        onPointerDownCapture: () => bringToFront(index),
        onWheelCapture: () => bringToFront(index),
        onFocusCapture: () => bringToFront(index),
    });

    if (!layout) {
        return (
            <div className="relative w-full h-[100dvh] overflow-hidden bg-[var(--lp-bg)] transition-colors duration-300">
                <div
                    className="absolute inset-0 pointer-events-none"
                    style={{
                        backgroundImage: 'linear-gradient(var(--lp-grid) 1px, transparent 1px), linear-gradient(90deg, var(--lp-grid) 1px, transparent 1px)',
                        backgroundSize: '4rem 4rem',
                        backgroundPosition: '0px 0px',
                        opacity: 'var(--lp-grid-opacity)',
                    }}
                />
            </div>
        );
    }

    const isMobile = layout.mode === 'mobile';

    return (
        <>
        <div
            className="relative w-full h-[100dvh] overflow-hidden bg-[var(--lp-bg)] transition-colors duration-300"
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
            style={{ cursor: isPanning.current ? 'grabbing' : 'default', touchAction: 'none' }}
        >
            {/* Clickable background layer for panning interaction */}
            <div className="absolute inset-0" data-canvas-bg="true" style={{ zIndex: 0 }} />

            {/* Single shared coordinate origin at center + pan offset */}
            <div
                className="absolute left-1/2 top-1/2"
                style={{
                    zIndex: 1,
                    transform: `translate(${pan.x}px, ${pan.y}px) scale(${scale})`, // Apply scale here
                }}
            >
                {/* Background Grid — Moved INSIDE scale container for perfect sync */}
                <div
                    className="absolute left-1/2 top-1/2 pointer-events-none -translate-x-1/2 -translate-y-1/2"
                    style={{
                        width: '8000px', // Huge enough to cover zoom out
                        height: '8000px',
                        zIndex: -1,
                        backgroundImage: 'linear-gradient(var(--lp-grid) 1px, transparent 1px), linear-gradient(90deg, var(--lp-grid) 1px, transparent 1px)',
                        backgroundSize: '4rem 4rem', // Fixed size (scales with parent)
                        backgroundPosition: 'center',
                        opacity: 'var(--lp-grid-opacity)',
                    }}
                />
                {/* Profile deck — starts behind the project cards */}
                <div {...raiseOnUse(deckLayer)} style={{ transform: 'translate(-50%, -50%)', zIndex: layers[deckLayer], position: 'relative' }}>
                    <ProfileCard />
                </div>

                {/* Projects Identifier (Mobile Only) */}
                {isMobile && (
                    <div
                        className="absolute text-center pointer-events-none"
                        style={{
                            top: PROFILE_HALF_H + 90, // Closer to projects, further from profile
                            left: 0,
                            width: '100%',
                            zIndex: 5,
                            transform: 'translate(-50%, -50%)',
                        }}
                    >
                        <div className="flex flex-col items-center gap-2 opacity-70">
                            <span className="font-mono text-xs text-concrete uppercase tracking-[0.3em]">
                                // Projects
                            </span>
                            <div className="w-px h-8 bg-gradient-to-b from-concrete/0 via-concrete/50 to-concrete/0" />
                        </div>
                    </div>
                )}

                {/* Stickers */}
                {orderedProjects.map((project, index) => {
                    const slot = layout.slots[index];
                    if (!slot) return null; // Safety check

                    return (
                        <div
                            key={`${layout.mode}-${project.id}`}
                            {...raiseOnUse(index)}
                            className="absolute"
                            style={{
                                left: 0,
                                top: 0,
                                zIndex: layers[index],
                            }}
                        >
                            <DraggableSticker
                                project={project}
                                initialX={slot.x}
                                initialY={slot.y}
                                initialRotate={slot.r}
                                onOpenPreview={(thumbnail) => gallery.show(project, thumbnail)}
                            />
                        </div>
                    );
                })}
            </div>

            <div
                className={`absolute bottom-6 left-0 right-0 flex justify-center pointer-events-none transition-opacity duration-1000 ${hasInteracted ? 'opacity-0' : 'opacity-100'}`}
                style={{ zIndex: 5 }}
            >
                <div className="px-4 py-2 bg-[var(--lp-fg)]/10 backdrop-blur-sm rounded-full border border-[var(--lp-fg)]/10">
                    <p className="font-mono text-xs text-[var(--lp-fg)]/80 uppercase tracking-widest">
                        {isMobile ? 'Swipe to explore' : 'Click & drag to explore'}
                    </p>
                </div>
            </div>
        </div>

            {gallery.open?.item.preview && (
                <ProjectDialog
                    project={gallery.open.item}
                    preview={gallery.open.item.preview}
                    thumbs={gallery.open.thumbs}
                    settled={gallery.open.settled}
                    onClose={gallery.close}
                />
            )}
        </>
    );
}
