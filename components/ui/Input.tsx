import type { InputHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/cn";
import { AlertTriangleIcon } from "./Icons";

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  helperText?: string;
  error?: string;
  variant?: "default" | "muted";
  rightSlot?: ReactNode;
}

export function Input({
  id,
  label,
  helperText,
  error,
  variant = "default",
  rightSlot,
  className,
  ...props
}: InputProps) {
  const inputId = id ?? (label ? label.toLowerCase().replace(/\s+/g, "-") : undefined);

  return (
    <div className="flex w-full flex-col gap-1.5">
      {label && (
        <label
          htmlFor={inputId}
          className="text-[13px] font-medium text-text-primary"
        >
          {label}
        </label>
      )}
      <div className="relative flex items-center">
        <input
          id={inputId}
          aria-invalid={Boolean(error) || undefined}
          className={cn(
            "h-10 w-full rounded-[var(--radius-sm)] border px-3 text-sm text-text-primary placeholder:text-text-muted transition-colors duration-150 focus:outline-none",
            variant === "muted"
              ? "bg-surface-muted border-border-muted focus:bg-surface focus:border-border-strong"
              : "bg-surface border-border-subtle focus:border-border-strong",
            error &&
              "border-error-border bg-surface focus:border-error-strong",
            rightSlot ? "pr-10" : undefined,
            className,
          )}
          {...props}
        />
        {rightSlot && (
          <div className="absolute right-3 flex items-center text-text-muted">
            {rightSlot}
          </div>
        )}
      </div>
      {error ? (
        <p className="flex items-center gap-1.5 text-xs text-error-strong">
          <AlertTriangleIcon className="h-3.5 w-3.5 shrink-0 text-text-secondary" />
          <span>{error}</span>
        </p>
      ) : helperText ? (
        <p className="text-xs text-text-muted">{helperText}</p>
      ) : null}
    </div>
  );
}
