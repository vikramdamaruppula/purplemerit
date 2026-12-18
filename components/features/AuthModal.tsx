"use client";

import { Dialog } from "radix-ui";
import type { AuthMethod } from "./AuthEntryCard";
import { AuthFlowCard, type AuthIntent } from "./auth/AuthFlowCard";

export interface AuthModalProps {
  open: boolean;
  onClose: () => void;
  initialMethod?: AuthMethod;
  intent?: AuthIntent;
}

export function AuthModal({
  open,
  onClose,
  initialMethod = "email",
  intent = "signin",
}: AuthModalProps) {
  return (
    <Dialog.Root open={open} onOpenChange={(nextOpen) => !nextOpen && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-background/60 backdrop-blur-md" />
        <Dialog.Content
          aria-describedby={undefined}
          onPointerDownOutside={(event) => event.preventDefault()}
          onInteractOutside={(event) => event.preventDefault()}
          className="fixed left-1/2 top-1/2 z-50 w-[calc(100%-2rem)] max-w-[420px] -translate-x-1/2 -translate-y-1/2 focus:outline-none"
        >
          <Dialog.Title className="sr-only">
            Sign in or sign up to Creators.app
          </Dialog.Title>
          <AuthFlowCard
            key={`${intent}-${open ? "open" : "closed"}`}
            initialMethod={initialMethod}
            intent={intent}
          />
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
