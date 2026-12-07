import { useId, useState, type ReactNode } from 'react';

import { cn } from '@/lib/cn';

import { Button } from '../Button';
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../Table';

export interface BarDatum {
  label: string;
  value: number;
  /** Extra line for the tooltip and table (e.g. "212 of 1,340 finishes"). */
  detail?: string;
}

export interface BarChartProps {
  /** Names the series: a single-series chart needs no legend (the title says what's plotted). */
  title: string;
  description?: ReactNode;
  data: BarDatum[];
  /** Axis maximum. Defaults to the largest value. Use 100 for percentages of a whole. */
  max?: number;
  /** Formats values at the bar tips, tooltips and the table. Default: one decimal + "%". */
  format?: (value: number) => string;
  /** Sort largest first (ranked bars). Default true. */
  sort?: boolean;
  /** Where the numbers come from. Shown under the chart. */
  source?: ReactNode;
  /** Column header for the label column in table view. */
  labelHeader?: string;
  /** Column header for the value column in table view. */
  valueHeader?: string;
  className?: string;
}

const pct = (v: number) => `${v.toFixed(1)}%`;

/**
 * Ranked horizontal bars for one series (e.g. "share of finishes by submission").
 * Follows the dataviz rules: one color for every bar (slot 1 = `primary`), bars ≤ 24px with a
 * 4px rounded data-end and a square baseline, values at the tips in text tokens (never the
 * bar color), a hover/focus highlight, and a table-view twin so no value hides behind color or
 * a tooltip.
 */
export function BarChart({
  title,
  description,
  data,
  max,
  format = pct,
  sort = true,
  source,
  labelHeader = 'Category',
  valueHeader = 'Value',
  className,
}: BarChartProps) {
  const [view, setView] = useState<'chart' | 'table'>('chart');
  const [active, setActive] = useState<number | null>(null);
  const titleId = useId();
  const rows = sort ? [...data].sort((a, b) => b.value - a.value) : data;
  const top = max ?? Math.max(...rows.map((d) => d.value), 0);
  const hasDetail = rows.some((d) => d.detail);

  return (
    <figure
      aria-labelledby={titleId}
      className={cn(
        'flex flex-col gap-4 rounded-lg border border-border bg-surface p-5 text-fg',
        className,
      )}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <figcaption className="flex flex-col gap-1">
          <span id={titleId} className="type-heading-sm text-fg">
            {title}
          </span>
          {description && <span className="type-body-sm text-fg-muted">{description}</span>}
        </figcaption>
        <Button
          size="sm"
          variant="ghost"
          aria-pressed={view === 'table'}
          onClick={() => setView(view === 'chart' ? 'table' : 'chart')}
        >
          {view === 'chart' ? 'Show table' : 'Show chart'}
        </Button>
      </div>

      {view === 'chart' ? (
        <ul className="flex flex-col gap-1" aria-label={title}>
          {rows.map((d, i) => {
            const width = top > 0 ? Math.max(0, Math.min(100, (d.value / top) * 100)) : 0;
            const on = active === i;
            return (
              // Every value is printed at its bar tip and in the table view, so rows are plain
              // text for screen readers; the hover highlight is a mouse-only nicety.
              <li
                key={d.label}
                onMouseEnter={() => setActive(i)}
                onMouseLeave={() => setActive(null)}
                className={cn(
                  'grid grid-cols-[minmax(7rem,11rem)_1fr] items-center gap-3 rounded-md px-2 py-1.5 transition-[background-color,opacity]',
                  on && 'bg-surface-sunken',
                  active !== null && !on && 'opacity-60',
                )}
              >
                <span className="truncate type-body-sm text-fg" title={d.label}>
                  {d.label}
                </span>
                <span className="flex min-w-0 items-center gap-2">
                  <span
                    aria-hidden="true"
                    className="h-5 max-h-6 rounded-r-sm bg-primary transition-[width] duration-500 motion-reduce:transition-none"
                    style={{ width: `${width}%` }}
                  />
                  <span className="shrink-0 type-label text-fg tabular-nums">
                    {format(d.value)}
                  </span>
                  {on && d.detail && (
                    <span className="hidden truncate type-caption text-fg-muted sm:inline">
                      {d.detail}
                    </span>
                  )}
                </span>
              </li>
            );
          })}
        </ul>
      ) : (
        <Table>
          <TableCaption className="sr-only">{title}</TableCaption>
          <TableHeader>
            <tr>
              <TableHead>{labelHeader}</TableHead>
              <TableHead className="text-right">{valueHeader}</TableHead>
              {hasDetail && <TableHead>Detail</TableHead>}
            </tr>
          </TableHeader>
          <TableBody>
            {rows.map((d) => (
              <TableRow key={d.label}>
                <TableCell>{d.label}</TableCell>
                <TableCell className="text-right tabular-nums">{format(d.value)}</TableCell>
                {hasDetail && <TableCell className="text-fg-muted">{d.detail}</TableCell>}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}

      {source && <p className="type-caption text-fg-muted">{source}</p>}
    </figure>
  );
}
