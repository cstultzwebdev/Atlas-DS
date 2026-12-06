import { cva, type VariantProps } from 'class-variance-authority';
import type { ComponentProps } from 'react';

import { cn } from '@/lib/cn';

const cardVariants = cva('rounded-lg border border-border bg-surface text-fg', {
  variants: {
    elevation: {
      flat: '',
      raised: 'shadow-md',
    },
    interactive: {
      true: 'transition-[border-color,box-shadow,translate] duration-150 hover:-translate-y-0.5 hover:border-border-strong hover:shadow-md focus-within:border-border-strong',
    },
  },
  defaultVariants: { elevation: 'flat' },
});

export interface CardProps extends ComponentProps<'div'>, VariantProps<typeof cardVariants> {}

/**
 * Compound card. For a clickable card, render a link inside CardTitle and give it
 * `after:absolute after:inset-0` (see EntryCard) — one tab stop, whole card clickable.
 */
export function Card({ className, elevation, interactive, ...props }: CardProps) {
  return (
    <div
      className={cn(cardVariants({ elevation, interactive }), interactive && 'relative', className)}
      {...props}
    />
  );
}

export function CardHeader({ className, ...props }: ComponentProps<'div'>) {
  return <div className={cn('flex flex-col gap-1.5 p-5', className)} {...props} />;
}

export function CardTitle({ className, ...props }: ComponentProps<'h3'>) {
  return <h3 className={cn('type-heading-md', className)} {...props} />;
}

export function CardDescription({ className, ...props }: ComponentProps<'p'>) {
  return <p className={cn('type-body-sm text-fg-muted', className)} {...props} />;
}

export function CardContent({ className, ...props }: ComponentProps<'div'>) {
  return <div className={cn('px-5 pb-5', className)} {...props} />;
}

export function CardFooter({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      className={cn('flex items-center gap-2 border-t border-border px-5 py-3', className)}
      {...props}
    />
  );
}
