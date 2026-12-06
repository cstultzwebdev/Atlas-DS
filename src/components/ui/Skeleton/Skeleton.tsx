import type { ComponentProps } from 'react';

import { cn } from '@/lib/cn';

/** Placeholder block for loading layouts. Decorative — pair with an aria-busy region. */
export function Skeleton({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      aria-hidden="true"
      className={cn('animate-pulse rounded-md bg-surface-sunken', className)}
      {...props}
    />
  );
}
