import { useEffect, useRef } from 'react';
import { createWheelStepper } from './wheelStep';

const DRAG_START_PX = 4;
const FLICK_PX_PER_MS = 0.4;
const COAST_MS = 200;

const WHEEL_REPEAT = { ms: 150, px: 100 };
const LINE_PX = 33;
/** How long a smooth scroll can still be under way. */
const MOVING_MS = 600;
/** Wheel events this close together belong to one turn, which keeps to the strip even at its end. */
const SAME_TURN_MS = 400;

const maxScroll = (track: HTMLElement) => track.scrollWidth - track.clientWidth;

/** Scroll positions to stop at, one per image. The last images can share the end of the strip. */
const stops = (track: HTMLElement) => {
    const origin = track.getBoundingClientRect().left - track.scrollLeft;
    return [...new Set([...track.children].map(child => Math.min(child.getBoundingClientRect().left - origin, maxScroll(track))))];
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

/** Goes image by image. While the strip is moving, the next step counts from where it is heading. */
function createImageStepper(track: HTMLElement) {
    let heading: { index: number; time: number } | null = null;

    return {
        /** Returns false when there is no further image. */
        step(direction: 1 | -1, time: number) {
            const positions = stops(track);
            const from = heading && time - heading.time < MOVING_MS ? heading.index : nearest(positions, track.scrollLeft);
            const index = from + direction;
            if (index < 0 || index >= positions.length) return false;
            heading = { index, time };
            track.scrollTo({ left: positions[index] });
            return true;
        },
        forget() { heading = null; },
    };
}

/** Vertical turning of the wheel, or sideways with Shift. Other sideways scrolling is left to the browser. */
function wheelDelta(e: WheelEvent) {
    const lineHeight = e.deltaMode === WheelEvent.DOM_DELTA_LINE ? LINE_PX : 1;
    if (e.ctrlKey) return 0;
    if (Math.abs(e.deltaY) >= Math.abs(e.deltaX)) return e.deltaY * lineHeight;
    return e.shiftKey ? e.deltaX * lineHeight : 0;
}

function addWheel(track: HTMLElement, images: ReturnType<typeof createImageStepper>) {
    const step = createWheelStepper({ repeat: WHEEL_REPEAT });
    let lastTurn = -Infinity;

    const onWheel = (e: WheelEvent) => {
        const delta = wheelDelta(e);
        if (!delta) return;
        const atEnd = delta > 0 ? track.scrollLeft >= maxScroll(track) - 2 : track.scrollLeft <= 2;
        if (atEnd && e.timeStamp - lastTurn > SAME_TURN_MS) return;
        lastTurn = e.timeStamp;
        e.preventDefault();
        const direction = step(delta, e.timeStamp);
        if (direction) images.step(direction, e.timeStamp);
    };

    track.addEventListener('wheel', onWheel, { passive: false });
    return () => track.removeEventListener('wheel', onWheel);
}

/** Image strip that also moves with the mouse wheel, by dragging, and with `scroll(1 | -1)`. */
export function useImageStrip() {
    const ref = useRef<HTMLDivElement>(null);
    const stepper = useRef<ReturnType<typeof createImageStepper> | null>(null);

    useEffect(() => {
        const track = ref.current;
        if (!track) return;
        const images = createImageStepper(track);
        stepper.current = images;
        const removeWheel = addWheel(track, images);
        const removeDrag = addMouseDrag(track);
        track.addEventListener('pointerdown', images.forget);
        return () => {
            removeWheel();
            removeDrag();
            track.removeEventListener('pointerdown', images.forget);
        };
    }, []);

    const scroll = (direction: 1 | -1) => { stepper.current?.step(direction, performance.now()); };

    return { ref, scroll };
}
