import { cva, type VariantProps } from 'class-variance-authority';

import { cn } from '@/lib/cn';

const spinnerVariants = cva('animate-spin', {
  variants: {
    size: { sm: 'size-4', md: 'size-6', lg: 'size-10' },
  },
  defaultVariants: { size: 'md' },
});

export interface SpinnerProps extends VariantProps<typeof spinnerVariants> {
  /** Accessible label announced to screen readers. */
  label?: string;
  className?: string;
}

export function Spinner({ size, label = 'Loading', className }: SpinnerProps) {
  return (
    <span role="status" className={cn('inline-flex', className)}>
      <svg viewBox="0 0 24 24" fill="none" className={spinnerVariants({ size })} aria-hidden="true">
        <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" opacity="0.25" />
        <path
          d="M22 12a10 10 0 0 0-10-10"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
        />
      </svg>
      <span className="sr-only">{label}</span>
    </span>
  );
}
