import { Tabs as BaseTabs } from '@base-ui/react/tabs';
import type { ComponentProps, JSXElementConstructor } from 'react';

import { cn } from '@/lib/cn';

/** Base UI parts accept className as string | (state) => string; our wrappers take a string. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type WithClass<T extends JSXElementConstructor<any>> = Omit<ComponentProps<T>, 'className'> & {
  className?: string;
};

/**
 * Compound tabs on Base UI. Anatomy = Figma: Tabs.List › Tabs.Tab (+ Tabs.Indicator) and Tabs.Panel.
 * The active tab gets data-active; the indicator slides using the CSS variables Base UI sets
 * (--active-tab-left / --active-tab-width).
 */
export function Tabs({ className, ...props }: WithClass<typeof BaseTabs.Root>) {
  return <BaseTabs.Root className={cn('flex flex-col', className)} {...props} />;
}

export function TabsList({ className, children, ...props }: WithClass<typeof BaseTabs.List>) {
  return (
    <BaseTabs.List
      className={cn('relative flex gap-1 border-b border-border', className)}
      {...props}
    >
      {children}
      <BaseTabs.Indicator className="absolute -bottom-px left-(--active-tab-left) h-0.5 w-(--active-tab-width) rounded-full bg-primary transition-[left,width] duration-200" />
    </BaseTabs.List>
  );
}

export function TabsTab({ className, ...props }: WithClass<typeof BaseTabs.Tab>) {
  return (
    <BaseTabs.Tab
      className={cn(
        'px-3 pt-2 pb-3 type-label text-fg-muted transition-colors outline-none',
        'hover:text-fg data-active:text-fg',
        'focus-visible:rounded-md focus-visible:outline-2 focus-visible:outline-ring',
        'data-disabled:opacity-50',
        className,
      )}
      {...props}
    />
  );
}

export function TabsPanel({ className, ...props }: WithClass<typeof BaseTabs.Panel>) {
  return (
    <BaseTabs.Panel
      className={cn(
        'pt-4 outline-none focus-visible:outline-2 focus-visible:outline-ring',
        className,
      )}
      {...props}
    />
  );
}
