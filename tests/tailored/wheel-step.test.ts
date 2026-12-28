import { expect, test } from 'vitest';
import { createWheelStepper } from '@/components/landing/wheelStep';

test('one wheel gesture is one step, in the direction of the wheel', () => {
    const step = createWheelStepper();
    expect(step(100, 1000)).toBe(1);
    expect(step(100, 1050)).toBe(0);
    expect(step(40, 1150)).toBe(0);
    expect(step(-100, 1600)).toBe(-1);
});

test('small movements add up, and stop counting after a pause', () => {
    const step = createWheelStepper();
    expect([step(8, 0), step(8, 20), step(8, 40), step(8, 60)]).toEqual([0, 0, 0, 1]);
    const other = createWheelStepper();
    expect([other(20, 0), other(20, 900)]).toEqual([0, 0]);
});

test('a repeating stepper keeps stepping while the wheel turns, however fine its movements are', () => {
    const count = (delta: number, everyMs: number, events: number) => {
        const step = createWheelStepper({ repeat: { ms: 150, px: 100 } });
        return Array.from({ length: events }, (_, i) => step(delta, i * everyMs)).filter(Boolean).length;
    };
    expect(count(100, 100, 5)).toBe(3);
    expect(count(100, 40, 5)).toBe(2);
    expect(count(12, 16, 40)).toBeGreaterThanOrEqual(3);
    expect(count(2, 16, 40)).toBe(1);
});
