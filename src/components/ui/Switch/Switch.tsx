import { Switch as BaseSwitch } from '@base-ui/react/switch';
import { useId, type ComponentProps, type ReactNode } from 'react';

import { cn } from '@/lib/cn';

type RootProps = Omit<ComponentProps<typeof BaseSwitch.Root>, 'className' | 'children'>;

export interface SwitchProps extends RootProps {
  label: ReactNode;
  hideLabel?: boolean;
  className?: string;
}

/** Base UI <Switch.Root> + <Switch.Thumb>; states via data-checked / data-disabled. */
export function Switch({ label, hideLabel, className, ...props }: SwitchProps) {
  const labelId = useId();
  return (
    <label
      className={cn(
        'inline-flex cursor-pointer items-center gap-2 type-body-sm text-fg select-none',
        'has-data-disabled:cursor-not-allowed has-data-disabled:opacity-50',
        className,
      )}
    >
      <BaseSwitch.Root
        aria-labelledby={labelId}
        className={cn(
          'inline-flex h-5 w-9 shrink-0 items-center rounded-full bg-border-input p-0.5 transition-colors',
          'data-checked:bg-primary',
          'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
        )}
        {...props}
      >
        <BaseSwitch.Thumb className="size-4 rounded-full bg-surface shadow-sm transition-transform data-checked:translate-x-4" />
      </BaseSwitch.Root>
      <span id={labelId} className={cn(hideLabel && 'sr-only')}>
        {label}
      </span>
    </label>
  );
}
