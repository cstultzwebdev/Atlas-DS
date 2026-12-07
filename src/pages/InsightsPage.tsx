import { useQuery } from '@tanstack/react-query';

import {
  BarChart,
  Button,
  Card,
  CardContent,
  Skeleton,
  StateMessage,
  Timeline,
} from '@/components/ui';
import { insightsQueries } from '@/features/insights/api';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { describeError } from '@/lib/api/errors';

export default function InsightsPage() {
  useDocumentTitle('Insights');
  const subs = useQuery(insightsQueries.submissions());
  const history = useQuery(insightsQueries.history());

  return (
    <div className="flex flex-col gap-14">
      <header className="flex max-w-3xl flex-col gap-3">
        <h1 className="type-display-md">Insights</h1>
        <p className="type-body-lg text-pretty text-fg-muted">
          How elite matches actually end, and how Brazilian jiu-jitsu got here. Every number is
          cited under its chart, and any chart switches to a table.
        </p>
      </header>

      <section aria-labelledby="subs-heading" className="flex flex-col gap-6">
        <h2 id="subs-heading" className="type-heading-lg">
          Submissions
        </h2>
        {subs.isPending ? (
          <div className="grid gap-8 lg:grid-cols-2">
            <Skeleton className="h-80" />
            <Skeleton className="h-80" />
          </div>
        ) : subs.isError ? (
          <StateMessage
            tone="danger"
            title="Couldn’t load submission stats"
            description={describeError(subs.error)}
            action={<Button onClick={() => subs.refetch()}>Try again</Button>}
          />
        ) : subs.data.datasets.length === 0 ? (
          <StateMessage
            title="No submission data yet"
            description="Datasets appear here once they’re added."
          />
        ) : (
          <div className="grid gap-6 lg:grid-cols-2">
            {subs.data.datasets.map((ds) => (
              <BarChart
                key={ds.id}
                title={ds.title}
                description={ds.description}
                max={100}
                sort={!ds.ordered}
                labelHeader={ds.labelName}
                valueHeader={ds.valueLabel}
                data={ds.items.map((it) => ({
                  label: it.label,
                  value: it.percent,
                  detail:
                    it.count != null && it.of != null
                      ? `${it.count} of ${it.of}`
                      : it.count != null
                        ? String(it.count)
                        : undefined,
                }))}
                source={
                  ds.sourceUrl ? (
                    <>
                      Source:{' '}
                      <a href={ds.sourceUrl} className="underline underline-offset-2 hover:text-fg">
                        {ds.source}
                      </a>
                    </>
                  ) : (
                    `Source: ${ds.source}`
                  )
                }
              />
            ))}
          </div>
        )}
      </section>

      <section aria-labelledby="history-heading" className="flex flex-col gap-6">
        <h2 id="history-heading" className="type-heading-lg">
          A short history of BJJ
        </h2>
        {history.isPending ? (
          <Skeleton className="h-96 max-w-3xl" />
        ) : history.isError ? (
          <StateMessage
            tone="danger"
            title="Couldn’t load the timeline"
            description={describeError(history.error)}
            action={<Button onClick={() => history.refetch()}>Try again</Button>}
          />
        ) : history.data.events.length === 0 ? (
          <StateMessage
            title="No events yet"
            description="Timeline events appear here once they’re added."
          />
        ) : (
          <Card className="max-w-3xl">
            <CardContent className="flex flex-col gap-6">
              <Timeline items={history.data.events} />
              <p className="border-t border-border pt-4 type-caption text-fg-muted">
                Sources:{' '}
                {history.data.sources.map((s, i) => (
                  <span key={s.url}>
                    {i > 0 && ' · '}
                    <a href={s.url} className="underline underline-offset-2 hover:text-fg">
                      {s.title}
                    </a>
                  </span>
                ))}
              </p>
            </CardContent>
          </Card>
        )}
      </section>
    </div>
  );
}
