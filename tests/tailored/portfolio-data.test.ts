import { expect, test } from 'vitest';
import { projects } from '@/data/portfolio';
import { profileTr, projectsTr } from '@/data/portfolio.tr';

const IDS = [
    'tsp-solver', 'letmeclick', 'dengimi', 'crema', 'inventory-system',
    'midnight-guardian', 'base-genius', 'mes-chatbot', 'charityzone', 'payload-system', 'lanista',
];

test('project ids are fixed, unique and in site order', () => {
    expect(projects.map(p => p.id)).toEqual(IDS);
});

test.each(projects)('$title has a complete Turkish translation', p => {
    const tr = projectsTr[p.id];
    expect(tr.description.trim()).not.toBe('');
    expect(tr.description).not.toBe(p.description);
    expect(tr.summary.trim()).not.toBe('');
    for (const summary of [tr.summary, p.summary]) expect(summary.length).toBeLessThanOrEqual(80);
    expect(Boolean(tr.status)).toBe(Boolean(p.status));
    expect(tr.previewAlts?.length ?? 0).toBe(p.preview?.images.length ?? 0);
});

test('there are no translations for unknown projects', () => {
    expect(Object.keys(projectsTr).sort()).toEqual([...IDS].sort());
});

test('Turkish profile keeps the GTU rich text link', () => {
    expect(profileTr.bio).toContain('](https://www.gtu.edu.tr|');
});
