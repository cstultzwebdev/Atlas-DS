import { useId, type ComponentProps, type ReactNode } from 'react';

import { cn } from '@/lib/cn';

export interface InputProps extends Omit<ComponentProps<'input'>, 'size'> {
  /** Visible label. Required for accessibility — use `hideLabel` to hide it visually. */
  label: string;
  hideLabel?: boolean;
  /** Helper text under the field. */
  hint?: ReactNode;
  /** Error message. Sets aria-invalid and replaces the hint. */
  error?: ReactNode;
  /** Icon/adornment inside the field on the left. */
  leadingIcon?: ReactNode;
}

export function Input({
  label,
  hideLabel,
  hint,
  error,
  leadingIcon,
  className,
  id,
  ...props
}: InputProps) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const messageId = `${inputId}-message`;
  const message = error ?? hint;

  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <label htmlFor={inputId} className={cn('type-label text-fg', hideLabel && 'sr-only')}>
        {label}
      </label>
      <div className="relative">
        {leadingIcon && (
          <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-fg-subtle">
            {leadingIcon}
          </span>
        )}
        <input
          id={inputId}
          aria-invalid={error ? true : undefined}
          aria-describedby={message ? messageId : undefined}
          className={cn(
            'h-10 w-full rounded-md border border-border-input bg-surface px-3 type-body-md text-fg',
            'placeholder:text-fg-subtle',
            'transition-colors focus-visible:border-ring focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-ring-subtle',
            'disabled:cursor-not-allowed disabled:bg-surface-sunken disabled:opacity-60',
            'aria-invalid:border-danger aria-invalid:focus-visible:outline-danger/40',
            leadingIcon && 'pl-9',
          )}
          {...props}
        />
      </div>
      {message && (
        <p
          id={messageId}
          className={cn('type-body-sm', error ? 'text-danger' : 'text-fg-muted')}
          role={error ? 'alert' : undefined}
        >
          {message}
        </p>
      )}
    </div>
  );
}
