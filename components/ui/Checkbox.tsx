"use client";

import { cn } from "@/lib/cn";
import { CheckIcon } from "./Icons";

export interface CheckboxProps {
  id?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: string;
  disabled?: boolean;
  className?: string;
}

export function Checkbox({
  id,
  checked,
  onChange,
  label,
  disabled = false,
  className,
}: CheckboxProps) {
  const controlId = id ?? (label ? `chk-${label.toLowerCase().replace(/\s+/g, "-")}` : undefined);

  return (
    <label
      htmlFor={controlId}
      className={cn(
        "inline-flex items-center gap-2.5 select-none",
        disabled ? "cursor-not-allowed opacity-60" : "cursor-pointer",
        className,
      )}
    >
      <input
        id={controlId}
        type="checkbox"
        checked={checked}
        disabled={disabled}
        onChange={(e) => onChange(e.target.checked)}
        className="peer sr-only"
      />
      <span
        aria-hidden="true"
        className={cn(
          "flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-[var(--radius-xs)] border transition-colors duration-150 peer-focus-visible:ring-2 peer-focus-visible:ring-brand peer-focus-visible:ring-offset-1",
          checked
            ? "border-surface-dark bg-surface-dark text-text-on-dark"
            : "border-border-subtle bg-surface text-transparent hover:border-text-muted",
        )}
      >
        <CheckIcon className="h-3 w-3" strokeWidth={2.5} />
      </span>
      {label && (
        <span
          className={cn(
            "text-sm font-medium",
            checked ? "text-text-primary" : "text-text-muted",
          )}
        >
          {label}
        </span>
      )}
    </label>
  );
}
