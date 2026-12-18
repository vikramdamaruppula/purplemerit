"use client";

import { useMemo, useState } from "react";
import {
  Button,
  Callout,
  Card,
  CardHeader,
  Checkbox,
  CheckIcon,
  CloseIcon,
  PlusIcon,
  Select,
  ShieldIcon,
  type SelectOption,
} from "@/components/ui";
import { cn } from "@/lib/cn";

export interface DayAvailability {
  day: string;
  enabled: boolean;
  slots: string[];
}

const DEFAULT_HOURS: DayAvailability[] = [
  { day: "Monday", enabled: true, slots: ["10:00 AM – 1:00 PM", "3:00 – 6:00 PM"] },
  { day: "Tuesday", enabled: true, slots: ["10:00 AM – 1:00 PM", "2:00 – 6:00 PM"] },
  { day: "Wednesday", enabled: true, slots: ["10:00 AM – 6:00 PM"] },
  { day: "Thursday", enabled: true, slots: ["11:00 AM – 1:00 PM", "2:00 – 6:00 PM"] },
  { day: "Friday", enabled: true, slots: ["10:00 AM – 4:00 PM"] },
  { day: "Saturday", enabled: true, slots: ["11:00 AM – 2:00 PM"] },
  { day: "Sunday", enabled: false, slots: [] },
];

const SHORT_DAY_NAMES: Record<string, string> = {
  Monday: "Mon",
  Tuesday: "Tue",
  Wednesday: "Wed",
  Thursday: "Thu",
  Friday: "Fri",
  Saturday: "Sat",
  Sunday: "Sun",
};

function minutesToLabel(totalMins: number): string {
  const normalized = ((totalMins % 1440) + 1440) % 1440;
  const h24 = Math.floor(normalized / 60);
  const mins = normalized % 60;
  const period = h24 >= 12 ? "PM" : "AM";
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h12}:${String(mins).padStart(2, "0")} ${period}`;
}

function parseSingleTime(raw: string, fallbackPeriod?: "AM" | "PM"): number | null {
  const match = raw.trim().match(/^(\d{1,2}):(\d{2})(?:\s*(AM|PM))?$/i);
  if (!match) return null;
  let hours = Number(match[1]);
  const mins = Number(match[2]);
  const period = (match[3]?.toUpperCase() as "AM" | "PM" | undefined) ?? fallbackPeriod;
  if (!period) return null;
  if (period === "AM" && hours === 12) hours = 0;
  if (period === "PM" && hours !== 12) hours += 12;
  return hours * 60 + mins;
}

function parseSlotInterval(slot: string): { start: number; end: number } | null {
  const parts = slot.split(/[–-]/).map((p) => p.trim());
  if (parts.length !== 2) return null;
  const endPeriodMatch = parts[1].match(/\b(AM|PM)\b/i);
  const endPeriod = endPeriodMatch?.[1].toUpperCase() as "AM" | "PM" | undefined;
  const end = parseSingleTime(parts[1], endPeriod);
  if (end === null) return null;

  let start = parseSingleTime(parts[0], endPeriod);
  if (start === null) return null;

  // Handle shorthand like "11:00 – 1:00 PM" where start omits AM
  if (start >= end && !/\b(AM|PM)\b/i.test(parts[0]) && endPeriod === "PM") {
    const asAm = parseSingleTime(parts[0], "AM");
    if (asAm !== null && asAm < end) {
      start = asAm;
    }
  }
  return start < end ? { start, end } : null;
}

const ALL_HALF_HOUR_TIMES: readonly { minutes: number; label: string }[] = Array.from(
  { length: 48 },
  (_, idx) => {
    const minutes = idx * 30;
    return { minutes, label: minutesToLabel(minutes) };
  },
);

function slotsMatch(a: DayAvailability, b: DayAvailability): boolean {
  if (!a.enabled || !b.enabled) return false;
  if (a.slots.length !== b.slots.length) return false;
  return a.slots.every((slot, idx) => slot === b.slots[idx]);
}

function formatDayList(days: string[]): string {
  const short = days.map((d) => SHORT_DAY_NAMES[d] ?? d);
  if (short.length === 0) return "";
  if (short.length === 1) return short[0];
  return `${short.slice(0, -1).join(", ")} and ${short[short.length - 1]}`;
}

export interface WeeklyHoursEditorProps {
  schedule?: DayAvailability[];
  onChange?: (next: DayAvailability[]) => void;
}

export function WeeklyHoursEditor({
  schedule: scheduleProp,
  onChange,
}: WeeklyHoursEditorProps) {
  const [internalSchedule, setInternalSchedule] =
    useState<DayAvailability[]>(DEFAULT_HOURS);
  const [editingDay, setEditingDay] = useState<string | null>(null);
  const [editingSlotIndex, setEditingSlotIndex] = useState<number | null>(null);
  const [startTime, setStartTime] = useState("7:00 PM");
  const [endTime, setEndTime] = useState("9:00 PM");

  const [copySourceDay, setCopySourceDay] = useState<string | null>(null);
  const [copyTargets, setCopyTargets] = useState<Record<string, boolean>>({});

  const schedule = scheduleProp ?? internalSchedule;

  const commitSchedule = (updater: (prev: DayAvailability[]) => DayAvailability[]) => {
    const next = updater(schedule);
    if (scheduleProp === undefined) {
      setInternalSchedule(next);
    }
    onChange?.(next);
  };

  const toggleDay = (day: string, enabled: boolean) => {
    if (editingDay === day && !enabled) {
      setEditingDay(null);
      setEditingSlotIndex(null);
    }
    commitSchedule((prev) =>
      prev.map((item) =>
        item.day === day
          ? {
              ...item,
              enabled,
              slots:
                enabled && item.slots.length === 0
                  ? ["10:00 AM – 1:00 PM"]
                  : item.slots,
            }
          : item,
      ),
    );
  };

  const getIntervalsForDay = (day: string, excludeIndex: number | null = null) => {
    const item = schedule.find((row) => row.day === day);
    if (!item) return [];
    return item.slots
      .map((slot, idx) => (idx === excludeIndex ? null : parseSlotInterval(slot)))
      .filter((interval): interval is { start: number; end: number } => interval !== null);
  };

  const isStartInUse = (
    mins: number,
    intervals: readonly { start: number; end: number }[],
  ) => intervals.some((iv) => mins >= iv.start && mins < iv.end);

  const wouldOverlapEnd = (
    startMins: number,
    endMins: number,
    intervals: readonly { start: number; end: number }[],
  ) => {
    if (endMins <= startMins) return true;
    return intervals.some((iv) => startMins < iv.end && endMins > iv.start);
  };

  const openAddSlot = (day: string) => {
    const intervals = getIntervalsForDay(day, null);
    // Prefer 7:00 PM – 9:00 PM if available, otherwise pick first open 60-min or 30-min slot from 8:00 AM
    const preferredStart = 19 * 60;
    const preferredEnd = 21 * 60;
    let chosenStart = preferredStart;
    let chosenEnd = preferredEnd;

    if (
      isStartInUse(preferredStart, intervals) ||
      wouldOverlapEnd(preferredStart, preferredEnd, intervals)
    ) {
      const candidateStart = ALL_HALF_HOUR_TIMES.find(
        (t) =>
          t.minutes >= 8 * 60 &&
          t.minutes <= 22 * 60 &&
          !isStartInUse(t.minutes, intervals) &&
          !wouldOverlapEnd(t.minutes, t.minutes + 60, intervals),
      );
      if (candidateStart) {
        chosenStart = candidateStart.minutes;
        chosenEnd = candidateStart.minutes + 60;
      } else {
        const anyHalfHour = ALL_HALF_HOUR_TIMES.find(
          (t) =>
            t.minutes <= 23 * 60 &&
            !isStartInUse(t.minutes, intervals) &&
            !wouldOverlapEnd(t.minutes, t.minutes + 30, intervals),
        );
        if (anyHalfHour) {
          chosenStart = anyHalfHour.minutes;
          chosenEnd = anyHalfHour.minutes + 30;
        }
      }
    }

    setEditingDay(day);
    setEditingSlotIndex(null);
    setStartTime(minutesToLabel(chosenStart));
    setEndTime(minutesToLabel(chosenEnd));
  };

  const openEditSlot = (day: string, slotIndex: number, slot: string) => {
    const parsed = parseSlotInterval(slot);
    setEditingDay(day);
    setEditingSlotIndex(slotIndex);
    setStartTime(parsed ? minutesToLabel(parsed.start) : "10:00 AM");
    setEndTime(parsed ? minutesToLabel(parsed.end) : "1:00 PM");
  };

  const handleStartTimeChange = (nextStartLabel: string) => {
    setStartTime(nextStartLabel);
    if (!editingDay) return;
    const intervals = getIntervalsForDay(editingDay, editingSlotIndex);
    const nextStartMins = parseSingleTime(nextStartLabel);
    const currentEndMins = parseSingleTime(endTime);
    if (nextStartMins === null) return;

    if (
      currentEndMins === null ||
      wouldOverlapEnd(nextStartMins, currentEndMins, intervals)
    ) {
      const oneHourLater = nextStartMins + 60;
      if (
        oneHourLater <= 23 * 60 + 30 &&
        !wouldOverlapEnd(nextStartMins, oneHourLater, intervals)
      ) {
        setEndTime(minutesToLabel(oneHourLater));
        return;
      }
      const nextValid = ALL_HALF_HOUR_TIMES.find(
        (t) =>
          t.minutes > nextStartMins &&
          !wouldOverlapEnd(nextStartMins, t.minutes, intervals),
      );
      if (nextValid) {
        setEndTime(nextValid.label);
      }
    }
  };

  const handleSaveSlot = (day: string) => {
    const startMins = parseSingleTime(startTime);
    const endMins = parseSingleTime(endTime);
    if (startMins === null || endMins === null || startMins >= endMins) return;

    const formatted = `${startTime} – ${endTime}`;
    commitSchedule((prev) =>
      prev.map((item) => {
        if (item.day !== day) return item;
        const baseSlots =
          editingSlotIndex !== null
            ? item.slots.map((s, idx) => (idx === editingSlotIndex ? formatted : s))
            : [...item.slots, formatted];

        const sorted = [...baseSlots].sort((a, b) => {
          const ia = parseSlotInterval(a)?.start ?? 0;
          const ib = parseSlotInterval(b)?.start ?? 0;
          return ia - ib;
        });
        return { ...item, enabled: true, slots: sorted };
      }),
    );
    setEditingDay(null);
    setEditingSlotIndex(null);
  };

  const handleRemoveSlot = (day: string, index: number) => {
    if (editingDay === day && editingSlotIndex === index) {
      setEditingDay(null);
      setEditingSlotIndex(null);
    }
    commitSchedule((prev) =>
      prev.map((item) => {
        if (item.day !== day) return item;
        const nextSlots = item.slots.filter((_, i) => i !== index);
        return {
          ...item,
          enabled: nextSlots.length > 0,
          slots: nextSlots,
        };
      }),
    );
  };

  const openCopyPopover = (day: string) => {
    if (copySourceDay === day) {
      setCopySourceDay(null);
      return;
    }
    const source = schedule.find((item) => item.day === day);
    if (!source) return;

    const initialTargets: Record<string, boolean> = {};
    for (const item of schedule) {
      if (item.day === day) continue;
      if (slotsMatch(source, item)) {
        initialTargets[item.day] = false;
      } else if (day === "Monday" && item.day === "Saturday") {
        initialTargets[item.day] = false;
      } else {
        initialTargets[item.day] = item.enabled;
      }
    }
    setCopyTargets(initialTargets);
    setCopySourceDay(day);
  };

  const copySourceItem = useMemo(
    () => schedule.find((item) => item.day === copySourceDay) ?? null,
    [schedule, copySourceDay],
  );

  const matchingDays = useMemo(() => {
    if (!copySourceItem) return [];
    return schedule
      .filter((item) => item.day !== copySourceItem.day && slotsMatch(copySourceItem, item))
      .map((item) => item.day);
  }, [schedule, copySourceItem]);

  const selectedCopyDays = useMemo(
    () =>
      schedule
        .filter((item) => item.day !== copySourceDay && copyTargets[item.day])
        .map((item) => item.day),
    [schedule, copySourceDay, copyTargets],
  );

  const handleApplyCopy = () => {
    if (!copySourceItem || selectedCopyDays.length === 0) return;
    const targetSet = new Set(selectedCopyDays);
    commitSchedule((prev) =>
      prev.map((item) =>
        targetSet.has(item.day)
          ? {
              ...item,
              enabled: copySourceItem.enabled,
              slots: [...copySourceItem.slots],
            }
          : item,
      ),
    );
    setCopySourceDay(null);
  };

  return (
    <Card padding="lg" className="flex flex-col gap-5">
      <CardHeader>
        <h2 className="heading-section">Weekly hours</h2>
        <p className="text-subtitle">
          Set when you&apos;re free. Fans and brands book from these hours — you
          approve every request. Brand calls follow your AI agent&apos;s hours
          while it&apos;s on.
        </p>
      </CardHeader>

      <div className="divide-y divide-border-surface">
        {schedule.map((item) => {
          const isEditing = editingDay === item.day;
          const isCopyOpen = copySourceDay === item.day;
          const intervals = isEditing
            ? getIntervalsForDay(item.day, editingSlotIndex)
            : [];
          const startMins = parseSingleTime(startTime) ?? 19 * 60;

          const startOptions: SelectOption[] = ALL_HALF_HOUR_TIMES.slice(0, -1).map(
            (t) => {
              const inUse = isStartInUse(t.minutes, intervals);
              return {
                value: t.label,
                label: t.label,
                disabled: inUse,
                hint: inUse ? "In use" : undefined,
              };
            },
          );

          const endOptions: SelectOption[] = ALL_HALF_HOUR_TIMES.filter(
            (t) => t.minutes > startMins,
          ).map((t) => {
            const overlaps = wouldOverlapEnd(startMins, t.minutes, intervals);
            return {
              value: t.label,
              label: t.label,
              disabled: overlaps,
              hint: overlaps ? "In use" : undefined,
            };
          });

          return (
            <div
              key={item.day}
              className="relative flex flex-col gap-2.5 py-3.5 first:pt-1 last:pb-1 sm:flex-row sm:items-start sm:justify-between"
            >
              <div className="w-32 shrink-0 pt-1">
                <Checkbox
                  label={item.day}
                  checked={item.enabled}
                  onChange={(checked) => toggleDay(item.day, checked)}
                />
              </div>

              <div className="flex flex-1 flex-col gap-2">
                {!item.enabled ? (
                  <span className="pt-1 text-[13px] text-text-disabled">
                    Unavailable
                  </span>
                ) : (
                  <>
                    <div className="flex flex-wrap items-center gap-2">
                      {item.slots.map((slot, idx) => {
                        const isBeingEdited =
                          isEditing && editingSlotIndex === idx;
                        return (
                          <div
                            key={`${item.day}-${slot}-${idx}`}
                            className={cn(
                              "group inline-flex h-8 items-center gap-1 rounded-[var(--radius-sm)] border bg-surface px-2.5 text-[13px] font-medium transition-colors",
                              isBeingEdited
                                ? "border-border-strong bg-surface-muted text-text-primary"
                                : "border-border-subtle text-text-primary hover:border-text-muted",
                            )}
                          >
                            <button
                              type="button"
                              onClick={() => openEditSlot(item.day, idx, slot)}
                              title="Edit time slot"
                              className="cursor-pointer"
                            >
                              {slot}
                            </button>
                            <button
                              type="button"
                              aria-label={`Remove ${slot} on ${item.day}`}
                              onClick={() => handleRemoveSlot(item.day, idx)}
                              className="ml-0.5 inline-flex h-4 w-4 items-center justify-center rounded text-text-muted opacity-60 transition-opacity hover:bg-surface-muted hover:text-text-primary group-hover:opacity-100 cursor-pointer"
                            >
                              <CloseIcon className="h-3 w-3" />
                            </button>
                          </div>
                        );
                      })}

                      {!isEditing && (
                        <button
                          type="button"
                          aria-label={`Add hours for ${item.day}`}
                          onClick={() => openAddSlot(item.day)}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-[var(--radius-sm)] border border-border-subtle bg-surface text-text-secondary transition-colors hover:bg-surface-muted hover:text-text-primary cursor-pointer"
                        >
                          <PlusIcon className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>

                    {isEditing && (
                      <div className="inline-flex w-fit flex-wrap items-center gap-2 rounded-[var(--radius-md)] bg-surface-muted p-1.5">
                        <Select
                          ariaLabel="Start time"
                          value={startTime}
                          options={startOptions}
                          onChange={handleStartTimeChange}
                          footerNote="Times already in your hours are greyed out."
                        />
                        <span className="text-xs text-text-muted">–</span>
                        <Select
                          ariaLabel="End time"
                          value={endTime}
                          options={endOptions}
                          onChange={setEndTime}
                          footerNote="Times already in your hours are greyed out."
                        />
                        <button
                          type="button"
                          aria-label="Confirm time slot"
                          onClick={() => handleSaveSlot(item.day)}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-[var(--radius-sm)] bg-surface-dark text-text-on-dark transition-colors hover:bg-text-strong cursor-pointer"
                        >
                          <CheckIcon className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          aria-label="Cancel adding time slot"
                          onClick={() => {
                            setEditingDay(null);
                            setEditingSlotIndex(null);
                          }}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-[var(--radius-sm)] border border-border-subtle bg-surface text-text-secondary transition-colors hover:text-text-primary cursor-pointer"
                        >
                          <CloseIcon className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    )}
                  </>
                )}
              </div>

              <div className="relative self-start">
                <button
                  type="button"
                  disabled={!item.enabled}
                  onClick={() => openCopyPopover(item.day)}
                  className={cn(
                    "pt-1.5 text-xs transition-colors",
                    !item.enabled
                      ? "cursor-default text-text-disabled"
                      : isCopyOpen
                        ? "font-semibold text-text-primary cursor-pointer"
                        : "font-medium text-text-muted hover:text-text-primary cursor-pointer",
                  )}
                >
                  Copy
                </button>

                {/* Copy Hours Popover (Figma C26 & C26b) */}
                {isCopyOpen && copySourceItem && (
                  <div
                    role="dialog"
                    aria-label={`Copy ${item.day}'s hours`}
                    className="absolute right-0 top-8 z-30 w-[268px] rounded-[var(--radius-lg)] border border-border-subtle bg-surface p-4 shadow-[var(--shadow-popover)]"
                  >
                    <h3 className="text-[13px] font-semibold text-text-primary">
                      Copy {item.day}&apos;s hours to
                    </h3>
                    <p className="mt-0.5 text-[11px] text-text-muted">
                      {copySourceItem.slots.join(", ")}
                    </p>

                    {matchingDays.length > 0 && (
                      <div className="mt-2.5 rounded-[var(--radius-sm)] bg-surface-muted px-2.5 py-2 text-[11px] leading-snug text-text-secondary">
                        {formatDayList(matchingDays)} already have these hours —
                        nothing to copy there.
                      </div>
                    )}

                    <div className="mt-3 flex flex-col gap-2">
                      {schedule
                        .filter((other) => other.day !== item.day)
                        .map((other) => {
                          const isSame = slotsMatch(copySourceItem, other);
                          const checked = isSame
                            ? true
                            : Boolean(copyTargets[other.day]);

                          return (
                            <div
                              key={other.day}
                              className="flex items-center justify-between gap-2"
                            >
                              <Checkbox
                                label={other.day}
                                checked={checked}
                                disabled={isSame}
                                onChange={(nextChecked) =>
                                  setCopyTargets((prev) => ({
                                    ...prev,
                                    [other.day]: nextChecked,
                                  }))
                                }
                              />
                              {isSame ? (
                                <span className="text-[10.5px] text-text-muted">
                                  Same hours
                                </span>
                              ) : !other.enabled ? (
                                <span className="text-[10.5px] text-text-muted">
                                  Turns it on
                                </span>
                              ) : null}
                            </div>
                          );
                        })}
                    </div>

                    <p className="mt-3 text-[11px] text-text-muted">
                      Replaces the hours on the days you pick.
                    </p>

                    <div className="mt-3 flex items-center justify-end gap-2">
                      <Button
                        variant="secondary"
                        size="xs"
                        onClick={() => setCopySourceDay(null)}
                      >
                        Cancel
                      </Button>
                      <Button
                        variant="primary"
                        size="xs"
                        disabled={selectedCopyDays.length === 0}
                        onClick={handleApplyCopy}
                      >
                        {selectedCopyDays.length === 1
                          ? `Copy to ${selectedCopyDays[0]}`
                          : `Copy to ${selectedCopyDays.length} days`}
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <Callout variant="info" icon={<ShieldIcon className="h-4 w-4 text-text-muted" />}>
        Changes to your hours only apply to new bookings — calls already booked
        won&apos;t change. Every request needs your approval, and unanswered
        requests expire after 48h or 2h before the call.
      </Callout>
    </Card>
  );
}
