import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { beforeEach, describe, expect, it } from 'vitest';

import { INTRO_SEEN_KEY } from '@/features/intro/introGate';

import { AppShell } from './AppShell';

/** The shell with a few stand-in pages, at `path`. */
function renderShell(path: string) {
  const router = createMemoryRouter(
    [
      {
        path: '/',
        element: <AppShell />,
        children: [
          { index: true, element: <h1>Home page</h1> },
          { path: 'explore', element: <h1>Explore page</h1> },
        ],
      },
    ],
    { initialEntries: [path] },
  );
  return render(<RouterProvider router={router} />);
}

const introTitle = () => screen.queryByRole('heading', { name: 'Atlas Design System' });
/** The intro is lazy-loaded, so wait for its chunk. */
const findIntroTitle = () => screen.findByRole('heading', { name: 'Atlas Design System' });
const markIntroSeen = () => sessionStorage.setItem(INTRO_SEEN_KEY, '1');

beforeEach(() => sessionStorage.clear());

describe('AppShell', () => {
  it('renders the page inside the shell: skip link, primary nav, main and footer', () => {
    markIntroSeen();
    renderShell('/explore');

    expect(screen.getByRole('heading', { name: 'Explore page' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Skip to content' })).toHaveAttribute('href', '#main');
    const nav = screen.getByRole('navigation', { name: 'Primary' });
    expect(within(nav).getAllByRole('link')).toHaveLength(6);
    expect(screen.getByRole('main')).toHaveAttribute('id', 'main');
    expect(screen.getByRole('link', { name: 'Storybook' })).toBeInTheDocument();
  });

  it('marks the current section in the nav', () => {
    markIntroSeen();
    renderShell('/explore');

    const nav = screen.getByRole('navigation', { name: 'Primary' });
    expect(within(nav).getByRole('link', { name: 'Explore' })).toHaveAttribute(
      'aria-current',
      'page',
    );
    // Home uses `end`, so it is not "current" on /explore.
    expect(within(nav).getByRole('link', { name: 'Home' })).not.toHaveAttribute('aria-current');
  });

  it('shows the intro on a first visit to /, with the app inert behind it', async () => {
    renderShell('/');

    expect(await findIntroTitle()).toBeInTheDocument();
    expect(screen.getByText('Home page').closest('[inert]')).not.toBeNull();
  });

  it('skips the intro on deep links', () => {
    renderShell('/explore');

    expect(introTitle()).toBeNull();
    expect(screen.getByText('Explore page').closest('[inert]')).toBeNull();
  });

  it('"Enter the app" closes the intro, remembers it, and moves focus to the page', async () => {
    const user = userEvent.setup();
    renderShell('/');

    await user.click(await screen.findByRole('button', { name: 'Enter the app' }));

    await waitFor(() => expect(introTitle()).toBeNull());
    expect(sessionStorage.getItem(INTRO_SEEN_KEY)).toBe('1');
    expect(screen.getByRole('main')).toHaveFocus();
    expect(screen.getByText('Home page').closest('[inert]')).toBeNull();
  });

  it('the logo reopens the intro', async () => {
    markIntroSeen();
    const user = userEvent.setup();
    renderShell('/explore');
    expect(introTitle()).toBeNull();

    await user.click(screen.getByRole('link', { name: 'Atlas' }));

    expect(await findIntroTitle()).toBeInTheDocument();
  });

  it('on phones, the menu button opens the nav and a link closes it', async () => {
    markIntroSeen();
    const user = userEvent.setup();
    renderShell('/');
    const button = screen.getByRole('button', { name: 'Open menu' });
    expect(button).toHaveAttribute('aria-expanded', 'false');

    await user.click(button);
    expect(button).toHaveAttribute('aria-expanded', 'true');
    expect(button).toHaveAccessibleName('Close menu');
    // jsdom ignores the md: breakpoint, so both navs are present here; the panel's is the last.
    const panelNav = screen.getAllByRole('navigation', { name: 'Primary' }).at(-1)!;
    expect(within(panelNav).getAllByRole('link')).toHaveLength(6);

    await user.click(within(panelNav).getByRole('link', { name: 'Explore' }));
    expect(screen.getByRole('heading', { name: 'Explore page' })).toBeInTheDocument();
    expect(button).toHaveAttribute('aria-expanded', 'false');
  });

  it('Escape closes the menu and returns focus to its button', async () => {
    markIntroSeen();
    const user = userEvent.setup();
    renderShell('/');
    const button = screen.getByRole('button', { name: 'Open menu' });
    await user.click(button);
    const panelNav = screen.getAllByRole('navigation', { name: 'Primary' }).at(-1)!;
    within(panelNav).getByRole('link', { name: 'Quiz' }).focus();

    await user.keyboard('{Escape}');

    expect(button).toHaveAttribute('aria-expanded', 'false');
    expect(button).toHaveFocus();
  });
});
