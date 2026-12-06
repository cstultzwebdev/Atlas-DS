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

interface SwirlBackgroundProps {
  className?: string;
}

/**
 * Full-bleed animated swirl behind the intro. Decorative: `aria-hidden`, no focus.
 * - `prefers-reduced-motion: reduce` → one still frame, no animation loop.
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

    const drawStill = () => r.draw(STILL_AT_SECONDS);
    const tick = (now: number) => {
      r.draw(STILL_AT_SECONDS + (now - start) / 1000);
      frame = requestAnimationFrame(tick);
    };
    const play = () => {
      cancelAnimationFrame(frame);
      if (reduceMotion.matches) drawStill();
      else frame = requestAnimationFrame(tick);
    };

    const onResize = () => {
      r.resize(PIXEL_RATIO);
      if (reduceMotion.matches) drawStill();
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
