import { Menu as BaseMenu } from '@base-ui/react/menu';
import type { ReactElement, ReactNode } from 'react';

import { cn } from '@/lib/cn';

export interface MenuProps {
  /** Element that opens the menu (usually a Button). */
  trigger: ReactElement;
  children: ReactNode;
  side?: 'top' | 'bottom' | 'left' | 'right';
  align?: 'start' | 'center' | 'end';
}

/** Base UI Menu: roving focus, type-ahead, Esc to close, focus returns to the trigger. */
export function Menu({ trigger, children, side = 'bottom', align = 'start' }: MenuProps) {
  return (
    <BaseMenu.Root>
      <BaseMenu.Trigger render={trigger} />
      <BaseMenu.Portal>
        <BaseMenu.Positioner side={side} align={align} sideOffset={4} className="z-50 outline-none">
          <BaseMenu.Popup
            className={cn(
              'flex w-56 flex-col gap-0.5 rounded-lg border border-border bg-surface-raised p-1 shadow-lg outline-none',
              'origin-(--transform-origin) transition-[opacity,scale] duration-150',
              'data-starting-style:scale-95 data-starting-style:opacity-0',
              'data-ending-style:scale-95 data-ending-style:opacity-0',
            )}
          >
            {children}
          </BaseMenu.Popup>
        </BaseMenu.Positioner>
      </BaseMenu.Portal>
    </BaseMenu.Root>
  );
}

export interface MenuItemProps {
  children: ReactNode;
  icon?: ReactNode;
  shortcut?: string;
  tone?: 'default' | 'danger';
  disabled?: boolean;
  onClick?: () => void;
}

export function MenuItem({
  children,
  icon,
  shortcut,
  tone = 'default',
  disabled,
  onClick,
}: MenuItemProps) {
  return (
    <BaseMenu.Item
      disabled={disabled}
      onClick={onClick}
      className={cn(
        'flex cursor-default items-center gap-2 rounded-md px-2 py-1.5 type-body-sm outline-none select-none',
        tone === 'danger' ? 'text-danger' : 'text-fg',
        'data-disabled:opacity-50 data-highlighted:bg-surface-sunken',
      )}
    >
      {icon && (
        <span
          className={cn('size-4 shrink-0', tone === 'danger' ? 'text-danger' : 'text-fg-muted')}
        >
          {icon}
        </span>
      )}
      <span className="flex-1">{children}</span>
      {shortcut && <kbd className="type-caption text-fg-subtle">{shortcut}</kbd>}
    </BaseMenu.Item>
  );
}

export function MenuSeparator() {
  return <BaseMenu.Separator className="my-1 h-px bg-border" />;
}

export function MenuGroup({ label, children }: { label: string; children: ReactNode }) {
  return (
    <BaseMenu.Group className="flex flex-col gap-0.5">
      <BaseMenu.GroupLabel className="px-2 py-1.5 type-caption text-fg-subtle">
        {label}
      </BaseMenu.GroupLabel>
      {children}
    </BaseMenu.Group>
  );
}
