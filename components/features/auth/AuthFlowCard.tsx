"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Card } from "@/components/ui";
import { cn } from "@/lib/cn";
import { startAuthSession } from "@/lib/auth-session";
import {
  isKnownAccountEmail,
  loadCreatorProfile,
  registerAccountEmail,
  updateCreatorIdentifier,
} from "@/lib/creator-profile";
import {
  AuthEntryCard,
  type AuthEntrySubmitPayload,
  type AuthMethod,
} from "../AuthEntryCard";
import { EmailPasswordStep } from "./EmailPasswordStep";
import { MobileOtpStep } from "./MobileOtpStep";
import { PasswordRecoveryStep } from "./PasswordRecoveryStep";

export type AuthIntent = "signin" | "signup";

export type AuthStep =
  | "entry"
  | "login-password"
  | "create-password"
  | "reset-request"
  | "reset-inbox"
  | "otp";

export interface AuthFlowCardProps {
  initialMethod?: AuthMethod;
  initialStep?: AuthStep;
  initialEmail?: string;
  intent?: AuthIntent;
  onComplete?: (payload: { identifier: string; intent: AuthIntent }) => void;
  className?: string;
}

/**
 * Routes 3a email submissions to 3b (Existing Account) or 3c (New Account)
 * based on whether the account exists or the user explicitly started sign-up.
 */
function resolveEmailBranch(
  email: string,
  intent: AuthIntent,
): "login-password" | "create-password" {
  const normalized = email.trim().toLowerCase();
  if (normalized.startsWith("new")) return "create-password";
  if (isKnownAccountEmail(normalized)) return "login-password";
  if (intent === "signup") return "create-password";
  return "login-password";
}

export function AuthFlowCard({
  initialMethod = "email",
  initialStep = "entry",
  initialEmail = "",
  intent = "signin",
  onComplete,
  className,
}: AuthFlowCardProps) {
  const router = useRouter();
  const [step, setStep] = useState<AuthStep>(initialStep);
  const [entryMethod, setEntryMethod] = useState<AuthMethod>(initialMethod);
  const [email, setEmail] = useState(initialEmail);
  const [mobileNumber, setMobileNumber] = useState("");
  const [isRedirecting, setIsRedirecting] = useState(false);

  useEffect(() => {
    router.prefetch("/onboarding/profile");
    router.prefetch("/studio");
  }, [router]);

  const handleEntryContinue = ({ method, identifier }: AuthEntrySubmitPayload) => {
    setEntryMethod(method);
    if (method === "mobile") {
      setMobileNumber(identifier);
      setStep("otp");
      return;
    }

    setEmail(identifier);
    setStep(resolveEmailBranch(identifier, intent));
  };

  const handleAuthComplete = (
    identifier: string,
    resolvedIntent: AuthIntent,
    method: AuthMethod,
  ) => {
    if (isRedirecting) return;
    setIsRedirecting(true);

    const nextPath =
      resolvedIntent === "signup" ||
      (method === "mobile" && !loadCreatorProfile()?.username)
        ? "/onboarding/profile"
        : "/studio";
    const onboardingStage =
      nextPath === "/onboarding/profile" ? "profile" : null;
    startAuthSession(nextPath, onboardingStage);
    updateCreatorIdentifier(
      method === "email" ? { email: identifier } : { mobile: identifier },
    );
    onComplete?.({ identifier, intent: resolvedIntent });
    router.push(nextPath);
  };

  const handleSocialAuth = (provider: "google" | "apple") => {
    const fallbackEmail = email || `creator.${provider}@creators.app`;
    const hasProfile = Boolean(loadCreatorProfile()?.username);
    handleAuthComplete(
      fallbackEmail,
      intent === "signin" && hasProfile ? "signin" : "signup",
      "email",
    );
  };

  return (
    <div className={cn("flex w-full max-w-[420px] flex-col", className)}>
      {step === "entry" ? (
        <AuthEntryCard
          key={entryMethod}
          initialMethod={entryMethod}
          initialValue={entryMethod === "email" ? email : mobileNumber}
          onMethodChange={setEntryMethod}
          onContinue={handleEntryContinue}
          onGoogleSignIn={() => handleSocialAuth("google")}
          onAppleSignIn={() => handleSocialAuth("apple")}
        />
      ) : (
        <Card variant="elevated" padding="lg" className="w-full p-7">
          {step === "login-password" && (
            <EmailPasswordStep
              mode="login"
              email={email || "aanya@example.com"}
              isSubmitting={isRedirecting}
              onBack={() => {
                setEntryMethod("email");
                setStep("entry");
              }}
              onEditEmail={() => {
                setEntryMethod("email");
                setStep("entry");
              }}
              onForgotPassword={() => setStep("reset-request")}
              onSuccess={() =>
                handleAuthComplete(
                  email || "aanya@example.com",
                  "signin",
                  "email",
                )
              }
            />
          )}

          {step === "create-password" && (
            <EmailPasswordStep
              mode="create"
              email={email || "new.creator@example.com"}
              isSubmitting={isRedirecting}
              onBack={() => {
                setEntryMethod("email");
                setStep("entry");
              }}
              onEditEmail={() => {
                setEntryMethod("email");
                setStep("entry");
              }}
              onSuccess={(password) => {
                const resolvedEmail = email || "new.creator@example.com";
                registerAccountEmail(resolvedEmail, password);
                handleAuthComplete(resolvedEmail, "signup", "email");
              }}
            />
          )}

          {step === "reset-request" && (
            <PasswordRecoveryStep
              stage="request"
              email={email || "aanya@example.com"}
              onBack={() => setStep("login-password")}
              onEditEmail={() => {
                setEntryMethod("email");
                setStep("entry");
              }}
              onSendResetLink={() => setStep("reset-inbox")}
              onBackToLogin={() => setStep("login-password")}
            />
          )}

          {step === "reset-inbox" && (
            <PasswordRecoveryStep
              stage="sent"
              email={email || "aanya@example.com"}
              onBack={() => setStep("reset-request")}
              onEditEmail={() => {
                setEntryMethod("email");
                setStep("entry");
              }}
              onSendResetLink={() => setStep("reset-inbox")}
              onBackToLogin={() => setStep("login-password")}
            />
          )}

          {step === "otp" && (
            <MobileOtpStep
              mobileNumber={mobileNumber || "+91 98765 43210"}
              isSubmitting={isRedirecting}
              onBack={() => {
                setEntryMethod("mobile");
                setStep("entry");
              }}
              onSuccess={() =>
                handleAuthComplete(
                  mobileNumber || "+91 98765 43210",
                  intent,
                  "mobile",
                )
              }
            />
          )}
        </Card>
      )}
    </div>
  );
}
