import {
  ArrowUpRightIcon,
  Badge,
  Button,
  CalendarIcon,
  Card,
  CheckIcon,
  VideoIcon,
} from "@/components/ui";
import { cn } from "@/lib/cn";

export interface BookingsIntroHeroProps {
  setupComplete?: boolean;
  onSetupBookings?: () => void;
  onSetHours?: () => void;
}

export function BookingsIntroHero({
  setupComplete = false,
  onSetupBookings,
  onSetHours,
}: BookingsIntroHeroProps) {
  const completedSteps = setupComplete ? 1 : 0;

  return (
    <div className="flex flex-col gap-5">
      {/* Dark Hero Card matching C0 (alt) */}
      <Card
        variant="dark"
        padding="lg"
        className="relative overflow-hidden py-8 sm:px-8"
      >
        {/* Subtle Concentric Circles Decoration */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-14 top-1/2 hidden h-72 w-72 -translate-y-1/2 rounded-full border border-white/10 md:block"
        >
          <div className="m-8 h-56 w-56 rounded-full border border-white/10" />
        </div>

        <div className="relative z-10 grid grid-cols-1 items-center gap-6 md:grid-cols-[1fr_270px]">
          <div className="flex flex-col items-start gap-3">
            <span className="label-micro text-text-on-dark-muted">
              BOOKINGS · 1:1 CALLS
            </span>
            <h2 className="heading-display text-text-on-dark">
              Get paid for your time, and let brands come to you
            </h2>
            <p className="max-w-lg text-[13px] leading-relaxed text-text-on-dark-muted">
              Fans book paid video or voice calls with you. Brands book calls
              to talk collabs. You set the hours and prices — and approve every
              request.
            </p>
            <Button
              variant="inverted"
              size="md"
              rightIcon={<ArrowUpRightIcon className="h-4 w-4" />}
              onClick={onSetupBookings}
              className="mt-1"
            >
              {setupComplete ? "Manage hours & prices" : "Set up bookings"}
            </Button>
            <span className="text-[11px] text-text-on-dark-muted">
              {setupComplete
                ? "Your hours & prices are saved. Edit availability anytime or manage requests in Bookings."
                : "Takes about 3 minutes. Nothing goes live until you share your link."}
            </span>
          </div>

          {/* Floating Tilted Request Card */}
          <div className="hidden flex-col items-end gap-3 md:flex">
            <div className="w-full rotate-3 rounded-[var(--radius-lg)] bg-surface p-3.5 text-text-primary shadow-[var(--shadow-modal)]">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-surface-muted text-text-secondary">
                    <VideoIcon className="h-3 w-3" />
                  </span>
                  <div className="flex flex-col">
                    <span className="text-xs font-semibold">Priya Sharma</span>
                    <span className="text-[10px] text-text-muted">
                      Video · 30 min · Thu 4:00 PM
                    </span>
                  </div>
                </div>
                <span className="text-xs font-bold">₹1,500</span>
              </div>
              <div className="mt-3 grid grid-cols-2 gap-1.5">
                <Button variant="secondary" size="xs" className="w-full">
                  Decline
                </Button>
                <Button variant="primary" size="xs" className="w-full">
                  Accept
                </Button>
              </div>
            </div>
            <Badge
              variant="outline"
              className="border-white/15 bg-surface px-3 py-1 text-[11px] text-text-primary shadow-[var(--shadow-xs)]"
            >
              Nike wants a collab call
            </Badge>
          </div>
        </div>
      </Card>

      {/* Get Started Steps Card */}
      <Card padding="none" className="overflow-hidden">
        <div className="flex items-center justify-between border-b border-border-surface px-5 py-3">
          <span className="label-micro">GET STARTED · 2 STEPS + 2 OPTIONAL</span>
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1" aria-hidden="true">
              <span
                className={cn(
                  "h-1 w-3 rounded-full transition-colors",
                  setupComplete ? "bg-surface-dark" : "bg-surface-placeholder",
                )}
              />
              <span className="h-1 w-3 rounded-full bg-surface-placeholder" />
            </div>
            <span className="text-[11px] text-text-muted">
              {completedSteps} of 2 done
            </span>
          </div>
        </div>
        <div className="grid grid-cols-1 divide-y divide-border-surface md:grid-cols-2 md:divide-x md:divide-y-0">
          <div className="flex flex-col items-start gap-2.5 p-5">
            <span
              className={cn(
                "flex h-6 w-6 items-center justify-center rounded-[var(--radius-xs)] text-xs font-semibold",
                setupComplete
                  ? "bg-surface-dark text-text-on-dark"
                  : "bg-surface-muted text-text-primary",
              )}
            >
              {setupComplete ? <CheckIcon className="h-3.5 w-3.5" /> : "1"}
            </span>
            <div className="flex items-center gap-2">
              <h3 className="heading-card">Set your hours &amp; prices</h3>
              {setupComplete && <Badge variant="success">Done</Badge>}
            </div>
            <p className="text-subtitle">
              Pick when people can book you and what each call costs — all on
              one page.
            </p>
            <Button
              variant={setupComplete ? "secondary" : "primary"}
              size="sm"
              leftIcon={<CalendarIcon className="h-3.5 w-3.5" />}
              onClick={onSetHours}
              className="mt-1"
            >
              {setupComplete ? "Edit hours & prices" : "Set hours & prices"}
            </Button>
          </div>

          <div className="flex flex-col items-start gap-2.5 p-5">
            <span className="flex h-6 w-6 items-center justify-center rounded-[var(--radius-xs)] bg-surface-muted text-xs font-semibold text-text-primary">
              2
            </span>
            <div className="flex items-center gap-2">
              <h3 className="heading-card">Let AI take brand calls</h3>
              <Badge variant="neutral">Optional</Badge>
            </div>
            <p className="text-subtitle">
              Your AI agent talks in your voice, finds out budget and timeline,
              and sends you a summary.
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
}
