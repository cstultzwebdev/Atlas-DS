import { Collapsible } from '@base-ui/react/collapsible';
import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router';

import { Button, Logo, ThemeToggle } from '@/components/ui';
import { MenuIcon, PaletteIcon, XIcon } from '@/components/ui/icons';
import { INTRO_ART_SRC, introShowsOnThisLoad, useIntroGate } from '@/features/intro/introGate';
import { cn } from '@/lib/cn';
import { storybookUrl } from '@/lib/env';

/**
 * The four Atlas modules. Rename these when you pick a concept:
 *   Guitar: Fretboard / Keys / Quiz / Ear trainer
 *   BJJ:    Positions / Transitions / Quiz / Drill timer
 */
/**
 * The intro (and its WebGL shader) is its own chunk: deep links and returning visitors never
 * download it. When this load will open on the cover, start fetching it as soon as this
 * module runs, in parallel with the mock API boot, instead of waiting for the first render.
 * The cover title is the page's largest paint, so a late chunk would delay LCP.
 */
const loadIntro = () => import('@/features/intro/IntroScreen');
if (introShowsOnThisLoad()) {
  void loadIntro();
  // The statue photo is the cover's largest paint. Without this it is only discovered once the
  // lazy intro renders; preloading starts it alongside the chunks.
  const preload = document.createElement('link');
  preload.rel = 'preload';
  preload.as = 'image';
  preload.href = INTRO_ART_SRC;
  preload.fetchPriority = 'high';
  document.head.append(preload);
}
const IntroScreen = lazy(() => loadIntro().then((m) => ({ default: m.IntroScreen })));

/** The Theme Studio (color engine + Tailwind palettes) loads after first render, off the critical path. */
const ThemeStudioMenu = lazy(() =>
  import('@/features/theme-studio/ThemeStudioMenu').then((m) => ({ default: m.ThemeStudioMenu })),
);

const NAV = [
  { to: '/', label: 'Home', end: true },
  { to: '/explore', label: 'Explore' },
  { to: '/quiz', label: 'Quiz' },
  { to: '/train', label: 'Train' },
  { to: '/insights', label: 'Insights' },
  { to: '/case-study', label: 'Case study' },
];

function NavItems({ onNavigate, stacked }: { onNavigate?: () => void; stacked?: boolean }) {
  return (
    <ul className={cn('flex gap-1', stacked ? 'flex-col' : 'items-center')}>
      {NAV.map((item) => (
        <li key={item.to}>
          <NavLink
            to={item.to}
            end={item.end}
            onClick={onNavigate}
            className={({ isActive }) =>
              cn(
                'block rounded-md px-3 py-2 type-label whitespace-nowrap text-fg-muted transition-colors hover:text-fg',
                'focus-visible:outline-2 focus-visible:outline-ring',
                // Full-width rows with a 44px target on phones.
                stacked && 'py-3',
                isActive && 'bg-surface-sunken text-fg',
              )
            }
          >
            {item.label}
          </NavLink>
        </li>
      ))}
    </ul>
  );
}

export function AppShell() {
  const location = useLocation();
  const intro = useIntroGate(location);
  const mainRef = useRef<HTMLElement>(null);
  // Phones get the nav behind a menu button (Base UI Collapsible: a disclosure, not an ARIA menu,
  // because these are page links).
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  // Once the intro closes, hand focus to the page instead of leaving it on <body>.
  const introOpen = intro.phase === 'shown';
  const wasOpen = useRef(introOpen);
  useEffect(() => {
    if (wasOpen.current && !introOpen) mainRef.current?.focus({ preventScroll: true });
    wasOpen.current = introOpen;
  }, [introOpen]);

  return (
    <>
      {intro.phase !== 'gone' && (
        // While the chunk loads, a plain dark cover keeps the page from flashing underneath.
        <Suspense fallback={<div data-theme="dark" className="fixed inset-0 z-50 bg-bg" />}>
          <IntroScreen
            onEnter={intro.dismiss}
            leaving={intro.phase === 'leaving'}
            entering={intro.reopened}
          />
        </Suspense>
      )}
      <div className="flex min-h-dvh flex-col" inert={introOpen}>
        <a
          href="#main"
          className="sr-only z-50 rounded-md bg-primary px-3 py-2 text-primary-fg focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
        >
          Skip to content
        </a>

        <header className="sticky top-0 z-40 border-b border-border bg-bg/85 backdrop-blur">
          <Collapsible.Root
            open={menuOpen}
            onOpenChange={setMenuOpen}
            onKeyDown={(e) => {
              if (e.key === 'Escape' && menuOpen) {
                setMenuOpen(false);
                menuButtonRef.current?.focus();
              }
            }}
          >
            <div className="mx-auto flex h-16 max-w-6xl items-center gap-4 px-4 sm:px-6 md:gap-6">
              <NavLink
                to="/"
                onClick={() => {
                  setMenuOpen(false);
                  intro.open();
                }}
                title="Show the Atlas intro"
                className="flex shrink-0 items-center gap-2 type-heading-md"
              >
                <Logo className="size-7" />
                Atlas
              </NavLink>

              {/* Desktop: inline links. Below md the six links don't fit, so they move into the panel. */}
              <nav aria-label="Primary" className="hidden flex-1 md:block">
                <NavItems />
              </nav>

              <div className="ml-auto flex items-center gap-1 md:ml-0">
                <Suspense
                  fallback={
                    <Button variant="ghost" size="icon" aria-label="Customize site colors" disabled>
                      <PaletteIcon className="size-5" />
                    </Button>
                  }
                >
                  <ThemeStudioMenu />
                </Suspense>
                <ThemeToggle />
                <Collapsible.Trigger
                  ref={menuButtonRef}
                  render={
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={menuOpen ? 'Close menu' : 'Open menu'}
                      className="md:hidden"
                    />
                  }
                >
                  {menuOpen ? <XIcon className="size-5" /> : <MenuIcon className="size-5" />}
                </Collapsible.Trigger>
              </div>
            </div>

            <Collapsible.Panel
              className={cn(
                'h-(--collapsible-panel-height) overflow-hidden border-t border-border md:hidden',
                'transition-[height] duration-200 ease-out motion-reduce:transition-none',
                'data-starting-style:h-0',
                'data-ending-style:h-0',
              )}
            >
              <nav aria-label="Primary" className="px-4 py-3 sm:px-6">
                <NavItems stacked onNavigate={() => setMenuOpen(false)} />
              </nav>
            </Collapsible.Panel>
          </Collapsible.Root>
        </header>

        <main
          id="main"
          ref={mainRef}
          tabIndex={-1}
          className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 outline-none sm:px-6"
        >
          <Outlet />
        </main>

        <footer className="border-t border-border py-6 text-center type-caption text-fg-muted">
          Built with React, Tailwind v4 and a token-driven design system ·{' '}
          <a href={storybookUrl} className="underline underline-offset-2 hover:text-fg">
            Storybook
          </a>
        </footer>
      </div>
    </>
  );
}
