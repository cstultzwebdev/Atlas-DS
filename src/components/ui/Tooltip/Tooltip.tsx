import { Tooltip as BaseTooltip } from '@base-ui/react/tooltip';
import type { ReactElement, ReactNode } from 'react';

import { cn } from '@/lib/cn';

/** Wrap the app once so adjacent tooltips open instantly after the first. */
export const TooltipProvider = BaseTooltip.Provider;

export interface TooltipProps {
  /** Tooltip text. Supplementary only; the trigger must have its own accessible name. */
  content: ReactNode;
  /** The trigger element (usually a Button). Rendered via Base UI's `render` prop. */
  children: ReactElement;
  side?: 'top' | 'bottom' | 'left' | 'right';
}

/** Base UI Tooltip: opens on hover and keyboard focus, with collision-aware positioning. */
export function Tooltip({ content, children, side = 'top' }: TooltipProps) {
  return (
    <BaseTooltip.Root>
      <BaseTooltip.Trigger render={children} />
      <BaseTooltip.Portal>
        <BaseTooltip.Positioner side={side} sideOffset={8} className="z-50">
          <BaseTooltip.Popup
            className={cn(
              'rounded-md bg-fg px-2 py-1 type-caption text-fg-inverse shadow-md',
              'origin-(--transform-origin) transition-[opacity,scale] duration-100',
              'data-starting-style:scale-95 data-starting-style:opacity-0',
              'data-ending-style:scale-95 data-ending-style:opacity-0',
              'data-instant:transition-none',
            )}
          >
            <BaseTooltip.Arrow
              className={cn(
                'size-2 rotate-45 bg-fg',
                'data-[side=bottom]:-top-1 data-[side=top]:-bottom-1',
                'data-[side=left]:-right-1 data-[side=right]:-left-1',
              )}
            />
            {content}
          </BaseTooltip.Popup>
        </BaseTooltip.Positioner>
      </BaseTooltip.Portal>
    </BaseTooltip.Root>
  );
}
