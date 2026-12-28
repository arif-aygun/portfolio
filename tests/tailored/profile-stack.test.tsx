// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, expect, test } from 'vitest';
import { ProfileCard } from '@/components/landing/ProfileStack';

afterEach(cleanup);

const sheet = (name: string) => screen.getByRole('group', { name, hidden: true });

test('both sheets are in the stack and only the top one can be used', () => {
    render(<ProfileCard />);
    expect(sheet('About').hasAttribute('inert')).toBe(false);
    expect(sheet('Tech stack').hasAttribute('inert')).toBe(true);
    for (const name of ['GitHub', 'LinkedIn', 'Email']) {
        expect(within(sheet('About')).getByRole('link', { name, hidden: true })).toBeTruthy();
    }
});

test('the arrow sends the top sheet to the back and keeps the keyboard on the arrow', async () => {
    render(<ProfileCard />);
    const next = within(sheet('About')).getByRole('button', { name: 'Next card', hidden: true });
    next.focus();
    fireEvent.click(next);
    await waitFor(() => expect(sheet('Tech stack').hasAttribute('inert')).toBe(false));
    expect(sheet('About').hasAttribute('inert')).toBe(true);
    expect(document.activeElement).toBe(within(sheet('Tech stack')).getByRole('button', { name: 'Next card', hidden: true }));
});
