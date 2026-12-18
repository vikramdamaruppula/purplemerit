"use client";

import { useEffect, useState, type FormEvent } from "react";
import { AlertTriangleIcon, ArrowLeftIcon, Button } from "@/components/ui";
import { OtpInput } from "./OtpInput";

export interface MobileOtpStepProps {
  mobileNumber: string;
  onBack: () => void;
  onSuccess: (code: string) => void;
  onResendCode?: () => void;
  isSubmitting?: boolean;
}

function formatTimer(seconds: number): string {
  const mm = String(Math.floor(seconds / 60)).padStart(2, "0");
  const ss = String(seconds % 60).padStart(2, "0");
  return `${mm}:${ss}`;
}

/**
 * Figma Screen 3e — OTP Verification (Empty, Filled, and Error Incorrect Code states).
 */
export function MobileOtpStep({
  mobileNumber,
  onBack,
  onSuccess,
  onResendCode,
  isSubmitting = false,
}: MobileOtpStepProps) {
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | undefined>();
  const [secondsLeft, setSecondsLeft] = useState(30);

  useEffect(() => {
    if (secondsLeft <= 0) return;
    const timer = window.setTimeout(() => {
      setSecondsLeft((prev) => prev - 1);
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [secondsLeft]);

  const isComplete = code.length === 6;

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!isComplete) return;

    // Demo fallback validation trigger matching Figma 3e Error (Incorrect Code)
    if (code === "000000" || code === "999999") {
      setError("That code didn't match. Try again.");
      return;
    }

    setError(undefined);
    onSuccess(code);
  };

  const handleResend = () => {
    if (secondsLeft > 0) return;
    setCode("");
    setError(undefined);
    setSecondsLeft(30);
    onResendCode?.();
  };

  return (
    <div className="flex flex-col">
      <button
        type="button"
        onClick={onBack}
        aria-label="Go back"
        className="mb-4 inline-flex h-7 w-7 items-center justify-center rounded-[var(--radius-sm)] text-text-muted transition-colors hover:bg-surface-muted hover:text-text-primary cursor-pointer"
      >
        <ArrowLeftIcon className="h-4 w-4" />
      </button>

      <div>
        <h2 className="text-[16px] font-semibold tracking-tight text-text-primary">
          Enter verification code
        </h2>
        <p className="mt-1 text-[13px] text-text-muted">
          We sent a 6-digit code to{" "}
          <span className="text-text-secondary">{mobileNumber}</span>.
        </p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="mt-5 flex flex-col gap-4">
        <div className="flex flex-col gap-2">
          <OtpInput
            value={code}
            onChange={(nextCode) => {
              setCode(nextCode);
              if (error) setError(undefined);
            }}
            hasError={Boolean(error)}
          />

          {error && (
            <p className="flex items-center gap-1.5 text-xs text-error-strong">
              <AlertTriangleIcon className="h-3.5 w-3.5 shrink-0 text-text-secondary" />
              <span>{error}</span>
            </p>
          )}
        </div>

        <p className="text-center text-xs text-text-muted">
          Didn&apos;t get a code?{" "}
          {secondsLeft > 0 ? (
            <span className="font-semibold text-text-primary tabular-nums">
              Resend in {formatTimer(secondsLeft)}
            </span>
          ) : (
            <button
              type="button"
              onClick={handleResend}
              className="font-semibold text-text-primary hover:underline cursor-pointer"
            >
              Resend code
            </button>
          )}
        </p>

        <Button
          type="submit"
          variant="primary"
          size="lg"
          fullWidth
          disabled={!isComplete || isSubmitting}
        >
          {isSubmitting ? "Verifying..." : "Verify"}
        </Button>
      </form>
    </div>
  );
}
