import { expect, test } from 'vitest';
import { projects } from '@/data/portfolio';
import { FEATURED_W, generateSlots, orderProjects, type LayoutMode } from '@/components/landing/stickerLayout';
import { HOME_LIMIT } from '@/lib/tailored/catalog';

const COMPACT = projects.find(project => !project.featured)!;
const withCards = (count: number) => orderProjects([
    ...projects, ...Array.from({ length: count - projects.length }, (_, i) => ({ ...COMPACT, id: `extra-${i}` })),
]);

// Collapsed cards are up to 256x124, featured ones 264x248. The jitter may move two cards 16px closer.
const box = (featured: boolean) => featured ? { w: FEATURED_W, h: 248 } : { w: 256, h: 124 };

const cases = (['scatter', 'rows', 'mobile'] as LayoutMode[]).flatMap(mode =>
    Array.from({ length: HOME_LIMIT - projects.length + 1 }, (_, i) => [mode, projects.length + i] as const));

test.each(cases)('%s: %i cards have their own place', (mode, count) => {
    const cards = withCards(count);
    const slots = generateSlots(mode, cards);
    expect(slots).toHaveLength(count);
    slots.forEach((a, i) => slots.slice(i + 1).forEach((b, k) => {
        const [boxA, boxB] = [box(Boolean(cards[i].featured)), box(Boolean(cards[i + 1 + k].featured))];
        const overlapX = Math.min(a.x + boxA.w, b.x + boxB.w) - Math.max(a.x, b.x);
        const overlapY = Math.min(a.y + boxA.h, b.y + boxB.h) - Math.max(a.y, b.y);
        expect(Math.min(overlapX, overlapY), `${cards[i].id} and ${cards[i + 1 + k].id}`).toBeLessThanOrEqual(16);
    }));
});

test('wide screens keep the scattered look up to the limit', () => {
    const xs = generateSlots('scatter', withCards(HOME_LIMIT)).map(slot => Math.round(slot.x / 40));
    expect(new Set(xs).size).toBeGreaterThan(8);
});
