import type { ComponentProps, ReactNode } from 'react';

import { cn } from '@/lib/cn';

/** List group (Bootstrap `list-group`, Material `mat-list`, PrimeNG `Listbox` look). */
export function List({ className, ...props }: ComponentProps<'ul'>) {
  return (
    <ul
      className={cn(
        'divide-y divide-border overflow-hidden rounded-xl border border-border bg-surface',
        className,
      )}
      {...props}
    />
  );
}

export interface ListItemProps extends Omit<ComponentProps<'li'>, 'title' | 'onClick'> {
  title: ReactNode;
  description?: ReactNode;
  meta?: ReactNode;
  leading?: ReactNode;
  trailing?: ReactNode;
  selected?: boolean;
  /** Makes the row a button. */
  onClick?: () => void;
}

export function ListItem({
  title,
  description,
  meta,
  leading,
  trailing,
  selected,
  onClick,
  className,
  ...props
}: ListItemProps) {
  const body = (
    <>
      {leading && <span className="shrink-0">{leading}</span>}
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="truncate type-label text-fg">{title}</span>
        {description && <span className="truncate type-body-sm text-fg-muted">{description}</span>}
      </span>
      {meta && (
        <span
          className={cn('shrink-0 type-caption', selected ? 'text-fg-muted' : 'text-fg-subtle')}
        >
          {meta}
        </span>
      )}
      {trailing && <span className="shrink-0">{trailing}</span>}
    </>
  );
  const row = cn(
    'flex w-full items-center gap-3 px-4 py-3 text-left',
    selected && 'bg-accent-subtle',
    onClick &&
      'transition-colors hover:bg-surface-sunken focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring',
  );
  return (
    <li className={className} {...props}>
      {onClick ? (
        <button type="button" aria-pressed={selected} onClick={onClick} className={row}>
          {body}
        </button>
      ) : (
        <div className={row}>{body}</div>
      )}
    </li>
  );
}
