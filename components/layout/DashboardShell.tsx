"use client";

import { useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/cn";
import {
  Avatar,
  Button,
  CloseIcon,
  MenuIcon,
  VideoIcon,
} from "@/components/ui";
import { CallJoinDrawer } from "@/components/features/CallJoinDrawer";
import { setBookingsState, useBookingsState } from "@/lib/bookings-store";
import { AppSidebar, type NavItemId } from "./AppSidebar";

export interface DashboardShellProps {
  activeNav?: NavItemId;
  onSelectNav?: (id: NavItemId) => void;
  onOpenWebsitePreview?: () => void;
  onBeforeNavigate?: (href: string) => boolean;
  showCallNotification?: boolean;
  children: ReactNode;
}

export function DashboardShell({
  activeNav,
  onSelectNav,
  onOpenWebsitePreview,
  onBeforeNavigate,
  showCallNotification = true,
  children,
}: DashboardShellProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [lobbyOpen, setLobbyOpen] = useState(false);
  const pathname = usePathname();
  const bookings = useBookingsState();
  const isBookingsPage = pathname?.startsWith("/bookings");

  const nextCall = bookings.upcomingCalls[0];
  const notificationVisible =
    showCallNotification &&
    bookings.setupComplete &&
    bookings.notificationMode !== "hidden" &&
    Boolean(nextCall);
  const isLiveNotification =
    bookings.notificationMode === "live" || nextCall?.status === "live";

  return (
    <div className="flex min-h-screen w-full bg-background">
      {/* Desktop Sidebar */}
      <div className="hidden lg:sticky lg:top-0 lg:block lg:h-screen">
        <AppSidebar
          activeNav={activeNav}
          onSelectNav={onSelectNav}
          onOpenWebsitePreview={onOpenWebsitePreview}
          onBeforeNavigate={onBeforeNavigate}
        />
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            aria-hidden="true"
            onClick={() => setMobileOpen(false)}
            className="fixed inset-0 bg-[var(--color-bg-modal-backdrop)]"
          />
          <div className="relative z-10 h-full">
            <AppSidebar
              activeNav={activeNav}
              onSelectNav={(id) => {
                onSelectNav?.(id);
                setMobileOpen(false);
              }}
              onOpenWebsitePreview={() => {
                onOpenWebsitePreview?.();
                setMobileOpen(false);
              }}
              onBeforeNavigate={(href) => {
                setMobileOpen(false);
                return onBeforeNavigate ? onBeforeNavigate(href) : true;
              }}
            />
            <button
              type="button"
              aria-label="Close navigation menu"
              onClick={() => setMobileOpen(false)}
              className="absolute right-2.5 top-3.5 inline-flex h-7 w-7 items-center justify-center rounded-[var(--radius-sm)] text-text-muted hover:bg-surface hover:text-text-primary cursor-pointer"
            >
              <CloseIcon className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="relative flex min-w-0 flex-1 flex-col">
        {/* Mobile Top Bar */}
        <div className="flex items-center justify-between border-b border-border-subtle bg-surface-sidebar px-4 py-3 lg:hidden">
          <div className="flex items-center gap-2">
            <span className="h-4 w-4 rounded-[4px] bg-surface-dark" />
            <span className="text-sm font-semibold text-text-primary">
              Creators.app
            </span>
          </div>
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open navigation menu"
            className="inline-flex h-8 w-8 items-center justify-center rounded-[var(--radius-sm)] border border-border-subtle bg-surface text-text-primary cursor-pointer"
          >
            <MenuIcon className="h-4 w-4" />
          </button>
        </div>

        <main className="mx-auto w-full max-w-[var(--content-max-width)] flex-1 px-5 py-6 sm:px-8 sm:py-7">
          {children}
        </main>

        {/* Global Floating Call Notification (Figma C51 / C51b) */}
        {notificationVisible && nextCall && (
          <div
            role="status"
            aria-live="polite"
            className={cn(
              "fixed right-5 z-40 w-[calc(100%-2.5rem)] max-w-[336px] rounded-[var(--radius-lg)] border border-border-subtle bg-surface p-3.5 shadow-[var(--shadow-popover)]",
              isBookingsPage ? "bottom-16" : "top-5",
            )}
          >
            <div className="flex items-start gap-3">
              <Avatar
                initials={nextCall.initials}
                size="md"
                tone="muted"
                className="mt-0.5 h-9 w-9"
              />
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  {isLiveNotification ? (
                    <span className="inline-flex items-center gap-1.5 text-[10px] font-bold tracking-wider text-error-strong uppercase">
                      <span className="h-1.5 w-1.5 rounded-full bg-error-strong" />
                      <span>LIVE NOW</span>
                    </span>
                  ) : (
                    <span className="text-[10px] font-semibold tracking-wider text-text-muted uppercase">
                      STARTS IN 10 MIN
                    </span>
                  )}
                  <button
                    type="button"
                    aria-label="Dismiss call notification"
                    onClick={() =>
                      setBookingsState((prev) => ({
                        ...prev,
                        notificationMode: "hidden",
                      }))
                    }
                    className="inline-flex h-5 w-5 items-center justify-center rounded text-text-muted hover:bg-surface-muted hover:text-text-primary cursor-pointer"
                  >
                    <CloseIcon className="h-3.5 w-3.5" />
                  </button>
                </div>

                <p className="mt-0.5 text-[13px] font-semibold leading-snug text-text-primary">
                  {isLiveNotification
                    ? `${nextCall.name.split(" ")[0]} is waiting — your call has started`
                    : `Your call with ${nextCall.name.split(" ")[0]} is coming up`}
                </p>
                <p className="mt-0.5 text-[11px] text-text-muted">
                  {nextCall.name} · {nextCall.callType} · {nextCall.duration}
                </p>
              </div>
            </div>

            <div className="mt-3 grid grid-cols-2 gap-2">
              <Button
                variant="secondary"
                size="xs"
                className="h-8 text-xs"
                onClick={() =>
                  setBookingsState((prev) => ({
                    ...prev,
                    notificationMode: "hidden",
                  }))
                }
              >
                {isLiveNotification ? "Dismiss" : "Remind me in 5 min"}
              </Button>
              <Button
                variant={isLiveNotification ? "danger" : "primary"}
                size="xs"
                className="h-8 text-xs"
                leftIcon={<VideoIcon className="h-3.5 w-3.5" />}
                onClick={() => setLobbyOpen(true)}
              >
                {isLiveNotification ? "Join now" : "Open lobby"}
              </Button>
            </div>
          </div>
        )}

        <CallJoinDrawer
          call={lobbyOpen && nextCall ? nextCall : null}
          onClose={() => setLobbyOpen(false)}
        />
      </div>
    </div>
  );
}
