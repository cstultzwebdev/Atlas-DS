import { Slider as BaseSlider } from '@base-ui/react/slider';

import { cn } from '@/lib/cn';

export interface SliderProps {
  label: string;
  value?: number;
  defaultValue?: number;
  onValueChange?: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  /** Formats the displayed value, e.g. { style: 'unit', unit: 'second', unitDisplay: 'narrow' } → "60s". */
  format?: Intl.NumberFormatOptions;
  disabled?: boolean;
  className?: string;
}

/** Base UI Slider (single thumb): pointer + keyboard (arrows, PageUp/Down, Home/End). */
export function Slider({ label, onValueChange, className, ...props }: SliderProps) {
  return (
    <BaseSlider.Root
      {...props}
      onValueChange={(v) => onValueChange?.(Array.isArray(v) ? (v[0] ?? 0) : v)}
      className={cn('flex flex-col gap-2 data-disabled:opacity-50', className)}
    >
      <div className="flex items-baseline justify-between gap-4">
        <BaseSlider.Label className="type-label text-fg">{label}</BaseSlider.Label>
        <BaseSlider.Value className="type-body-sm text-fg-muted tabular-nums" />
      </div>
      <BaseSlider.Control className="flex h-5 w-full touch-none items-center select-none">
        <BaseSlider.Track className="relative h-1.5 w-full rounded-full bg-surface-sunken">
          <BaseSlider.Indicator className="rounded-full bg-primary" />
          <BaseSlider.Thumb
            className={cn(
              'size-4 rounded-full bg-surface shadow-sm ring-1 ring-border-strong transition-shadow',
              'data-dragging:ring-2 data-dragging:ring-primary',
              'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
            )}
          />
        </BaseSlider.Track>
      </BaseSlider.Control>
    </BaseSlider.Root>
  );
}
