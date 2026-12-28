const GESTURE_GAP_MS = 150;
const THRESHOLD_PX = 30;
const TURNING_PX = 50;

/**
 * Turns wheel events into steps: 1, -1 or 0. One gesture (events without a pause) is one step.
 * With `repeatMs`, a wheel that keeps turning steps again; the small deltas of trackpad inertia do not.
 */
export function createWheelStepper({ repeatMs = Infinity }: { repeatMs?: number } = {}) {
    let lastEvent = -Infinity;
    let lastStep = -Infinity;
    let sum = 0;
    let stepped = false;

    return (delta: number, time: number): -1 | 0 | 1 => {
        if (time - lastEvent > GESTURE_GAP_MS) {
            sum = 0;
            stepped = false;
        }
        lastEvent = time;
        sum += delta;
        const canRepeat = Math.abs(delta) >= TURNING_PX && time - lastStep >= repeatMs;
        if ((stepped && !canRepeat) || Math.abs(sum) < THRESHOLD_PX) return 0;
        const direction = sum > 0 ? 1 : -1;
        stepped = true;
        lastStep = time;
        sum = 0;
        return direction;
    };
}
