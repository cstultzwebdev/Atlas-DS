import { useEffect, useRef, useState } from 'react';

/**
 * Time in recorded frames (fractional), advanced with requestAnimationFrame while playing.
 * Stops at the end; pressing play at the end starts over. `onEnd` fires when it reaches the end.
 */
export function usePlayback(
  last: number,
  {
    secondsPerFrame,
    autoPlay,
    onEnd,
  }: { secondsPerFrame: number; autoPlay: boolean; onEnd?: () => void },
) {
  const [t, setT] = useState(0);
  const [playing, setPlaying] = useState(autoPlay);
  const tRef = useRef(0);
  const onEndRef = useRef(onEnd);
  useEffect(() => {
    onEndRef.current = onEnd;
  }, [onEnd]);

  const seek = (next: number) => {
    tRef.current = Math.min(Math.max(next, 0), last);
    setT(tRef.current);
  };

  useEffect(() => {
    if (!playing) return;
    if (tRef.current >= last) {
      tRef.current = 0;
      setT(0);
    }
    let raf = 0;
    let prev = performance.now();
    const tick = (now: number) => {
      const next = tRef.current + (now - prev) / 1000 / secondsPerFrame;
      prev = now;
      if (next >= last) {
        tRef.current = last;
        setT(last);
        setPlaying(false);
        onEndRef.current?.();
        return;
      }
      tRef.current = next;
      setT(next);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, last, secondsPerFrame]);

  return { t, playing, setPlaying, seek };
}

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
