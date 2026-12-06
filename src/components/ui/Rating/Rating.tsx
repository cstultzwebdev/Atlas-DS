import { useRef, type KeyboardEvent } from 'react';

import { cn } from '@/lib/cn';

import { StarIcon } from '../icons';

export interface RatingProps {
  value: number;
  onValueChange?: (value: number) => void;
  max?: number;
  /** Shows the value only (role="img"). */
  readOnly?: boolean;
  label?: string;
  className?: string;
}

const star = (on: boolean) => cn('size-5', on ? 'fill-warning text-warning' : 'text-border-strong');

/**
 * Star rating (PrimeNG `Rating`, Bootstrap/Material have none). Interactive mode is a radiogroup:
 * one tab stop, arrow keys move the value.
 */
export function Rating({
  value,
  onValueChange,
  max = 5,
  readOnly,
  label = 'Rating',
  className,
}: RatingProps) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const stars = Array.from({ length: max }, (_, i) => i + 1);

  if (readOnly || !onValueChange) {
    return (
      <span
        role="img"
        aria-label={`${value} out of ${max}`}
        className={cn('inline-flex gap-0.5', className)}
      >
        {stars.map((n) => (
          <StarIcon key={n} className={star(n <= value)} />
        ))}
      </span>
    );
  }

  const set = (n: number) => {
    const next = Math.min(max, Math.max(1, n));
    onValueChange(next);
    refs.current[next - 1]?.focus();
  };
  const onKeyDown = (e: KeyboardEvent) => {
    const step = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key];
    if (step) {
      e.preventDefault();
      set((value || 0) + step);
    } else if (e.key === 'Home') set(1);
    else if (e.key === 'End') set(max);
  };

  return (
    <div
      role="radiogroup"
      tabIndex={-1}
      aria-label={label}
      onKeyDown={onKeyDown}
      className={cn('inline-flex gap-0.5', className)}
    >
      {stars.map((n) => (
        <button
          key={n}
          ref={(el) => {
            refs.current[n - 1] = el;
          }}
          type="button"
          role="radio"
          aria-checked={n === value}
          aria-label={`${n} star${n > 1 ? 's' : ''}`}
          tabIndex={n === (value || 1) ? 0 : -1}
          onClick={() => onValueChange(n)}
          className="rounded-sm transition-transform hover:scale-110 focus-visible:outline-2 focus-visible:outline-ring"
        >
          <StarIcon className={star(n <= value)} />
        </button>
      ))}
    </div>
  );
}
