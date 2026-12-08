import { Combobox as BaseCombobox } from '@base-ui/react/combobox';
import { useId, useMemo, type ReactNode } from 'react';

import { cn } from '@/lib/cn';

import { CheckIcon, ChevronDownIcon, XIcon } from '../icons';

export interface ComboboxItem {
  value: string;
  label: string;
  /** Items with a group are listed under that heading, in the order groups first appear. */
  group?: string;
}

export interface ComboboxProps {
  label: string;
  hideLabel?: boolean;
  items: ComboboxItem[];
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (value: string | null) => void;
  placeholder?: string;
  hint?: ReactNode;
  error?: ReactNode;
  /** Shown when typing matches nothing. */
  emptyMessage?: ReactNode;
  disabled?: boolean;
  required?: boolean;
  name?: string;
  className?: string;
}

interface Group {
  value: string;
  items: ComboboxItem[];
}

const sameItem = (a: ComboboxItem, b: ComboboxItem) => a.value === b.value;

/**
 * Base UI Combobox: a text input that filters a list as you type, for picking one of many items
 * (a Select gets unwieldy past a few dozen). Keyboard: arrows move through matches, Enter picks,
 * Escape closes. Optional grouping with sticky headings. Same field anatomy as Select: label,
 * control, hint or error. States are data attributes (data-popup-open, data-highlighted,
 * data-selected, data-empty, data-starting-style, data-ending-style).
 */
export function Combobox({
  label,
  hideLabel,
  items,
  value,
  defaultValue,
  onValueChange,
  placeholder,
  hint,
  error,
  emptyMessage = 'No matches.',
  disabled,
  required,
  name,
  className,
}: ComboboxProps) {
  const inputId = useId();
  const messageId = useId();
  const message = error ?? hint;

  const grouped = items.some((i) => i.group);
  const groups = useMemo(() => {
    if (!grouped) return undefined;
    const map = new Map<string, ComboboxItem[]>();
    for (const item of items) {
      const key = item.group ?? '';
      map.set(key, [...(map.get(key) ?? []), item]);
    }
    return [...map].map(([g, list]): Group => ({ value: g, items: list }));
  }, [items, grouped]);

  const byValue = useMemo(() => new Map(items.map((i) => [i.value, i])), [items]);
  const find = (v: string | null | undefined) =>
    v === undefined ? undefined : v === null ? null : (byValue.get(v) ?? null);

  const renderItem = (item: ComboboxItem) => (
    <BaseCombobox.Item
      key={item.value}
      value={item}
      className={cn(
        'flex cursor-default items-center gap-2 rounded-md px-2 py-1.5 type-body-sm text-fg outline-none select-none',
        'data-highlighted:bg-surface-sunken',
        'data-selected:type-label',
      )}
    >
      <span className="flex-1">{item.label}</span>
      <BaseCombobox.ItemIndicator className="text-primary">
        <CheckIcon className="size-4" />
      </BaseCombobox.ItemIndicator>
    </BaseCombobox.Item>
  );

  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <BaseCombobox.Root<ComboboxItem>
        items={groups ?? items}
        value={find(value)}
        defaultValue={find(defaultValue)}
        onValueChange={(v) => onValueChange?.((v as ComboboxItem | null)?.value ?? null)}
        isItemEqualToValue={sameItem}
        disabled={disabled}
        required={required}
        name={name}
        autoHighlight
      >
        <label htmlFor={inputId} className={cn('type-label text-fg', hideLabel && 'sr-only')}>
          {label}
        </label>
        <BaseCombobox.InputGroup
          className={cn(
            'relative flex h-10 w-full items-center rounded-md border border-border-input bg-surface transition-colors',
            'focus-within:border-ring focus-within:outline-2 focus-within:outline-offset-0 focus-within:outline-ring-subtle',
            error && 'border-danger',
            disabled && 'cursor-not-allowed bg-surface-sunken opacity-60',
          )}
        >
          <BaseCombobox.Input
            id={inputId}
            placeholder={placeholder}
            aria-invalid={error ? true : undefined}
            aria-describedby={message ? messageId : undefined}
            className="h-full min-w-0 flex-1 rounded-md bg-transparent pr-16 pl-3 type-body-md text-fg outline-none placeholder:text-fg-subtle disabled:cursor-not-allowed"
          />
          <div className="absolute inset-y-0 right-1 flex items-center">
            <BaseCombobox.Clear
              aria-label={`Clear ${label}`}
              className="grid size-7 place-items-center rounded-sm text-fg-muted hover:text-fg focus-visible:outline-2 focus-visible:outline-ring"
            >
              <XIcon className="size-4" />
            </BaseCombobox.Clear>
            <BaseCombobox.Trigger
              aria-label={`Show ${label} options`}
              className="grid size-7 place-items-center rounded-sm text-fg-muted hover:text-fg focus-visible:outline-2 focus-visible:outline-ring data-popup-open:[&>svg]:rotate-180"
            >
              <ChevronDownIcon className="size-4 transition-transform" />
            </BaseCombobox.Trigger>
          </div>
        </BaseCombobox.InputGroup>

        <BaseCombobox.Portal>
          <BaseCombobox.Positioner sideOffset={4} className="z-50 outline-none">
            <BaseCombobox.Popup
              className={cn(
                'w-(--anchor-width) max-w-(--available-width) rounded-lg border border-border bg-surface-raised shadow-lg',
                'origin-(--transform-origin) transition-[opacity,scale] duration-150',
                'data-starting-style:scale-95 data-starting-style:opacity-0',
                'data-ending-style:scale-95 data-ending-style:opacity-0',
              )}
            >
              <BaseCombobox.Empty className="px-3 py-3 type-body-sm text-fg-muted empty:hidden">
                {emptyMessage}
              </BaseCombobox.Empty>
              <BaseCombobox.List className="max-h-[min(20rem,var(--available-height))] scroll-py-1 overflow-y-auto overscroll-contain p-1 outline-none data-empty:p-0">
                {groups
                  ? (group: Group) => (
                      <BaseCombobox.Group key={group.value} items={group.items} className="pb-1">
                        <BaseCombobox.GroupLabel className="sticky top-0 z-10 bg-surface-raised px-2 pt-2 pb-1 type-caption text-fg-muted">
                          {group.value}
                        </BaseCombobox.GroupLabel>
                        <BaseCombobox.Collection>{renderItem}</BaseCombobox.Collection>
                      </BaseCombobox.Group>
                    )
                  : renderItem}
              </BaseCombobox.List>
            </BaseCombobox.Popup>
          </BaseCombobox.Positioner>
        </BaseCombobox.Portal>
      </BaseCombobox.Root>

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
