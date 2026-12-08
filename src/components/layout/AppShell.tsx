import { lazy, Suspense, useEffect, useRef } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router';

import { Button, Logo, ThemeToggle } from '@/components/ui';
import { PaletteIcon } from '@/components/ui/icons';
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

export function AppShell() {
  const location = useLocation();
  const intro = useIntroGate(location);
  const mainRef = useRef<HTMLElement>(null);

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
          <div className="mx-auto flex h-16 max-w-6xl items-center gap-6 px-4 sm:px-6">
            <NavLink
              to="/"
              onClick={intro.open}
              title="Show the Atlas intro"
              className="flex items-center gap-2 type-heading-md"
            >
              <Logo className="size-7" />
              Atlas
            </NavLink>

            <nav aria-label="Primary" className="flex-1">
              <ul className="flex items-center gap-1">
                {NAV.map((item) => (
                  <li key={item.to}>
                    <NavLink
                      to={item.to}
                      end={item.end}
                      className={({ isActive }) =>
                        cn(
                          'rounded-md px-3 py-2 type-label text-fg-muted transition-colors hover:text-fg',
                          isActive && 'bg-surface-sunken text-fg',
                        )
                      }
                    >
                      {item.label}
                    </NavLink>
                  </li>
                ))}
              </ul>
            </nav>

            <div className="flex items-center gap-1">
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
            </div>
          </div>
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
