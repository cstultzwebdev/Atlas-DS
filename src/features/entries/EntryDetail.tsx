import { useQueries, useQuery } from '@tanstack/react-query';
import { Link } from 'react-router';

import { Badge, Button, Card, CardContent, Skeleton, StateMessage } from '@/components/ui';
import { ApiError, describeError } from '@/lib/api/errors';

import { entriesQueries } from './api';
import { EntryCard } from './EntryCard';

export function EntryDetail({ id }: { id: string }) {
  const { data: entry, error, isPending, isError, refetch } = useQuery(entriesQueries.detail(id));

  // Related entries load in parallel once we know their ids.
  const related = useQueries({
    queries: (entry?.related ?? []).map((rid) => entriesQueries.detail(rid)),
  });

  if (isPending) {
    return (
      <div aria-busy="true" aria-label="Loading entry" className="flex flex-col gap-4">
        <Skeleton className="h-6 w-24" />
        <Skeleton className="h-12 w-2/3" />
        <Skeleton className="h-24 w-full" />
      </div>
    );
  }

  if (isError) {
    const notFound = error instanceof ApiError && error.isNotFound;
    return (
      <StateMessage
        tone={notFound ? 'neutral' : 'danger'}
        title={notFound ? 'Entry not found' : 'Couldn’t load this entry'}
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

  return (
    <article className="flex flex-col gap-8">
      <nav aria-label="Breadcrumb" className="type-body-sm text-fg-muted">
        <Link to="/explore" className="hover:text-fg">
          Explore
        </Link>{' '}
        / <span aria-current="page">{entry.title}</span>
      </nav>

      <header className="flex flex-col gap-3">
        <Badge tone="accent" className="self-start capitalize">
          {entry.category}
        </Badge>
        <h1 className="type-display-lg">{entry.title}</h1>
      </header>

      <Card>
        <CardContent className="flex flex-col gap-4">
          <p className="max-w-2xl type-body-lg text-pretty text-fg-muted">{entry.summary}</p>
          <ul className="flex flex-wrap gap-2" aria-label="Tags">
            {entry.tags.map((t) => (
              <li key={t}>
                <Badge>#{t}</Badge>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>

      {entry.related.length > 0 && (
        <section aria-labelledby="related-heading" className="flex flex-col gap-4">
          <h2 id="related-heading" className="type-heading-lg">
            Connected entries
          </h2>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((r, i) => (
              <li key={entry.related[i]}>
                {r.data ? <EntryCard entry={r.data} /> : <Skeleton className="h-36" />}
              </li>
            ))}
          </ul>
        </section>
      )}
    </article>
  );
}
