import { useId, type ReactNode } from 'react';

import { cn } from '@/lib/cn';

interface SectionProps {
  eyebrow?: string;
  title: string;
  children: ReactNode;
  className?: string;
}

export function Section({ eyebrow, title, children, className }: SectionProps) {
  const id = useId();
  return (
    <section aria-labelledby={id} className={cn('flex flex-col gap-6', className)}>
      <div className="flex flex-col gap-1">
        {eyebrow && (
          <p className="type-caption tracking-widest text-accent-subtle-fg uppercase">{eyebrow}</p>
        )}
        <h2 id={id} className="type-display-md text-balance">
          {title}
        </h2>
      </div>
      {children}
    </section>
  );
}

/** Dashed box that makes unfinished content obvious, so it never ships by accident. */
export function Placeholder({ children }: { children: ReactNode }) {
  return (
    <div className="grid min-h-32 place-items-center rounded-lg border border-dashed border-border-strong bg-surface-sunken p-6 text-center type-body-sm text-fg-muted">
      {children}
    </div>
  );
}
