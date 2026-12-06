import type { ComponentProps } from 'react';

import { cn } from '@/lib/cn';

import { Button } from '../Button';
import { ChevronLeftIcon, ChevronRightIcon } from '../icons';

import { getPageRange } from './Pagination.utils';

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
export function Pagination({
  page,
  pageCount,
  onPageChange,
  siblings = 1,
  className,
  ...props
}: PaginationProps) {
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
              <span
                className="inline-flex size-9 items-center justify-center type-body-sm text-fg-subtle"
                aria-hidden
              >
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
