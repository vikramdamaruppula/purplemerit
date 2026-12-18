"use client";

import { useEffect, useState } from "react";
import { ArrowLeftIcon, Button } from "@/components/ui";
import { IdentifierPill } from "./IdentifierPill";

export type RecoveryStage = "request" | "sent";

export interface PasswordRecoveryStepProps {
  stage: RecoveryStage;
  email: string;
  onBack: () => void;
  onEditEmail: () => void;
  onSendResetLink: () => void;
  onBackToLogin: () => void;
  onResendLink?: () => void;
}

/**
 * Handles Figma Screens 3b-recovery-1 (Reset Password Request)
 * and 3b-recovery-2 (Check Your Inbox).
 */
export function PasswordRecoveryStep({
  stage,
  email,
  onBack,
  onEditEmail,
  onSendResetLink,
  onBackToLogin,
  onResendLink,
}: PasswordRecoveryStepProps) {
  const isSent = stage === "sent";
  const [resendCooldown, setResendCooldown] = useState(0);
  const [resentOnce, setResentOnce] = useState(false);

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = window.setTimeout(() => {
      setResendCooldown((prev) => prev - 1);
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [resendCooldown]);

  const handleResend = () => {
    if (resendCooldown > 0) return;
    setResendCooldown(30);
    setResentOnce(true);
    onResendLink?.();
  };

  return (
    <div className="flex flex-col">
      <button
        type="button"
        onClick={onBack}
        aria-label="Go back"
        className="mb-3 inline-flex h-7 w-7 items-center justify-center rounded-[var(--radius-sm)] text-text-muted transition-colors hover:bg-surface-muted hover:text-text-primary cursor-pointer"
      >
        <ArrowLeftIcon className="h-4 w-4" />
      </button>

      <IdentifierPill value={email} onEdit={onEditEmail} />

      <div className="mt-5">
        <h2 className="text-[16px] font-semibold tracking-tight text-text-primary">
          {isSent ? "Check your inbox" : "Reset your password"}
        </h2>
        <p className="mt-1 text-[13px] leading-relaxed text-text-muted">
          {isSent ? (
            <>
              We&apos;ve sent a password reset link to{" "}
              <span className="font-medium text-text-primary">{email}</span>.
            </>
          ) : (
            "We'll send a reset link to the email above."
          )}
        </p>
      </div>

      <div className="mt-5 flex flex-col gap-3">
        {isSent ? (
          <>
            <Button
              variant="primary"
              size="lg"
              fullWidth
              onClick={onBackToLogin}
            >
              Back to Log In
            </Button>
            <p className="text-left text-xs text-text-muted">
              Didn&apos;t get it?{" "}
              {resendCooldown > 0 ? (
                <span className="font-medium text-text-secondary tabular-nums">
                  {resentOnce ? "Sent again · " : ""}Resend in {resendCooldown}s
                </span>
              ) : (
                <button
                  type="button"
                  onClick={handleResend}
                  className="font-semibold text-text-primary hover:underline cursor-pointer"
                >
                  Resend link
                </button>
              )}
            </p>
          </>
        ) : (
          <Button
            variant="primary"
            size="lg"
            fullWidth
            onClick={() => {
              setResendCooldown(0);
              setResentOnce(false);
              onSendResetLink();
            }}
          >
            Send Reset Link
          </Button>
        )}
      </div>
    </div>
  );
}
