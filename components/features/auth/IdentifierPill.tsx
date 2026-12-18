import { cn } from "@/lib/cn";

export interface IdentifierPillProps {
  value: string;
  onEdit: () => void;
  className?: string;
}

/**
 * Muted identifier summary chip with inline "Edit" action (Figma 3b, 3c, 3b-recovery).
 */
export function IdentifierPill({
  value,
  onEdit,
  className,
}: IdentifierPillProps) {
  return (
    <div
      className={cn(
        "flex h-10 w-full items-center justify-between gap-3 rounded-[var(--radius-sm)] bg-surface-muted px-3.5",
        className,
      )}
    >
      <span className="truncate text-[13px] font-medium text-text-primary">
        {value}
      </span>
      <button
        type="button"
        onClick={onEdit}
        className="shrink-0 text-xs font-semibold text-text-primary transition-opacity hover:opacity-70 cursor-pointer"
      >
        Edit
      </button>
    </div>
  );
}
