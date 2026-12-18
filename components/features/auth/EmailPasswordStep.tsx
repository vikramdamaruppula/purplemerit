"use client";

import { useState, type FormEvent } from "react";
import { ArrowLeftIcon, Button } from "@/components/ui";
import { verifyAccountPassword } from "@/lib/creator-profile";
import { IdentifierPill } from "./IdentifierPill";
import { PasswordField } from "./PasswordField";

export type EmailPasswordMode = "login" | "create";

const STRONG_PASSWORD_REGEX = /^(?=.*[A-Za-z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/;

export interface EmailPasswordStepProps {
  mode: EmailPasswordMode;
  email: string;
  onBack: () => void;
  onEditEmail: () => void;
  onForgotPassword?: () => void;
  onSuccess: (password: string) => void;
  isSubmitting?: boolean;
}

/**
 * Handles Figma Screens 3b (Existing Account Login) and 3c (Create Account Password).
 */
export function EmailPasswordStep({
  mode,
  email,
  onBack,
  onEditEmail,
  onForgotPassword,
  onSuccess,
  isSubmitting = false,
}: EmailPasswordStepProps) {
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | undefined>();

  const isCreate = mode === "create";
  const isStrongPassword = STRONG_PASSWORD_REGEX.test(password);
  const canSubmit = isCreate
    ? password.length > 0 && (!error || isStrongPassword)
    : password.length > 0;

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (isCreate) {
      if (!STRONG_PASSWORD_REGEX.test(password)) {
        setError(
          "Password must be 8+ characters and include a letter, a number, and a symbol.",
        );
        return;
      }
      setError(undefined);
      onSuccess(password);
      return;
    }

    if (!verifyAccountPassword(email, password)) {
      setError("Incorrect password. Try again or reset it.");
      return;
    }

    setError(undefined);
    onSuccess(password);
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
          {isCreate ? "Create a password" : "Enter your password"}
        </h2>
        <p className="mt-1 text-[13px] text-text-muted">
          {isCreate
            ? "You're creating a new Creators.app account."
            : "Welcome back! Enter your password to continue."}
        </p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="mt-4 flex flex-col gap-3">
        <PasswordField
          id="auth-password"
          autoFocus
          autoComplete={isCreate ? "new-password" : "current-password"}
          placeholder={isCreate ? "Create a password" : "Enter your password"}
          value={password}
          onChange={(e) => {
            const nextVal = e.target.value;
            setPassword(nextVal);
            if (error) {
              if (isCreate) {
                if (STRONG_PASSWORD_REGEX.test(nextVal)) setError(undefined);
              } else {
                setError(undefined);
              }
            }
          }}
          onBlur={() => {
            if (isCreate && password.length > 0 && !STRONG_PASSWORD_REGEX.test(password)) {
              setError(
                "Password must be 8+ characters and include a letter, a number, and a symbol.",
              );
            }
          }}
          helperText={
            isCreate
              ? "Use 8+ characters with a mix of letters, numbers & symbols."
              : undefined
          }
          error={error}
        />

        {!isCreate && onForgotPassword && (
          <div className="flex justify-end">
            <button
              type="button"
              onClick={onForgotPassword}
              className="text-xs font-semibold text-text-primary transition-opacity hover:opacity-70 cursor-pointer"
            >
              Forgot password?
            </button>
          </div>
        )}

        <Button
          type="submit"
          variant="primary"
          size="lg"
          fullWidth
          disabled={!canSubmit || isSubmitting}
          className="mt-1"
        >
          {isSubmitting
            ? isCreate
              ? "Creating account..."
              : "Logging in..."
            : isCreate
              ? "Create Account"
              : "Log In"}
        </Button>
      </form>
    </div>
  );
}
