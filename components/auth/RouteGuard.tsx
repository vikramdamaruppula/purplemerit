"use client";

import { useEffect, useSyncExternalStore, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  clearAuthRedirectPath,
  getAuthRedirectPath,
  useAuthOnboardingStage,
  useAuthSession,
} from "@/lib/auth-session";

const PROTECTED_ROUTE_PREFIXES = [
  "/studio",
  "/bookings",
  "/onboarding",
] as const;
const GUEST_ONLY_ROUTES = ["/signin", "/forgot-password"] as const;

function subscribeToHydration(): () => void {
  return () => {};
}

function matchesRoute(pathname: string, route: string): boolean {
  return pathname === route || pathname.startsWith(`${route}/`);
}

export function RouteGuard({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const isAuthenticated = useAuthSession();
  const onboardingStage = useAuthOnboardingStage();
  const isReady = useSyncExternalStore(
    subscribeToHydration,
    () => true,
    () => false,
  );

  const isProtectedRoute = PROTECTED_ROUTE_PREFIXES.some((route) =>
    matchesRoute(pathname, route),
  );
  const isGuestOnlyRoute = GUEST_ONLY_ROUTES.some((route) =>
    matchesRoute(pathname, route),
  );
  const authRedirectPath = getAuthRedirectPath();
  let redirectTo: string | null = null;

  if (isProtectedRoute && !isAuthenticated) {
    redirectTo = "/";
  } else if (isAuthenticated && onboardingStage) {
    const expectedPath = `/onboarding/${onboardingStage}`;
    if (pathname !== expectedPath) {
      redirectTo = expectedPath;
    }
  } else if (isAuthenticated && (isGuestOnlyRoute || pathname === "/")) {
    redirectTo = authRedirectPath ?? "/studio";
  }

  useEffect(() => {
    if (!isReady) {
      return;
    }

    if (redirectTo) {
      router.replace(redirectTo);
    } else if (isAuthenticated && authRedirectPath === pathname) {
      clearAuthRedirectPath();
    }
  }, [authRedirectPath, isAuthenticated, isReady, pathname, redirectTo, router]);

  const shouldHideContent = !isReady || Boolean(redirectTo);
  return (
    <div
      aria-hidden={shouldHideContent}
      className={shouldHideContent ? "invisible" : "contents"}
    >
      {children}
    </div>
  );
}
