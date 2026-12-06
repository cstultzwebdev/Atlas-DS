import { Fragment, type ComponentProps, type ReactNode } from 'react';

import { cn } from '@/lib/cn';

import { CheckIcon } from '../icons';

export interface StepperStep {
  title: ReactNode;
  description?: ReactNode;
}

export type StepStatus = 'complete' | 'current' | 'upcoming';

export interface StepperProps extends ComponentProps<'ol'> {
  steps: StepperStep[];
  /** 0-based index of the current step. Earlier steps are complete. */
  current: number;
}

const indicator: Record<StepStatus, string> = {
  complete: 'bg-primary text-primary-fg',
  current: 'border-2 border-primary bg-surface text-primary',
  upcoming: 'border border-border-strong bg-surface text-fg-muted',
};

/** Material `stepper` / PrimeNG `Steps`. The current step gets `aria-current="step"`. */
export function Stepper({ steps, current, className, ...props }: StepperProps) {
  return (
    <ol className={cn('flex items-center gap-4', className)} {...props}>
      {steps.map((step, i) => {
        const status: StepStatus =
          i < current ? 'complete' : i === current ? 'current' : 'upcoming';
        return (
          <Fragment key={i}>
            <li
              aria-current={status === 'current' ? 'step' : undefined}
              className="flex shrink-0 items-center gap-3"
            >
              <span
                className={cn(
                  'inline-flex size-8 items-center justify-center rounded-full type-label',
                  indicator[status],
                )}
              >
                {status === 'complete' ? <CheckIcon className="size-4" /> : i + 1}
                {status === 'complete' && <span className="sr-only">Completed: </span>}
              </span>
              <span className="flex flex-col gap-0.5">
                <span
                  className={cn('type-label', status === 'upcoming' ? 'text-fg-muted' : 'text-fg')}
                >
                  {step.title}
                </span>
                {step.description && (
                  <span className="type-caption text-fg-subtle">{step.description}</span>
                )}
              </span>
            </li>
            {i < steps.length - 1 && (
              <li
                aria-hidden
                className={cn(
                  'h-0.5 min-w-6 flex-1 rounded-full',
                  i < current ? 'bg-primary' : 'bg-border',
                )}
              />
            )}
          </Fragment>
        );
      })}
    </ol>
  );
}
