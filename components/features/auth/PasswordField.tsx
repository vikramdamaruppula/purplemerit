"use client";

import { useState, type InputHTMLAttributes } from "react";
import { EyeIcon, EyeOffIcon, Input } from "@/components/ui";

export interface PasswordFieldProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "type"> {
  helperText?: string;
  error?: string;
}

/**
 * Password input with built-in visibility toggle matching Figma 3b and 3c.
 */
export function PasswordField({
  helperText,
  error,
  ...props
}: PasswordFieldProps) {
  const [visible, setVisible] = useState(false);

  return (
    <Input
      type={visible ? "text" : "password"}
      helperText={helperText}
      error={error}
      rightSlot={
        <button
          type="button"
          onClick={() => setVisible((prev) => !prev)}
          aria-label={visible ? "Hide password" : "Show password"}
          className="inline-flex h-6 w-6 items-center justify-center rounded text-text-muted transition-colors hover:text-text-primary cursor-pointer"
        >
          {visible ? (
            <EyeOffIcon className="h-4 w-4" />
          ) : (
            <EyeIcon className="h-4 w-4" />
          )}
        </button>
      }
      {...props}
    />
  );
}
