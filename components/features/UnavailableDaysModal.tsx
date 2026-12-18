"use client";

import { useMemo, useState } from "react";
import {
  Button,
  Calendar,
  CalendarIcon,
  type CalendarRange,
  Callout,
  Input,
  Modal,
} from "@/components/ui";
import type {
  UnavailableRangeItem,
  UpcomingCallItem,
} from "@/lib/bookings-store";

export interface UnavailableSelectionPayload {
  year: number;
  month: number;
  monthShort: string;
  start: number;
  end: number;
  note: string;
}

export interface UnavailableDaysModalProps {
  open: boolean;
  existingUnavailable?: readonly UnavailableRangeItem[];
  upcomingCalls?: readonly UpcomingCallItem[];
  onClose: () => void;
  onConfirm?: (payload: UnavailableSelectionPayload) => void;
}

const DEFAULT_YEAR = 2026;
const DEFAULT_MONTH = 9; // October 2026

function formatSingleDay(year: number, month: number, day: number): string {
  return new Intl.DateTimeFormat("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  }).format(new Date(year, month, day));
}

function getMonthShortUpper(year: number, month: number): string {
  return new Intl.DateTimeFormat("en-US", { month: "short" })
    .format(new Date(year, month, 1))
    .toUpperCase();
}

function getDefaultRangeForMonth(
  year: number,
  month: number,
  disabledSet: Set<number>,
): CalendarRange | null {
  if (
    year === DEFAULT_YEAR &&
    month === DEFAULT_MONTH &&
    !disabledSet.has(20) &&
    !disabledSet.has(21) &&
    !disabledSet.has(22)
  ) {
    return { start: 20, end: 22 };
  }
  return null;
}

export function UnavailableDaysModal({
  open,
  existingUnavailable = [],
  upcomingCalls = [],
  onClose,
  onConfirm,
}: UnavailableDaysModalProps) {
  const [viewDate, setViewDate] = useState<{ year: number; month: number }>({
    year: DEFAULT_YEAR,
    month: DEFAULT_MONTH,
  });
  const [note, setNote] = useState("Goa shoot");

  const { year, month } = viewDate;
  const monthShort = getMonthShortUpper(year, month);
  const monthDisplayShort = new Intl.DateTimeFormat("en-US", {
    month: "short",
  }).format(new Date(year, month, 1));

  // Existing unavailable entries for the currently viewed month/year
  const monthUnavailableEntries = useMemo(
    () =>
      existingUnavailable.filter(
        (item) => item.year === year && item.month === month,
      ),
    [existingUnavailable, year, month],
  );

  // Past days (1-11 in Oct 2026) + any days already marked unavailable in this month
  const disabledDays = useMemo(() => {
    const set = new Set<number>();
    if (year === DEFAULT_YEAR && month === DEFAULT_MONTH) {
      for (let d = 1; d <= 11; d++) set.add(d);
    }
    for (const entry of monthUnavailableEntries) {
      for (let d = entry.startDay; d <= entry.endDay; d++) {
        set.add(d);
      }
    }
    return Array.from(set).sort((a, b) => a - b);
  }, [year, month, monthUnavailableEntries]);

  const disabledSet = useMemo(() => new Set(disabledDays), [disabledDays]);

  const [range, setRange] = useState<CalendarRange | null>(() =>
    getDefaultRangeForMonth(DEFAULT_YEAR, DEFAULT_MONTH, disabledSet),
  );

  const footnoteText = useMemo(() => {
    if (monthUnavailableEntries.length === 0) return undefined;
    const parts = monthUnavailableEntries.map((entry) => {
      const rangeStr =
        entry.startDay === entry.endDay
          ? `${monthDisplayShort} ${entry.startDay}`
          : `${monthDisplayShort} ${entry.startDay}–${entry.endDay}`;
      return `${rangeStr} is already unavailable (${entry.title})`;
    });
    return parts.join(" · ");
  }, [monthUnavailableEntries, monthDisplayShort]);

  const overlappingCalls = useMemo(() => {
    if (!range) return [];
    return upcomingCalls.filter((call) => {
      const callYear = call.year ?? DEFAULT_YEAR;
      const callMonth = call.month ?? DEFAULT_MONTH;
      const callDay = call.dayOfMonth ?? Number(call.dayNumber);
      return (
        callYear === year &&
        callMonth === month &&
        callDay >= range.start &&
        callDay <= range.end
      );
    });
  }, [upcomingCalls, year, month, range]);

  const switchMonth = (delta: number) => {
    const next = new Date(year, month + delta, 1);
    const nextYear = next.getFullYear();
    const nextMonth = next.getMonth();
    const nextDisabled = new Set<number>();

    if (nextYear === DEFAULT_YEAR && nextMonth === DEFAULT_MONTH) {
      for (let d = 1; d <= 11; d++) nextDisabled.add(d);
    }
    for (const entry of existingUnavailable) {
      if (entry.year === nextYear && entry.month === nextMonth) {
        for (let d = entry.startDay; d <= entry.endDay; d++) {
          nextDisabled.add(d);
        }
      }
    }

    setViewDate({ year: nextYear, month: nextMonth });
    setRange(getDefaultRangeForMonth(nextYear, nextMonth, nextDisabled));
  };

  const summaryLabel = useMemo(() => {
    if (!range) return "Select dates on the calendar";
    const dayCount = range.end - range.start + 1;
    if (dayCount === 1) {
      return `${formatSingleDay(year, month, range.start)} · 1 day unavailable`;
    }
    return `${formatSingleDay(year, month, range.start)} – ${formatSingleDay(year, month, range.end)} · ${dayCount} days unavailable`;
  }, [year, month, range]);

  const canPrevMonth =
    year > DEFAULT_YEAR || (year === DEFAULT_YEAR && month > DEFAULT_MONTH);

  const isRangeValid =
    Boolean(range) &&
    Array.from(
      { length: (range?.end ?? 0) - (range?.start ?? 0) + 1 },
      (_, idx) => (range?.start ?? 0) + idx,
    ).every((d) => !disabledSet.has(d));

  return (
    <Modal
      open={open}
      onClose={onClose}
      maxWidthClassName="max-w-[440px]"
      title="Add unavailable days"
      subtitle="Pick the days you're not available. No one can book you on these days."
      footer={
        <>
          <Button variant="secondary" size="md" onClick={onClose}>
            Cancel
          </Button>
          <Button
            variant="primary"
            size="md"
            disabled={!isRangeValid}
            onClick={() => {
              if (!range || !isRangeValid) return;
              onConfirm?.({
                year,
                month,
                monthShort,
                start: range.start,
                end: range.end,
                note,
              });
              onClose();
            }}
          >
            Add unavailable days
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-3">
        <Calendar
          year={year}
          month={month}
          disabledDays={disabledDays}
          range={range}
          onSelectRange={setRange}
          disablePrev={!canPrevMonth}
          onPrevMonth={() => switchMonth(-1)}
          onNextMonth={() => switchMonth(1)}
          footnote={footnoteText}
        />

        <div className="flex items-center gap-2 rounded-[var(--radius-sm)] bg-surface-muted px-3 py-2 text-xs font-medium text-text-primary">
          <CalendarIcon className="h-3.5 w-3.5 shrink-0 text-text-muted" />
          <span>{summaryLabel}</span>
        </div>

        <Input
          label="Note for yourself (optional)"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="e.g., Travelling, Brand shoot"
        />

        {overlappingCalls.length > 0 && (
          <Callout
            variant="warning"
            title={`${overlappingCalls.length} booked ${overlappingCalls.length === 1 ? "call falls" : "calls fall"} on these days`}
          >
            <div className="flex flex-col gap-1 text-text-primary">
              {overlappingCalls.map((call) => {
                const rawParts = call.timeRange.split("–").map((s) => s.trim());
                const endPeriod = rawParts[1]?.match(/\b(AM|PM)\b/i)?.[1]?.toUpperCase();
                const rawStart = rawParts[0] ?? call.timeRange;
                const startClock =
                  /\b(AM|PM)\b/i.test(rawStart) || !endPeriod
                    ? rawStart
                    : `${rawStart} ${endPeriod}`;
                const dayLabel = formatSingleDay(
                  call.year ?? year,
                  call.month ?? month,
                  call.dayOfMonth ?? Number(call.dayNumber),
                );
                return (
                  <p key={call.id} className="text-xs text-text-primary">
                    <strong className="font-semibold">{call.name}</strong>{" "}
                    <span className="text-text-secondary">
                      {dayLabel} · {startClock} · {call.callType}
                    </span>
                  </p>
                );
              })}
            </div>
            <p className="mt-1.5 text-[11px] leading-relaxed text-warning-text">
              These calls stay booked. If you can&apos;t make one, cancel it from
              Upcoming — they&apos;ll get your booking link to pick another time.
            </p>
          </Callout>
        )}
      </div>
    </Modal>
  );
}
