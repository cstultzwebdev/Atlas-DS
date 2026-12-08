import { Popover as BasePopover } from '@base-ui/react/popover';
import type { ReactElement, ReactNode } from 'react';

import { cn } from '@/lib/cn';

import { XIcon } from '../icons';

export interface PopoverProps {
  trigger: ReactElement;
  title: ReactNode;
  description?: ReactNode;
  children?: ReactNode;
  side?: 'top' | 'bottom' | 'left' | 'right';
  showClose?: boolean;
  /** Extra classes for the panel, e.g. a wider `w-80`. */
  className?: string;
}

/** Base UI Popover: interactive floating panel (unlike Tooltip it can hold links, inputs, buttons). */
export function Popover({
  trigger,
  title,
  description,
  children,
  side = 'bottom',
  showClose = true,
  className,
}: PopoverProps) {
  return (
    <BasePopover.Root>
      <BasePopover.Trigger render={trigger} />
      <BasePopover.Portal>
        <BasePopover.Positioner side={side} sideOffset={8} className="z-50">
          <BasePopover.Popup
            className={cn(
              'w-72 rounded-lg border border-border bg-surface-raised p-4 shadow-lg outline-none',
              'origin-(--transform-origin) transition-[opacity,scale] duration-150',
              'data-starting-style:scale-95 data-starting-style:opacity-0',
              'data-ending-style:scale-95 data-ending-style:opacity-0',
              className,
            )}
          >
            <BasePopover.Arrow
              className={cn(
                'size-2.5 rotate-45 border-border bg-surface-raised',
                'data-[side=bottom]:-top-1.5 data-[side=bottom]:border-t data-[side=bottom]:border-l',
                'data-[side=top]:-bottom-1.5 data-[side=top]:border-r data-[side=top]:border-b',
              )}
            />
            <div className="flex items-start gap-2">
              <BasePopover.Title className="flex-1 type-heading-sm text-fg">
                {title}
              </BasePopover.Title>
              {showClose && (
                <BasePopover.Close
                  aria-label="Close"
                  className="rounded-sm text-fg-subtle hover:text-fg focus-visible:outline-2 focus-visible:outline-ring"
                >
                  <XIcon className="size-4" />
                </BasePopover.Close>
              )}
            </div>
            {description && (
              <BasePopover.Description className="mt-1.5 type-body-sm text-fg-muted">
                {description}
              </BasePopover.Description>
            )}
            {children}
          </BasePopover.Popup>
        </BasePopover.Positioner>
      </BasePopover.Portal>
    </BasePopover.Root>
  );
}
