"use client";

import { useSyncExternalStore } from "react";

const AUTH_SESSION_KEY = "creators_app_authenticated";
const AUTH_REDIRECT_KEY = "creators_app_auth_redirect";
const AUTH_ONBOARDING_STAGE_KEY = "creators_app_onboarding_stage";

export type AuthRedirectPath = "/studio" | "/onboarding/profile";
export type AuthOnboardingStage = "profile" | "website";

function getAuthSessionSnapshot(): boolean {
  try {
    return window.localStorage.getItem(AUTH_SESSION_KEY) === "true";
  } catch {
    return false;
  }
}

function subscribeToAuthSession(callback: () => void): () => void {
  const handler = () => callback();
  window.addEventListener("storage", handler);
  return () => {
    window.removeEventListener("storage", handler);
  };
}

export function useAuthSession(): boolean {
  return useSyncExternalStore(
    subscribeToAuthSession,
    getAuthSessionSnapshot,
    () => false,
  );
}

function getOnboardingStageSnapshot(): AuthOnboardingStage | null {
  if (typeof window === "undefined") return null;
  const stage = window.localStorage.getItem(AUTH_ONBOARDING_STAGE_KEY);
  return stage === "profile" || stage === "website" ? stage : null;
}

export function useAuthOnboardingStage(): AuthOnboardingStage | null {
  return useSyncExternalStore(
    subscribeToAuthSession,
    getOnboardingStageSnapshot,
    () => null,
  );
}

export function getAuthRedirectPath(): AuthRedirectPath | null {
  if (typeof window === "undefined") return null;
  try {
    const redirectPath = window.localStorage.getItem(AUTH_REDIRECT_KEY);
    return redirectPath === "/studio" || redirectPath === "/onboarding/profile"
      ? redirectPath
      : null;
  } catch {
    return null;
  }
}

export function clearAuthRedirectPath(): void {
  window.localStorage.removeItem(AUTH_REDIRECT_KEY);
}

export function startAuthSession(
  redirectPath: AuthRedirectPath,
  onboardingStage: AuthOnboardingStage | null = null,
): void {
  window.localStorage.setItem(AUTH_REDIRECT_KEY, redirectPath);
  if (onboardingStage) {
    window.localStorage.setItem(AUTH_ONBOARDING_STAGE_KEY, onboardingStage);
  } else {
    window.localStorage.removeItem(AUTH_ONBOARDING_STAGE_KEY);
  }
  window.localStorage.setItem(AUTH_SESSION_KEY, "true");
}

export function advanceAuthOnboarding(): void {
  window.localStorage.setItem(AUTH_ONBOARDING_STAGE_KEY, "website");
}

export function completeAuthOnboarding(): void {
  window.localStorage.removeItem(AUTH_ONBOARDING_STAGE_KEY);
}

export function endAuthSession(): void {
  window.localStorage.removeItem(AUTH_SESSION_KEY);
  clearAuthRedirectPath();
  window.localStorage.removeItem(AUTH_ONBOARDING_STAGE_KEY);
}
