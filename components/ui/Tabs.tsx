"use client";

import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export interface TabOption<T extends string = string> {
  id: T;
  label: string;
  icon?: ReactNode;
  count?: number;
}

export interface TabsProps<T extends string = string> {
  options: readonly TabOption<T>[];
  value: T;
  onChange: (value: T) => void;
  variant?: "pill-dark" | "chip" | "underline";
  className?: string;
}

export function Tabs<T extends string = string>({
  options,
  value,
  onChange,
  variant = "pill-dark",
  className,
}: TabsProps<T>) {
  return (
    <div
      role="tablist"
      className={cn(
        "inline-flex items-center",
        variant === "underline" ? "gap-5 border-b border-border-surface" : "gap-2",
        className,
      )}
    >
      {options.map((tab) => {
        const active = tab.id === value;

        if (variant === "underline") {
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onChange(tab.id)}
              className={cn(
                "relative pb-2 text-[13px] font-medium transition-colors cursor-pointer",
                active
                  ? "text-text-primary after:absolute after:inset-x-0 after:bottom-0 after:h-[2px] after:bg-text-primary"
                  : "text-text-muted hover:text-text-primary",
              )}
            >
              {tab.label}
            </button>
          );
        }

        if (variant === "chip") {
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onChange(tab.id)}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition-colors cursor-pointer",
                active
                  ? "bg-surface-dark text-text-on-dark border border-surface-dark"
                  : "bg-surface text-text-secondary border border-border-subtle hover:bg-surface-subtle",
              )}
            >
              {tab.icon}
              <span>{tab.label}</span>
              {tab.count !== undefined && (
                <span className="opacity-75">{tab.count}</span>
              )}
            </button>
          );
        }

        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(tab.id)}
            className={cn(
              "inline-flex items-center gap-2 rounded-[var(--radius-sm)] px-3.5 py-2 text-[13px] font-medium transition-colors cursor-pointer",
              active
                ? "bg-surface-dark text-text-on-dark shadow-[var(--shadow-xs)]"
                : "bg-transparent text-text-secondary hover:bg-surface-muted hover:text-text-primary",
            )}
          >
            {tab.icon}
            <span>{tab.label}</span>
          </button>
        );
      })}
    </div>
  );
}
