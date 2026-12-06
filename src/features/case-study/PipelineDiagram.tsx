import { Fragment } from 'react';

import { cn } from '@/lib/cn';

const STEPS = [
  { name: 'Figma', detail: 'Variables + styles' },
  { name: 'tokens/*.json', detail: 'Source of truth' },
  { name: 'build-tokens', detail: 'Contrast gate', highlight: true },
  { name: 'Tailwind v4', detail: '@theme + roles' },
  { name: 'React', detail: 'cva components' },
  { name: 'Storybook', detail: 'Docs + tests' },
];

/** Horizontal on wide screens, vertical on phones. An ordered list, so it reads as a sequence. */
export function PipelineDiagram() {
  return (
    <ol
      aria-label="Design token pipeline"
      className="flex flex-col items-stretch gap-2 md:flex-row md:items-center"
    >
      {STEPS.map((step, i) => (
        <Fragment key={step.name}>
          <li
            className={cn(
              'flex flex-1 flex-col rounded-lg border px-4 py-3',
              step.highlight
                ? 'border-primary bg-accent-subtle text-accent-subtle-fg'
                : 'border-border bg-surface',
            )}
          >
            <span className="type-code">{step.name}</span>
            <span
              className={cn(
                'type-caption',
                step.highlight ? 'text-accent-subtle-fg' : 'text-fg-muted',
              )}
            >
              {step.detail}
            </span>
          </li>
          {i < STEPS.length - 1 && (
            <li aria-hidden="true" className="self-center text-fg-subtle">
              <span className="md:hidden">↓</span>
              <span className="hidden md:inline">→</span>
            </li>
          )}
        </Fragment>
      ))}
    </ol>
  );
}
