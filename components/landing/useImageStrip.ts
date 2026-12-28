import { useEffect, useRef } from 'react';
import { createWheelStepper } from './wheelStep';

const DRAG_START_PX = 4;
const FLICK_PX_PER_MS = 0.4;
const COAST_MS = 200;

const maxScroll = (track: HTMLElement) => track.scrollWidth - track.clientWidth;

/** Scroll positions at which each image starts. */
const stops = (track: HTMLElement) => {
    const origin = track.getBoundingClientRect().left - track.scrollLeft;
    return [...track.children].map(child => Math.min(child.getBoundingClientRect().left - origin, maxScroll(track)));
};

const nearest = (positions: number[], left: number) =>
    positions.reduce((best, position, i) => Math.abs(position - left) < Math.abs(positions[best] - left) ? i : best, 0);

function addMouseDrag(track: HTMLElement) {
    let drag: { startX: number; startLeft: number; x: number; time: number; velocity: number; moved: boolean } | null = null;
    let snapTimer: ReturnType<typeof setTimeout> | undefined;

    const onDown = (e: PointerEvent) => {
        // Touch already scrolls the strip natively.
        if (e.pointerType !== 'mouse' || e.button !== 0) return;
        drag = { startX: e.clientX, startLeft: track.scrollLeft, x: e.clientX, time: e.timeStamp, velocity: 0, moved: false };
    };
    const onMove = (e: PointerEvent) => {
        if (!drag) return;
        if (!drag.moved) {
            if (Math.abs(e.clientX - drag.startX) < DRAG_START_PX) return;
            clearTimeout(snapTimer);
            track.setPointerCapture(e.pointerId);
            track.style.scrollSnapType = 'none';
            track.style.scrollBehavior = 'auto';
        }
        const elapsed = Math.max(e.timeStamp - drag.time, 1);
        drag = { ...drag, moved: true, x: e.clientX, time: e.timeStamp, velocity: (drag.x - e.clientX) / elapsed };
        track.scrollLeft = drag.startLeft - (e.clientX - drag.startX);
    };
    const onUp = () => {
        if (!drag) return;
        const { moved, startLeft, velocity } = drag;
        drag = null;
        if (!moved) return;
        const positions = stops(track);
        const from = nearest(positions, startLeft);
        const landed = nearest(positions, track.scrollLeft + velocity * COAST_MS);
        const flicked = Math.abs(velocity) > FLICK_PX_PER_MS && landed === from;
        const target = Math.max(0, Math.min(positions.length - 1, flicked ? from + Math.sign(velocity) : landed));
        track.style.scrollBehavior = '';
        track.scrollTo({ left: positions[target] });
        // Snapping again before the strip arrives would make it jump.
        const restoreSnap = () => { if (!drag) track.style.scrollSnapType = ''; };
        track.addEventListener('scrollend', restoreSnap, { once: true });
        snapTimer = setTimeout(restoreSnap, 600);
    };

    track.addEventListener('pointerdown', onDown);
    track.addEventListener('pointermove', onMove);
    track.addEventListener('pointerup', onUp);
    track.addEventListener('pointercancel', onUp);
    return () => {
        track.removeEventListener('pointerdown', onDown);
        track.removeEventListener('pointermove', onMove);
        track.removeEventListener('pointerup', onUp);
        track.removeEventListener('pointercancel', onUp);
    };
}

/** Image strip that also moves with the mouse wheel, by dragging, and with `scroll(1 | -1)`. */
export function useImageStrip(stepFraction: number) {
    const ref = useRef<HTMLDivElement>(null);

    const scroll = (direction: 1 | -1) => {
        const track = ref.current;
        track?.scrollBy({ left: direction * track.clientWidth * stepFraction });
    };

    useEffect(() => {
        const track = ref.current;
        if (!track) return;
        const step = createWheelStepper({ repeatMs: 300 });
        const onWheel = (e: WheelEvent) => {
            // Sideways wheels and trackpads already scroll the strip.
            if (Math.abs(e.deltaX) > Math.abs(e.deltaY) || e.ctrlKey) return;
            const atEnd = e.deltaY > 0 ? track.scrollLeft >= maxScroll(track) - 2 : track.scrollLeft <= 2;
            if (atEnd) return;
            e.preventDefault();
            const direction = step(e.deltaY, e.timeStamp);
            if (direction) track.scrollBy({ left: direction * track.clientWidth * stepFraction });
        };
        track.addEventListener('wheel', onWheel, { passive: false });
        const removeDrag = addMouseDrag(track);
        return () => {
            track.removeEventListener('wheel', onWheel);
            removeDrag();
        };
    }, [stepFraction]);

    return { ref, scroll };
}
