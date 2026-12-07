import { useQuery } from '@tanstack/react-query';
import { useSearchParams } from 'react-router';

import { Button, Input, Skeleton, StateMessage } from '@/components/ui';
import { describeError } from '@/lib/api/errors';
import { cn } from '@/lib/cn';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';

import { entriesQueries } from './api';
import { EntryCard } from './EntryCard';
import { CategorySchema, type Category } from './schemas';

const CATEGORIES: (Category | undefined)[] = [undefined, ...CategorySchema.options];

/**
 * Search + filter + list, with every state handled: loading, error (with retry), empty, data.
 * Filters live in the URL so results are shareable and survive refresh/back.
 */
export function EntryExplorer() {
  const [params, setParams] = useSearchParams();
  const q = params.get('q') ?? '';
  const parsedCategory = CategorySchema.safeParse(params.get('category'));
  const category = parsedCategory.success ? parsedCategory.data : undefined;
  const debouncedQ = useDebouncedValue(q);

  const { data, error, isPending, isError, isFetching, refetch } = useQuery(
    entriesQueries.list({ q: debouncedQ || undefined, category }),
  );

  const update = (key: string, value?: string) =>
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        if (value) next.set(key, value);
        else next.delete(key);
        return next;
      },
      { replace: true },
    );

  return (
    <section aria-labelledby="explore-heading" className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 id="explore-heading" className="type-display-md">
            Explore
          </h1>
          <p className="mt-1 type-body-md text-fg-muted">
            Browse every entry in the atlas. Filters are saved in the URL.
          </p>
        </div>
        <Input
          label="Search entries"
          hideLabel
          type="search"
          placeholder="Search…"
          value={q}
          onChange={(e) => update('q', e.target.value)}
          className="sm:w-72"
        />
      </div>

      <div role="group" aria-label="Filter by category" className="flex flex-wrap gap-2">
        {CATEGORIES.map((c) => {
          const active = c === category;
          return (
            <Button
              key={c ?? 'all'}
              size="sm"
              variant={active ? 'primary' : 'secondary'}
              aria-pressed={active}
              onClick={() => update('category', c)}
              className="capitalize"
            >
              {c ?? 'All'}
            </Button>
          );
        })}
      </div>

      <div aria-live="polite" className="sr-only">
        {data && `${data.total} ${data.total === 1 ? 'entry' : 'entries'} found`}
      </div>

      {isPending ? (
        <ul
          aria-busy="true"
          aria-label="Loading entries"
          className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
        >
          {Array.from({ length: 6 }, (_, i) => (
            <li key={i}>
              <Skeleton className="h-36" />
            </li>
          ))}
        </ul>
      ) : isError ? (
        <StateMessage
          tone="danger"
          title="Couldn’t load entries"
          description={describeError(error)}
          action={
            <Button size="sm" onClick={() => refetch()}>
              Try again
            </Button>
          }
        />
      ) : data.items.length === 0 ? (
        <StateMessage
          title="No entries match"
          description="Try a different search or clear your filters."
          action={
            <Button variant="secondary" size="sm" onClick={() => setParams({}, { replace: true })}>
              Clear filters
            </Button>
          }
        />
      ) : (
        <ul
          className={cn(
            'grid gap-4 transition-opacity sm:grid-cols-2 lg:grid-cols-3',
            isFetching && 'opacity-60',
          )}
        >
          {data.items.map((entry) => (
            <li key={entry.id}>
              <EntryCard entry={entry} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
