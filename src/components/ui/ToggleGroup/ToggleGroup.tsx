import { Toggle } from '@base-ui/react/toggle';
import { ToggleGroup as BaseToggleGroup } from '@base-ui/react/toggle-group';
import { useState } from 'react';

import { cn } from '@/lib/cn';

export interface ToggleGroupItem {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface ToggleGroupProps {
  /** Accessible name for the group (not shown). */
  label: string;
  items: ToggleGroupItem[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  disabled?: boolean;
  className?: string;
}

/**
 * Segmented control on Base UI ToggleGroup (single selection). Base UI's group value is an
 * array; this wrapper exposes a single string and stops the pressed option from being
 * un-pressed, which is what users expect from a segmented control.
 */
export function ToggleGroup({
  label,
  items,
  value,
  defaultValue,
  onValueChange,
  disabled,
  className,
}: ToggleGroupProps) {
  const [inner, setInner] = useState(defaultValue ?? items[0]?.value ?? '');
  const current = value ?? inner;

  return (
    <BaseToggleGroup
      aria-label={label}
      value={[current]}
      onValueChange={(next) => {
        const picked = next[0];
        if (!picked) return; // keep one option pressed
        if (value === undefined) setInner(picked);
        onValueChange?.(picked);
      }}
      disabled={disabled}
      className={cn('inline-flex gap-1 rounded-lg bg-surface-sunken p-1', className)}
    >
      {items.map((item) => (
        <Toggle
          key={item.value}
          value={item.value}
          disabled={item.disabled}
          className={cn(
            'rounded-md px-3 py-1.5 type-label text-fg-muted transition-colors',
            'hover:not-data-disabled:text-fg',
            'data-pressed:bg-surface data-pressed:text-fg data-pressed:shadow-sm',
            'data-disabled:opacity-50',
            'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
          )}
        >
          {item.label}
        </Toggle>
      ))}
    </BaseToggleGroup>
  );
}
