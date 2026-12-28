import { expect, test } from 'vitest';
import { profile } from '@/data/portfolio';
import { buildCatalog } from '@/lib/tailored/catalog';
import { profileTr, projectsTr } from '@/data/portfolio.tr';
import { STRINGS } from '@/lib/tailored/strings';
import { localizeProfile, localizeProject, projectLinks, selectProjects as select } from '@/lib/tailored/view';

const projects = buildCatalog(null);
const selectProjects = (ids: string[]) => select(ids, projects);
const byId = (id: string) => projects.find(p => p.id === id)!;
const crema = byId('crema');

test('keeps the chosen order and leaves the rest in site order', () => {
    const selection = selectProjects(['lanista', 'crema', 'midnight-guardian'])!;
    expect(selection.featured.map(p => p.id)).toEqual(['lanista', 'crema', 'midnight-guardian']);
    expect(selection.others).toHaveLength(8);
    expect(selection.others[0].id).toBe('tsp-solver');
});

test('skips projects that left the site', () => {
    expect(selectProjects(['gone', 'crema'])!.featured.map(p => p.id)).toEqual(['crema']);
});

test('returns null when no chosen project is left', () => {
    expect(selectProjects(['gone'])).toBeNull();
});

test('translates texts but not titles or tags, without mutating', () => {
    const before = structuredClone(crema);
    const tr = localizeProject(crema, 'tr');
    expect(tr.description).toBe(projectsTr.crema.description);
    expect(tr.status).toBe(projectsTr.crema.status);
    expect(tr.preview!.images.map(i => i.alt)).toEqual(projectsTr.crema.previewAlts);
    expect(tr.preview!.images.map(i => i.src)).toEqual(crema.preview!.images.map(i => i.src));
    expect([tr.title, tr.tags]).toEqual([crema.title, crema.tags]);
    expect(localizeProject(crema, 'en')).toEqual(crema);
    expect(crema).toEqual(before);
});

test('translates the profile', () => {
    expect(localizeProfile('tr')).toEqual({ name: profile.name, ...profileTr });
    expect(localizeProfile('en')).toEqual({ name: profile.name, role: profile.role, bio: profile.bio });
});

test('lists only existing links, live site first and source last', () => {
    expect(projectLinks(byId('tsp-solver'), 'tr')).toEqual([
        { label: 'Siteyi aç', href: 'https://tsp.arifaygun.com' },
        { label: 'Kaynak kod', href: 'https://github.com/arif-aygun/Logistic-Route-Optimizer' },
    ]);
    expect(projectLinks(byId('midnight-guardian'), 'en').map(l => l.label)).toEqual(['Download', 'Source code']);
    expect(projectLinks({ ...byId('tsp-solver'), liveUrl: undefined, href: undefined }, 'en')).toEqual([]);
});

test('both languages define the same strings', () => {
    expect(Object.keys(STRINGS.tr).sort()).toEqual(Object.keys(STRINGS.en).sort());
});
