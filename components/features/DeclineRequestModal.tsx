"use client";

import { useState } from "react";
import { Button, Checkbox, Modal } from "@/components/ui";
import { cn } from "@/lib/cn";
import type { BookingRequestItem } from "@/lib/bookings-store";

const DECLINE_REASONS = [
  "I'm not available then",
  "Not something I offer",
  "Fully booked this week",
  "Other",
] as const;

export interface DeclineRequestModalProps {
  request: BookingRequestItem | null;
  onClose: () => void;
  onConfirmDecline: (
    request: BookingRequestItem,
    payload: { reason: string; note: string; sendBookingLink: boolean },
  ) => void;
}

/**
 * Figma C36 — Calls: Decline · Fan (Modal).
 */
export function DeclineRequestModal({
  request,
  onClose,
  onConfirmDecline,
}: DeclineRequestModalProps) {
  const [reason, setReason] = useState<string>(DECLINE_REASONS[0]);
  const [note, setNote] = useState("");
  const [sendBookingLink, setSendBookingLink] = useState(true);

  const firstName = request?.name.split(" ")[0] ?? "Fan";

  return (
    <Modal
      open={Boolean(request)}
      onClose={onClose}
      maxWidthClassName="max-w-[480px]"
      title={request ? `Decline ${firstName}'s request?` : undefined}
      subtitle={
        request
          ? `${request.schedule} · ${request.callType} · ${request.duration} · ${request.price}`
          : undefined
      }
      footer={
        <>
          <Button variant="secondary" size="md" onClick={onClose}>
            Cancel
          </Button>
          <Button
            variant="danger"
            size="md"
            onClick={() => {
              if (!request) return;
              onConfirmDecline(request, { reason, note, sendBookingLink });
              setNote("");
              setReason(DECLINE_REASONS[0]);
            }}
          >
            Decline request
          </Button>
        </>
      }
    >
      {request && (
        <div className="flex flex-col gap-4">
          {/* Reason Pills */}
          <div className="flex flex-col gap-2">
            <span className="text-xs font-semibold text-text-primary">Reason</span>
            <div className="flex flex-wrap gap-2">
              {DECLINE_REASONS.map((item) => {
                const selected = reason === item;
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setReason(item)}
                    className={cn(
                      "rounded-full border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer",
                      selected
                        ? "border-surface-dark bg-surface-dark text-text-on-dark"
                        : "border-border-subtle bg-surface text-text-secondary hover:bg-surface-muted hover:text-text-primary",
                    )}
                  >
                    {item}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Optional Note */}
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="decline-message"
              className="text-xs font-semibold text-text-primary"
            >
              Message for {firstName}{" "}
              <span className="font-normal text-text-muted">(optional)</span>
            </label>
            <p className="text-[11px] text-text-muted">
              {firstName} will see this. A short note on why helps.
            </p>
            <div className="relative">
              <textarea
                id="decline-message"
                rows={3}
                maxLength={300}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder={`e.g. "So sorry ${firstName}, I'm travelling that day — would love to chat another time!"`}
                className="w-full resize-none rounded-[var(--radius-sm)] border border-border-subtle bg-surface p-3 pb-6 text-xs text-text-primary placeholder:text-text-muted focus:border-border-strong focus:outline-none"
              />
              <span className="pointer-events-none absolute bottom-2 right-3 text-[10px] tabular-nums text-text-muted">
                {note.length} / 300
              </span>
            </div>
          </div>

          {/* Send booking link checkbox */}
          <div className="flex flex-col gap-0.5">
            <Checkbox
              label={`Send my booking link so ${firstName} can pick another time`}
              checked={sendBookingLink}
              onChange={setSendBookingLink}
            />
            <span className="pl-6 text-[11px] text-text-muted">
              They&apos;ll see your open times for the next 30 days.
            </span>
          </div>

          {/* Automatic refund info bar */}
          <div className="rounded-[var(--radius-sm)] border border-border-surface bg-surface-subtle px-3.5 py-2.5 text-xs text-text-secondary">
            {firstName} gets {firstName === "Rohan" ? "his" : "her"}{" "}
            <span className="font-semibold text-text-primary">
              {request.price}
            </span>{" "}
            back automatically. The slot opens up for others.
          </div>
        </div>
      )}
    </Modal>
  );
}
