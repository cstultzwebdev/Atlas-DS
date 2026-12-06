import { cva, type VariantProps } from 'class-variance-authority';
import type { ReactNode } from 'react';

import { cn } from '@/lib/cn';

const iconWrap = cva('mb-3 grid size-12 place-items-center rounded-full', {
  variants: {
    tone: {
      neutral: 'bg-surface-sunken text-fg-muted',
      danger: 'bg-danger-subtle text-danger-subtle-fg',
    },
  },
  defaultVariants: { tone: 'neutral' },
});

export interface StateMessageProps extends VariantProps<typeof iconWrap> {
  title: string;
  description?: ReactNode;
  icon?: ReactNode;
  /** Usually a Button (e.g. "Try again", "Clear filters"). */
  action?: ReactNode;
  className?: string;
}

/** Empty, error and "not found" states — every data view needs all three. */
export function StateMessage({
  title,
  description,
  icon,
  action,
  tone,
  className,
}: StateMessageProps) {
  return (
    <div
      role={tone === 'danger' ? 'alert' : undefined}
      className={cn(
        'flex flex-col items-center rounded-lg border border-dashed border-border-strong px-6 py-12 text-center',
        className,
      )}
    >
      {icon && <div className={iconWrap({ tone })}>{icon}</div>}
      <p className="type-heading-sm text-fg">{title}</p>
      {description && <p className="mt-1 max-w-sm type-body-sm text-fg-muted">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
