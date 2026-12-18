import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/cn";

export type CardVariant =
  | "default"
  | "subtle"
  | "muted"
  | "dark"
  | "gradient"
  | "elevated";

const CARD_VARIANT_CLASSES: Record<CardVariant, string> = {
  default:
    "bg-surface border border-border-subtle shadow-[var(--shadow-card)] rounded-[var(--radius-lg)]",
  subtle:
    "bg-surface-subtle border border-border-subtle rounded-[var(--radius-lg)]",
  muted:
    "bg-surface-muted border border-border-muted rounded-[var(--radius-lg)]",
  dark:
    "bg-surface-dark text-text-on-dark border border-border-dark-subtle rounded-[var(--radius-xl)]",
  gradient:
    "text-text-on-dark rounded-[var(--radius-lg)] [background:var(--gradient-upcoming-event)]",
  elevated:
    "bg-surface border border-border-subtle shadow-[var(--shadow-elevated)] rounded-[var(--radius-xl)]",
};

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: CardVariant;
  padding?: "none" | "sm" | "md" | "lg";
  children: ReactNode;
}

const PADDING_CLASSES = {
  none: "p-0",
  sm: "p-3.5",
  md: "p-5",
  lg: "p-6",
};

export function Card({
  variant = "default",
  padding = "md",
  className,
  children,
  ...props
}: CardProps) {
  return (
    <div
      className={cn(
        CARD_VARIANT_CLASSES[variant],
        PADDING_CLASSES[padding],
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardHeader({
  className,
  children,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn("flex flex-col gap-1", className)} {...props}>
      {children}
    </div>
  );
}

export function CardContent({
  className,
  children,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn("mt-3", className)} {...props}>
      {children}
    </div>
  );
}

export function CardFooter({
  className,
  children,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn("mt-4 flex items-center justify-between gap-2", className)}
      {...props}
    >
      {children}
    </div>
  );
}
