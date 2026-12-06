import { useMemo, useRef, useState, type KeyboardEvent } from 'react';

import { cn } from '@/lib/cn';

import { Button } from '../Button';
import { ChevronLeftIcon, ChevronRightIcon } from '../icons';

const day0 = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const addMonths = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth() + n, 1);
const same = (a?: Date, b?: Date) => !!a && !!b && a.toDateString() === b.toDateString();

/** 6 × 7 days for the month containing `month`, weeks starting on `weekStartsOn` (0 = Sunday). */
export function getMonthGrid(month: Date, weekStartsOn = 0): Date[] {
  const first = new Date(month.getFullYear(), month.getMonth(), 1);
  const start = addDays(first, -((first.getDay() - weekStartsOn + 7) % 7));
  return Array.from({ length: 42 }, (_, i) => addDays(start, i));
}

export const calendarDayClasses =
  'inline-flex size-10 items-center justify-center rounded-md type-body-sm text-fg transition-colors hover:bg-surface-sunken focus-visible:outline-2 focus-visible:outline-ring data-today:type-label data-today:text-primary data-today:ring-1 data-today:ring-primary data-today:ring-inset data-outside:text-fg-subtle aria-selected:bg-primary aria-selected:type-label aria-selected:text-primary-fg aria-selected:ring-0 disabled:pointer-events-none disabled:text-fg-subtle disabled:line-through disabled:opacity-50';

export interface CalendarProps {
  value?: Date;
  defaultValue?: Date;
  onValueChange?: (date: Date) => void;
  /** Month shown first. Defaults to the value's month or today. */
  defaultMonth?: Date;
  min?: Date;
  max?: Date;
  weekStartsOn?: 0 | 1;
  locale?: string;
  className?: string;
}

/**
 * Month calendar (PrimeNG `Calendar` inline, Material datepicker panel).
 * ARIA grid: one tab stop; arrows move a day/week, PageUp/PageDown a month, Home/End the week.
 * Pair with Popover + Input to build a DatePicker.
 */
export function Calendar({
  value,
  defaultValue,
  onValueChange,
  defaultMonth,
  min,
  max,
  weekStartsOn = 0,
  locale,
  className,
}: CalendarProps) {
  const [inner, setInner] = useState(defaultValue);
  const selected = value ?? inner;
  const today = day0(new Date());
  const [focused, setFocused] = useState(day0(selected ?? defaultMonth ?? today));
  const month = new Date(focused.getFullYear(), focused.getMonth(), 1);
  const grid = useMemo(() => getMonthGrid(month, weekStartsOn), [month.getTime(), weekStartsOn]); // eslint-disable-line react-hooks/exhaustive-deps
  const gridRef = useRef<HTMLDivElement>(null);

  const fmtTitle = new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric' });
  const fmtDay = new Intl.DateTimeFormat(locale, { weekday: 'short' });
  const fmtLong = new Intl.DateTimeFormat(locale, { dateStyle: 'full' });
  const disabled = (d: Date) => (!!min && d < day0(min)) || (!!max && d > day0(max));

  const move = (d: Date) => {
    setFocused(d);
    requestAnimationFrame(() => gridRef.current?.querySelector<HTMLButtonElement>('[tabindex="0"]')?.focus());
  };
  const pick = (d: Date) => {
    if (disabled(d)) return;
    setInner(d);
    setFocused(d);
    onValueChange?.(d);
  };
  const onKeyDown = (e: KeyboardEvent) => {
    const dow = (focused.getDay() - weekStartsOn + 7) % 7;
    const next: Record<string, () => Date> = {
      ArrowLeft: () => addDays(focused, -1),
      ArrowRight: () => addDays(focused, 1),
      ArrowUp: () => addDays(focused, -7),
      ArrowDown: () => addDays(focused, 7),
      PageUp: () => new Date(focused.getFullYear(), focused.getMonth() - 1, focused.getDate()),
      PageDown: () => new Date(focused.getFullYear(), focused.getMonth() + 1, focused.getDate()),
      Home: () => addDays(focused, -dow),
      End: () => addDays(focused, 6 - dow),
    };
    if (next[e.key]) {
      e.preventDefault();
      move(next[e.key]());
    }
  };

  return (
    <div className={cn('inline-flex flex-col gap-3 rounded-xl border border-border bg-surface-raised p-4 shadow-md', className)}>
      <div className="flex items-center justify-between">
        <Button variant="ghost" size="icon" className="size-8" aria-label="Previous month" onClick={() => setFocused(addMonths(month, -1))}>
          <ChevronLeftIcon className="size-4" />
        </Button>
        <span className="type-label text-fg" aria-live="polite">
          {fmtTitle.format(month)}
        </span>
        <Button variant="ghost" size="icon" className="size-8" aria-label="Next month" onClick={() => setFocused(addMonths(month, 1))}>
          <ChevronRightIcon className="size-4" />
        </Button>
      </div>
      <div role="grid" aria-label={fmtTitle.format(month)} ref={gridRef} onKeyDown={onKeyDown}>
        <div role="row" className="flex">
          {grid.slice(0, 7).map((d) => (
            <span key={d.getDay()} role="columnheader" className="inline-flex h-6 w-10 items-center justify-center type-caption text-fg-subtle">
              {fmtDay.format(d).slice(0, 2)}
            </span>
          ))}
        </div>
        {[0, 1, 2, 3, 4, 5].map((w) => (
          <div role="row" key={w} className="flex">
            {grid.slice(w * 7, w * 7 + 7).map((d) => (
              <span role="gridcell" key={d.getTime()}>
                <button
                  type="button"
                  tabIndex={same(d, focused) ? 0 : -1}
                  aria-selected={same(d, selected) || undefined}
                  aria-label={fmtLong.format(d)}
                  data-today={same(d, today) || undefined}
                  data-outside={d.getMonth() !== month.getMonth() || undefined}
                  disabled={disabled(d)}
                  onClick={() => pick(d)}
                  className={calendarDayClasses}
                >
                  {d.getDate()}
                </button>
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
