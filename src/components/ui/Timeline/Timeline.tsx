import type { ComponentProps, ReactNode } from 'react';

import { cn } from '@/lib/cn';

import { Badge } from '../Badge';

export interface TimelineItem {
  id: string;
  /** Shown as written ("1925", "Mar 1994"). */
  date: string;
  /** Machine-readable date for <time dateTime>, e.g. "1925" or "1994-03". */
  dateTime?: string;
  title: string;
  description?: ReactNode;
  /** Short category label, e.g. "Origins", "Competition", "Rules". */
  tag?: string;
  /** Optional link or extra content under the description. */
  footer?: ReactNode;
}

export interface TimelineProps extends Omit<ComponentProps<'ol'>, 'children'> {
  items: TimelineItem[];
  /** Heading level for item titles, to fit the page outline (axe: heading-order). Default h3. */
  headingLevel?: 'h2' | 'h3' | 'h4';
}

/**
 * Vertical timeline: an ordered list (order carries meaning), one <time> per event,
 * a dot and connector drawn in CSS. No Base UI primitive needed: it's static content.
 */
export function Timeline({
  items,
  headingLevel: Heading = 'h3',
  className,
  ...props
}: TimelineProps) {
  return (
    <ol className={cn('flex flex-col', className)} {...props}>
      {items.map((item, i) => {
        const last = i === items.length - 1;
        return (
          <li key={item.id} className="grid grid-cols-[1.25rem_1fr] gap-x-4">
            {/* Rail: dot + connector to the next event */}
            <div aria-hidden="true" className="flex flex-col items-center">
              <span className="mt-1.5 size-3 shrink-0 rounded-full bg-primary ring-4 ring-accent-subtle" />
              {!last && <span className="mt-2 w-px flex-1 bg-border" />}
            </div>

            <div className={cn('flex flex-col gap-1.5', !last && 'pb-8')}>
              <div className="flex flex-wrap items-center gap-2">
                <time
                  dateTime={item.dateTime ?? item.date}
                  className="type-label text-fg-muted tabular-nums"
                >
                  {item.date}
                </time>
                {item.tag && <Badge>{item.tag}</Badge>}
              </div>
              <Heading className="type-heading-sm text-fg">{item.title}</Heading>
              {item.description && (
                <div className="max-w-prose type-body-sm text-fg-muted">{item.description}</div>
              )}
              {item.footer}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
