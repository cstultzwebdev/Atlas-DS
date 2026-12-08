import { useQuery } from '@tanstack/react-query';
import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router';

import {
  Button,
  Popover,
  Skeleton,
  Slider,
  StateMessage,
  Switch,
  ToggleGroup,
} from '@/components/ui';
import { InfoIcon } from '@/components/ui/icons';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';
import { describeError } from '@/lib/api/errors';

import { rollQueries } from './api';
import { RollPlayer } from './RollPlayer';
import { ROLL_STYLE_LABELS, RollStyleSchema } from './schemas';

const DEFAULT_MOVES = 20;
const randomSeed = () => Math.floor(Math.random() * 2 ** 31);

/**
 * Simulated no-gi rolls from /api/roll (the Roll tab of Train). Seed, style and length live in the URL, so a roll
 * is shareable and replays exactly. Speed and captions are viewing preferences, kept local.
 */
export function Roll() {
  const [params, setParams] = useSearchParams();
  const styleParam = RollStyleSchema.safeParse(params.get('style'));
  const style = styleParam.success ? styleParam.data : 'balanced';
  const movesParam = Number(params.get('moves'));
  const moves =
    Number.isInteger(movesParam) && movesParam >= 8 && movesParam <= 40
      ? movesParam
      : DEFAULT_MOVES;
  const seedParam = Number(params.get('seed'));
  const [fallbackSeed] = useState(randomSeed);
  const seed =
    Number.isInteger(seedParam) && seedParam >= 0 && params.has('seed') ? seedParam : fallbackSeed;

  const [speed, setSpeed] = useState('1');
  const [captions, setCaptions] = useState(true);

  const { data, error, isPending, isError, refetch } = useQuery(
    rollQueries.roll({ seed, style, moves }),
  );

  const set = useCallback(
    (changes: Record<string, string>) =>
      setParams(
        (prev) => {
          const p = new URLSearchParams(prev);
          p.set('seed', String(seed));
          for (const [k, v] of Object.entries(changes)) p.set(k, v);
          return p;
        },
        { replace: true },
      ),
    [setParams, seed],
  );

  // Dragging the length slider shouldn't build a roll per step: commit it once it settles.
  const [movesDraft, setMovesDraft] = useState(moves);
  const settledMoves = useDebouncedValue(movesDraft, 400);
  useEffect(() => {
    if (settledMoves !== moves) set({ moves: String(settledMoves) });
  }, [settledMoves, moves, set]);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 rounded-lg border border-border bg-surface p-4 sm:flex-row sm:flex-wrap sm:items-end">
        <ToggleGroup
          label="Style"
          value={style}
          onValueChange={(v) => set({ style: v })}
          items={RollStyleSchema.options.map((s) => ({ value: s, label: ROLL_STYLE_LABELS[s] }))}
          className="flex-wrap"
        />
        <Slider
          label="Moves"
          min={8}
          max={40}
          step={2}
          value={movesDraft}
          onValueChange={setMovesDraft}
          className="sm:w-40"
        />
        <ToggleGroup
          label="Speed"
          value={speed}
          onValueChange={setSpeed}
          items={[
            { value: '0.5', label: '½×' },
            { value: '1', label: '1×' },
            { value: '2', label: '2×' },
          ]}
        />
        <Switch label="Captions" checked={captions} onCheckedChange={setCaptions} />
        <div className="flex items-center gap-2 sm:ml-auto">
          <Popover
            title="How rolls are made"
            trigger={
              <Button variant="ghost" size="icon" aria-label="How rolls are made">
                <InfoIcon className="size-5" />
              </Button>
            }
            side="bottom"
          >
            <div className="mt-2 flex flex-col gap-2 type-body-sm text-fg-muted">
              <p>
                Every move is a real GrappleMap transition out of the current position. The roll
                never undoes its last move, doesn’t circle back, and never walks into a dead end.
              </p>
              <p>
                Whoever just moved tends to keep the initiative. As time runs down the roll leans
                towards positions closer to a finish, and it ends when a submission locks in.
              </p>
            </div>
          </Popover>
          <Button onClick={() => set({ seed: String(randomSeed()) })}>New roll</Button>
        </div>
      </div>

      {isPending ? (
        <Skeleton className="h-[28rem]" aria-label="Loading roll" />
      ) : isError ? (
        <StateMessage
          tone="danger"
          title="Couldn’t build a roll"
          description={describeError(error)}
          action={<Button onClick={() => refetch()}>Try again</Button>}
        />
      ) : (
        <RollPlayer key={data.id} roll={data} speed={Number(speed)} captions={captions} />
      )}
    </div>
  );
}
