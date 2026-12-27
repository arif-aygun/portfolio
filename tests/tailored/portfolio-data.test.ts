import { expect, test } from 'vitest';
import { projects } from '@/data/portfolio';
import { projectDetails } from '@/data/project-details';
import { education, experience, skillGroups } from '@/data/resume';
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

test('every project has a problem and one to three work items in both languages', () => {
    expect(Object.keys(projectDetails).sort()).toEqual([...IDS].sort());
    for (const { problem, work } of Object.values(projectDetails)) {
        expect(problem.tr && problem.en).toBeTruthy();
        expect(work.tr).toHaveLength(work.en.length);
        expect(work.tr.length).toBeGreaterThanOrEqual(1);
        expect(work.tr.length).toBeLessThanOrEqual(3);
    }
});

test('no phone number is published', () => {
    expect(JSON.stringify([projectDetails, education, experience, skillGroups])).not.toMatch(/\+90|\b05\d{2}/);
});
