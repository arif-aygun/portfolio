// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import ForPage, { metadata } from '@/app/for/[slug]/page';
import { ThemeProvider } from '@/components/providers/theme-provider';
import { PreviewThumb } from '@/components/landing/PreviewThumb';
import { TailoredPage } from '@/components/tailored/TailoredPage';
import { buildCatalog } from '@/lib/tailored/catalog';
import { getCatalogStore, getStore, type ApplicationStore } from '@/lib/tailored/store';
import { selectProjects } from '@/lib/tailored/view';
import { application, newProject } from './fixtures';

vi.mock('next/navigation', () => ({
    redirect: vi.fn((url: string) => { throw new Error(`REDIRECT ${url}`); }),
}));
vi.mock('@/lib/tailored/store', () => ({ getStore: vi.fn(), getCatalogStore: vi.fn() }));

const props = {
    defaultLang: 'tr' as const,
    intro: { tr: 'Türkçe giriş.', en: 'English intro.' },
    ...selectProjects(['lanista', 'crema', 'midnight-guardian'], buildCatalog(null))!,
};

beforeEach(() => {
    vi.mocked(getCatalogStore).mockReturnValue({ read: async () => null, write: vi.fn() });
    localStorage.clear();
    HTMLDialogElement.prototype.showModal = function () { this.open = true; };
    HTMLDialogElement.prototype.close = function () { this.open = false; };
});
afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
});

const headings = (level: number) => screen.getAllByRole('heading', { level }).map(h => h.textContent);
const article = (name: string) => within(screen.getByRole('heading', { level: 3, name }).closest('article')!);

test('opens in the language of the application', () => {
    render(<TailoredPage {...props} />);
    expect(screen.getByRole('main').lang).toBe('tr');
    expect(screen.getByText('Türkçe giriş.')).toBeTruthy();
    expect(screen.getByText('Türkçe giriş.')).toBeTruthy();
    expect(screen.queryByText('English intro.')).toBeNull();
    expect(headings(2)).toEqual(['Projeler', 'Diğer projeler', 'Deneyim', 'Beceriler', 'Eğitim']);
    expect(headings(3).slice(0, 3)).toEqual(['Lanista', 'Crema App', 'Midnight Guardian']);
});

test('the language button switches every text and is not remembered', () => {
    render(<TailoredPage {...props} />);
    fireEvent.click(screen.getByRole('button', { name: 'Read in English' }));
    expect(screen.getByRole('main').lang).toBe('en');
    expect(screen.getByText('English intro.')).toBeTruthy();
    expect(screen.queryByText('Türkçe giriş.')).toBeNull();
    expect(headings(2)).toEqual(['Projects', 'Other projects', 'Experience', 'Skills', 'Education']);
    expect(screen.getByText(/In Closed Beta/)).toBeTruthy();
    expect(localStorage.length).toBe(0);
});

test('the name is the only main heading', () => {
    render(<TailoredPage {...props} />);
    expect(screen.getAllByRole('heading', { level: 1 }).map(h => h.textContent)).toEqual(['Arif Aygun']);
});

test('other projects show their name and one sentence until opened', () => {
    const { container } = render(<TailoredPage {...props} />);
    const items = [...container.querySelectorAll('details')];
    expect(items).toHaveLength(8);
    expect(items.every(item => !item.open)).toBe(true);
    const summary = items[0].querySelector('summary')!;
    expect(within(summary).getByText('TSP Solver')).toBeTruthy();
    expect(within(summary).getByText("Traveling Salesman Problem'i adım adım gösteren uygulama.")).toBeTruthy();
    expect(within(items[0]).getByText(/Floyd-Warshall/)).toBeTruthy();
    expect(within(items[0]).getByText('Kaynak kod').closest('a')!.href).toContain('Logistic-Route-Optimizer');
});

test('a chosen project shows one sentence, the work done and its technologies; a team project says so', () => {
    render(<TailoredPage {...props} />);
    expect(article('Crema App').getByText('Kahve videolarını adım adım tariflere dönüştüren mobil uygulama.')).toBeTruthy();
    expect(article('Crema App').getByText(/kapalı betaya çıkardım/)).toBeTruthy();
    expect(article('Crema App').getByText('React Native, Expo, Node.js, Express, Prisma')).toBeTruthy();
    expect(article('Lanista').getByText('3 kişilik ekip · Backend · Avalanche Build Games 2026 · Şub – May 2026')).toBeTruthy();
});

test('work written for the ad replaces the general one, in both languages', () => {
    render(<TailoredPage {...props} projectWork={{ crema: { tr: ['İlana göre Crema.'], en: ['Crema for the ad.'] } }} />);
    expect(article('Crema App').getAllByRole('listitem')[0].textContent).toBe('İlana göre Crema.');
    expect(screen.queryByText(/kapalı betaya çıkardım/)).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Read in English' }));
    expect(screen.getByText('Crema for the ad.')).toBeTruthy();
});

test('shows experience, skills and education, without a phone number', () => {
    const { container } = render(<TailoredPage {...props} />);
    expect(screen.getByText('Yazılım Geliştirme Stajyeri')).toBeTruthy();
    expect(screen.getByText('Gebze Teknik Üniversitesi')).toBeTruthy();
    expect(screen.getByText('Makaleyi oku').closest('a')!.href).toContain('academia.edu');
    expect(container.textContent).not.toContain('+90');
});

test('the page menu points at existing sections', () => {
    const { container } = render(<TailoredPage {...props} />);
    const links = [...container.querySelectorAll('nav a')].map(a => a.getAttribute('href')!);
    expect(links).toHaveLength(4);
    for (const href of links) expect(container.querySelector(href)).toBeTruthy();
});

test('saved texts are shown as plain text', () => {
    render(<TailoredPage {...props} intro={{ tr: '<b>kalın</b>', en: 'x' }} />);
    expect(screen.getByText('<b>kalın</b>')).toBeTruthy();
});

test('the greeting and the work written for the ad can have bold words', () => {
    render(<TailoredPage {...props} intro={{ tr: 'Merhaba **Örnek** ekibi', en: 'x' }} projectWork={{ crema: { tr: ['**Backend** yazdım.'], en: ['x'] } }} />);
    expect(screen.getByText('Örnek').tagName).toBe('STRONG');
    expect(article('Crema App').getByText('Backend').tagName).toBe('STRONG');
});

test('only projects with screenshots have a gallery, in the chosen language', () => {
    render(<TailoredPage {...props} />);
    const buttons = screen.getAllByRole('button', { name: /Galeriyi aç/ });
    expect(buttons).toHaveLength(2);
    fireEvent.click(buttons[1]);
    const dialog = screen.getByRole('dialog');
    expect(within(dialog).getByText('Crema App')).toBeTruthy();
    expect(within(dialog).getByLabelText('Önizlemeyi kapat')).toBeTruthy();
    fireEvent.click(within(dialog).getByLabelText('Önizlemeyi kapat'));
    expect(screen.queryByRole('dialog')).toBeNull();
});

test('links to the personal site', () => {
    render(<TailoredPage {...props} />);
    const links = screen.getAllByRole('link', { name: 'Kişisel siteme git' });
    expect(links.length).toBeGreaterThan(0);
    for (const link of links) expect(link.getAttribute('href')).toBe('/');
});

test('opens inside the site layout when the browser blocks storage', () => {
    vi.spyOn(window, 'localStorage', 'get').mockImplementation(() => { throw new DOMException('denied', 'SecurityError'); });
    render(<ThemeProvider><TailoredPage {...props} /></ThemeProvider>);
    expect(screen.getByText('Türkçe giriş.')).toBeTruthy();
});

test('the server HTML already contains the content', () => {
    const html = renderToString(<TailoredPage {...props} />);
    for (const text of ['Türkçe giriş.', 'Lanista', 'Crema App', 'Midnight Guardian']) expect(html).toContain(text);
});

const useStore = (get: ApplicationStore['get']) => vi.mocked(getStore).mockReturnValue({ get } as ApplicationStore);
const open = (slug: string) => ForPage({ params: Promise.resolve({ slug }) });

test('a focus heading saved earlier is not shown', async () => {
    useStore(async () => ({ ...application, focus: { tr: 'Eski odak', en: 'Old focus' } }));
    render(await open(application.slug));
    expect(screen.getByText('Kısa giriş.')).toBeTruthy();
    expect(screen.queryByText('Eski odak')).toBeNull();
});

test('shows a saved application', async () => {
    useStore(async () => application);
    render(await open(application.slug));
    expect(screen.getByText('Kısa giriş.')).toBeTruthy();
    expect(headings(3).slice(0, 3)).toEqual(['Crema App', 'Lanista', 'Midnight Guardian']);
});

test('shows the earlier single text of a saved application', async () => {
    useStore(async () => ({ ...application, projectTexts: { crema: { tr: 'Kayıtlı metin.', en: 'Saved text.' } } }));
    render(await open(application.slug));
    expect(screen.getByText('Kayıtlı metin.')).toBeTruthy();
});

test.each(['ornek-sirket-k7d2mx%2C', 'ornek-sirket-k7d2mx)%3B', 'ornek-sirket-k7d2mx%E2%80%9D'])(
    'opens although the link was pasted as %s', async slug => {
        const get = vi.fn().mockResolvedValue(application);
        useStore(get);
        render(await open(slug));
        expect(get).toHaveBeenCalledWith('ornek-sirket-k7d2mx');
    });

test('a broken percent code opens the home page', async () => {
    await expect(open('ornek-sirket-k7d2mx%E0%A4%A')).rejects.toThrow('REDIRECT /');
});

test('a malformed address opens the home page without touching the store', async () => {
    const get = vi.fn();
    useStore(get);
    await expect(open('bozuk')).rejects.toThrow('REDIRECT /');
    expect(get).not.toHaveBeenCalled();
});

test('a missing page or one without any remaining project opens the home page', async () => {
    useStore(async () => null);
    await expect(open(application.slug)).rejects.toThrow('REDIRECT /');
    useStore(async () => ({ ...application, projectIds: ['x', 'y', 'z'] }));
    await expect(open(application.slug)).rejects.toThrow('REDIRECT /');
});

test('a storage failure is logged and opens the home page', async () => {
    const logged = vi.spyOn(console, 'error').mockImplementation(() => {});
    useStore(async () => { throw new Error('down'); });
    await expect(open(application.slug)).rejects.toThrow('REDIRECT /');
    expect(logged).toHaveBeenCalled();
});

test('the page is hidden from search engines and its metadata is general', () => {
    expect(metadata.robots).toEqual({ index: false, follow: false });
    expect(JSON.stringify(metadata)).not.toMatch(/ornek|örnek|company/i);
});

test.each(['phone', 'browser'] as const)('a %s preview loads images sized for a small thumbnail', kind => {
    const image = { src: '/projects/sample.webp', alt: '', caption: '' };
    const { container } = render(<PreviewThumb preview={{ kind, images: [image, { ...image, src: '/projects/sample-2.webp' }] }} small />);
    const sizes = [...container.querySelectorAll('img')].map(img => parseInt(img.sizes, 10));
    expect(sizes.length).toBeGreaterThan(0);
    expect(Math.max(...sizes)).toBeLessThanOrEqual(140);
});

test('a page shows saved projects and leaves out hidden ones', async () => {
    const saved = { ...newProject, id: 'hava-durumu-api', createdAt: '2026-12-28T10:00:00.000Z' };
    vi.mocked(getCatalogStore).mockReturnValue({
        read: async () => ({ data: { version: 1, projects: [saved], hidden: ['lanista', 'charityzone'] }, etag: 'x' }), write: vi.fn(),
    });
    useStore(async () => ({ ...application, projectIds: ['hava-durumu-api', 'lanista', 'crema'] }));
    render(await open(application.slug));
    expect(headings(3).slice(0, 2)).toEqual(['Hava Durumu API', 'Crema App']);
    expect(article('Hava Durumu API').getByText('API yazdım.')).toBeTruthy();
    expect(screen.queryByText('Lanista')).toBeNull();
    expect(screen.queryByText('CharityZone')).toBeNull();
});

test('a page still opens when the saved projects cannot be read', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.mocked(getCatalogStore).mockReturnValue({ read: async () => { throw new Error('down'); }, write: vi.fn() });
    useStore(async () => application);
    render(await open(application.slug));
    expect(headings(3)[0]).toBe('Crema App');
});
