'use client';

import { motion } from 'framer-motion';
import { useLayoutEffect, useRef, useState, type WheelEvent } from 'react';
import { Sheet, SHEETS } from './ProfileSheets';
import { useCardStack } from './useCardStack';
import { createWheelStepper } from './wheelStep';

const CARD = 'rounded-2xl border-2 border-[var(--lp-card-border)] transition-[background-color,border-color] duration-300';

/** Profile and tech stack as two real cards on top of each other. Swipe, scroll or use the arrows. */
export function ProfileCard() {
    const { top, cards, send, follow, release } = useCardStack();
    const [wheelStep] = useState(() => createWheelStepper());
    const stackRef = useRef<HTMLDivElement>(null);
    const usedArrow = useRef<1 | -1 | null>(null);

    // The pressed arrow went under the stack with its card; continue on the same arrow of the new one.
    useLayoutEffect(() => {
        if (!usedArrow.current) return;
        stackRef.current?.querySelector<HTMLElement>(`[data-card="${top}"] [data-step="${usedArrow.current}"]`)?.focus({ preventScroll: true });
        usedArrow.current = null;
    }, [top]);

    const onArrow = (direction: 1 | -1) => {
        usedArrow.current = direction;
        send(direction);
    };

    const onWheel = (e: WheelEvent) => {
        const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
        const direction = wheelStep(delta, e.timeStamp);
        if (direction) send(direction);
    };

    return (
        <div ref={stackRef} onWheel={onWheel} data-interactive="true" className="relative grid w-64 select-none md:w-72">
            <div aria-hidden className={`absolute inset-0 -rotate-2 bg-[var(--lp-card-layer-2)] ${CARD}`} />
            {SHEETS.map(({ name }, index) => {
                const isTop = index === top;
                return (
                    <motion.div
                        key={name}
                        role="group"
                        aria-label={name}
                        data-card={index}
                        inert={!isTop}
                        drag={isTop ? 'x' : false}
                        dragMomentum={false}
                        onDrag={follow}
                        onDragEnd={(_, { offset, velocity }) => release(offset.x, velocity.x)}
                        style={{ ...cards[index], gridArea: '1 / 1', touchAction: 'none' }}
                        className={`flex cursor-grab flex-col bg-[var(--lp-card-bg)] p-5 active:cursor-grabbing ${isTop ? 'shadow-2xl' : 'shadow-md'} ${CARD}`}
                    >
                        <Sheet index={index} onStep={onArrow} />
                    </motion.div>
                );
            })}
        </div>
    );
}
