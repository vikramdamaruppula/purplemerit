"use client";

import type { ReactNode } from "react";
import { Dialog } from "radix-ui";
import { cn } from "@/lib/cn";
import { CloseIcon } from "./Icons";

export interface ModalProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  subtitle?: string;
  footer?: ReactNode;
  maxWidthClassName?: string;
  hideCloseButton?: boolean;
  children: ReactNode;
}

export function Modal({
  open,
  onClose,
  title,
  subtitle,
  footer,
  maxWidthClassName = "max-w-[460px]",
  hideCloseButton = false,
  children,
}: ModalProps) {
  return (
    <Dialog.Root open={open} onOpenChange={(nextOpen) => !nextOpen && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-[var(--color-bg-modal-backdrop)] backdrop-blur-[2px]" />
        <Dialog.Content
          aria-describedby={undefined}
          className={cn(
            "fixed left-1/2 top-1/2 z-50 flex max-h-[calc(100vh-2rem)] w-[calc(100%-2rem)] -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-[var(--radius-xl)] border border-border-subtle bg-surface shadow-[var(--shadow-modal)] focus:outline-none",
            maxWidthClassName,
          )}
        >
          {(title || !hideCloseButton) && (
            <div className="flex shrink-0 items-start justify-between gap-4 px-5 pt-5 pb-3">
              {title ? (
                <div className="flex flex-col gap-1">
                  <Dialog.Title className="heading-card text-[17px]">
                    {title}
                  </Dialog.Title>
                  {subtitle && (
                    <Dialog.Description className="text-subtitle">
                      {subtitle}
                    </Dialog.Description>
                  )}
                </div>
              ) : (
                <Dialog.Title className="sr-only">Dialog</Dialog.Title>
              )}
              {!hideCloseButton && (
                <Dialog.Close asChild>
                  <button
                    type="button"
                    aria-label="Close modal"
                    className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-[var(--radius-sm)] text-text-muted transition-colors hover:bg-surface-muted hover:text-text-primary cursor-pointer"
                  >
                    <CloseIcon className="h-4 w-4" />
                  </button>
                </Dialog.Close>
              )}
            </div>
          )}

          <div
            className={cn(
              "flex-1 overflow-y-auto px-5",
              title ? "py-2" : "pt-5 pb-2",
            )}
          >
            {children}
          </div>

          {footer && (
            <div className="flex shrink-0 items-center justify-end gap-2.5 border-t border-border-surface/60 px-5 pt-3.5 pb-4">
              {footer}
            </div>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
