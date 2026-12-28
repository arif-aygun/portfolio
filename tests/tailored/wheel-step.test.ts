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

test('a wheel that keeps turning can keep stepping, fading inertia does not', () => {
    const step = createWheelStepper({ repeatMs: 300 });
    expect([0, 100, 200, 300].map(t => step(100, t))).toEqual([1, 0, 0, 1]);
    const inertia = createWheelStepper({ repeatMs: 300 });
    inertia(100, 0);
    expect([100, 200, 300, 400].map(t => inertia(12, t))).toEqual([0, 0, 0, 0]);
});
