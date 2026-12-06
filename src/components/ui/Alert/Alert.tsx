import { cva, type VariantProps } from 'class-variance-authority';
import type { ComponentProps, ReactNode } from 'react';

import { cn } from '@/lib/cn';

import { AlertTriangleIcon, CheckCircleIcon, InfoIcon, XIcon } from '../icons';

/** Inline message. Bootstrap `alert`, PrimeNG `Message`, Material banner. */
export const alertVariants = cva('flex gap-3 rounded-lg border p-4', {
  variants: {
    tone: {
      neutral: 'border-border bg-surface-sunken text-fg',
      info: 'border-info-subtle bg-info-subtle text-info-subtle-fg',
      success: 'border-success-subtle bg-success-subtle text-success-subtle-fg',
      warning: 'border-warning-subtle bg-warning-subtle text-warning-subtle-fg',
      danger: 'border-danger-subtle bg-danger-subtle text-danger-subtle-fg',
    },
  },
  defaultVariants: { tone: 'neutral' },
});

const icons = {
  neutral: InfoIcon,
  info: InfoIcon,
  success: CheckCircleIcon,
  warning: AlertTriangleIcon,
  danger: AlertTriangleIcon,
} as const;

export interface AlertProps
  extends Omit<ComponentProps<'div'>, 'title'>, VariantProps<typeof alertVariants> {
  title?: ReactNode;
  /** Replace the tone icon. Pass `null` to hide it. */
  icon?: ReactNode;
  /** Shows a dismiss button when set. */
  onDismiss?: () => void;
}

/** `role="status"` for most tones; danger uses `role="alert"` so screen readers announce it right away. */
export function Alert({ className, tone, title, icon, onDismiss, children, ...props }: AlertProps) {
  const t = tone ?? 'neutral';
  const Icon = icons[t];
  return (
    <div
      role={t === 'danger' ? 'alert' : 'status'}
      className={cn(alertVariants({ tone }), className)}
      {...props}
    >
      {icon === undefined ? (
        <Icon className={cn('mt-0.5 size-5 shrink-0', t === 'neutral' && 'text-fg-muted')} />
      ) : (
        icon
      )}
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        {title && <p className="type-label">{title}</p>}
        {children && (
          <div className={cn('type-body-sm', t === 'neutral' && 'text-fg-muted')}>{children}</div>
        )}
      </div>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss"
          className="-m-1 inline-flex size-7 shrink-0 items-center justify-center rounded-md opacity-80 transition-opacity hover:opacity-100 focus-visible:outline-2 focus-visible:outline-ring"
        >
          <XIcon className="size-4" />
        </button>
      )}
    </div>
  );
}
