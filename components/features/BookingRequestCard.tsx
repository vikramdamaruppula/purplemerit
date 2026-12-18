import {
  AlertCircleIcon,
  Avatar,
  Badge,
  Button,
  CalendarIcon,
  Card,
  CheckIcon,
  ChevronRightIcon,
  ClockIcon,
  PhoneIcon,
  VideoIcon,
} from "@/components/ui";

export interface BookingRequestCardProps {
  name: string;
  initials: string;
  handle: string;
  tag: string;
  callType: "Video" | "Voice";
  duration: string;
  price: string;
  respondWithin: string;
  schedule: string;
  conflictNotice?: string;
  message?: string;
  onAccept?: () => void;
  onDecline?: () => void;
  onViewDetails?: () => void;
}

export function BookingRequestCard({
  name,
  initials,
  handle,
  tag,
  callType,
  duration,
  price,
  respondWithin,
  schedule,
  conflictNotice,
  message,
  onAccept,
  onDecline,
  onViewDetails,
}: BookingRequestCardProps) {
  return (
    <Card padding="md" className="flex flex-col gap-3">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <Avatar initials={initials} size="md" tone="muted" />
          <div className="flex flex-col gap-0.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm font-semibold text-text-primary">
                {name}
              </span>
              <span className="inline-flex items-center gap-1 text-xs text-text-muted">
                {callType === "Video" ? (
                  <VideoIcon className="h-3.5 w-3.5" />
                ) : (
                  <PhoneIcon className="h-3.5 w-3.5" />
                )}
                <span>
                  {callType} · {duration}
                </span>
              </span>
            </div>
            <span className="text-xs text-text-muted">
              {handle} · {tag}
            </span>
          </div>
        </div>

        <div className="flex flex-col items-end gap-1">
          <span className="text-sm font-bold tabular-nums text-text-primary">
            {price}
          </span>
          <Badge variant="warning">
            <ClockIcon className="h-3 w-3" />
            <span>{respondWithin}</span>
          </Badge>
        </div>
      </div>

      <div className="flex items-center gap-1.5 text-xs text-text-secondary">
        <CalendarIcon className="h-3.5 w-3.5 text-text-muted" />
        <span>{schedule}</span>
      </div>

      {conflictNotice && (
        <div className="flex items-center gap-2 rounded-[var(--radius-sm)] bg-surface-muted px-3 py-2 text-[11.5px] text-text-secondary">
          <AlertCircleIcon className="h-3.5 w-3.5 shrink-0 text-text-muted" />
          <span>{conflictNotice}</span>
        </div>
      )}

      {message && (
        <p className="text-xs leading-relaxed text-text-secondary">
          &ldquo;{message}&rdquo;
        </p>
      )}

      <div className="flex items-center justify-between pt-0.5">
        <button
          type="button"
          onClick={onViewDetails}
          className="inline-flex items-center gap-1 text-xs font-medium text-text-secondary transition-colors hover:text-text-primary cursor-pointer"
        >
          <span>View details</span>
          <ChevronRightIcon className="h-3.5 w-3.5" />
        </button>

        <div className="flex items-center gap-2">
          <Button variant="secondary" size="sm" onClick={onDecline}>
            Decline
          </Button>
          <Button
            variant="primary"
            size="sm"
            leftIcon={<CheckIcon className="h-3.5 w-3.5" />}
            onClick={onAccept}
          >
            Accept
          </Button>
        </div>
      </div>
    </Card>
  );
}
