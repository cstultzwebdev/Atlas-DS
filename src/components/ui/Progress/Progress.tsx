import { Progress as BaseProgress } from '@base-ui/react/progress';
import { cva, type VariantProps } from 'class-variance-authority';

import { cn } from '@/lib/cn';

const track = cva('w-full overflow-hidden rounded-full bg-surface-sunken', {
  variants: { size: { sm: 'h-1.5', md: 'h-2' } },
  defaultVariants: { size: 'md' },
});

export interface ProgressProps extends VariantProps<typeof track> {
  /** 0–max. `null` = indeterminate. */
  value: number | null;
  max?: number;
  label: string;
  hideLabel?: boolean;
  /** Show the formatted value (e.g. "60%") next to the label. */
  showValue?: boolean;
  format?: Intl.NumberFormatOptions;
  className?: string;
}

/** Base UI Progress: role="progressbar" + aria-valuenow/min/max handled for us. */
export function Progress({
  value,
  max = 100,
  label,
  hideLabel,
  showValue = true,
  format,
  size,
  className,
}: ProgressProps) {
  const pct = value === null ? 0 : Math.min(100, Math.max(0, (value / max) * 100));
  return (
    <BaseProgress.Root
      value={value}
      max={max}
      format={format}
      className={cn('flex flex-col gap-2', className)}
    >
      <div className={cn('flex items-baseline justify-between gap-4', hideLabel && 'sr-only')}>
        <BaseProgress.Label className="type-label text-fg">{label}</BaseProgress.Label>
        {showValue && <BaseProgress.Value className="type-body-sm text-fg-muted tabular-nums" />}
      </div>
      <BaseProgress.Track className={track({ size })}>
        <BaseProgress.Indicator
          className="h-full rounded-full bg-primary transition-[width] duration-300 data-indeterminate:w-1/3 data-indeterminate:animate-pulse"
          style={value === null ? undefined : { width: `${pct}%` }}
        />
      </BaseProgress.Track>
    </BaseProgress.Root>
  );
}
