import { useEffect, useMemo, useRef } from 'react';
import { Link } from 'react-router';

import { Badge, Button, Card, CardContent, Slider } from '@/components/ui';
import { CheckCircleIcon, PauseIcon, PlayIcon, RotateCcwIcon } from '@/components/ui/icons';
import { StickFigure } from '@/features/positions';
import { poseAt } from '@/features/positions/pose';
import { actorTones, displayName, moveName } from '@/features/positions/schemas';
import { cn } from '@/lib/cn';

import { cameraAt, followCameras, followViewBoxes, viewBoxAt } from './followCamera';
import { BODY_PART_LABELS, MOVE_KIND_BADGES, PLAYER_NAMES, type Sequence } from './schemas';
import { prefersReducedMotion, usePlayback } from './usePlayback';

const SECONDS_PER_FRAME = 0.6;

const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

/** "A" / "B" chip for who made a move (colours follow the move, not the person). */
function PlayerDot({ player, compact }: { player: 0 | 1 | null; compact?: boolean }) {
  if (player === null)
    return <span aria-hidden="true" className={cn('shrink-0', compact ? 'w-0' : 'w-5')} />;
  return (
    <span
      className={cn(
        'grid shrink-0 place-items-center rounded-full bg-surface-sunken text-fg-muted',
        compact ? 'size-4 text-[0.625rem] leading-none font-medium' : 'size-5 type-caption',
      )}
      title={PLAYER_NAMES[player]}
    >
      <span aria-hidden="true">{PLAYER_NAMES[player].slice(-1)}</span>
      <span className="sr-only">{PLAYER_NAMES[player]}:</span>
    </span>
  );
}

/**
 * Plays a whole roll (or a path finder route) as one animation with a camera that follows the
 * grapplers, a scrubber and a play-by-play you can click to jump to any move. When a roll ends
 * in a tap, the result floats over the bottom of the animation.
 */
export function RollPlayer({
  roll,
  speed,
  captions,
  noun = 'roll',
}: {
  roll: Sequence;
  speed: number;
  captions: boolean;
  /** What is playing, for labels: a simulated roll or a route. */
  noun?: 'roll' | 'route';
}) {
  const last = roll.frames.length - 1;
  const secondsPerFrame = SECONDS_PER_FRAME / speed;
  const result = roll.result;

  const { t, playing, setPlaying, seek } = usePlayback(last, {
    secondsPerFrame,
    autoPlay: !prefersReducedMotion(),
  });

  const cams = useMemo(() => followCameras(roll.frames), [roll.frames]);
  const boxes = useMemo(() => followViewBoxes(roll.frames, cams), [roll.frames, cams]);
  const pose = useMemo(() => poseAt(roll.frames, t), [roll.frames, t]);
  const camera = useMemo(() => cameraAt(cams, t), [cams, t]);
  const viewBox = useMemo(() => viewBoxAt(boxes, t), [boxes, t]);

  const currentIndex = roll.steps.findIndex((s) => t >= s.frameStart && t < s.frameEnd);
  const current = currentIndex >= 0 ? currentIndex : roll.steps.length - 1;
  const step = roll.steps[current]!;
  const atEnd = t >= last && !playing;

  // Keep the current move in view in the play-by-play (without moving the page).
  const listRef = useRef<HTMLOListElement>(null);
  useEffect(() => {
    const list = listRef.current;
    const item = list?.querySelector<HTMLElement>('[aria-current="step"]');
    if (list && item)
      list.scrollTo({ top: item.offsetTop - list.clientHeight / 2, behavior: 'smooth' });
  }, [current]);

  const badge = MOVE_KIND_BADGES[step.kind];

  // Colours follow the action: whoever makes the current move is `primary`, the grappler it is
  // done to is grey. Moves with no known actor (standing exchanges) keep the last colours.
  const actor =
    roll.steps
      .slice(0, current + 1)
      .reverse()
      .find((s) => s.actor !== null)?.actor ?? null;
  // The finish: at the tap the winner turns green, the other grappler grey, and the submitted
  // body part lights up red.
  const finished = t >= last && result.kind === 'tap' && result.winner !== null;
  const tones: [string, string] | undefined = finished
    ? result.winner === 0
      ? ['text-success', 'text-fg-muted']
      : ['text-fg-muted', 'text-success']
    : actorTones(actor);
  const highlight =
    finished && result.target
      ? {
          player: result.target.player,
          joints: result.target.joints,
          className: 'text-danger animate-pulse',
        }
      : undefined;
  const finishText =
    result.kind === 'tap'
      ? `Tap! ${result.winner === null ? 'Finished' : `${PLAYER_NAMES[result.winner]} wins`} by ${displayName(result.submission.name)}${
          result.target
            ? ` (${PLAYER_NAMES[result.target.player]}’s ${BODY_PART_LABELS[result.target.part]})`
            : ''
        }.`
      : result.kind === 'arrived'
        ? `Made it to ${displayName(result.position.name)} in ${roll.steps.length} ${roll.steps.length === 1 ? 'move' : 'moves'}.`
        : 'Time. No finish this round.';

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
      <Card className="self-start lg:sticky lg:top-24">
        <CardContent className="flex flex-col gap-3 pt-5">
          <div className="relative">
            <StickFigure
              pose={pose}
              camera={camera}
              viewBox={viewBox}
              label={
                finished
                  ? finishText
                  : `${noun === 'roll' ? 'Simulated roll' : 'Route'}, now: ${moveName(step.move.name)}`
              }
              tones={tones}
              highlight={highlight}
              className="aspect-[4/3] w-full rounded-lg bg-surface"
            />
            {finished ? (
              // The finish floats over the bottom of the animation, clear of the grapplers and
              // the lit-up submission, and stays while the roll rests on its last frame.
              <div className="pointer-events-none absolute inset-x-2 bottom-2 flex justify-center">
                <div className="flex max-w-full items-center gap-2.5 rounded-lg border border-border bg-surface-raised/95 px-3 py-2 shadow-md transition-[opacity,translate] duration-300 starting:translate-y-2 starting:opacity-0">
                  <CheckCircleIcon className="size-5 shrink-0 text-success" />
                  <p className="min-w-0 type-body-sm text-fg-muted">
                    <span className="type-label text-fg">Tap!</span>{' '}
                    {result.winner === null ? 'Finished' : `${PLAYER_NAMES[result.winner]} wins`} by{' '}
                    {displayName(result.submission.name)}
                  </p>
                </div>
              </div>
            ) : (
              captions && (
                <div className="pointer-events-none absolute bottom-2 left-2 flex max-w-[calc(100%-1rem)] items-center gap-1.5 rounded-md bg-surface-raised/90 px-2 py-1 shadow-sm">
                  <PlayerDot player={step.actor} compact />
                  <span className="truncate type-caption text-fg">
                    {step.kind === 'tap' ? 'Tap!' : moveName(step.move.name)}
                  </span>
                  {badge && (
                    <Badge tone={badge.tone} className="ml-auto shrink-0">
                      {badge.label}
                    </Badge>
                  )}
                </div>
              )
            )}
          </div>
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
              label={noun === 'roll' ? 'Roll time' : 'Route time'}
              min={0}
              max={Math.round(last * secondsPerFrame * 10) / 10}
              step={0.1}
              value={t * secondsPerFrame}
              onValueChange={(v) => {
                setPlaying(false);
                seek(v / secondsPerFrame);
              }}
              format={{
                style: 'unit',
                unit: 'second',
                unitDisplay: 'narrow',
                maximumFractionDigits: 0,
              }}
              className="flex-1"
            />
          </div>
          <div className="flex flex-wrap gap-x-4 gap-y-1 type-caption text-fg-muted">
            <span className="flex items-center gap-1.5">
              <span aria-hidden="true" className="size-2.5 rounded-full bg-primary" />
              Making the move
            </span>
            <span className="flex items-center gap-1.5">
              <span aria-hidden="true" className="size-2.5 rounded-full bg-fg-muted" />
              On the receiving end
            </span>
            {finished && (
              <span className="flex items-center gap-1.5">
                <span aria-hidden="true" className="size-2.5 rounded-full bg-success" />
                Winner
              </span>
            )}
          </div>
        </CardContent>
      </Card>

      <section aria-labelledby="pbp-heading" className="flex flex-col gap-3">
        <h2 id="pbp-heading" className="type-heading-md">
          Play-by-play
        </h2>
        <ol
          ref={listRef}
          className="flex max-h-[32rem] flex-col divide-y divide-border overflow-y-auto rounded-lg border border-border bg-surface"
        >
          {roll.steps.map((s, i) => {
            const b = MOVE_KIND_BADGES[s.kind];
            const active = i === current;
            return (
              <li
                key={`${s.move.id}-${i}`}
                aria-current={active ? 'step' : undefined}
                className={cn(active && 'bg-accent-subtle')}
              >
                <button
                  type="button"
                  onClick={() => seek(s.frameStart)}
                  className="flex w-full items-center gap-3 p-3 text-left focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
                >
                  <span className="w-9 shrink-0 type-caption text-fg-muted tabular-nums">
                    {clock(s.frameStart * secondsPerFrame)}
                  </span>
                  <PlayerDot player={s.actor} />
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="truncate type-label text-fg">
                      {s.kind === 'tap' ? 'Tap' : moveName(s.move.name)}
                    </span>
                    <span className="truncate type-caption text-fg-muted">
                      {s.kind === 'tap'
                        ? displayName(s.from.name)
                        : `to ${displayName(s.to.name, 'a transitional position')}`}
                    </span>
                  </span>
                  {b && (
                    <Badge tone={b.tone} className="shrink-0">
                      {b.label}
                    </Badge>
                  )}
                </button>
              </li>
            );
          })}
        </ol>
        <p className="type-body-sm text-fg-muted" aria-live="polite">
          {atEnd && finishText}{' '}
          {atEnd && (
            <Link
              to={`/explore/${step.to.id}`}
              className="underline underline-offset-2 hover:text-fg"
            >
              See the final position
            </Link>
          )}
        </p>
      </section>
    </div>
  );
}
