// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, test } from 'vitest';
import { ProjectFacts } from '@/components/tailored/ProjectFacts';
import LanistaDemo from '@/app/projects/lanista-demo-private/page';
import { StickerCanvas } from '@/components/landing/StickerCanvas';
import { projects } from '@/data/portfolio';
import { projectDetails } from '@/data/project-details';

const VIDEO = 'https://youtu.be/rzbZJ3wIoM0';
const lanista = projects.find(project => project.id === 'lanista')!;
const letmeclick = projects.find(project => project.id === 'letmeclick')!;

afterEach(cleanup);

describe('product video', () => {
    test('the application page links the video and names the demo page by what else it holds', () => {
        render(<ProjectFacts project={lanista} lang="tr" />);
        expect(screen.getByRole('link', { name: 'Tanıtım videosu' }).getAttribute('href')).toBe(VIDEO);
        expect(screen.getByRole('link', { name: 'Teknik detaylar' }).getAttribute('href')).toBe('/projects/lanista-demo-private');
        cleanup();
        render(<ProjectFacts project={lanista} lang="en" />);
        expect(screen.getByRole('link', { name: 'Product video' }).getAttribute('href')).toBe(VIDEO);
        expect(screen.getByRole('link', { name: 'Technical details' })).toBeTruthy();
    });

    test('a project without a product video keeps its demo label', () => {
        render(<ProjectFacts project={letmeclick} lang="en" />);
        expect(screen.getByRole('link', { name: 'Demo video & details' })).toBeTruthy();
        expect(screen.queryByRole('link', { name: 'Product video' })).toBeNull();
    });

    test('Lanista names the competition it was built for in both languages', () => {
        expect(projectDetails.lanista.context?.tr).toContain('Avalanche Build Games 2026');
        expect(projectDetails.lanista.context?.en).toContain('Avalanche Build Games 2026');
    });
});

test('the home page card links the product video', () => {
    render(<StickerCanvas projects={projects} />);
    expect(screen.getByRole('link', { name: 'VIDEO' }).getAttribute('href')).toBe(VIDEO);
});

test('the Lanista demo page plays the same product video', () => {
    render(<LanistaDemo />);
    expect(screen.getByTitle('Lanista product video').getAttribute('src')).toBe(`https://www.youtube.com/embed/${VIDEO.split('/').pop()}`);
});
