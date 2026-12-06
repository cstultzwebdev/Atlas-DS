import { cva, type VariantProps } from 'class-variance-authority';
import type { ComponentProps } from 'react';

import { cn } from '@/lib/cn';

export const badgeVariants = cva(
  'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 type-caption whitespace-nowrap',
  {
    variants: {
      tone: {
        neutral: 'bg-surface-sunken text-fg-muted ring-1 ring-border ring-inset',
        accent: 'bg-accent-subtle text-accent-subtle-fg',
        success: 'bg-success-subtle text-success-subtle-fg',
        warning: 'bg-warning-subtle text-warning-subtle-fg',
        danger: 'bg-danger-subtle text-danger-subtle-fg',
        info: 'bg-info-subtle text-info-subtle-fg',
      },
    },
    defaultVariants: { tone: 'neutral' },
  },
);

export interface BadgeProps extends ComponentProps<'span'>, VariantProps<typeof badgeVariants> {}

export function Badge({ className, tone, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ tone }), className)} {...props} />;
}
