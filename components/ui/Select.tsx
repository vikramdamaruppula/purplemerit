"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { CheckIcon, ChevronDownIcon } from "./Icons";

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
  hint?: string;
}

export interface SelectProps {
  value: string;
  options: readonly SelectOption[];
  onChange: (value: string) => void;
  footerNote?: string;
  className?: string;
  ariaLabel?: string;
}

export function Select({
  value,
  options,
  onChange,
  footerNote,
  className,
  ariaLabel,
}: SelectProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (event: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, [open]);

  const selected = options.find((opt) => opt.value === value);

  return (
    <div ref={rootRef} className={cn("relative inline-block", className)}>
      <button
        type="button"
        aria-label={ariaLabel}
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className={cn(
          "inline-flex h-8 items-center justify-between gap-2 rounded-[var(--radius-sm)] border bg-surface px-2.5 text-[13px] font-medium text-text-primary transition-colors cursor-pointer",
          open
            ? "border-border-strong"
            : "border-border-subtle hover:border-text-muted",
        )}
      >
        <span>{selected?.label ?? value}</span>
        <ChevronDownIcon className="h-3.5 w-3.5 text-text-muted" />
      </button>

      {open && (
        <div
          role="listbox"
          className="absolute left-0 top-full z-40 mt-1.5 w-44 overflow-hidden rounded-[var(--radius-lg)] border border-border-subtle bg-surface py-1 shadow-[var(--shadow-popover)]"
        >
          <div className="max-h-56 overflow-y-auto">
            {options.map((opt) => {
              const isSelected = opt.value === value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  disabled={opt.disabled}
                  onClick={() => {
                    if (opt.disabled) return;
                    onChange(opt.value);
                    setOpen(false);
                  }}
                  className={cn(
                    "flex w-full items-center justify-between px-3 py-1.5 text-left text-[13px] transition-colors",
                    opt.disabled
                      ? "cursor-not-allowed text-text-disabled"
                      : "cursor-pointer hover:bg-surface-subtle text-text-primary",
                    isSelected && "bg-surface-sidebar font-medium",
                  )}
                >
                  <span>{opt.label}</span>
                  {opt.hint ? (
                    <span className="text-[11px] text-text-disabled">
                      {opt.hint}
                    </span>
                  ) : isSelected ? (
                    <CheckIcon className="h-3.5 w-3.5 text-text-primary" />
                  ) : null}
                </button>
              );
            })}
          </div>
          {footerNote && (
            <div className="border-t border-border-surface px-3 py-2 text-[11px] leading-snug text-text-muted">
              {footerNote}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
