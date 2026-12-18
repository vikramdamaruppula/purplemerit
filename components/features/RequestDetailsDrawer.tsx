"use client";

import {
  Avatar,
  Badge,
  Button,
  CalendarIcon,
  ClockIcon,
  CreditCardIcon,
  PhoneIcon,
  VideoIcon,
} from "@/components/ui";
import type { BookingRequestItem } from "@/lib/bookings-store";
import { SidePanelDetailRow, SidePanelShell } from "./SidePanelShell";

export interface RequestDetailsDrawerProps {
  request: BookingRequestItem | null;
  onClose: () => void;
  onAccept: (request: BookingRequestItem) => void;
  onDecline: (request: BookingRequestItem) => void;
}

/**
 * Figma C23 — Calls: View details · Fan request (Side panel).
 */
export function RequestDetailsDrawer({
  request,
  onClose,
  onAccept,
  onDecline,
}: RequestDetailsDrawerProps) {
  const firstName = request?.name.split(" ")[0] ?? "";

  return (
    <SidePanelShell
      open={Boolean(request)}
      onClose={onClose}
      title={request ? `${request.name} request details` : "Request details"}
      closeLabel="Close request details"
      header={
        request && (
          <div className="flex items-start gap-3.5">
            <Avatar
              initials={request.initials}
              size="lg"
              tone="muted"
              className="h-12 w-12 text-sm"
            />
            <div className="flex flex-col gap-0.5">
              <h2 className="text-[16px] font-semibold leading-snug text-text-primary">
                {request.name}
              </h2>
              <p className="text-[12px] text-text-muted">
                {request.handle} · {request.memberSince}
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-1.5">
                <Badge variant="neutral" className="text-[11px]">
                  {request.tag}
                </Badge>
                <Badge variant="warning" className="text-[11px]">
                  <ClockIcon className="h-3 w-3" />
                  <span>{request.respondWithin}</span>
                </Badge>
              </div>
            </div>
          </div>
        )
      }
      footer={
        request && (
          <>
            <Button
              variant="danger-outline"
              size="sm"
              onClick={() => onDecline(request)}
            >
              Decline
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={() => onAccept(request)}
            >
              Accept
            </Button>
          </>
        )
      }
    >
      {request && (
        <>
          {/* Structured Details */}
          <div className="mt-5 flex flex-col gap-4 border-t border-border-surface pt-5">
            <SidePanelDetailRow
              icon={
                request.callType === "Video" ? (
                  <VideoIcon className="h-4 w-4" />
                ) : (
                  <PhoneIcon className="h-4 w-4" />
                )
              }
              label="Call"
              value={`${request.callType} call · ${request.duration}`}
            />

            <SidePanelDetailRow
              icon={<CalendarIcon className="h-4 w-4" />}
              label="When"
              value={`${request.schedule} IST`}
              helper={
                request.conflictNotice
                  ? request.conflictNotice.replace(" · ", " — ")
                  : undefined
              }
            />

            <SidePanelDetailRow
              icon={<CreditCardIcon className="h-4 w-4" />}
              label="Payment"
              value={`${request.price} paid`}
              helper={request.paymentNote}
            />
          </div>

          {/* Message */}
          <div className="mt-5 rounded-[var(--radius-md)] bg-surface-muted/85 p-4">
            <span className="text-[11.5px] font-medium text-text-muted">
              Message from {firstName}
            </span>
            <p className="mt-1.5 text-[13px] leading-relaxed text-text-primary">
              &ldquo;{request.message}&rdquo;
            </p>
          </div>
        </>
      )}
    </SidePanelShell>
  );
}
