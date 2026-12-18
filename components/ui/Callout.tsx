import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/cn";
import { AlertTriangleIcon, ShieldIcon } from "./Icons";

export type CalloutVariant = "info" | "warning" | "error" | "success";

const CALLOUT_CLASSES: Record<CalloutVariant, string> = {
  info: "bg-surface-sidebar border border-border-surface text-text-secondary",
  warning: "bg-warning-bg border border-transparent text-warning-text",
  error: "bg-error-bg border border-error-border text-error-text",
  success: "bg-success-bg border border-transparent text-success",
};

export interface CalloutProps extends HTMLAttributes<HTMLDivElement> {
  variant?: CalloutVariant;
  title?: string;
  icon?: ReactNode;
  children: ReactNode;
}

export function Callout({
  variant = "info",
  title,
  icon,
  className,
  children,
  ...props
}: CalloutProps) {
  const defaultIcon =
    variant === "warning" || variant === "error" ? (
      <AlertTriangleIcon
        className={cn(
          "h-4 w-4 shrink-0 mt-0.5",
          variant === "warning" ? "text-warning-icon" : "text-error-strong",
        )}
      />
    ) : (
      <ShieldIcon className="h-4 w-4 shrink-0 mt-0.5 text-text-muted" />
    );

  return (
    <div
      role={variant === "error" || variant === "warning" ? "alert" : "note"}
      className={cn(
        "flex items-start gap-2.5 rounded-[var(--radius-lg)] px-3.5 py-3 text-xs leading-relaxed",
        CALLOUT_CLASSES[variant],
        className,
      )}
      {...props}
    >
      {icon ?? defaultIcon}
      <div className="flex flex-1 flex-col gap-1">
        {title && (
          <div className="font-semibold text-[13px] leading-snug">{title}</div>
        )}
        <div>{children}</div>
      </div>
    </div>
  );
}
