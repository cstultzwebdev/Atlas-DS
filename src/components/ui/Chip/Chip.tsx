import { cva } from 'class-variance-authority';
import type { ComponentProps, ReactNode } from 'react';

import { cn } from '@/lib/cn';

import { XIcon } from '../icons';

/** Filter / input chip (Material chips, PrimeNG `Chip`, Bootstrap has none). */
export const chipVariants = cva(
  'inline-flex h-8 items-center gap-1.5 rounded-full border type-label transition-colors has-focus-visible:outline-2 has-focus-visible:outline-ring',
  {
    variants: {
      selected: {
        false: 'border-border-strong bg-surface text-fg hover:bg-surface-sunken',
        true: 'border-primary bg-accent-subtle text-accent-subtle-fg',
      },
      removable: { true: 'pr-1.5 pl-3', false: 'px-3' },
    },
    defaultVariants: { selected: false, removable: false },
  },
);

export interface ChipProps extends Omit<ComponentProps<'button'>, 'onChange'> {
  /** Toggle state. When set, the chip is a toggle button with aria-pressed. */
  selected?: boolean;
  onSelectedChange?: (selected: boolean) => void;
  leadingIcon?: ReactNode;
  /** Shows a remove button. */
  onRemove?: () => void;
}

export function Chip({
  selected,
  onSelectedChange,
  leadingIcon,
  onRemove,
  className,
  children,
  onClick,
  ...props
}: ChipProps) {
  const toggle = selected !== undefined;
  return (
    <span className={cn(chipVariants({ selected: !!selected, removable: !!onRemove }), className)}>
      <button
        type="button"
        aria-pressed={toggle ? selected : undefined}
        onClick={(e) => {
          onClick?.(e);
          if (toggle) onSelectedChange?.(!selected);
        }}
        className="inline-flex items-center gap-1.5 outline-none"
        {...props}
      >
        {leadingIcon}
        {children}
      </button>
      {onRemove && (
        <button
          type="button"
          onClick={onRemove}
          aria-label={`Remove ${typeof children === 'string' ? children : ''}`.trim()}
          className="inline-flex size-5 items-center justify-center rounded-full opacity-70 outline-none hover:bg-surface-sunken hover:opacity-100"
        >
          <XIcon className="size-3.5" />
        </button>
      )}
    </span>
  );
}
