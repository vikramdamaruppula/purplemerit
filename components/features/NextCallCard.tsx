import { Avatar, Badge, Button, Card } from "@/components/ui";

export interface NextCallCardProps {
  participantName: string;
  participantInitials: string;
  scheduleLabel: string;
  status?: "join-open" | "live" | "scheduled";
  countdownLabel?: string;
  onJoinCall?: () => void;
}

export function NextCallCard({
  participantName,
  participantInitials,
  scheduleLabel,
  status = "join-open",
  countdownLabel,
  onJoinCall,
}: NextCallCardProps) {
  const isLive = status === "live";
  const isScheduled = status === "scheduled";
  const resolvedCountdown =
    countdownLabel ??
    (isLive ? "Started 2 min ago" : isScheduled ? "In 2h 15m" : "In 8 min");

  return (
    <Card variant="dark" padding="md" className="flex flex-col gap-3.5">
      <div className="flex items-center justify-between">
        {isLive ? (
          <Badge variant="danger" dot className="border-transparent bg-error-strong/20 text-error-text">
            Live now
          </Badge>
        ) : (
          <Badge variant="dark">Next call</Badge>
        )}
        <span className="text-xs font-medium text-text-on-dark-muted">
          {resolvedCountdown}
        </span>
      </div>

      <div className="flex items-center gap-3">
        <Avatar
          initials={participantInitials}
          size="md"
          className="bg-surface-dark-pill text-text-on-dark"
        />
        <div className="flex flex-col gap-0.5">
          <span className="text-sm font-semibold text-text-on-dark">
            {participantName}
          </span>
          <span className="text-xs text-text-on-dark-muted">
            {scheduleLabel}
          </span>
        </div>
      </div>

      {isLive ? (
        <Button variant="danger" size="md" fullWidth onClick={onJoinCall}>
          Join now
        </Button>
      ) : isScheduled ? (
        <Button
          variant="primary"
          size="md"
          fullWidth
          disabled
          className="bg-surface-dark-pill text-text-on-dark-muted disabled:bg-surface-dark-pill disabled:text-text-on-dark-muted"
        >
          Opens at 3:50 PM
        </Button>
      ) : (
        <Button variant="inverted" size="md" fullWidth onClick={onJoinCall}>
          Join call
        </Button>
      )}

      <p className="text-center text-[11px] text-text-on-dark-muted">
        {isLive
          ? `${participantName.split(" ")[0]} is waiting for you.`
          : isScheduled
            ? "You can join 10 minutes before the call."
            : `Check your camera and mic in the lobby before ${participantName.split(" ")[0]} joins.`}
      </p>
    </Card>
  );
}
