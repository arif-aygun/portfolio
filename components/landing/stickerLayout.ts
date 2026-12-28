import type { Project } from '@/data/portfolio';

export type LayoutMode = 'mobile' | 'rows' | 'scatter';

export interface Slot { x: number; y: number; r: number }

// Nominal card sizes. Featured cards sit next to the profile;
// the rest stay compact and sit on the outside.
export const FEATURED_W = 264;
export const EXPANDED_W = 344; // any card with a preview, once opened
const FEATURED_H = 248;
const COMPACT_W = 256; // widest compact style (w-64)
const COMPACT_H = 124;

// Half of the space reserved for the profile card at the origin.
const PROFILE_HALF_W = 170;
export const PROFILE_HALF_H = 160;

const GAP = 24;
const MOBILE_START_Y = PROFILE_HALF_H + 134; // leaves room for the "Projects" label
const SCATTER_MIN_WIDTH = 1536;
const MOBILE_MAX_WIDTH = 768;
const JITTER = 8;

// Hand-placed ring around the profile and the two featured cards, in project
// order. Spans 1500px, so it fits from SCATTER_MIN_WIDTH up.
const SCATTER_SLOTS: readonly Slot[] = [
    { x: -196, y: -310, r: -1.5 }, // top center
    { x: 172, y: -294, r: 2 },     // top right
    { x: -550, y: -271, r: -2.5 }, // top left
    { x: 494, y: -153, r: 2 },     // right, upper
    { x: -750, y: -37, r: -2 },    // left, upper
    { x: 499, y: 130, r: 2 },      // right, lower
    { x: -714, y: 160, r: -1.5 },  // left, lower
    { x: 153, y: 217, r: 2 },      // bottom right
    { x: -268, y: 214, r: -1 },    // bottom left
    { x: 440, y: -285, r: 1.5 },   // top far right
    { x: 430, y: 278, r: -1.5 },   // bottom far right
    { x: -560, y: 300, r: 1.5 },   // bottom far left
];
const SCATTER_MAX_FEATURED = 2;

export function getLayoutMode(viewportWidth: number): LayoutMode {
    if (viewportWidth < MOBILE_MAX_WIDTH) return 'mobile';
    return viewportWidth >= SCATTER_MIN_WIDTH ? 'scatter' : 'rows';
}

const jitter = () => (Math.random() - 0.5) * 2 * JITTER;
const tilt = (index: number, max: number) => (index % 2 === 0 ? -1 : 1) * (1 + Math.random() * (max - 1));

/** Offset of item `i` when `count` items are centered on zero. */
const centered = (i: number, count: number, step: number) => (i - (count - 1) / 2) * step;

/** Alternate items between two sides and center each side's stack vertically. */
function sideColumns(count: number, centerX: number, w: number, h: number): Slot[] {
    return Array.from({ length: count }, (_, i) => {
        const isLeft = i % 2 === 0;
        const perSide = isLeft ? Math.ceil(count / 2) : Math.floor(count / 2);
        return {
            x: (isLeft ? -centerX : centerX) - w / 2 + jitter(),
            y: centered(Math.floor(i / 2), perSide, h + GAP) - h / 2 + jitter(),
            r: tilt(i, 2.5),
        };
    });
}

/** Alternate items between a row above and a row below the featured cards. */
function outerRows(count: number, centerY: number): Slot[] {
    return Array.from({ length: count }, (_, i) => {
        const isTop = i % 2 === 0;
        const perRow = isTop ? Math.ceil(count / 2) : Math.floor(count / 2);
        return {
            x: centered(Math.floor(i / 2), perRow, COMPACT_W + GAP) - COMPACT_W / 2 + jitter(),
            y: (isTop ? -centerY : centerY) - COMPACT_H / 2 + jitter(),
            r: tilt(i, 2.5),
        };
    });
}

function mobileColumn(featured: number, compact: number): Slot[] {
    const compactStart = MOBILE_START_Y + featured * (FEATURED_H + GAP);
    return Array.from({ length: featured + compact }, (_, i) => {
        const isFeatured = i < featured;
        return {
            x: -(isFeatured ? FEATURED_W : COMPACT_W) / 2,
            y: isFeatured
                ? MOBILE_START_Y + i * (FEATURED_H + GAP)
                : compactStart + (i - featured) * (COMPACT_H + GAP),
            r: tilt(i, 2),
        };
    });
}

/** Featured projects first, so slots and DOM order follow importance. */
export function orderProjects(projects: readonly Project[]): Project[] {
    return [...projects.filter(p => p.featured), ...projects.filter(p => !p.featured)];
}

/** Slots (top-left corner, relative to the profile) for `orderProjects` output. */
export function generateSlots(mode: LayoutMode, projects: readonly Project[]): Slot[] {
    const featured = projects.filter(p => p.featured).length;
    const compact = projects.length - featured;
    if (mode === 'mobile') return mobileColumn(featured, compact);

    const featuredCenterX = PROFILE_HALF_W + GAP + FEATURED_W / 2;
    const featuredSlots = sideColumns(featured, featuredCenterX, FEATURED_W, FEATURED_H);
    // With more projects than hand-placed slots, fall through to the rows.
    if (mode === 'scatter' && featured <= SCATTER_MAX_FEATURED && compact <= SCATTER_SLOTS.length) {
        const compactSlots = SCATTER_SLOTS.slice(0, compact)
            .map(slot => ({ ...slot, x: slot.x + jitter(), y: slot.y + jitter() }));
        return [...featuredSlots, ...compactSlots];
    }

    const featuredRows = Math.max(1, Math.ceil(featured / 2));
    const featuredHalfH = (featuredRows * (FEATURED_H + GAP) - GAP) / 2;
    const innerHalfH = Math.max(featuredHalfH, PROFILE_HALF_H);
    return [...featuredSlots, ...outerRows(compact, innerHalfH + GAP + COMPACT_H / 2)];
}
