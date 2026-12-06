import type { ComponentProps } from 'react';

import { cn } from '@/lib/cn';

import { Button } from '../Button';
import { ChevronLeftIcon, ChevronRightIcon } from '../icons';

export type PageToken = number | 'ellipsis';

/**
 * Pages to show: first, last, the current page ± `siblings`, and an ellipsis for each gap.
 * getPageRange(3, 12, 1) → [1, 2, 3, 4, '…', 12]. Pure, so it is unit-tested on its own.
 */
export function getPageRange(page: number, pageCount: number, siblings = 1): PageToken[] {
  const total = siblings * 2 + 5; // first, last, current, 2 ellipses
  if (pageCount <= total) return Array.from({ length: pageCount }, (_, i) => i + 1);
  const start = Math.max(2, page - siblings);
  const end = Math.min(pageCount - 1, page + siblings);
  const out: PageToken[] = [1];
  if (start > 2) out.push(start === 3 ? 2 : 'ellipsis');
  for (let p = start; p <= end; p++) out.push(p);
  if (end < pageCount - 1) out.push(end === pageCount - 2 ? pageCount - 1 : 'ellipsis');
  out.push(pageCount);
  return out;
}

export const paginationItemClasses =
  'inline-flex size-9 items-center justify-center rounded-md type-body-sm text-fg-muted tabular-nums transition-colors hover:bg-surface-sunken hover:text-fg focus-visible:outline-2 focus-visible:outline-ring aria-[current=page]:bg-primary aria-[current=page]:type-label aria-[current=page]:text-primary-fg';

export interface PaginationProps extends Omit<ComponentProps<'nav'>, 'onChange'> {
  /** 1-based current page. */
  page: number;
  pageCount: number;
  onPageChange: (page: number) => void;
  siblings?: number;
}

/** Bootstrap `pagination` / PrimeNG `Paginator` / Material paginator. */
export function Pagination({ page, pageCount, onPageChange, siblings = 1, className, ...props }: PaginationProps) {
  const go = (p: number) => onPageChange(Math.min(pageCount, Math.max(1, p)));
  return (
    <nav aria-label="Pagination" className={cn('flex items-center gap-1', className)} {...props}>
      <Button
        variant="ghost"
        size="sm"
        leadingIcon={<ChevronLeftIcon className="size-4" />}
        disabled={page <= 1}
        onClick={() => go(page - 1)}
      >
        Previous
      </Button>
      <ul className="flex items-center gap-1">
        {getPageRange(page, pageCount, siblings).map((t, i) => (
          <li key={i}>
            {t === 'ellipsis' ? (
              <span className="inline-flex size-9 items-center justify-center type-body-sm text-fg-subtle" aria-hidden>
                …
              </span>
            ) : (
              <button
                type="button"
                className={paginationItemClasses}
                aria-current={t === page ? 'page' : undefined}
                aria-label={`Page ${t}`}
                onClick={() => go(t)}
              >
                {t}
              </button>
            )}
          </li>
        ))}
      </ul>
      <Button
        variant="ghost"
        size="sm"
        trailingIcon={<ChevronRightIcon className="size-4" />}
        disabled={page >= pageCount}
        onClick={() => go(page + 1)}
      >
        Next
      </Button>
    </nav>
  );
}
