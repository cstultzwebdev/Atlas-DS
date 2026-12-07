import { useCallback, useEffect, useState } from 'react';

export const INTRO_SEEN_KEY = 'atlas:intro-seen';

/**
 * The cover's statue photo. It's the page's largest paint, so AppShell preloads it as soon as
 * a load will show the intro. Lives here (not in IntroScreen) so that preload doesn't pull in
 * the lazy intro chunk. WebP, ~80 KB (the JPEG was 144 KB).
 */
export const INTRO_ART_SRC = '/intro/farnese-atlas.webp';

/** Exit fade length; keep in sync with the `duration-*` class on the intro overlay. */
export const INTRO_EXIT_MS = 300;

interface IntroGateInput {
  pathname: string;
  search: string;
  /** null when storage is unavailable (private mode, blocked cookies). */
  storage: Pick<Storage, 'getItem'> | null;
}

/**
 * Show the intro on the site root, once per browser session.
 * Deep links (/case-study, /explore/…) go straight in. `/?intro` forces it, for demos.
 */
export function shouldShowIntro({ pathname, search, storage }: IntroGateInput): boolean {
  if (pathname !== '/') return false;
  if (new URLSearchParams(search).has('intro')) return true;
  try {
    return storage?.getItem(INTRO_SEEN_KEY) !== '1';
  } catch {
    return true;
  }
}

function sessionStore(): Storage | null {
  try {
    return window.sessionStorage;
  } catch {
    return null;
  }
}

/** Will this page load open on the intro? (Same rule as the gate, for the current URL.) */
export function introShowsOnThisLoad(): boolean {
  if (typeof window === 'undefined') return false;
  const { pathname, search } = window.location;
  return shouldShowIntro({ pathname, search, storage: sessionStore() });
}

export type IntroPhase = 'shown' | 'leaving' | 'gone';

/**
 * Intro lifecycle. Decided once, on first render, from the URL the visitor landed on,
 * so navigating back to "/" later in the session never re-opens it by itself; `open()` does.
 */
export function useIntroGate(location: { pathname: string; search: string }) {
  const [phase, setPhase] = useState<IntroPhase>(() =>
    shouldShowIntro({ ...location, storage: sessionStore() }) ? 'shown' : 'gone',
  );
  /** True when opened on demand (the logo), so it fades in; on first load it's simply there. */
  const [reopened, setReopened] = useState(false);

  const dismiss = useCallback(() => {
    try {
      sessionStore()?.setItem(INTRO_SEEN_KEY, '1');
    } catch {
      // Storage blocked: the intro simply shows again next visit.
    }
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setPhase(reduce ? 'gone' : 'leaving');
  }, []);

  useEffect(() => {
    if (phase !== 'leaving') return;
    const id = window.setTimeout(() => setPhase('gone'), INTRO_EXIT_MS);
    return () => window.clearTimeout(id);
  }, [phase]);

  // Lock page scroll behind the overlay.
  useEffect(() => {
    if (phase === 'gone') return;
    const root = document.documentElement;
    const previous = root.style.overflow;
    root.style.overflow = 'hidden';
    return () => {
      root.style.overflow = previous;
    };
  }, [phase]);

  /** Show the intro again (the header logo). Doesn't touch the session flag. */
  const open = useCallback(() => {
    setReopened(true);
    setPhase('shown');
  }, []);

  return { phase, dismiss, open, reopened };
}
