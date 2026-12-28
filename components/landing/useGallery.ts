import { useCallback, useRef, useState } from 'react';
import { flushSync } from 'react-dom';

/** Shared by the clicked thumbnail and the gallery's image strip, so one grows into the other. */
export const MEDIA_TRANSITION = 'preview-media';

/** Runs `update` as an animation, then `onFinished`. Without animation support both run at once. */
function morph(thumbnail: HTMLElement, opening: boolean, update: () => void, onFinished: () => void) {
    if (!document.startViewTransition || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        update();
        onFinished();
        return;
    }
    if (opening) thumbnail.style.viewTransitionName = MEDIA_TRANSITION;
    const transition = document.startViewTransition(() => {
        thumbnail.style.viewTransitionName = opening ? '' : MEDIA_TRANSITION;
        flushSync(update);
    });
    // Rejects when the browser skips the animation, for example in a hidden tab. The update still ran.
    transition.ready.catch(() => undefined);
    transition.finished.finally(() => {
        thumbnail.style.viewTransitionName = '';
        onFinished();
    });
}

interface OpenGallery<T> {
    item: T;
    thumbs: string[];
    /** False while the gallery is still growing. Loading the large images then would freeze it. */
    settled: boolean;
}

/** Which gallery is open. Opening grows it out of the clicked thumbnail, closing returns it there. */
export function useGallery<T>() {
    const [open, setOpen] = useState<OpenGallery<T> | null>(null);
    const thumbnail = useRef<HTMLElement | null>(null);

    const show = useCallback((item: T, clicked: HTMLElement) => {
        thumbnail.current = clicked;
        const thumbs = [...clicked.querySelectorAll('img')].map(img => img.currentSrc);
        morph(
            clicked,
            true,
            () => setOpen({ item, thumbs, settled: false }),
            () => setOpen(current => current?.item === item ? { ...current, settled: true } : current),
        );
    }, []);

    const close = useCallback(() => {
        const target = thumbnail.current;
        if (!target) return;
        thumbnail.current = null;
        morph(target, false, () => setOpen(null), () => undefined);
    }, []);

    return { open, show, close };
}
