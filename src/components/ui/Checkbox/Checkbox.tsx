import { Checkbox as BaseCheckbox } from '@base-ui/react/checkbox';
import { useId, type ComponentProps, type ReactNode } from 'react';

import { cn } from '@/lib/cn';

import { CheckIcon, MinusIcon } from '../icons';

type RootProps = Omit<ComponentProps<typeof BaseCheckbox.Root>, 'className' | 'children'>;

export interface CheckboxProps extends RootProps {
  /** Visible label. Use `hideLabel` to keep it for screen readers only. */
  label: ReactNode;
  hideLabel?: boolean;
  className?: string;
}

/**
 * Behavior + a11y from Base UI (<Checkbox.Root> renders role="checkbox" plus a hidden native input
 * for forms). Styling is ours: every state is a data attribute Base UI sets (data-checked,
 * data-indeterminate, data-disabled), styled with Tailwind data-* variants.
 */
export function Checkbox({ label, hideLabel, className, indeterminate, ...props }: CheckboxProps) {
  const labelId = useId();
  return (
    <label
      className={cn(
        'inline-flex cursor-pointer items-center gap-2 type-body-sm text-fg select-none',
        'has-data-disabled:cursor-not-allowed has-data-disabled:opacity-50',
        className,
      )}
    >
      <BaseCheckbox.Root
        aria-labelledby={labelId}
        indeterminate={indeterminate}
        className={cn(
          'grid size-4 shrink-0 place-items-center rounded-sm border border-border-input bg-surface text-primary-fg',
          'transition-colors',
          'data-checked:border-primary data-checked:bg-primary',
          'data-indeterminate:border-primary data-indeterminate:bg-primary',
          'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
        )}
        {...props}
      >
        <BaseCheckbox.Indicator
          keepMounted
          className="hidden data-checked:flex data-indeterminate:flex"
        >
          {indeterminate ? (
            <MinusIcon className="size-3.5" />
          ) : (
            <CheckIcon className="size-3.5" />
          )}
        </BaseCheckbox.Indicator>
      </BaseCheckbox.Root>
      <span id={labelId} className={cn(hideLabel && 'sr-only')}>
        {label}
      </span>
    </label>
  );
}
