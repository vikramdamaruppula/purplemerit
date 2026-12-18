"use client";

import { cn } from "@/lib/cn";
import { ChevronLeftIcon, ChevronRightIcon } from "./Icons";

export interface CalendarRange {
  start: number;
  end: number;
}

export interface CalendarProps {
  year?: number;
  /** 0-indexed month (0 = January, 9 = October) */
  month?: number;
  monthLabel?: string;
  daysInMonth?: number;
  /** 0 = Monday ... 6 = Sunday offset for day 1 */
  startOffset?: number;
  disabledDays?: readonly number[];
  range: CalendarRange | null;
  onSelectRange: (range: CalendarRange) => void;
  onPrevMonth?: () => void;
  onNextMonth?: () => void;
  disablePrev?: boolean;
  footnote?: string;
}

const WEEKDAYS = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"] as const;

export function Calendar({
  year = 2026,
  month = 9,
  monthLabel,
  daysInMonth,
  startOffset,
  disabledDays = [],
  range,
  onSelectRange,
  onPrevMonth,
  onNextMonth,
  disablePrev = false,
  footnote,
}: CalendarProps) {
  const computedDaysInMonth =
    daysInMonth ?? new Date(year, month + 1, 0).getDate();
  const computedStartOffset =
    startOffset ?? (new Date(year, month, 1).getDay() + 6) % 7;
  const computedMonthLabel =
    monthLabel ??
    new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric" }).format(
      new Date(year, month, 1),
    );

  const disabledSet = new Set(disabledDays);

  const handleDayClick = (day: number) => {
    if (disabledSet.has(day)) return;
    if (range && range.start === range.end && day !== range.start) {
      const nextStart = Math.min(range.start, day);
      const nextEnd = Math.max(range.start, day);
      const spansDisabled = Array.from(
        { length: nextEnd - nextStart + 1 },
        (_, i) => nextStart + i,
      ).some((d) => disabledSet.has(d));

      if (spansDisabled) {
        onSelectRange({ start: day, end: day });
      } else {
        onSelectRange({ start: nextStart, end: nextEnd });
      }
    } else {
      onSelectRange({ start: day, end: day });
    }
  };

  return (
    <div className="rounded-[var(--radius-lg)] border border-border-subtle bg-surface p-3.5">
      {/* Month Header */}
      <div className="mb-2.5 flex items-center justify-between">
        <button
          type="button"
          aria-label="Previous month"
          disabled={disablePrev || !onPrevMonth}
          onClick={onPrevMonth}
          className={cn(
            "inline-flex h-7 w-7 items-center justify-center rounded-[var(--radius-sm)] transition-colors",
            disablePrev || !onPrevMonth
              ? "cursor-not-allowed text-text-disabled opacity-50"
              : "text-text-muted hover:bg-surface-muted hover:text-text-primary cursor-pointer",
          )}
        >
          <ChevronLeftIcon className="h-4 w-4" />
        </button>
        <span className="text-[13px] font-semibold text-text-primary">
          {computedMonthLabel}
        </span>
        <button
          type="button"
          aria-label="Next month"
          disabled={!onNextMonth}
          onClick={onNextMonth}
          className={cn(
            "inline-flex h-7 w-7 items-center justify-center rounded-[var(--radius-sm)] transition-colors",
            !onNextMonth
              ? "cursor-not-allowed text-text-disabled opacity-50"
              : "text-text-muted hover:bg-surface-muted hover:text-text-primary cursor-pointer",
          )}
        >
          <ChevronRightIcon className="h-4 w-4" />
        </button>
      </div>

      {/* Weekday Labels */}
      <div className="mb-1 grid grid-cols-7 text-center">
        {WEEKDAYS.map((wd) => (
          <span key={wd} className="py-1 text-[11px] font-medium text-text-muted">
            {wd}
          </span>
        ))}
      </div>

      {/* Day Grid */}
      <div className="grid grid-cols-7 gap-y-1 text-center">
        {Array.from({ length: computedStartOffset }).map((_, index) => (
          <span key={`empty-${index}`} />
        ))}

        {Array.from({ length: computedDaysInMonth }, (_, i) => i + 1).map((day) => {
          const isDisabled = disabledSet.has(day);
          const isSingle = Boolean(range && range.start === range.end && day === range.start);
          const isStart = Boolean(range && range.start !== range.end && day === range.start);
          const isEnd = Boolean(range && range.start !== range.end && day === range.end);
          const isInRange = Boolean(range && day > range.start && day < range.end);

          return (
            <button
              key={day}
              type="button"
              disabled={isDisabled}
              onClick={() => handleDayClick(day)}
              className={cn(
                "flex h-8 w-full items-center justify-center text-xs font-medium tabular-nums transition-colors",
                isDisabled && "cursor-not-allowed text-text-disabled",
                !isDisabled &&
                  !isSingle &&
                  !isStart &&
                  !isEnd &&
                  !isInRange &&
                  "cursor-pointer rounded-[var(--radius-sm)] text-text-primary hover:bg-surface-muted",
                isInRange && "bg-surface-range text-text-primary cursor-pointer",
                isSingle &&
                  "rounded-[var(--radius-sm)] bg-surface-dark font-semibold text-text-on-dark cursor-pointer",
                isStart &&
                  "rounded-l-[var(--radius-sm)] bg-surface-dark font-semibold text-text-on-dark cursor-pointer",
                isEnd &&
                  "rounded-r-[var(--radius-sm)] bg-surface-dark font-semibold text-text-on-dark cursor-pointer",
              )}
            >
              {day}
            </button>
          );
        })}
      </div>

      {footnote && (
        <p className="mt-2.5 text-[11px] text-text-muted">{footnote}</p>
      )}
    </div>
  );
}
