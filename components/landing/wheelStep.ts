const GESTURE_GAP_MS = 150;
const THRESHOLD_PX = 30;

/**
 * Turns wheel events into steps: 1, -1 or 0. One gesture (events without a pause) is one step.
 * With `repeat`, a gesture steps again after every `px` of turning, at most once per `ms`.
 */
export function createWheelStepper({ repeat }: { repeat?: { ms: number; px: number } } = {}) {
    let lastEvent = -Infinity;
    let lastStep = -Infinity;
    let sum = 0;
    let stepped = false;

    return (delta: number, time: number): -1 | 0 | 1 => {
        if (time - lastEvent > GESTURE_GAP_MS || delta * sum < 0) {
            sum = 0;
            stepped = false;
        }
        lastEvent = time;
        sum += delta;
        if (stepped && (!repeat || time - lastStep < repeat.ms)) return 0;
        if (Math.abs(sum) < (stepped && repeat ? repeat.px : THRESHOLD_PX)) return 0;
        const direction = sum > 0 ? 1 : -1;
        stepped = true;
        lastStep = time;
        sum = 0;
        return direction;
    };
}
