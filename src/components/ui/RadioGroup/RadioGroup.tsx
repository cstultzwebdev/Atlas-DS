import { Radio } from '@base-ui/react/radio';
import { RadioGroup as BaseRadioGroup } from '@base-ui/react/radio-group';
import { useId } from 'react';

import { cn } from '@/lib/cn';

export interface RadioItem {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface RadioGroupProps {
  label: string;
  items: RadioItem[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  name?: string;
  disabled?: boolean;
  className?: string;
}

/** Base UI RadioGroup labelled by a caption (as in Base UI's demo); each Radio wrapped in a <label>. */
export function RadioGroup({ label, items, onValueChange, className, ...props }: RadioGroupProps) {
  const captionId = useId();
  return (
    <BaseRadioGroup
      aria-labelledby={captionId}
      onValueChange={(v) => onValueChange?.(v as string)}
      className={cn('flex flex-col gap-3', className)}
      {...props}
    >
      <span id={captionId} className="type-label text-fg">
        {label}
      </span>
      {items.map((item) => (
        <label
          key={item.value}
          className="inline-flex cursor-pointer items-center gap-2 type-body-sm text-fg has-data-disabled:cursor-not-allowed has-data-disabled:opacity-50"
        >
          <Radio.Root
            value={item.value}
            disabled={item.disabled}
            className={cn(
              'grid size-4 shrink-0 place-items-center rounded-full border border-border-input bg-surface transition-colors',
              'data-checked:border-primary data-checked:bg-primary',
              'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
            )}
          >
            <Radio.Indicator className="size-1.5 rounded-full bg-primary-fg data-unchecked:hidden" />
          </Radio.Root>
          {item.label}
        </label>
      ))}
    </BaseRadioGroup>
  );
}
