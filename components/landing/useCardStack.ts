import { animate, motionValue, useReducedMotion, type MotionValue } from 'framer-motion';
import { useRef, useState } from 'react';

type Pose = { x: number; y: number; rotate: number };
export type CardMotion = Record<keyof Pose | 'zIndex', MotionValue<number>>;

const TOP: Pose = { x: 0, y: 0, rotate: 0 };
const BOTTOM: Pose = { x: 10, y: 10, rotate: 3 };

// Far enough to clear the stack before the card slips underneath it.
const LEAVE_X = 320;
const LEAVE_TILT = 8;
const LEAVE = { duration: 0.2, ease: [0.2, 0, 0, 1] as const };
const SETTLE = { type: 'spring' as const, duration: 0.35, bounce: 0 };
const SWIPE_PX = 70;
const SWIPE_PX_PER_S = 400;

const createMotion = (pose: Pose, zIndex: number): CardMotion => ({
    x: motionValue(pose.x),
    y: motionValue(pose.y),
    rotate: motionValue(pose.rotate),
    zIndex: motionValue(zIndex),
});

const settle = (card: CardMotion, pose: Pose) => {
    animate(card.x, pose.x, SETTLE);
    animate(card.y, pose.y, SETTLE);
    animate(card.rotate, pose.rotate, SETTLE);
};

const place = (card: CardMotion, pose: Pose) => {
    card.x.set(pose.x);
    card.y.set(pose.y);
    card.rotate.set(pose.rotate);
};

/** A stack of two cards. The top one is thrown to a side and slips under the other. */
export function useCardStack() {
    const [top, setTop] = useState(0);
    const [cards] = useState(() => [createMotion(TOP, 2), createMotion(BOTTOM, 1)]);
    const isLeaving = useRef(false);
    const reduceMotion = useReducedMotion();
    const other = 1 - top;

    const send = async (direction: 1 | -1) => {
        if (isLeaving.current) return;
        const leaving = cards[top];
        const arriving = cards[other];
        if (reduceMotion) {
            place(leaving, BOTTOM);
            place(arriving, TOP);
        } else {
            isLeaving.current = true;
            settle(arriving, TOP);
            animate(leaving.rotate, direction * LEAVE_TILT, LEAVE);
            await animate(leaving.x, direction * LEAVE_X, LEAVE);
            isLeaving.current = false;
        }
        leaving.zIndex.set(1);
        arriving.zIndex.set(2);
        setTop(other);
        if (!reduceMotion) settle(leaving, BOTTOM);
    };

    /** While dragging, the card tilts and the one below straightens. */
    const follow = () => {
        const x = cards[top].x.get();
        const rest = 1 - Math.min(Math.abs(x) / LEAVE_X, 1);
        cards[top].rotate.set((x / LEAVE_X) * LEAVE_TILT);
        place(cards[other], { x: BOTTOM.x * rest, y: BOTTOM.y * rest, rotate: BOTTOM.rotate * rest });
    };

    const release = (offset: number, velocity: number) => {
        if (Math.abs(velocity) > SWIPE_PX_PER_S) send(velocity > 0 ? 1 : -1);
        else if (Math.abs(offset) > SWIPE_PX) send(offset > 0 ? 1 : -1);
        else {
            settle(cards[top], TOP);
            settle(cards[other], BOTTOM);
        }
    };

    return { top, cards, send, follow, release };
}
