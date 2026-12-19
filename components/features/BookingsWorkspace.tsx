"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Avatar,
  Badge,
  Button,
  CalendarIcon,
  Card,
  CheckIcon,
  ChevronRightIcon,
  CopyIcon,
  GlobeIcon,
  MoreHorizontalIcon,
  PhoneIcon,
  SparklesIcon,
  VideoIcon,
} from "@/components/ui";
import { DashboardShell, PageHeader } from "@/components/layout";
import { cn } from "@/lib/cn";
import {
  setBookingsState,
  useBookingsState,
  type BookingRequestItem,
  type UpcomingCallItem,
} from "@/lib/bookings-store";
import { useCreatorProfile } from "@/lib/creator-profile";
import { BookingRequestCard } from "./BookingRequestCard";
import { CallJoinDrawer } from "./CallJoinDrawer";
import { DeclineRequestModal } from "./DeclineRequestModal";
import { NextCallCard } from "./NextCallCard";
import { RequestDetailsDrawer } from "./RequestDetailsDrawer";
import { StatCard } from "./StatCard";

export function BookingsWorkspace() {
  const router = useRouter();
  const state = useBookingsState();
  const profile = useCreatorProfile();

  const [audienceFilter, setAudienceFilter] = useState<"fans" | "brands">("fans");
  const [selectedRequest, setSelectedRequest] = useState<BookingRequestItem | null>(null);
  const [decliningRequest, setDecliningRequest] = useState<BookingRequestItem | null>(null);
  const [activeCallModal, setActiveCallModal] = useState<UpcomingCallItem | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);

  const [toast, setToast] = useState<{
    message: string;
    undoRequest?: BookingRequestItem;
    undoCall?: UpcomingCallItem;
  } | null>(null);

  const handleSlug = profile?.username || "aisha";
  const bookingUrl = `creator.link/${handleSlug}`;

  const visibleRequests = state.requests.filter(
    (req) => req.audience === audienceFilter,
  );

  const handleAcceptRequest = (req: BookingRequestItem) => {
    setBookingsState((prev) => ({
      ...prev,
      requests: prev.requests.filter((item) => item.id !== req.id),
      upcomingCalls: [
        ...prev.upcomingCalls,
        {
          id: `call-${req.id}`,
          dayLabel: req.schedule.slice(0, 3).toUpperCase(),
          dayNumber: req.schedule.match(/\d+/)?.[0] ?? "8",
          name: req.name,
          initials: req.initials,
          timeRange: req.schedule.split("·")[1]?.trim() ?? "4:00 – 4:30 PM",
          callType: req.callType,
          duration: req.duration,
          price: req.price,
          status: "scheduled",
        },
      ],
    }));
    setSelectedRequest(null);
    setToast({
      message: `Request accepted · ${req.name} added to Upcoming`,
    });
  };

  const handleConfirmDecline = (req: BookingRequestItem) => {
    setBookingsState((prev) => ({
      ...prev,
      requests: prev.requests.filter((item) => item.id !== req.id),
    }));
    setDecliningRequest(null);
    setSelectedRequest(null);
    setToast({
      message: `Request declined · ${req.name.split(" ")[0]} is refunded ${req.price}`,
      undoRequest: req,
    });
  };

  const handleUndoDecline = () => {
    if (toast?.undoRequest) {
      const req = toast.undoRequest;
      setBookingsState((prev) => ({
        ...prev,
        requests: prev.requests.some((item) => item.id === req.id)
          ? prev.requests
          : [req, ...prev.requests],
      }));
      setToast(null);
      return;
    }
    if (toast?.undoCall) {
      const call = toast.undoCall;
      setBookingsState((prev) => ({
        ...prev,
        upcomingCalls: prev.upcomingCalls.some((item) => item.id === call.id)
          ? prev.upcomingCalls
          : [...prev.upcomingCalls, call],
      }));
      setToast(null);
    }
  };

  const handleCancelUpcomingCall = (call: UpcomingCallItem) => {
    setBookingsState((prev) => ({
      ...prev,
      upcomingCalls: prev.upcomingCalls.filter((item) => item.id !== call.id),
    }));
    setActiveCallModal(null);
    setToast({
      message: `Call with ${call.name} cancelled · Booking link sent`,
      undoCall: call,
    });
  };

  const handleCopyBookingLink = async () => {
    try {
      await navigator.clipboard.writeText(`https://${bookingUrl}`);
    } catch {
      // Ignore clipboard permission errors
    }
    setCopiedLink(true);
    window.setTimeout(() => setCopiedLink(false), 1800);
  };

  if (!state.setupComplete) {
    return (
      <DashboardShell activeNav="bookings">
        <div className="flex flex-col gap-6">
          <PageHeader
            title="Bookings"
            subtitle="Manage 1:1 call requests from fans and brands, and your upcoming calls."
          />
          <Card padding="lg" className="flex flex-col items-start gap-3">
            <Badge variant="neutral">Setup required</Badge>
            <h2 className="heading-section">
              Set your hours &amp; prices to unlock Bookings
            </h2>
            <p className="max-w-xl text-subtitle">
              Your weekly availability and call rates aren&apos;t saved yet. Save
              your hours and pricing to start managing fan and brand requests
              and upcoming calls here.
            </p>
            <div className="mt-1 flex flex-wrap items-center gap-2.5">
              <Button
                variant="primary"
                size="md"
                leftIcon={<CalendarIcon className="h-4 w-4" />}
                onClick={() => router.push("/bookings/availability")}
              >
                Set hours &amp; prices
              </Button>
              <Button
                variant="secondary"
                size="md"
                onClick={() => router.push("/studio")}
              >
                Back to Home
              </Button>
            </div>
          </Card>
        </div>
      </DashboardShell>
    );
  }

  const nextCall = state.upcomingCalls[0];

  return (
    <DashboardShell activeNav="bookings">
      <div className="flex flex-col gap-6 pb-10">
        <PageHeader
          title="Bookings"
          subtitle="Manage 1:1 call requests from fans and brands, and your upcoming calls."
          actions={
            <Button
              variant="secondary"
              size="md"
              leftIcon={<CalendarIcon className="h-4 w-4" />}
              onClick={() => router.push("/bookings/availability")}
            >
              Manage availability &amp; Pricing
            </Button>
          }
        />

        {/* Audience Toggle (Brands / Fans matching Figma C23 / C36) */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex items-center rounded-[var(--radius-sm)] border border-border-subtle bg-surface-subtle p-0.5">
            {(
              [
                { id: "brands", label: "Brands" },
                { id: "fans", label: "Fans" },
              ] as const
            ).map((tab) => {
              const active = audienceFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setAudienceFilter(tab.id)}
                  className={cn(
                    "rounded-[6px] px-3 py-1 text-xs font-medium transition-colors cursor-pointer",
                    active
                      ? "bg-surface-dark text-text-on-dark shadow-[var(--shadow-xs)]"
                      : "text-text-secondary hover:text-text-primary",
                  )}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setActiveCallModal(nextCall ?? null)}
            className="inline-flex items-center gap-1 text-xs font-medium text-text-muted transition-colors hover:text-text-primary cursor-pointer"
          >
            <span>Past calls</span>
            <ChevronRightIcon className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* 4 KPI Stat Cards (Figma C48 / C50 / C1 / C32) */}
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            label="Total live streams"
            value="1,000"
            trend="+12 from last week"
            icon={<VideoIcon className="h-3.5 w-3.5" />}
          />
          <StatCard
            label="Total video calls"
            value="1,000"
            trend="+12 from last week"
            icon={<VideoIcon className="h-3.5 w-3.5" />}
          />
          <StatCard
            label="Total audio calls"
            value="1,000"
            trend="+12 from last week"
            icon={<PhoneIcon className="h-3.5 w-3.5" />}
          />
          <StatCard
            label="Total bookings"
            value="1,000"
            trend="+12 from last week"
            icon={<CalendarIcon className="h-3.5 w-3.5" />}
          />
        </div>

        {/* Two-Column Dashboard Content */}
        <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[1fr_320px]">
          <div className="flex flex-col gap-6">
            {/* Needs Your Response */}
            <section className="flex flex-col gap-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="label-micro">NEEDS YOUR RESPONSE</span>
                  <Badge variant="neutral">{visibleRequests.length}</Badge>
                </div>
                <span className="text-[11px] text-text-muted">
                  Unanswered requests expire after 48h, or 2h before the call.
                </span>
              </div>

              {visibleRequests.length === 0 ? (
                <Card variant="subtle" padding="md" className="text-center">
                  <p className="text-subtitle">
                    No pending requests in this view.
                  </p>
                </Card>
              ) : (
                <div className="flex flex-col gap-3">
                  {visibleRequests.map((req) => (
                    <BookingRequestCard
                      key={req.id}
                      name={req.name}
                      initials={req.initials}
                      handle={req.handle}
                      tag={req.tag}
                      callType={req.callType}
                      duration={req.duration}
                      price={req.price}
                      respondWithin={req.respondWithin}
                      schedule={req.schedule}
                      conflictNotice={req.conflictNotice}
                      message={req.message}
                      onViewDetails={() => setSelectedRequest(req)}
                      onDecline={() => setDecliningRequest(req)}
                      onAccept={() => handleAcceptRequest(req)}
                    />
                  ))}
                </div>
              )}
            </section>

            {/* Upcoming List (Figma C48 / C50 / C1 / C32) */}
            <section className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="label-micro">UPCOMING</span>
                  <Badge variant="neutral">{state.upcomingCalls.length}</Badge>
                </div>
              </div>

              <Card padding="none" className="divide-y divide-border-surface overflow-hidden">
                {state.upcomingCalls.map((call) => {
                  const isLive = call.status === "live";
                  const isJoinOpen = call.status === "join-open";

                  return (
                    <div
                      key={call.id}
                      className="flex flex-col gap-3 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className={cn(
                            "flex h-10 w-10 shrink-0 flex-col items-center justify-center rounded-[var(--radius-sm)] border text-center leading-tight",
                            call.isToday
                              ? "border-surface-dark bg-surface-dark text-text-on-dark"
                              : "border-border-subtle bg-surface-subtle text-text-primary",
                          )}
                        >
                          <span className="text-[8.5px] font-semibold tracking-wider uppercase opacity-80">
                            {call.dayLabel}
                          </span>
                          <span className="text-sm font-bold tabular-nums">
                            {call.dayNumber}
                          </span>
                        </div>

                        <Avatar initials={call.initials} size="md" tone="muted" />

                        <div className="flex flex-col gap-0.5">
                          <span className="text-sm font-semibold text-text-primary">
                            {call.name}
                          </span>
                          <span className="inline-flex flex-wrap items-center gap-1.5 text-xs text-text-muted">
                            {call.callType === "Video" ? (
                              <VideoIcon className="h-3 w-3" />
                            ) : (
                              <PhoneIcon className="h-3 w-3" />
                            )}
                            <span>
                              {call.timeRange} · {call.callType} · {call.duration} ·{" "}
                              {call.price}
                            </span>
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 self-end sm:self-center">
                        {isLive ? (
                          <>
                            <Badge variant="danger" dot>
                              Live
                            </Badge>
                            <Button
                              variant="danger"
                              size="sm"
                              leftIcon={<VideoIcon className="h-3.5 w-3.5" />}
                              onClick={() => setActiveCallModal(call)}
                            >
                              Join now
                            </Button>
                          </>
                        ) : isJoinOpen ? (
                          <>
                            <Badge variant="success" dot>
                              {call.countdownText ?? "Starts in 8 min"}
                            </Badge>
                            <Button
                              variant="primary"
                              size="sm"
                              leftIcon={<VideoIcon className="h-3.5 w-3.5" />}
                              onClick={() => setActiveCallModal(call)}
                            >
                              Join
                            </Button>
                          </>
                        ) : (
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => setActiveCallModal(call)}
                          >
                            Details
                          </Button>
                        )}
                        <button
                          type="button"
                          aria-label={`More options for ${call.name}`}
                          onClick={() => setActiveCallModal(call)}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-[var(--radius-sm)] text-text-muted transition-colors hover:bg-surface-muted hover:text-text-primary cursor-pointer"
                        >
                          <MoreHorizontalIcon className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </Card>
            </section>
          </div>

          {/* Right Rail */}
          <aside className="flex flex-col gap-3.5">
            {nextCall && (
              <NextCallCard
                participantName={nextCall.name}
                participantInitials={nextCall.initials}
                status={nextCall.status}
                scheduleLabel={`Today · ${nextCall.timeRange.split("–")[0].trim()} · ${nextCall.callType} · ${nextCall.duration}`}
                onJoinCall={() => setActiveCallModal(nextCall)}
              />
            )}

            <Card padding="sm" className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[var(--radius-sm)] bg-surface-muted text-text-primary">
                  <SparklesIcon className="h-4 w-4" />
                </span>
                <span className="text-xs font-medium leading-snug text-text-primary">
                  Your AI agent spoke with 2 brands — Zomato and Lenskart
                </span>
              </div>
              <button
                type="button"
                onClick={() => router.push("/studio?section=brands")}
                className="inline-flex shrink-0 items-center gap-0.5 text-xs font-medium text-text-muted transition-colors hover:text-text-primary cursor-pointer"
              >
                <span>View all</span>
                <ChevronRightIcon className="h-3.5 w-3.5" />
              </button>
            </Card>

            {/* Your booking link Card (Figma C36 right rail) */}
            <Card padding="md" className="flex flex-col gap-3">
              <div>
                <h3 className="heading-card">Your booking link</h3>
                <p className="mt-1 text-xs leading-relaxed text-text-muted">
                  One link for everyone — bio, stories, emails, media kit. Fans
                  and brands book from the same hours and tell us who they are
                  when booking.
                </p>
              </div>
              <div className="flex items-center justify-between gap-2 rounded-[var(--radius-sm)] border border-border-subtle bg-surface-subtle px-3 py-2">
                <span className="inline-flex min-w-0 items-center gap-2 text-xs font-medium text-text-primary">
                  <GlobeIcon className="h-3.5 w-3.5 shrink-0 text-text-muted" />
                  <span className="truncate">{bookingUrl}</span>
                </span>
                <Button
                  variant="secondary"
                  size="xs"
                  leftIcon={<CopyIcon className="h-3 w-3" />}
                  onClick={handleCopyBookingLink}
                >
                  {copiedLink ? "Copied" : "Copy"}
                </Button>
              </div>
              <button
                type="button"
                onClick={() => router.push("/onboarding/website")}
                className="inline-flex w-fit items-center gap-1 text-xs font-medium text-text-secondary transition-colors hover:text-text-primary cursor-pointer"
              >
                <span>↗ Preview booking page</span>
              </button>
            </Card>
          </aside>
        </div>

        {/* Bottom-Center Green Toast (Figma C32) */}
        {toast && (
          <div className="fixed bottom-5 left-1/2 z-50 -translate-x-1/2">
            <div className="flex items-center gap-3 rounded-[var(--radius-pill)] bg-success px-4 py-2 text-xs font-medium text-white shadow-[var(--shadow-popover)]">
              <CheckIcon className="h-3.5 w-3.5 shrink-0" />
              <span>{toast.message}</span>
              {(toast.undoRequest || toast.undoCall) && (
                <button
                  type="button"
                  onClick={handleUndoDecline}
                  className="font-semibold underline underline-offset-2 hover:opacity-90 cursor-pointer"
                >
                  Undo
                </button>
              )}
              <button
                type="button"
                onClick={() => setToast(null)}
                aria-label="Dismiss message"
                className="ml-1 opacity-75 hover:opacity-100 cursor-pointer"
              >
                ×
              </button>
            </div>
          </div>
        )}

        {/* C23 Request Details Side Panel */}
        <RequestDetailsDrawer
          request={selectedRequest}
          onClose={() => setSelectedRequest(null)}
          onAccept={handleAcceptRequest}
          onDecline={(req) => {
            setSelectedRequest(null);
            setDecliningRequest(req);
          }}
        />

        {/* C36 Decline Request Modal */}
        <DeclineRequestModal
          request={decliningRequest}
          onClose={() => setDecliningRequest(null)}
          onConfirmDecline={handleConfirmDecline}
        />

        {/* Upcoming Call Details / Join Call Side Panel */}
        <CallJoinDrawer
          call={activeCallModal}
          onClose={() => setActiveCallModal(null)}
          onCancelCall={handleCancelUpcomingCall}
        />
      </div>
    </DashboardShell>
  );
}
