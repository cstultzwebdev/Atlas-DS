import { cva, type VariantProps } from 'class-variance-authority';

import { cn } from '@/lib/cn';

/** Circular progress (Material `mat-progress-spinner` determinate, PrimeNG `Knob` read-only). */
export const progressCircleVariants = cva(
  'relative inline-flex shrink-0 items-center justify-center',
  {
    variants: {
      size: {
        sm: 'size-10 type-caption',
        md: 'size-16 type-label',
        lg: 'size-24 type-heading-sm',
      },
    },
    defaultVariants: { size: 'md' },
  },
);

const stroke = { sm: 4, md: 6, lg: 8 } as const;

export interface ProgressCircleProps extends VariantProps<typeof progressCircleVariants> {
  value: number;
  max?: number;
  label: string;
  /** Show the percentage in the middle. Default true for md/lg. */
  showValue?: boolean;
  className?: string;
}

export function ProgressCircle({
  value,
  max = 100,
  label,
  size,
  showValue,
  className,
}: ProgressCircleProps) {
  const s = size ?? 'md';
  const pct = Math.min(100, Math.max(0, (value / max) * 100));
  const w = stroke[s];
  const r = 50 - w / 2;
  const c = 2 * Math.PI * r;
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={max}
      className={cn(progressCircleVariants({ size }), className)}
    >
      <svg viewBox="0 0 100 100" className="absolute inset-0 -rotate-90" aria-hidden>
        <circle
          cx="50"
          cy="50"
          r={r}
          fill="none"
          strokeWidth={w}
          className="stroke-surface-sunken"
        />
        <circle
          cx="50"
          cy="50"
          r={r}
          fill="none"
          strokeWidth={w}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - pct / 100)}
          className="stroke-primary transition-[stroke-dashoffset] duration-500"
        />
      </svg>
      {(showValue ?? s !== 'sm') && (
        <span className="relative text-fg tabular-nums">{Math.round(pct)}%</span>
      )}
    </div>
  );
}
