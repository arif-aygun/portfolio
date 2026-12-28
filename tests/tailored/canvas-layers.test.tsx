// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, test } from 'vitest';
import { projects } from '@/data/portfolio';
import { StickerCanvas } from '@/components/landing/StickerCanvas';

beforeEach(() => { render(<StickerCanvas projects={projects} />); });
afterEach(cleanup);

const card = (title: string) => screen.getByRole('heading', { name: title }).closest<HTMLElement>('[data-interactive]')!;
const deck = () => screen.getByRole('group', { name: 'About' }).closest<HTMLElement>('[data-interactive]')!;
const layer = (element: HTMLElement) => Number(element.parentElement!.style.zIndex);
const isInFront = (element: HTMLElement) =>
    [...document.querySelectorAll<HTMLElement>('[data-interactive]')].every(other => other === element || layer(other) < layer(element));

test('a project card comes to the front as soon as it is pressed', () => {
    fireEvent.pointerDown(card('Crema App'));
    expect(isInFront(card('Crema App'))).toBe(true);
    fireEvent.pointerDown(card('Lanista'));
    expect(isInFront(card('Lanista'))).toBe(true);
});

test('the profile deck comes to the front when pressed, and leaves it to the next card', () => {
    fireEvent.pointerDown(deck());
    expect(isInFront(deck())).toBe(true);
    fireEvent.pointerDown(card('Crema App'));
    expect(isInFront(card('Crema App'))).toBe(true);
});

test('the profile deck comes to the front when scrolled', () => {
    fireEvent.wheel(deck(), { deltaY: 100 });
    expect(isInFront(deck())).toBe(true);
});

test('a card reached with the keyboard comes to the front', () => {
    fireEvent.focusIn(screen.getByRole('button', { name: 'Show Crema App details' }));
    expect(isInFront(card('Crema App'))).toBe(true);
});
