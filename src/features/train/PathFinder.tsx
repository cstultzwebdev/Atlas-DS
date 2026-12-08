import { useQuery } from '@tanstack/react-query';
import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router';

import {
  Button,
  Chip,
  Combobox,
  Popover,
  Skeleton,
  StateMessage,
  Switch,
  ToggleGroup,
  type ComboboxItem,
} from '@/components/ui';
import { ArrowLeftRightIcon, InfoIcon, RouteIcon } from '@/components/ui/icons';
import { displayName, FAMILY_LABELS } from '@/features/positions/schemas';
import { FAMILIES } from '@/features/positions/server/grapplemap';
import { describeError } from '@/lib/api/errors';

import { pathQueries } from './api';
import { RollPlayer } from './RollPlayer';
import {
  PATH_GOAL_LABELS,
  PathGoalSchema,
  type PathResult,
  type PathTarget,
  type Place,
  type Sequence,
} from './schemas';

/** Questions people actually ask, as one-click starting points. */
const PRESETS = [
  { label: 'Escape mount', from: 'mount', to: 'goal:guard' },
  { label: 'Feet to the back', from: 'staredown', to: 'goal:back' },
  { label: 'Feet to a finish', from: 'staredown', to: 'goal:submissions' },
  { label: 'Half guard to the back', from: 'half-guard-shell', to: 'goal:back' },
  { label: 'Closed guard to mount', from: 'closed-guard-w-head-arm-vs-neck-frame', to: 'mount' },
] as const;

const GOAL_PREFIX = 'goal:';

/** `goal:back` → a family goal, anything else → a position id. */
function parseTarget(value: string): PathTarget {
  if (value.startsWith(GOAL_PREFIX)) {
    const goal = PathGoalSchema.safeParse(value.slice(GOAL_PREFIX.length));
    if (goal.success) return { goal: goal.data };
  }
  return { to: value };
}

const targetLabel = (target: PathResult['target']) =>
  target.kind === 'goal' ? PATH_GOAL_LABELS[target.goal].toLowerCase() : displayName(target.name);

const moves = (n: number) => `${n} ${n === 1 ? 'move' : 'moves'}`;

/** Places grouped by family (in the families' usual order), then by name. */
function placeItems(places: Place[]): ComboboxItem[] {
  return [...places]
    .sort(
      (a, b) =>
        FAMILIES.indexOf(a.family) - FAMILIES.indexOf(b.family) || a.name.localeCompare(b.name),
    )
    .map((p) => ({ value: p.id, label: displayName(p.name), group: FAMILY_LABELS[p.family] }));
}

/**
 * Train's path finder: the fewest moves from one position to another, or to anywhere in a family
 * ("any guard" to escape a pin), through the GrappleMap graph. Start, goal and route live in the
 * URL so a route is shareable; each route plays as one continuous animation.
 */
export function PathFinder() {
  const [params, setParams] = useSearchParams();
  const from = params.get('from') ?? PRESETS[0].from;
  const to = params.get('to') ?? PRESETS[0].to;
  const routeParam = Number(params.get('route') ?? 1);

  const [speed, setSpeed] = useState('1');
  const [captions, setCaptions] = useState(true);

  const set = (changes: Record<string, string | null>) =>
    setParams(
      (prev) => {
        const p = new URLSearchParams(prev);
        p.set('from', from);
        p.set('to', to);
        p.delete('route');
        for (const [k, v] of Object.entries(changes)) {
          if (v === null) p.delete(k);
          else p.set(k, v);
        }
        return p;
      },
      { replace: true },
    );

  const places = useQuery(pathQueries.places());
  const fromItems = useMemo(() => placeItems(places.data ?? []), [places.data]);
  const toItems = useMemo(
    () => [
      ...PathGoalSchema.options.map((g) => ({
        value: `${GOAL_PREFIX}${g}`,
        label: PATH_GOAL_LABELS[g],
        group: 'Anywhere in a family',
      })),
      ...fromItems,
    ],
    [fromItems],
  );
  const known = useMemo(() => new Set(places.data?.map((p) => p.id)), [places.data]);
  const presets = PRESETS.filter((p) => !places.data || known.has(p.from));

  const target = parseTarget(to);
  const path = useQuery({ ...pathQueries.find(from, target), enabled: Boolean(from && to) });
  const routes = path.data?.routes ?? [];
  const routeIndex =
    Number.isInteger(routeParam) && routeParam >= 1 && routeParam <= routes.length
      ? routeParam - 1
      : 0;
  const route = routes[routeIndex];
  const tied = routes.filter((r) => r.moves === path.data?.distance).length;

  const sequence = useMemo<Sequence | undefined>(
    () =>
      route && {
        id: route.id,
        frames: route.frames,
        steps: route.steps,
        result: { kind: 'arrived', position: route.end },
      },
    [route],
  );

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 rounded-lg border border-border bg-surface p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <Combobox
            label="Start from"
            items={fromItems}
            value={from}
            onValueChange={(v) => v && set({ from: v })}
            placeholder={places.isPending ? 'Loading positions…' : 'Search positions…'}
            disabled={!places.data}
            className="flex-1"
          />
          <Button
            variant="ghost"
            size="icon"
            aria-label="Swap start and goal"
            disabled={'goal' in target}
            onClick={() => set({ from: to, to: from })}
            className="self-center sm:self-end"
          >
            <ArrowLeftRightIcon className="size-5" />
          </Button>
          <Combobox
            label="Get to"
            items={toItems}
            value={to}
            onValueChange={(v) => v && set({ to: v })}
            placeholder="A position, or anywhere in a family…"
            disabled={!places.data}
            className="flex-1"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="type-caption text-fg-muted">Try:</span>
          {presets.map((p) => (
            <Chip
              key={p.label}
              selected={p.from === from && p.to === to}
              onSelectedChange={() => set({ from: p.from, to: p.to })}
            >
              {p.label}
            </Chip>
          ))}
        </div>
        <div className="flex flex-wrap items-end gap-4">
          {routes.length > 1 && (
            <ToggleGroup
              label="Route"
              value={String(routeIndex + 1)}
              onValueChange={(v) => set({ route: v })}
              items={routes.map((r, i) => ({
                value: String(i + 1),
                label: `Route ${i + 1} · ${moves(r.moves)}`,
              }))}
              className="flex-wrap"
            />
          )}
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
          <Popover
            title="How routes are found"
            trigger={
              <Button
                variant="ghost"
                size="icon"
                aria-label="How routes are found"
                className="ml-auto"
              >
                <InfoIcon className="size-5" />
              </Button>
            }
            side="bottom"
          >
            <div className="mt-2 flex flex-col gap-2 type-body-sm text-fg-muted">
              <p>
                A breadth-first search over GrappleMap’s graph finds the fewest moves to your goal.
                There are usually several equally short ways, so it keeps the ones that go through
                named positions with named techniques, and shows up to three that take different
                paths.
              </p>
              <p>
                Routes follow the moves GrappleMap has recorded, for either grappler: the A / B
                chips show who makes each move.
              </p>
            </div>
          </Popover>
        </div>
      </div>

      {places.isError ? (
        <StateMessage
          tone="danger"
          title="Couldn’t load positions"
          description={describeError(places.error)}
          action={<Button onClick={() => places.refetch()}>Try again</Button>}
        />
      ) : path.isPending ? (
        <Skeleton className="h-[28rem]" aria-label="Finding routes" />
      ) : path.isError ? (
        <StateMessage
          tone="danger"
          title="Couldn’t find routes"
          description={describeError(path.error)}
          action={<Button onClick={() => path.refetch()}>Try again</Button>}
        />
      ) : path.data.distance === 0 ? (
        <StateMessage
          icon={<RouteIcon className="size-6" />}
          title="You’re already there"
          description={
            path.data.target.kind === 'goal'
              ? `${displayName(path.data.from.name)} already counts as ${targetLabel(path.data.target)}. Pick another goal.`
              : 'Start and goal are the same position. Pick somewhere else to get to.'
          }
        />
      ) : path.data.distance === null || !sequence ? (
        <StateMessage
          icon={<RouteIcon className="size-6" />}
          title="No route in GrappleMap"
          description={`GrappleMap has no recorded moves leading from ${displayName(path.data.from.name)} to ${targetLabel(path.data.target)}. It maps a lot, not everything: try a nearby position or a family goal.`}
        />
      ) : (
        <>
          <p className="type-body-md text-fg-muted" aria-live="polite">
            <span className="text-fg">
              {displayName(path.data.from.name)} → {displayName(route!.end.name)}
            </span>
            : {moves(route!.moves)}
            {route!.moves === path.data.distance
              ? `, the fewest possible${tied > 1 ? ` (one of ${tied} equally short ways)` : ''}.`
              : ` (the shortest way takes ${moves(path.data.distance)}).`}
          </p>
          <RollPlayer
            key={sequence.id}
            roll={sequence}
            noun="route"
            speed={Number(speed)}
            captions={captions}
          />
        </>
      )}
    </div>
  );
}
