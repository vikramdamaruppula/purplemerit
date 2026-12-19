"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import {
  ArrowUpRightIcon,
  Button,
  CalendarIcon,
  Card,
} from "@/components/ui";
import { DashboardShell, PageHeader, type NavItemId } from "@/components/layout";
import { useBookingsState } from "@/lib/bookings-store";
import { BookingsIntroHero } from "./BookingsIntroHero";

const SECTION_META: Record<
  Exclude<NavItemId, "home" | "bookings">,
  { title: string; subtitle: string }
> = {
  messages: {
    title: "Messages",
    subtitle: "Direct messages from fans and brand partners.",
  },
  analytics: {
    title: "Analytics",
    subtitle: "Track page visits, subscriptions, and 1:1 call conversions.",
  },
  brands: {
    title: "Brands & Work",
    subtitle: "Active brand enquiries, AI agent summaries, and deliverables.",
  },
  automation: {
    title: "DM Automation",
    subtitle: "Automated replies and story-mention triggers for fans.",
  },
  scheduling: {
    title: "Scheduling Posts",
    subtitle: "Plan and queue posts across your creator website.",
  },
  wallet: {
    title: "Wallet & Earnings",
    subtitle: "Payouts, call earnings, and subscription settlements.",
  },
  learn: {
    title: "Learn & Earn",
    subtitle: "Playbooks and creator resources to grow your income.",
  },
};

function StudioHomeContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const bookings = useBookingsState();

  const rawSection = searchParams.get("section") as NavItemId | null;
  const activeNav: NavItemId =
    rawSection && rawSection !== "bookings" ? rawSection : "home";

  if (activeNav !== "home") {
    const meta = SECTION_META[activeNav];
    return (
      <DashboardShell activeNav={activeNav}>
        <div className="flex flex-col gap-6">
          <PageHeader
            title={meta.title}
            subtitle={meta.subtitle}
            actions={
              <Button
                variant="secondary"
                size="md"
                leftIcon={<CalendarIcon className="h-4 w-4" />}
                onClick={() => router.push("/bookings")}
              >
                Open Bookings
              </Button>
            }
          />
          <Card padding="lg" className="flex flex-col items-start gap-3">
            <h2 className="heading-section">{meta.title} overview</h2>
            <p className="text-subtitle">{meta.subtitle}</p>
            <Button
              variant="primary"
              size="sm"
              rightIcon={<ArrowUpRightIcon className="h-3.5 w-3.5" />}
              onClick={() => router.push("/bookings")}
            >
              Go to Bookings
            </Button>
          </Card>
        </div>
      </DashboardShell>
    );
  }

  return (
    <DashboardShell activeNav="home">
      <div className="flex flex-col gap-6 pb-10">
        <PageHeader
          title="Bookings"
          subtitle="Get booked for 1:1 calls by fans and brands."
          actions={
            bookings.setupComplete ? (
              <Button
                variant="secondary"
                size="md"
                leftIcon={<CalendarIcon className="h-4 w-4" />}
                onClick={() => router.push("/bookings")}
              >
                View Bookings
              </Button>
            ) : undefined
          }
        />

        <BookingsIntroHero
          setupComplete={bookings.setupComplete}
          onSetupBookings={() => router.push("/bookings/availability")}
          onSetHours={() => router.push("/bookings/availability")}
        />

        {/* Overview Summary below the always-visible Bookings Hero */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <Card padding="md" className="flex flex-col gap-2">
            <span className="text-xs text-text-muted">Needs your response</span>
            <span className="text-kpi">
              {bookings.setupComplete
                ? String(bookings.requests.length).padStart(2, "0")
                : "00"}
            </span>
          </Card>
          <Card padding="md" className="flex flex-col gap-2">
            <span className="text-xs text-text-muted">Upcoming calls</span>
            <span className="text-kpi">
              {bookings.setupComplete
                ? String(bookings.upcomingCalls.length).padStart(2, "0")
                : "00"}
            </span>
          </Card>
          <Card padding="md" className="flex flex-col gap-2">
            <span className="text-xs text-text-muted">Earned from calls · Oct</span>
            <span className="text-kpi">₹24,300</span>
          </Card>
          <Card padding="md" className="flex flex-col gap-2">
            <span className="text-xs text-text-muted">Brand enquiries</span>
            <span className="text-kpi">03</span>
          </Card>
        </div>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          <Card padding="lg" className="flex flex-col justify-between gap-4">
            <div className="flex flex-col gap-1.5">
              <h2 className="heading-section">Requests &amp; Upcoming calls</h2>
              <p className="text-subtitle">
                {bookings.setupComplete
                  ? `You have ${bookings.requests.length} pending requests and ${bookings.upcomingCalls.length} upcoming calls.`
                  : "Save your hours and pricing first, then review fan and brand call requests in Bookings."}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <Button
                variant="primary"
                size="md"
                onClick={() =>
                  router.push(
                    bookings.setupComplete
                      ? "/bookings"
                      : "/bookings/availability",
                  )
                }
              >
                {bookings.setupComplete ? "Open Bookings" : "Set hours & prices"}
              </Button>
              <Button
                variant="secondary"
                size="md"
                onClick={() => router.push("/bookings/availability")}
              >
                Manage availability &amp; Pricing
              </Button>
            </div>
          </Card>

          <Card padding="lg" className="flex flex-col justify-between gap-4">
            <div className="flex flex-col gap-1.5">
              <h2 className="heading-section">Your creator website</h2>
              <p className="text-subtitle">
                Customize your website colors, typography, and preview how fans
                see your page.
              </p>
            </div>
            <Button
              variant="secondary"
              size="md"
              className="w-fit"
              rightIcon={<ArrowUpRightIcon className="h-4 w-4" />}
              onClick={() => router.push("/onboarding/website")}
            >
              Preview &amp; customize website
            </Button>
          </Card>
        </div>
      </div>
    </DashboardShell>
  );
}

export function StudioWorkspace() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-background" />}>
      <StudioHomeContent />
    </Suspense>
  );
}
