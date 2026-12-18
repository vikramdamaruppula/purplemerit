import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/cn";

export type ButtonVariant =
  | "primary"
  | "brand"
  | "danger"
  | "danger-outline"
  | "inverted"
  | "secondary"
  | "subtle"
  | "ghost";

export type ButtonSize = "xs" | "sm" | "md" | "lg" | "icon";

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    "bg-surface-dark text-text-on-dark border border-transparent hover:bg-text-strong shadow-[var(--shadow-xs)] disabled:bg-surface-range disabled:text-text-disabled disabled:shadow-none disabled:opacity-100",
  brand:
    "bg-brand text-brand-foreground border border-transparent hover:bg-brand-hover shadow-[var(--shadow-xs)] disabled:bg-surface-range disabled:text-text-disabled disabled:shadow-none disabled:opacity-100",
  danger:
    "bg-error text-white border border-transparent hover:bg-error-strong shadow-[var(--shadow-xs)] disabled:opacity-50",
  "danger-outline":
    "bg-surface text-error-strong border border-error-border hover:bg-error-bg shadow-[var(--shadow-xs)]",
  inverted:
    "bg-surface text-text-primary border border-transparent hover:bg-surface-subtle shadow-[var(--shadow-xs)]",
  secondary:
    "bg-surface text-text-primary border border-border-subtle hover:bg-surface-subtle shadow-[var(--shadow-xs)]",
  subtle:
    "bg-surface-subtle text-text-primary border border-border-subtle hover:bg-surface-muted",
  ghost:
    "bg-transparent text-text-secondary border border-transparent hover:bg-surface-muted hover:text-text-primary",
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  xs: "h-7 px-2.5 text-xs gap-1.5 rounded-[var(--radius-sm)]",
  sm: "h-8 px-3 text-[13px] gap-1.5 rounded-[var(--radius-sm)]",
  md: "h-9 px-4 text-[13px] gap-2 rounded-[var(--radius-sm)]",
  lg: "h-10 px-5 text-sm gap-2 rounded-[var(--radius-md)]",
  icon: "h-7 w-7 p-0 rounded-[var(--radius-sm)]",
};

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  fullWidth?: boolean;
}

export function Button({
  variant = "primary",
  size = "md",
  leftIcon,
  rightIcon,
  fullWidth = false,
  className,
  type = "button",
  disabled,
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled}
      className={cn(
        "inline-flex items-center justify-center font-medium whitespace-nowrap select-none cursor-pointer transition-all duration-150 disabled:opacity-50 disabled:pointer-events-none active:scale-[0.99]",
        VARIANT_CLASSES[variant],
        SIZE_CLASSES[size],
        fullWidth && "w-full",
        className,
      )}
      {...props}
    >
      {leftIcon}
      {children}
      {rightIcon}
    </button>
  );
}
