import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/cn";

export type BadgeVariant =
  | "neutral"
  | "danger"
  | "warning"
  | "success"
  | "dark"
  | "brand"
  | "outline";

const BADGE_CLASSES: Record<BadgeVariant, string> = {
  neutral: "bg-surface-muted text-text-secondary border border-transparent",
  danger: "bg-error text-text-on-dark border border-transparent",
  warning: "bg-warning-bg text-warning-text border border-transparent",
  success: "bg-success-bg text-success border border-transparent",
  dark: "bg-surface-dark-pill text-text-on-dark border border-border-dark-subtle",
  brand: "bg-brand text-brand-foreground border border-transparent",
  outline: "bg-surface text-text-secondary border border-border-subtle",
};

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
  dot?: boolean;
  children: ReactNode;
}

export function Badge({
  variant = "neutral",
  dot = false,
  className,
  children,
  ...props
}: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-medium leading-4 whitespace-nowrap",
        BADGE_CLASSES[variant],
        className,
      )}
      {...props}
    >
      {dot && (
        <span
          aria-hidden="true"
          className="h-1.5 w-1.5 rounded-full bg-current opacity-85"
        />
      )}
      {children}
    </span>
  );
}
