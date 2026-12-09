import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { Link } from 'react-router';

import { Badge, Button, Card, CardContent, Skeleton, StateMessage } from '@/components/ui';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { ApiError, describeError } from '@/lib/api/errors';
import { cn } from '@/lib/cn';

import { positionsQueries } from './api';
import {
  displayName,
  FAMILY_LABELS,
  FAMILY_TONES,
  moveName,
  tagLabel,
  type PositionDetail as Detail,
  type Transition,
} from './schemas';
import { StickFigure } from './StickFigure';
import { TransitionPlayer } from './TransitionPlayer';

type Selected = { list: 'out' | 'in'; index: number } | null;

function MoveList({
  id,
  title,
  moves,
  list,
  selected,
  onSelect,
}: {
  id: string;
  title: string;
  moves: Transition[];
  list: 'out' | 'in';
  selected: Selected;
  onSelect: (s: Selected) => void;
}) {
  return (
    <section aria-labelledby={id} className="flex flex-col gap-3">
      <h2 id={id} className="type-heading-md">
        {title} <span className="text-fg-muted tabular-nums">{moves.length}</span>
      </h2>
      {moves.length === 0 ? (
        <p className="type-body-sm text-fg-muted">None mapped yet.</p>
      ) : (
        <ul className="flex flex-col divide-y divide-border rounded-lg border border-border bg-surface">
          {moves.map((m, index) => {
            const active = selected?.list === list && selected.index === index;
            const other = list === 'out' ? m.to : m.from;
            return (
              <li
                key={`${m.id}-${m.reversed}`}
                className={cn('flex items-center gap-3 p-3', active && 'bg-accent-subtle')}
              >
                <Button
                  variant={active ? 'primary' : 'secondary'}
                  size="sm"
                  aria-pressed={active}
                  onClick={() => onSelect(active ? null : { list, index })}
                  className="shrink-0"
                >
                  {active ? 'Playing' : 'Play'}
                </Button>
                <div className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate type-label text-fg">
                    {moveName(m.name)}
                    {m.reversed && <span className="text-fg-muted"> (reversed)</span>}
                  </span>
                  <span className="truncate type-body-sm text-fg-muted">
                    {list === 'out' ? 'to ' : 'from '}
                    <Link
                      to={`/explore/${other.id}`}
                      className="underline underline-offset-2 hover:text-fg"
                    >
                      {displayName(other.name)}
                    </Link>
                  </span>
                </div>
                {m.role && (
                  <Badge tone="neutral" className="shrink-0">
                    {m.role === 'top' ? 'Top' : 'Bottom'}
                  </Badge>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

function Loaded({ position }: { position: Detail }) {
  const name = displayName(position.name);
  useDocumentTitle(name);
  const [selected, setSelected] = useState<Selected>(null);
  const move = selected
    ? (selected.list === 'out' ? position.movesOut : position.movesIn)[selected.index]
    : undefined;
  const refs = move?.refs ?? [];

  return (
    <article className="flex flex-col gap-8">
      <nav aria-label="Breadcrumb" className="type-body-sm text-fg-muted">
        <Link to="/explore" className="hover:text-fg">
          Explore
        </Link>{' '}
        / <span aria-current="page">{name}</span>
      </nav>

      <header className="flex flex-col gap-3">
        <Badge tone={FAMILY_TONES[position.family]} className="self-start">
          {FAMILY_LABELS[position.family]}
        </Badge>
        <h1 className="type-display-lg text-balance">{name}</h1>
        {position.tags.length > 0 && (
          <ul className="flex flex-wrap gap-2" aria-label="Tags">
            {position.tags.map((t) => (
              <li key={t}>
                <Link to={`/explore?q=${encodeURIComponent(tagLabel(t))}`}>
                  <Badge className="hover:bg-surface">{tagLabel(t)}</Badge>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </header>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <Card className="self-start lg:sticky lg:top-24">
          <CardContent className="flex flex-col gap-3 pt-5">
            {move ? (
              <>
                <TransitionPlayer
                  key={`${selected!.list}-${selected!.index}`}
                  frames={move.frames}
                  anchor={selected!.list === 'out' ? 'start' : 'end'}
                  actor={move.actor}
                  label={`Animation: ${moveName(move.name)}, from ${displayName(move.from.name)} to ${displayName(move.to.name)}`}
                />
                <p className="type-body-sm text-fg-muted" aria-live="polite">
                  {moveName(move.name)}: {displayName(move.from.name)} → {displayName(move.to.name)}
                </p>
                {refs.length > 0 && (
                  <p className="type-caption text-fg-muted">Reference: {refs.join('; ')}</p>
                )}
              </>
            ) : (
              <>
                <StickFigure
                  pose={position.pose}
                  label={`Stick figures in ${name}`}
                  className="aspect-[4/3] w-full rounded-lg bg-surface"
                />
                <p className="type-body-sm text-fg-muted">
                  Pick a move to watch it play from here.
                </p>
              </>
            )}
          </CardContent>
        </Card>

        <div className="flex flex-col gap-8">
          <MoveList
            id="moves-out"
            title="Moves from here"
            moves={position.movesOut}
            list="out"
            selected={selected}
            onSelect={setSelected}
          />
          <MoveList
            id="moves-in"
            title="Ways in"
            moves={position.movesIn}
            list="in"
            selected={selected}
            onSelect={setSelected}
          />
        </div>
      </div>

      <p className="type-caption text-fg-muted">
        {position.source.credit}{' '}
        <a href={position.source.url} className="underline underline-offset-2 hover:text-fg">
          {position.source.name}
        </a>{' '}
        is {position.source.license.toLowerCase()}.
      </p>
    </article>
  );
}

export function PositionDetail({ id }: { id: string }) {
  const { data, error, isPending, isError, refetch } = useQuery(positionsQueries.detail(id));

  if (isPending) {
    return (
      <div aria-busy="true" aria-label="Loading position" className="flex flex-col gap-4">
        <Skeleton className="h-6 w-24" />
        <Skeleton className="h-12 w-2/3" />
        <div className="grid gap-8 lg:grid-cols-[3fr_2fr]">
          <Skeleton className="aspect-[4/3] w-full" />
          <Skeleton className="h-64 w-full" />
        </div>
      </div>
    );
  }

  if (isError) {
    const notFound = error instanceof ApiError && error.isNotFound;
    return (
      <StateMessage
        tone={notFound ? 'neutral' : 'danger'}
        title={notFound ? 'Position not found' : 'Couldn’t load this position'}
        description={describeError(error)}
        action={
          notFound ? (
            <Link
              to="/explore"
              className="type-label text-accent-subtle-fg underline underline-offset-4"
            >
              Back to Explore
            </Link>
          ) : (
            <Button size="sm" onClick={() => refetch()}>
              Try again
            </Button>
          )
        }
      />
    );
  }

  return <Loaded position={data} />;
}
