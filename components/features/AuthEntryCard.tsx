"use client";

import { useState, type FormEvent } from "react";
import {
  Button,
  Callout,
  Card,
  Input,
  MailIcon,
  SmartphoneIcon,
} from "@/components/ui";
import { cn } from "@/lib/cn";

export type AuthMethod = "email" | "mobile";

export interface AuthEntrySubmitPayload {
  method: AuthMethod;
  identifier: string;
}

export interface AuthEntryCardProps {
  initialMethod?: AuthMethod;
  initialValue?: string;
  onMethodChange?: (method: AuthMethod) => void;
  onContinue?: (payload: AuthEntrySubmitPayload) => void;
  onGoogleSignIn?: () => void;
  onAppleSignIn?: () => void;
  className?: string;
}

function GoogleMark() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="h-4 w-4 shrink-0">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
      />
    </svg>
  );
}

function AppleMark() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="h-4 w-4 shrink-0 fill-current">
      <path d="M16.365 1.43c0 1.14-.493 2.27-1.177 3.08-.744.9-1.99 1.57-2.987 1.57-.12 0-.23-.02-.3-.03-.01-.06-.04-.22-.04-.39 0-1.15.572-2.27 1.206-2.98.804-.94 2.142-1.64 3.248-1.68.03.13.05.28.05.43Zm4.565 15.71c-.03.07-.463 1.58-1.518 3.12-.945 1.34-1.94 2.71-3.43 2.71-1.517 0-1.9-.88-3.63-.88-1.698 0-2.302.91-3.67.91-1.377 0-2.332-1.26-3.428-2.8-1.287-1.82-2.323-4.63-2.323-7.28 0-4.28 2.797-6.55 5.552-6.55 1.448 0 2.675.95 3.6.95.865 0 2.222-1.01 3.902-1.01.613 0 2.886.06 4.374 2.19-.13.09-2.383 1.37-2.383 4.19 0 3.26 2.854 4.42 2.955 4.45Z" />
    </svg>
  );
}

export function AuthEntryCard({
  initialMethod = "email",
  initialValue = "",
  onMethodChange,
  onContinue,
  onGoogleSignIn,
  onAppleSignIn,
  className,
}: AuthEntryCardProps) {
  const [method, setMethod] = useState<AuthMethod>(initialMethod);
  const [identifier, setIdentifier] = useState(initialValue);
  const [error, setError] = useState<string | undefined>();
  const [submittedNotice, setSubmittedNotice] = useState<string | null>(null);

  const isFilled = identifier.trim().length > 0;

  const handleToggleMethod = () => {
    const nextMethod: AuthMethod = method === "email" ? "mobile" : "email";
    setMethod(nextMethod);
    setIdentifier("");
    setError(undefined);
    setSubmittedNotice(null);
    onMethodChange?.(nextMethod);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = identifier.trim();

    if (method === "email") {
      const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmed);
      if (!validEmail) {
        setError("Please enter a valid email address.");
        return;
      }
    } else {
      const hasValidChars = /^[+\d\s()-]+$/.test(trimmed);
      const digits = trimmed.replace(/\D/g, "");
      const localDigits = digits.length > 10 ? digits.slice(-10) : digits;
      if (
        !hasValidChars ||
        digits.length < 10 ||
        digits.length > 15 ||
        /^0+$/.test(localDigits)
      ) {
        setError("Please enter a valid mobile number.");
        return;
      }
    }

    setError(undefined);
    if (onContinue) {
      onContinue({ method, identifier: trimmed });
    } else {
      setSubmittedNotice(
        method === "email"
          ? `Ready for password step (3b/3c) with ${trimmed}.`
          : `Ready for 6-digit OTP verification (3e) sent to ${trimmed}.`,
      );
    }
  };

  return (
    <Card
      variant="elevated"
      padding="lg"
      className={cn("w-full max-w-[420px] p-7", className)}
    >
      {/* Top Brand Mark Placeholder matching Screen 3a */}
      <div className="flex flex-col items-center text-center">
        <div
          aria-hidden="true"
          className="h-14 w-14 rounded-full border border-border-surface"
          style={{
            backgroundColor: "#f7f7f8",
            backgroundImage:
              "linear-gradient(45deg, #ececee 25%, transparent 25%), linear-gradient(-45deg, #ececee 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #ececee 75%), linear-gradient(-45deg, transparent 75%, #ececee 75%)",
            backgroundSize: "10px 10px",
            backgroundPosition: "0 0, 0 5px, 5px -5px, -5px 0",
          }}
        />
        <h2 className="mt-4 text-[18px] font-semibold tracking-tight text-text-primary">
          Welcome to Creators.app
        </h2>
        <p className="mt-1 text-[13px] text-text-muted">
          Please sign in or sign up below.
        </p>
      </div>

      {/* Email / Mobile Form */}
      <form onSubmit={handleSubmit} noValidate className="mt-6 flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <label
            htmlFor="auth-identifier"
            className="text-[13px] font-medium text-text-primary"
          >
            {method === "email" ? "Email" : "Mobile number"}
          </label>
          <button
            type="button"
            onClick={handleToggleMethod}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-text-secondary transition-colors hover:text-text-primary cursor-pointer"
          >
            {method === "email" ? (
              <>
                <SmartphoneIcon className="h-3.5 w-3.5" />
                <span>Use Mobile Number</span>
              </>
            ) : (
              <>
                <MailIcon className="h-3.5 w-3.5" />
                <span>Use Email</span>
              </>
            )}
          </button>
        </div>

        <Input
          id="auth-identifier"
          type={method === "email" ? "email" : "tel"}
          autoComplete={method === "email" ? "email" : "tel"}
          placeholder={
            method === "email" ? "you@email.com" : "+91 00000 00000"
          }
          value={identifier}
          onChange={(e) => {
            setIdentifier(e.target.value);
            if (error) setError(undefined);
            if (submittedNotice) setSubmittedNotice(null);
          }}
          error={error}
        />

        <Button
          type="submit"
          variant="primary"
          size="lg"
          fullWidth
          disabled={!isFilled}
        >
          {method === "email" ? "Continue with Email" : "Send Code"}
        </Button>

        {submittedNotice && (
          <Callout variant="info" className="mt-1">
            {submittedNotice}
          </Callout>
        )}
      </form>

      {/* OAuth options shown on Email entry screen (3a) per Figma */}
      {method === "email" && (
        <>
          <div className="my-5 border-t border-border-surface" />

          <div className="flex flex-col gap-2.5">
            <Button
              variant="subtle"
              size="lg"
              fullWidth
              leftIcon={<GoogleMark />}
              onClick={onGoogleSignIn}
            >
              Sign in with Google
            </Button>
            <Button
              variant="subtle"
              size="lg"
              fullWidth
              leftIcon={<AppleMark />}
              onClick={onAppleSignIn}
            >
              Sign in with Apple
            </Button>
          </div>
        </>
      )}
    </Card>
  );
}
