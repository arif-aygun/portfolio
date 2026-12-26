// @vitest-environment jsdom
import { act, cleanup, render, renderHook, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { projects } from '@/data/portfolio';
import { getProjectStyle } from '@/components/landing/projectStyles';
import { ProjectDialog } from '@/components/landing/ProjectDialog';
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
