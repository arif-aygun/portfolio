// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, renderHook, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { projects } from '@/data/portfolio';
import { getProjectStyle } from '@/components/landing/projectStyles';
import { ProjectDialog } from '@/components/landing/ProjectDialog';
import { useGallery } from '@/components/landing/useGallery';
import { useLandingTheme } from '@/components/landing/useLandingTheme';

const crema = projects.find(p => p.id === 'crema')!;

beforeEach(() => {
    localStorage.clear();
    HTMLDialogElement.prototype.showModal = vi.fn();
    HTMLDialogElement.prototype.close = vi.fn();
});
afterEach(cleanup);

test('getProjectStyle returns the category style and falls back to Desktop', () => {
    expect(getProjectStyle('Mobile').bg).toBe('bg-[var(--sticker-mobile-bg)]');
    expect(getProjectStyle('Unknown')).toBe(getProjectStyle('Desktop'));
});

test('the theme starts light and toggling remembers the choice', () => {
    const { result } = renderHook(() => useLandingTheme());
    expect(result.current.theme).toBe('light');
    act(() => result.current.toggleTheme());
    expect(result.current.theme).toBe('dark');
    expect(localStorage.getItem('landing-theme')).toBe('dark');
    act(() => result.current.toggleTheme());
    expect(localStorage.getItem('landing-theme')).toBe('light');
});

test('a remembered dark theme is used', () => {
    localStorage.setItem('landing-theme', 'dark');
    expect(renderHook(() => useLandingTheme()).result.current.theme).toBe('dark');
});

test('the theme still works when the browser blocks storage', () => {
    const blocked = vi.spyOn(window, 'localStorage', 'get').mockImplementation(() => { throw new DOMException('denied', 'SecurityError'); });
    const { result } = renderHook(() => useLandingTheme());
    expect(result.current.theme).toBe('light');
    act(() => result.current.toggleTheme());
    expect(result.current.theme).toBe('dark');
    blocked.mockRestore();
    act(() => result.current.toggleTheme());
    expect(result.current.theme).toBe('light');
    expect(localStorage.getItem('landing-theme')).toBe('light');
});

test('the project dialog is English unless told otherwise', () => {
    render(<ProjectDialog project={crema} preview={crema.preview!} onClose={() => {}} />);
    expect(screen.getByText('Product page')).toBeTruthy();
    expect(screen.getByText(/^Status: /)).toBeTruthy();
    expect(screen.getByLabelText('Close preview')).toBeTruthy();
});

test('the project dialog can be Turkish', () => {
    render(<ProjectDialog project={crema} preview={crema.preview!} onClose={() => {}} lang="tr" />);
    expect(screen.getByText('Ürün sayfası')).toBeTruthy();
    expect(screen.getByText(/^Durum: /)).toBeTruthy();
    expect(screen.getByLabelText('Sonraki görsel')).toBeTruthy();
});

test('the wheel moves the gallery and is left alone at its end', () => {
    render(<ProjectDialog project={crema} preview={crema.preview!} onClose={() => {}} />);
    const track = screen.getByRole('group', { name: 'Crema App', hidden: true });
    Object.defineProperties(track, { clientWidth: { value: 500 }, scrollWidth: { value: 1500 } });
    const scrollBy = vi.fn();
    track.scrollBy = scrollBy;
    expect(fireEvent.wheel(track, { deltaY: 100 })).toBe(false);
    expect(scrollBy.mock.calls[0][0].left).toBeGreaterThan(0);
    track.scrollLeft = 1000;
    expect(fireEvent.wheel(track, { deltaY: 100 })).toBe(true);
});

test('Escape closes through onClose, so the closing animation can run', () => {
    const onClose = vi.fn();
    render(<ProjectDialog project={crema} preview={crema.preview!} onClose={onClose} />);
    expect(fireEvent(screen.getByRole('dialog', { hidden: true }), new Event('cancel', { cancelable: true }))).toBe(false);
    expect(onClose).toHaveBeenCalledTimes(1);
});

test('the large images wait until the opening animation has finished', async () => {
    let finish = () => {};
    const finished = new Promise<void>(resolve => { finish = resolve; });
    vi.stubGlobal('matchMedia', () => ({ matches: false }));
    document.startViewTransition = ((update: () => void) => {
        update();
        return { ready: Promise.resolve(), finished };
    }) as unknown as typeof document.startViewTransition;
    try {
        const { result } = renderHook(() => useGallery<string>());
        act(() => result.current.show('crema', document.createElement('button')));
        expect(result.current.open).toMatchObject({ item: 'crema', settled: false });
        await act(async () => finish());
        expect(result.current.open).toMatchObject({ item: 'crema', settled: true });
    } finally {
        Reflect.deleteProperty(document, 'startViewTransition');
        vi.unstubAllGlobals();
    }
});

test('the gallery shows placeholders instead of images while it is still opening', () => {
    const dialog = (settled: boolean) => <ProjectDialog project={crema} preview={crema.preview!} onClose={() => {}} settled={settled} />;
    const { container, rerender } = render(dialog(false));
    expect(container.querySelectorAll('img')).toHaveLength(0);
    rerender(dialog(true));
    expect(container.querySelectorAll('img')).toHaveLength(crema.preview!.images.length);
});
