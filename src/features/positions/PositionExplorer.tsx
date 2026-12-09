import { useQuery } from '@tanstack/react-query';
import { useSearchParams } from 'react-router';

import { Button, Input, Pagination, Skeleton, StateMessage } from '@/components/ui';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';
import { describeError } from '@/lib/api/errors';
import { cn } from '@/lib/cn';

import { PAGE_SIZE, positionsQueries } from './api';
import { PositionCard } from './PositionCard';
import { FAMILY_LABELS, FamilySchema } from './schemas';

/**
 * GrappleMap positions: search, family filter with live counts, pagination. Every state is
 * handled (loading, error with retry, empty, data) and all filters live in the URL.
 */
export function PositionExplorer() {
  const [params, setParams] = useSearchParams();
  const q = params.get('q') ?? '';
  const parsedFamily = FamilySchema.safeParse(params.get('family'));
  const family = parsedFamily.success ? parsedFamily.data : undefined;
  const page = Math.max(1, Number(params.get('page')) || 1);
  const debouncedQ = useDebouncedValue(q);

  const { data, error, isPending, isError, isFetching, refetch } = useQuery(
    positionsQueries.list({ q: debouncedQ || undefined, family, page }),
  );

  /** Changing a filter goes back to page 1. */
  const update = (key: 'q' | 'family' | 'page', value?: string) =>
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        if (value) next.set(key, value);
        else next.delete(key);
        if (key !== 'page') next.delete('page');
        return next;
      },
      { replace: key !== 'page' },
    );

  const allCount = data ? Object.values(data.facets).reduce((a, b) => a + b, 0) : undefined;
  const pageCount = data ? Math.max(1, Math.ceil(data.total / data.pageSize)) : 1;

  return (
    <section aria-labelledby="explore-heading" className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 id="explore-heading" className="type-display-md">
            Explore
          </h1>
          <p className="mt-1 type-body-md text-fg-muted">
            {allCount ?? 'Hundreds of'} no-gi positions from GrappleMap, most connected first.
          </p>
        </div>
        <Input
          label="Search positions"
          hideLabel
          type="search"
          placeholder="Search positions or tags…"
          value={q}
          onChange={(e) => update('q', e.target.value)}
          className="sm:w-72"
        />
      </div>

      <div role="group" aria-label="Filter by family" className="flex flex-wrap gap-2">
        {[undefined, ...FamilySchema.options].map((f) => {
          const active = f === family;
          const count = data ? (f ? data.facets[f] : allCount) : undefined;
          return (
            <Button
              key={f ?? 'all'}
              size="sm"
              variant={active ? 'primary' : 'secondary'}
              aria-pressed={active}
              onClick={() => update('family', f)}
            >
              {f ? FAMILY_LABELS[f] : 'All'}
              {count !== undefined && (
                <span className={cn('tabular-nums', !active && 'text-fg-muted')}>{count}</span>
              )}
            </Button>
          );
        })}
      </div>

      <div aria-live="polite" className="sr-only">
        {data && `${data.total} ${data.total === 1 ? 'position' : 'positions'} found`}
      </div>

      {isPending ? (
        <ul
          aria-busy="true"
          aria-label="Loading positions"
          className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
        >
          {Array.from({ length: 6 }, (_, i) => (
            <li key={i}>
              <Skeleton className="h-72" />
            </li>
          ))}
        </ul>
      ) : isError ? (
        <StateMessage
          tone="danger"
          title="Couldn’t load positions"
          description={describeError(error)}
          action={
            <Button size="sm" onClick={() => refetch()}>
              Try again
            </Button>
          }
        />
      ) : data.items.length === 0 ? (
        <StateMessage
          title="No positions match"
          description="Try a different search or clear your filters."
          action={
            <Button variant="secondary" size="sm" onClick={() => setParams({}, { replace: true })}>
              Clear filters
            </Button>
          }
        />
      ) : (
        <>
          <ul
            aria-label="Positions"
            aria-busy={isFetching}
            className={cn(
              'grid gap-4 transition-opacity sm:grid-cols-2 lg:grid-cols-3',
              isFetching && 'opacity-60',
            )}
          >
            {data.items.map((position) => (
              <li key={position.id}>
                <PositionCard position={position} />
              </li>
            ))}
          </ul>
          {pageCount > 1 && (
            <div className="flex flex-col items-center gap-2">
              <Pagination
                page={data.page}
                pageCount={pageCount}
                onPageChange={(p) => {
                  update('page', p > 1 ? String(p) : undefined);
                  window.scrollTo({ top: 0 });
                }}
              />
              <p className="type-caption text-fg-muted">
                {(data.page - 1) * PAGE_SIZE + 1}–{Math.min(data.page * PAGE_SIZE, data.total)} of{' '}
                {data.total}
              </p>
            </div>
          )}
        </>
      )}

      <p className="type-caption text-fg-muted">
        Positions and transitions from{' '}
        <a
          href="https://github.com/Eelis/GrappleMap"
          className="underline underline-offset-2 hover:text-fg"
        >
          GrappleMap
        </a>{' '}
        by Eelis van der Weegen and contributors, public domain.
      </p>
    </section>
  );
}
