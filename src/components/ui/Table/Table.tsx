import type { ComponentProps } from 'react';

import { cn } from '@/lib/cn';

import { ChevronDownIcon, ChevronUpIcon } from '../icons';

/**
 * Data table primitives (Bootstrap `table`, PrimeNG `Table`, Material `mat-table`).
 * Plain semantic <table> parts, styled with tokens. Compose sorting and selection in the feature.
 */
export function Table({ className, ...props }: ComponentProps<'table'>) {
  return (
    <div className="w-full overflow-x-auto rounded-xl border border-border bg-surface">
      <table
        className={cn('w-full border-collapse text-left type-body-sm', className)}
        {...props}
      />
    </div>
  );
}

export function TableHeader({ className, ...props }: ComponentProps<'thead'>) {
  return <thead className={cn('bg-surface-sunken', className)} {...props} />;
}

export function TableBody({ className, ...props }: ComponentProps<'tbody'>) {
  return <tbody className={cn('divide-y divide-border', className)} {...props} />;
}

export interface TableRowProps extends ComponentProps<'tr'> {
  selected?: boolean;
}

export function TableRow({ className, selected, ...props }: TableRowProps) {
  return (
    <tr
      data-selected={selected || undefined}
      aria-selected={selected}
      className={cn(
        'transition-colors hover:bg-surface-sunken data-selected:bg-accent-subtle',
        className,
      )}
      {...props}
    />
  );
}

export type SortDirection = 'asc' | 'desc' | 'none';

export interface TableHeadProps extends ComponentProps<'th'> {
  /** Makes the header a sort button and sets aria-sort. */
  sort?: SortDirection;
  onSort?: () => void;
}

export function TableHead({ className, sort, onSort, children, ...props }: TableHeadProps) {
  const ariaSort =
    sort === 'asc' ? 'ascending' : sort === 'desc' ? 'descending' : sort ? 'none' : undefined;
  return (
    <th
      scope="col"
      aria-sort={ariaSort}
      className={cn(
        'h-10 border-b border-border px-4 type-caption whitespace-nowrap text-fg-muted',
        className,
      )}
      {...props}
    >
      {onSort ? (
        <button
          type="button"
          onClick={onSort}
          className="-mx-1 inline-flex items-center gap-1 rounded-sm px-1 hover:text-fg focus-visible:outline-2 focus-visible:outline-ring"
        >
          {children}
          {sort === 'desc' ? (
            <ChevronDownIcon className="size-3.5 text-fg" />
          ) : (
            <ChevronUpIcon
              className={cn('size-3.5', sort === 'asc' ? 'text-fg' : 'text-fg-subtle')}
            />
          )}
        </button>
      ) : (
        children
      )}
    </th>
  );
}

export function TableCell({ className, ...props }: ComponentProps<'td'>) {
  return <td className={cn('h-14 px-4 text-fg', className)} {...props} />;
}

export function TableCaption({ className, ...props }: ComponentProps<'caption'>) {
  return (
    <caption
      className={cn('px-4 py-3 text-left type-caption text-fg-muted', className)}
      {...props}
    />
  );
}
