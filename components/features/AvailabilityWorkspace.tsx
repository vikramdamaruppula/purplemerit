"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Button,
  CalendarIcon,
  Card,
  CheckIcon,
  CloseIcon,
  GlobeIcon,
  Input,
  PlusIcon,
  Tabs,
} from "@/components/ui";
import { DashboardShell, PageHeader } from "@/components/layout";
import {
  DEFAULT_BOOKING_RULES,
  setBookingsState,
  useBookingsState,
  type BookingRulesState,
  type PricingState,
  type UnavailableRangeItem,
} from "@/lib/bookings-store";
import { useCreatorProfile } from "@/lib/creator-profile";
import { UnavailableDaysModal } from "./UnavailableDaysModal";
import { UnsavedChangesModal } from "./UnsavedChangesModal";
import { WeeklyHoursEditor, type DayAvailability } from "./WeeklyHoursEditor";

const TIMEZONES = [
  "Asia/Kolkata (IST)",
  "America/New_York (EST)",
  "America/Los_Angeles (PST)",
  "Europe/London (GMT)",
] as const;

export function AvailabilityWorkspace() {
  const router = useRouter();
  const state = useBookingsState();
  const profile = useCreatorProfile();

  const [tab, setTab] = useState<"availability" | "pricing">("availability");
  const [draftHours, setDraftHours] = useState<DayAvailability[]>(state.weeklyHours);
  const [draftTimezone, setDraftTimezone] = useState<string>(state.timezone);
  const [draftUnavailable, setDraftUnavailable] = useState<UnavailableRangeItem[]>(
    state.unavailableDays,
  );
  const [draftRules, setDraftRules] = useState<BookingRulesState>(state.bookingRules);
  const [draftPricing, setDraftPricing] = useState<PricingState>(state.pricing);

  const [isDirty, setIsDirty] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [savedToastMode, setSavedToastMode] = useState<
    "setup" | "updated" | null
  >(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  const [unsavedModal, setUnsavedModal] = useState<{
    open: boolean;
    variant: "leave" | "switch-tab";
    pendingHref?: string;
  }>({ open: false, variant: "leave" });

  const handleSlug = profile?.username || "aisha";
  const bookingUrl = `creator.link/${handleSlug}`;

  const commitSave = (afterSave?: () => void) => {
    const wasInitialSetup = !state.setupComplete;
    setBookingsState((prev) => ({
      ...prev,
      setupComplete: true,
      timezone: draftTimezone,
      weeklyHours: draftHours,
      unavailableDays: draftUnavailable,
      bookingRules: draftRules,
      pricing: draftPricing,
    }));
    setIsDirty(false);
    setIsSaving(true);
    window.setTimeout(() => {
      setIsSaving(false);
      setSavedToastMode(wasInitialSetup ? "setup" : "updated");
      window.setTimeout(
        () => setSavedToastMode(null),
        wasInitialSetup ? 5000 : 3500,
      );
      afterSave?.();
    }, 250);
  };

  const handleBackToBookings = () => {
    if (isDirty) {
      setUnsavedModal({ open: true, variant: "leave", pendingHref: "/bookings" });
      return;
    }
    router.push("/bookings");
  };

  const handleTabChange = (nextTab: "availability" | "pricing") => {
    if (nextTab === tab) return;
    if (tab === "availability" && nextTab === "pricing" && isDirty) {
      setUnsavedModal({ open: true, variant: "switch-tab" });
      return;
    }
    setTab(nextTab);
  };

  const handleBeforeNavigate = (href: string): boolean => {
    if (!isDirty) return true;
    setUnsavedModal({ open: true, variant: "leave", pendingHref: href });
    return false;
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(`https://${bookingUrl}`);
    } catch {
      // Ignore clipboard permission errors
    }
    setCopiedLink(true);
    window.setTimeout(() => setCopiedLink(false), 1800);
  };

  return (
    <DashboardShell
      activeNav="bookings"
      showCallNotification={false}
      onBeforeNavigate={handleBeforeNavigate}
    >
      <div className="flex flex-col gap-6 pb-16">
        <PageHeader
          backLabel="Bookings"
          onBack={handleBackToBookings}
          title="Availability & pricing"
          subtitle="Set when people can book you, and what your calls cost."
          actions={
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="relative flex items-center">
                <GlobeIcon className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-text-muted" />
                <select
                  aria-label="Timezone"
                  value={draftTimezone}
                  onChange={(e) => {
                    setDraftTimezone(e.target.value);
                    setIsDirty(true);
                  }}
                  className="h-9 rounded-[var(--radius-sm)] border border-border-subtle bg-surface pl-8 pr-3 text-xs font-medium text-text-primary focus:border-border-strong focus:outline-none cursor-pointer"
                >
                  {TIMEZONES.map((tz) => (
                    <option key={tz} value={tz}>
                      {tz}
                    </option>
                  ))}
                </select>
              </div>

              <Button
                variant="primary"
                size="md"
                disabled={(state.setupComplete && !isDirty) || isSaving}
                onClick={() => commitSave()}
              >
                {isSaving
                  ? "Saving..."
                  : tab === "pricing"
                    ? "Save pricing"
                    : "Save availability"}
              </Button>
            </div>
          }
        />

        <Tabs
          variant="pill-dark"
          value={tab}
          onChange={handleTabChange}
          options={[
            {
              id: "availability",
              label: "Availability",
              icon: <CalendarIcon className="h-3.5 w-3.5" />,
            },
            {
              id: "pricing",
              label: "Pricing",
            },
          ]}
        />

        {tab === "availability" ? (
          <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[1fr_320px]">
            <WeeklyHoursEditor
              schedule={draftHours}
              onChange={(nextHours) => {
                setDraftHours(nextHours);
                setIsDirty(true);
              }}
            />

            <div className="flex flex-col gap-4">
              {/* Unavailable Days Card (Figma C5 / C40) */}
              <Card padding="md" className="flex flex-col gap-3">
                <div>
                  <h3 className="heading-card">Unavailable days</h3>
                  <p className="mt-1 text-xs leading-relaxed text-text-muted">
                    No one can book you on these days. If your AI agent is on,
                    it still takes brand calls.
                  </p>
                </div>

                {draftUnavailable.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-2.5 rounded-[var(--radius-sm)] border border-border-subtle bg-surface-subtle px-3 py-2.5"
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex flex-col items-center rounded-[var(--radius-xs)] bg-surface-muted px-2 py-1 text-center leading-tight">
                        <span className="text-[9px] font-semibold tracking-wider text-text-muted uppercase">
                          {item.monthLabel}
                        </span>
                        <span className="text-xs font-bold tabular-nums text-text-primary">
                          {item.daysLabel}
                        </span>
                      </div>
                      <div className="flex flex-col">
                        <span className="text-xs font-semibold text-text-primary">
                          {item.title}
                        </span>
                        <span className="text-[11px] text-text-muted">
                          {item.subtitle}
                        </span>
                      </div>
                    </div>
                    <button
                      type="button"
                      aria-label={`Remove ${item.title}`}
                      onClick={() => {
                        setDraftUnavailable((prev) =>
                          prev.filter((row) => row.id !== item.id),
                        );
                        setIsDirty(true);
                      }}
                      className="inline-flex h-6 w-6 items-center justify-center rounded text-text-muted hover:bg-surface-muted hover:text-text-primary cursor-pointer"
                    >
                      <CloseIcon className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}

                <Button
                  variant="secondary"
                  size="sm"
                  fullWidth
                  leftIcon={<PlusIcon className="h-3.5 w-3.5" />}
                  onClick={() => setModalOpen(true)}
                >
                  Add unavailable days
                </Button>
              </Card>

              {/* Booking Rules Card (Figma C5 / C40) */}
              <Card padding="md" className="flex flex-col gap-3">
                <div>
                  <h3 className="heading-card">Booking rules</h3>
                  <p className="mt-0.5 text-xs text-text-muted">
                    Recommended settings — most creators keep these.
                  </p>
                </div>

                <div className="flex flex-col gap-2.5 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-text-secondary">Break between calls</span>
                    <select
                      aria-label="Break between calls"
                      value={draftRules.breakBetween}
                      onChange={(e) => {
                        setDraftRules((prev) => ({
                          ...prev,
                          breakBetween: e.target.value,
                        }));
                        setIsDirty(true);
                      }}
                      className="h-8 rounded-[var(--radius-sm)] border border-border-subtle bg-surface px-2.5 text-xs font-medium text-text-primary focus:border-border-strong focus:outline-none cursor-pointer"
                    >
                      <option value="None">None</option>
                      <option value="5 min">5 min</option>
                      <option value="15 min">15 min</option>
                      <option value="30 min">30 min</option>
                    </select>
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <span className="text-text-secondary">Notice before a booking</span>
                    <select
                      aria-label="Notice before a booking"
                      value={draftRules.noticeBefore}
                      onChange={(e) => {
                        setDraftRules((prev) => ({
                          ...prev,
                          noticeBefore: e.target.value,
                        }));
                        setIsDirty(true);
                      }}
                      className="h-8 rounded-[var(--radius-sm)] border border-border-subtle bg-surface px-2.5 text-xs font-medium text-text-primary focus:border-border-strong focus:outline-none cursor-pointer"
                    >
                      <option value="2 hours">2 hours</option>
                      <option value="12 hours">12 hours</option>
                      <option value="24 hours">24 hours</option>
                      <option value="48 hours">48 hours</option>
                    </select>
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <span className="text-text-secondary">Book up to</span>
                    <select
                      aria-label="Book up to"
                      value={draftRules.bookUpTo}
                      onChange={(e) => {
                        setDraftRules((prev) => ({
                          ...prev,
                          bookUpTo: e.target.value,
                        }));
                        setIsDirty(true);
                      }}
                      className="h-8 rounded-[var(--radius-sm)] border border-border-subtle bg-surface px-2.5 text-xs font-medium text-text-primary focus:border-border-strong focus:outline-none cursor-pointer"
                    >
                      <option value="7 days ahead">7 days ahead</option>
                      <option value="14 days ahead">14 days ahead</option>
                      <option value="30 days ahead">30 days ahead</option>
                      <option value="60 days ahead">60 days ahead</option>
                    </select>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setDraftRules(DEFAULT_BOOKING_RULES);
                    setIsDirty(true);
                  }}
                  className="w-fit text-xs font-semibold text-text-primary hover:underline cursor-pointer"
                >
                  Reset to recommended
                </button>
              </Card>

              {/* Barter Collaborations Card (Figma C5) */}
              <Card padding="md" className="flex flex-col gap-2">
                <h3 className="heading-card">Barter collaborations</h3>
                <p className="text-xs leading-relaxed text-text-muted">
                  Whether brands can offer you a product-exchange deal instead of
                  a paid one — based on your Instagram follower count.
                </p>
                <p className="text-xs font-medium text-text-primary">
                  • Available to you — under 10,000 Instagram followers
                </p>
                <p className="text-[11px] leading-relaxed text-text-muted">
                  AI never takes a barter call, even if your AI agent is on.
                  You&apos;ll handle those yourself.
                </p>
              </Card>
            </div>
          </div>
        ) : (
          <Card padding="lg" className="grid grid-cols-1 gap-5 md:grid-cols-3">
            <Input
              label="Video call (30 min)"
              value={draftPricing.video30Price}
              onChange={(e) => {
                setDraftPricing((prev) => ({
                  ...prev,
                  video30Price: e.target.value,
                }));
                setIsDirty(true);
              }}
              helperText="Recommended for 1:1 coaching and fan video sessions."
            />
            <Input
              label="Voice call (15 min)"
              value={draftPricing.voice15Price}
              onChange={(e) => {
                setDraftPricing((prev) => ({
                  ...prev,
                  voice15Price: e.target.value,
                }));
                setIsDirty(true);
              }}
              helperText="Quick feedback or Q&A sessions."
            />
            <Input
              label="Brand collab intro (30 min)"
              value={draftPricing.brand30Price}
              onChange={(e) => {
                setDraftPricing((prev) => ({
                  ...prev,
                  brand30Price: e.target.value,
                }));
                setIsDirty(true);
              }}
              helperText="Used when brands book directly on your page."
            />
          </Card>
        )}

        {/* Floating Bottom-Right Booking Page Pill (Figma C40 / C25 / C26 / C27) */}
        {!savedToastMode && (
          <div className="fixed bottom-5 right-6 z-30 hidden items-center gap-2.5 rounded-full border border-border-subtle bg-surface px-3.5 py-2 shadow-[var(--shadow-popover)] sm:flex">
            <GlobeIcon className="h-3.5 w-3.5 text-text-muted" />
            <div className="flex flex-col leading-tight">
              <span className="text-[10px] text-text-muted">Your booking page</span>
              <span className="text-xs font-semibold text-text-primary">
                {bookingUrl}
              </span>
            </div>
            <Button variant="secondary" size="xs" onClick={handleCopyLink}>
              {copiedLink ? "Copied" : "Copy"}
            </Button>
            <Button
              variant="primary"
              size="xs"
              onClick={() => router.push("/onboarding/website")}
            >
              ↗ Open
            </Button>
          </div>
        )}

        {/* Bottom-Center Green Toast (Figma C40b) */}
        {savedToastMode && (
          <div className="fixed bottom-5 left-1/2 z-40 -translate-x-1/2">
            <div className="flex items-center gap-3 rounded-full bg-success px-4 py-2 text-xs font-medium text-white shadow-[var(--shadow-popover)]">
              <CheckIcon className="h-3.5 w-3.5 shrink-0" />
              <span>
                {savedToastMode === "setup"
                  ? "Hours & pricing saved · Bookings is now live"
                  : "Availability saved · Your booked calls stay as they are"}
              </span>
              {savedToastMode === "setup" && (
                <button
                  type="button"
                  onClick={() => router.push("/bookings")}
                  className="font-semibold underline underline-offset-2 hover:opacity-90 cursor-pointer"
                >
                  Open Bookings →
                </button>
              )}
            </div>
          </div>
        )}

        {/* C27 Add Unavailable Days Modal */}
        {modalOpen && (
          <UnavailableDaysModal
            open={modalOpen}
            existingUnavailable={draftUnavailable}
            upcomingCalls={state.upcomingCalls}
            onClose={() => setModalOpen(false)}
            onConfirm={({ year, month, monthShort, start, end, note }) => {
              const label = start === end ? `${start}` : `${start}–${end}`;
              setDraftUnavailable((prev) => [
                ...prev,
                {
                  id: `unavail-${Date.now()}`,
                  year,
                  month,
                  startDay: start,
                  endDay: end,
                  monthLabel: monthShort,
                  daysLabel: label,
                  title: note.trim() || "Unavailable",
                  subtitle: "Unavailable all day",
                },
              ]);
              setIsDirty(true);
            }}
          />
        )}

        {/* C41 & C42 Unsaved Changes Modals */}
        <UnsavedChangesModal
          open={unsavedModal.open}
          variant={unsavedModal.variant}
          onKeepEditing={() =>
            setUnsavedModal((prev) => ({ ...prev, open: false }))
          }
          onDiscard={() => {
            const nextVariant = unsavedModal.variant;
            const nextHref = unsavedModal.pendingHref;
            setDraftHours(state.weeklyHours);
            setDraftTimezone(state.timezone);
            setDraftUnavailable(state.unavailableDays);
            setDraftRules(state.bookingRules);
            setDraftPricing(state.pricing);
            setIsDirty(false);
            setUnsavedModal({ open: false, variant: "leave" });

            if (nextVariant === "switch-tab") {
              setTab("pricing");
            } else if (nextHref) {
              router.push(nextHref);
            }
          }}
          onSave={() => {
            const nextVariant = unsavedModal.variant;
            const nextHref = unsavedModal.pendingHref;
            setUnsavedModal({ open: false, variant: "leave" });
            commitSave(() => {
              if (nextVariant === "switch-tab") {
                setTab("pricing");
              } else if (nextHref) {
                router.push(nextHref);
              }
            });
          }}
        />
      </div>
    </DashboardShell>
  );
}
