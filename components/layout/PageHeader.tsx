import type { ReactNode } from "react";
import { ArrowLeftIcon } from "@/components/ui";
import { cn } from "@/lib/cn";

export interface PageHeaderProps {
  title: string;
  subtitle?: string;
  backLabel?: string;
  onBack?: () => void;
  actions?: ReactNode;
  className?: string;
}

export function PageHeader({
  title,
  subtitle,
  backLabel,
  onBack,
  actions,
  className,
}: PageHeaderProps) {
  return (
    <header
      className={cn(
        "flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between",
        className,
      )}
    >
      <div className="flex flex-col gap-1">
        {backLabel && (
          <button
            type="button"
            onClick={onBack}
            className="mb-1 inline-flex w-fit items-center gap-1.5 text-[13px] font-medium text-text-muted hover:text-text-primary transition-colors cursor-pointer"
          >
            <ArrowLeftIcon className="h-3.5 w-3.5" />
            <span>{backLabel}</span>
          </button>
        )}
        <h1 className="heading-page">{title}</h1>
        {subtitle && <p className="text-subtitle">{subtitle}</p>}
      </div>

      {actions && (
        <div className="flex shrink-0 items-center gap-2.5">{actions}</div>
      )}
    </header>
  );
}
