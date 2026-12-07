import { useEffect, useRef } from 'react';

import { cn } from '@/lib/cn';

import { createSwirlRenderer, readCssColor, type SwirlColors } from './swirl';

/** Token sources for the shader colors (Figma: Base, Tint A, Tint B on the Cover's swirl layer). */
const COLOR_VARS = {
  base: '--ds-color-bg',
  tintA: '--ds-color-primary',
  tintB: '--color-indigo-900',
} as const;

/** The swirl is soft smoke, so 1 CSS px per shader px is plenty (and keeps the grain at Figma's size). */
const PIXEL_RATIO = 1;

/** Where a still frame sits on the shader clock when motion is reduced. */
const STILL_AT_SECONDS = 12;

/**
 * Frame budget. If the first frames average slower than this (under ~20 fps), the device
 * is drawing the shader on the CPU and each frame blocks the main thread, so we freeze on
 * the current frame instead of animating. Lighthouse's emulated phone hit this: 24 s of
 * blocking time before the check existed.
 */
const SLOW_FRAME_MS = 50;
/** The first frames include shader warm-up, even on a GPU, so they don't count. */
const WARMUP_FRAMES = 3;
const SAMPLE_FRAMES = 8;

interface SwirlBackgroundProps {
  className?: string;
}

/**
 * Full-bleed animated swirl behind the intro. Decorative: `aria-hidden`, no focus.
 * - `prefers-reduced-motion: reduce` → one still frame, no animation loop.
 * - Software WebGL, or frames slower than ~20 fps → freezes on a still frame.
 * - Pauses while the tab is hidden.
 * - No WebGL → the canvas stays transparent and the parent's `bg-bg` shows through.
 */
export function SwirlBackground({ className }: SwirlBackgroundProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const read = (v: string) => readCssColor(canvas, v);
    const base = read(COLOR_VARS.base);
    const tintA = read(COLOR_VARS.tintA);
    const tintB = read(COLOR_VARS.tintB);
    if (!base || !tintA || !tintB) return;
    const colors: SwirlColors = { base, tintA, tintB };

    let renderer: ReturnType<typeof createSwirlRenderer> = null;
    try {
      renderer = createSwirlRenderer(canvas, colors);
    } catch (error) {
      console.warn(error);
    }
    if (!renderer) return;
    const r = renderer;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;
    let start = performance.now();
    let pausedAt: number | null = null;

    // Too slow to animate: software WebGL from the start, or measured below.
    let tooSlow = r.software;
    let last = 0;
    let warmed = 0;
    let sampled = 0;
    let sampledMs = 0;
    const still = () => reduceMotion.matches || tooSlow;

    const drawStill = () => r.draw(STILL_AT_SECONDS);
    const tick = (now: number) => {
      r.draw(STILL_AT_SECONDS + (now - start) / 1000);
      if (last && warmed < WARMUP_FRAMES) {
        warmed += 1;
      } else if (last && sampled < SAMPLE_FRAMES) {
        sampledMs += now - last;
        sampled += 1;
        if (sampled === SAMPLE_FRAMES && sampledMs / SAMPLE_FRAMES > SLOW_FRAME_MS) {
          tooSlow = true; // keep the frame we just drew; stop the loop
          return;
        }
      }
      last = now;
      frame = requestAnimationFrame(tick);
    };
    const play = () => {
      cancelAnimationFrame(frame);
      last = 0;
      warmed = 0;
      sampled = 0;
      sampledMs = 0;
      if (still()) drawStill();
      else frame = requestAnimationFrame(tick);
    };

    const onResize = () => {
      r.resize(PIXEL_RATIO);
      if (still()) drawStill();
    };
    const onVisibility = () => {
      if (document.hidden) {
        pausedAt = performance.now();
        cancelAnimationFrame(frame);
      } else {
        if (pausedAt !== null) start += performance.now() - pausedAt;
        pausedAt = null;
        play();
      }
    };

    const observer = new ResizeObserver(onResize);
    observer.observe(canvas);
    r.resize(PIXEL_RATIO);
    play();
    document.addEventListener('visibilitychange', onVisibility);
    reduceMotion.addEventListener('change', play);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      reduceMotion.removeEventListener('change', play);
      r.dispose();
    };
  }, []);

  return <canvas ref={canvasRef} aria-hidden="true" className={cn('block size-full', className)} />;
}
