import { Select as BaseSelect } from '@base-ui/react/select';
import { useId, type ReactNode } from 'react';

import { cn } from '@/lib/cn';

import { CheckIcon, ChevronDownIcon } from '../icons';

export interface SelectItem {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface SelectProps {
  label: string;
  hideLabel?: boolean;
  items: SelectItem[];
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (value: string | null) => void;
  placeholder?: string;
  hint?: ReactNode;
  error?: ReactNode;
  disabled?: boolean;
  required?: boolean;
  name?: string;
  className?: string;
}

/**
 * Base UI Select: keyboard nav, type-ahead, focus management, portal + collision-aware
 * positioning. We own the look: every state is a data attribute (data-popup-open,
 * data-placeholder, data-highlighted, data-selected, data-starting-style, data-ending-style).
 * Anatomy matches the Figma layers: Select.Label, Select.Trigger, Select.Value, Select.Icon,
 * Select.Popup, Select.Item, Select.ItemText, Select.ItemIndicator.
 */
export function Select({
  label,
  hideLabel,
  items,
  value,
  defaultValue,
  onValueChange,
  placeholder = 'Select…',
  hint,
  error,
  disabled,
  required,
  name,
  className,
}: SelectProps) {
  const messageId = useId();
  const message = error ?? hint;

  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <BaseSelect.Root
        items={items}
        value={value}
        defaultValue={defaultValue}
        onValueChange={(v) => onValueChange?.((v as string | null) ?? null)}
        disabled={disabled}
        required={required}
        name={name}
      >
        <BaseSelect.Label className={cn('type-label text-fg', hideLabel && 'sr-only')}>
          {label}
        </BaseSelect.Label>
        <BaseSelect.Trigger
          aria-invalid={error ? true : undefined}
          aria-describedby={message ? messageId : undefined}
          className={cn(
            'flex h-10 w-full items-center gap-2 rounded-md border border-border-input bg-surface px-3 text-left type-body-md text-fg',
            'transition-colors',
            'focus-visible:border-ring focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-ring-subtle',
            'data-popup-open:border-ring',
            'aria-invalid:border-danger',
            'data-disabled:cursor-not-allowed data-disabled:bg-surface-sunken data-disabled:opacity-60',
          )}
        >
          <BaseSelect.Value
            placeholder={placeholder}
            className="flex-1 truncate data-placeholder:text-fg-subtle"
          />
          <BaseSelect.Icon className="text-fg-muted transition-transform data-popup-open:rotate-180">
            <ChevronDownIcon className="size-4" />
          </BaseSelect.Icon>
        </BaseSelect.Trigger>

        <BaseSelect.Portal>
          <BaseSelect.Positioner
            sideOffset={4}
            alignItemWithTrigger={false}
            className="z-50 outline-none"
          >
            <BaseSelect.Popup
              className={cn(
                'max-h-(--available-height) w-(--anchor-width) overflow-y-auto rounded-lg border border-border bg-surface-raised p-1 shadow-lg',
                'origin-(--transform-origin) transition-[opacity,scale] duration-150',
                'data-starting-style:scale-95 data-starting-style:opacity-0',
                'data-ending-style:scale-95 data-ending-style:opacity-0',
              )}
            >
              <BaseSelect.List className="flex flex-col gap-0.5 outline-none">
                {items.map((item) => (
                  <BaseSelect.Item
                    key={item.value}
                    value={item.value}
                    disabled={item.disabled}
                    className={cn(
                      'flex cursor-default items-center gap-2 rounded-md px-2 py-1.5 type-body-sm text-fg outline-none select-none',
                      'data-highlighted:bg-surface-sunken',
                      'data-selected:type-label',
                      'data-disabled:opacity-50',
                    )}
                  >
                    <BaseSelect.ItemText className="flex-1">{item.label}</BaseSelect.ItemText>
                    <BaseSelect.ItemIndicator className="text-primary">
                      <CheckIcon className="size-4" />
                    </BaseSelect.ItemIndicator>
                  </BaseSelect.Item>
                ))}
              </BaseSelect.List>
            </BaseSelect.Popup>
          </BaseSelect.Positioner>
        </BaseSelect.Portal>
      </BaseSelect.Root>

      {message && (
        <p
          id={messageId}
          role={error ? 'alert' : undefined}
          className={cn('type-body-sm', error ? 'text-danger' : 'text-fg-muted')}
        >
          {message}
        </p>
      )}
    </div>
  );
}
