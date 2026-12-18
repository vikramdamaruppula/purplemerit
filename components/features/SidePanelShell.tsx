"use client";

import type { ReactNode } from "react";
import { Dialog } from "radix-ui";
import { CloseIcon } from "@/components/ui";
import { cn } from "@/lib/cn";

export interface SidePanelShellProps {
  open: boolean;
  onClose: () => void;
  title: string;
  closeLabel?: string;
  header: ReactNode;
  footer?: ReactNode;
  children: ReactNode;
  className?: string;
}

/**
 * Full-height right-side panel matching Figma C23 Side panel geometry
 * (420px width, flush top/right/bottom on desktop with left corner rounding).
 */
export function SidePanelShell({
  open,
  onClose,
  title,
  closeLabel = "Close side panel",
  header,
  footer,
  children,
  className,
}: SidePanelShellProps) {
  return (
    <Dialog.Root
      open={open}
      onOpenChange={(nextOpen) => !nextOpen && onClose()}
    >
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-[var(--color-bg-modal-backdrop)] backdrop-blur-[1px]" />
        <Dialog.Content
          aria-describedby={undefined}
          className={cn(
            "fixed inset-y-0 right-0 z-50 flex h-full w-full max-w-[400px] flex-col justify-between border-l border-border-subtle bg-surface shadow-[var(--shadow-modal)] focus:outline-none sm:rounded-l-[var(--radius-xl)] sm:rounded-r-none",
            className,
          )}
        >
          <Dialog.Title className="sr-only">{title}</Dialog.Title>

          <div className="flex flex-1 flex-col overflow-y-auto px-7 pt-7 pb-6">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0 flex-1">{header}</div>
              <Dialog.Close asChild>
                <button
                  type="button"
                  aria-label={closeLabel}
                  className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[var(--radius-sm)] text-text-muted transition-colors hover:bg-surface-muted hover:text-text-primary cursor-pointer"
                >
                  <CloseIcon className="h-4 w-4" />
                </button>
              </Dialog.Close>
            </div>

            {children}
          </div>

          {footer && (
            <div className="flex items-center justify-end gap-2.5 border-t border-border-surface px-7 py-4">
              {footer}
            </div>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

export interface SidePanelDetailRowProps {
  icon: ReactNode;
  label: string;
  value: string;
  helper?: string;
}

export function SidePanelDetailRow({
  icon,
  label,
  value,
  helper,
}: SidePanelDetailRowProps) {
  return (
    <div className="flex items-start gap-3.5">
      <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--radius-sm)] bg-surface-muted text-text-secondary">
        {icon}
      </span>
      <div className="flex min-w-0 flex-col gap-0.5">
        <span className="text-[11px] text-text-muted">{label}</span>
        <span className="text-[13.5px] font-semibold leading-snug text-text-primary">
          {value}
        </span>
        {helper && (
          <span className="mt-0.5 text-[11.5px] leading-snug text-text-muted">
            {helper}
          </span>
        )}
      </div>
    </div>
  );
}
