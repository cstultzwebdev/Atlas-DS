import { Accordion as BaseAccordion } from '@base-ui/react/accordion';
import type { ReactNode } from 'react';

import { cn } from '@/lib/cn';

import { ChevronDownIcon } from '../icons';

export interface AccordionItem {
  value: string;
  title: ReactNode;
  content: ReactNode;
  disabled?: boolean;
}

export interface AccordionProps {
  items: AccordionItem[];
  /** Values of initially open items (Base UI's value is an array). */
  defaultValue?: string[];
  /** Allow more than one item open at once. */
  multiple?: boolean;
  className?: string;
}

/** Base UI Accordion: Header › Trigger (button + aria-expanded) and an animated Panel. */
export function Accordion({ items, defaultValue, multiple, className }: AccordionProps) {
  return (
    <BaseAccordion.Root
      defaultValue={defaultValue}
      multiple={multiple}
      className={cn('flex flex-col', className)}
    >
      {items.map((item) => (
        <BaseAccordion.Item
          key={item.value}
          value={item.value}
          disabled={item.disabled}
          className="border-b border-border"
        >
          <BaseAccordion.Header>
            <BaseAccordion.Trigger
              className={cn(
                'group flex w-full items-center justify-between gap-4 py-4 text-left type-heading-sm text-fg',
                'focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-ring',
                'data-disabled:opacity-50',
              )}
            >
              {item.title}
              <ChevronDownIcon className="size-4 shrink-0 text-fg-muted transition-transform duration-200 group-data-panel-open:rotate-180" />
            </BaseAccordion.Trigger>
          </BaseAccordion.Header>
          <BaseAccordion.Panel
            className={cn(
              'h-(--accordion-panel-height) overflow-hidden transition-[height] duration-200',
              'data-ending-style:h-0 data-starting-style:h-0',
            )}
          >
            <div className="pb-4 type-body-sm text-fg-muted">{item.content}</div>
          </BaseAccordion.Panel>
        </BaseAccordion.Item>
      ))}
    </BaseAccordion.Root>
  );
}
