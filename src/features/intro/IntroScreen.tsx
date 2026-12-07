import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';

import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui';
import { cn } from '@/lib/cn';
import { storybookUrl } from '@/lib/env';

import { INTRO_ART_SRC } from './introGate';
import { SwirlBackground } from './SwirlBackground';

/** Self-hosted copy of the photo on the Figma Cover (layer 18:3). */
export { INTRO_ART_SRC };

const PIPELINE = ['Figma variables', 'tokens/*.json', 'Tailwind v4 @theme', 'React', 'Storybook'];

/**
 * Covers the whole card: one tab stop, whole card clickable (same pattern as EntryCard).
 * `cursor-pointer` because Tailwind v4's preflight gives <button> the default cursor; links get the hand already.
 */
const cardLink =
  'cursor-pointer text-left after:absolute after:inset-0 after:rounded-lg focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-ring';

export interface IntroScreenProps {
  /** Called by every way in (cards, Escape). Mark the intro as seen and fade it out. */
  onEnter: () => void;
  /** True while fading out. */
  leaving?: boolean;
  /** Fade in on mount (when reopened from the header logo). */
  entering?: boolean;
}

/**
 * Site intro, built from the Figma Cover frame (node 2:152): the animated "Atlas Swirl" shader,
 * the Farnese Atlas photo faded in from the right, and the Atlas mark, title and pipeline.
 * Always dark, like the Cover: it sets `data-theme="dark"` on itself.
 */
export function IntroScreen({ onEnter, leaving = false, entering = false }: IntroScreenProps) {
  const [artFailed, setArtFailed] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);

  // The page behind is inert, so move focus in here (screen readers announce the title).
  useEffect(() => {
    sectionRef.current?.focus({ preventScroll: true });
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onEnter();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onEnter]);

  return (
    <div
      data-theme="dark"
      className={cn(
        'fixed inset-0 isolate z-50 bg-bg text-fg transition-opacity duration-300 ease-out motion-reduce:transition-none',
        // @starting-style: fades in from 0 when inserted, same 300ms curve as the exit.
        entering && 'starting:opacity-0',
        leaving && 'pointer-events-none opacity-0',
      )}
    >
      {/* Backgrounds stay put; only the content layer scrolls (short screens). */}
      <SwirlBackground className="absolute inset-0" />
      {!artFailed && (
        <img
          src={INTRO_ART_SRC}
          fetchPriority="high"
          alt=""
          onError={() => setArtFailed(true)}
          className="absolute inset-y-0 right-0 h-full w-full [mask-image:linear-gradient(to_right,transparent,black_55%)] object-cover opacity-25 mix-blend-luminosity md:w-1/2 md:opacity-45"
        />
      )}
      <div
        aria-hidden="true"
        className="absolute inset-y-0 right-0 w-full bg-linear-to-b from-transparent from-75% to-bg/85 md:w-1/2"
      />

      <div className="absolute inset-0 overflow-y-auto">
        <section
          ref={sectionRef}
          tabIndex={-1}
          aria-labelledby="intro-title"
          className="mx-auto flex min-h-full max-w-360 flex-col gap-6 px-6 pt-20 pb-10 outline-none sm:px-12 md:px-30 md:pt-40"
        >
          <p className="flex items-center gap-3 type-caption text-fg-muted">
            <span aria-hidden="true" className="size-5 rounded-full bg-primary" />
            ATLAS · v0.1
          </p>

          <h1 id="intro-title" className="type-display-lg text-balance">
            Atlas Design System
          </h1>

          <p className="max-w-190 type-body-lg text-pretty text-fg-muted">
            Token-driven foundations and components for the Atlas app. Figma variables mirror
            tokens/*.json, which generate the Tailwind v4 theme used by the React components in
            Storybook.
          </p>

          <p className="flex flex-wrap items-center gap-x-3 gap-y-1 type-code text-accent-subtle-fg">
            {PIPELINE.map((step, i) => (
              <span key={step} className="flex items-center gap-3">
                {i > 0 && <span aria-hidden="true">→</span>}
                {step}
              </span>
            ))}
          </p>

          <ul className="grid max-w-265 gap-4 sm:grid-cols-3">
            <li>
              <Card interactive className="h-full">
                <CardHeader>
                  <CardTitle as="h2">
                    <button type="button" onClick={onEnter} className={cardLink}>
                      Enter the app
                    </button>
                  </CardTitle>
                  <CardDescription>
                    Explore, Quiz and Train, built entirely from the design system.
                  </CardDescription>
                </CardHeader>
              </Card>
            </li>
            <li>
              <Card interactive className="h-full">
                <CardHeader>
                  <CardTitle as="h2">
                    <Link to="/case-study" onClick={onEnter} className={cardLink}>
                      Case study
                    </Link>
                  </CardTitle>
                  <CardDescription>
                    How Figma, tokens, AI and code were wired together, and where I overrode the AI.
                  </CardDescription>
                </CardHeader>
              </Card>
            </li>
            <li>
              <Card interactive className="h-full">
                <CardHeader>
                  <CardTitle as="h2">
                    <a href={storybookUrl} onClick={onEnter} className={cardLink}>
                      Storybook
                    </a>
                  </CardTitle>
                  <CardDescription>
                    Every component, state and token, with interaction and accessibility tests.
                  </CardDescription>
                </CardHeader>
              </Card>
            </li>
          </ul>

          <p className="mt-auto max-w-105 self-end pt-10 text-right type-caption text-fg-muted">
            Farnese Atlas · Roman marble, 2nd c. AD · Museo Archeologico Nazionale, Naples. Photo:
            Lalupa,{' '}
            <a
              href="https://creativecommons.org/licenses/by-sa/4.0/"
              className="underline underline-offset-2 hover:text-fg"
            >
              CC BY-SA 4.0
            </a>
            , via{' '}
            <a
              href="https://commons.wikimedia.org/wiki/File:MAN_Atlante_fronte_1040572.JPG"
              className="underline underline-offset-2 hover:text-fg"
            >
              Wikimedia Commons
            </a>
            .
          </p>
        </section>
      </div>
    </div>
  );
}
