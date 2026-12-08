import { useEffect, useMemo, useRef, useState } from 'react';

import { Button, Slider } from '@/components/ui';
import { PauseIcon, PlayIcon, RotateCcwIcon } from '@/components/ui/icons';

import { cameraFor, fitViewBox, MARKER_ROOM, poseAt, project } from './pose';
import { actorTones } from './schemas';
import { StickFigure } from './StickFigure';

/** Seconds per recorded step; GrappleMap transitions have 2–22 frames. */
const STEP_SECONDS = 0.55;

export interface TransitionPlayerProps {
  frames: readonly (readonly number[])[];
  /** Accessible name for the drawing, e.g. the move's name. */
  label: string;
  /** Which end of the move should match the position on screen (keeps the camera steady). */
  anchor?: 'start' | 'end';
  /** Start playing on mount (ignored when the user prefers reduced motion). */
  autoPlay?: boolean;
  /** Who makes the move: drawn in `primary`, the other grappler in `fg-muted`. */
  actor?: 0 | 1 | null;
}

function prefersReducedMotion() {
  return (
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

/**
 * Plays a GrappleMap transition: frames are interpolated, the camera stays fixed on the anchored
 * end, and the frame never jumps. Play/pause plus a scrubber; reduced motion means no autoplay.
 */
export function TransitionPlayer({
  frames,
  label,
  anchor = 'start',
  autoPlay = true,
  actor,
}: TransitionPlayerProps) {
  const last = frames.length - 1;
  const [t, setT] = useState(anchor === 'start' ? 0 : last);
  const [playing, setPlaying] = useState(() => autoPlay && !prefersReducedMotion());
  const tRef = useRef(t);
  useEffect(() => {
    tRef.current = t;
  }, [t]);

  const camera = useMemo(
    () => cameraFor(frames[anchor === 'start' ? 0 : last]!),
    [frames, anchor, last],
  );
  const viewBox = useMemo(
    () =>
      fitViewBox(
        frames.map((f) => project(f, camera)),
        4 / 3,
        0.12,
        MARKER_ROOM,
      ),
    [frames, camera],
  );
  const pose = useMemo(() => poseAt(frames, t), [frames, t]);

  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    let prev = performance.now();
    // Restart from the beginning when play is pressed at the end.
    if (tRef.current >= last) {
      tRef.current = 0;
      setT(0);
    }
    const tick = (now: number) => {
      const dt = (now - prev) / 1000;
      prev = now;
      const next = tRef.current + dt / STEP_SECONDS;
      tRef.current = next;
      if (next >= last) {
        setT(last);
        setPlaying(false);
        return;
      }
      setT(next);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, last]);

  const atEnd = t >= last && !playing;

  return (
    <div className="flex flex-col gap-3">
      <StickFigure
        pose={pose}
        camera={camera}
        viewBox={viewBox}
        label={label}
        tones={actorTones(actor)}
        className="aspect-[4/3] w-full rounded-lg bg-surface"
      />
      <div className="flex items-end gap-3">
        <Button
          variant="secondary"
          size="icon"
          aria-label={playing ? 'Pause' : atEnd ? 'Replay' : 'Play'}
          onClick={() => setPlaying((p) => !p)}
        >
          {playing ? (
            <PauseIcon className="size-5" />
          ) : atEnd ? (
            <RotateCcwIcon className="size-5" />
          ) : (
            <PlayIcon className="size-5" />
          )}
        </Button>
        <Slider
          label="Progress"
          min={0}
          max={100}
          step={0.5}
          value={(t / last) * 100}
          onValueChange={(v) => {
            setPlaying(false);
            setT((v / 100) * last);
          }}
          format={{ style: 'unit', unit: 'percent', maximumFractionDigits: 0 }}
          className="flex-1"
        />
      </div>
    </div>
  );
}
