"use client";

import { useState } from "react";
import {
  Avatar,
  Badge,
  Button,
  CalendarIcon,
  CreditCardIcon,
  PhoneIcon,
  VideoIcon,
} from "@/components/ui";
import { cn } from "@/lib/cn";
import type { UpcomingCallItem } from "@/lib/bookings-store";
import { SidePanelDetailRow, SidePanelShell } from "./SidePanelShell";

export interface CallJoinDrawerProps {
  call: UpcomingCallItem | null;
  onClose: () => void;
  onCancelCall?: (call: UpcomingCallItem) => void;
}

function CallJoinBody({ call }: { call: UpcomingCallItem }) {
  const [micEnabled, setMicEnabled] = useState(true);
  const [cameraEnabled, setCameraEnabled] = useState(call.callType === "Video");
  const [inCall, setInCall] = useState(false);

  const firstName = call.name.split(" ")[0] ?? call.name;
  const isLive = call.status === "live";
  const isJoinOpen = call.status === "join-open";
  const canEnter = isLive || isJoinOpen;

  const whenHelper = isLive
    ? `${firstName} has joined — your session is live now.`
    : isJoinOpen
      ? `Check your camera and mic in the lobby before ${firstName} joins.`
      : "You can join 10 minutes before the scheduled start time.";

  return (
    <>
      <div className="mt-5 flex flex-col gap-4 border-t border-border-surface pt-5">
        <SidePanelDetailRow
          icon={
            call.callType === "Video" ? (
              <VideoIcon className="h-4 w-4" />
            ) : (
              <PhoneIcon className="h-4 w-4" />
            )
          }
          label="Call"
          value={`${call.callType} call · ${call.duration}`}
        />

        <SidePanelDetailRow
          icon={<CalendarIcon className="h-4 w-4" />}
          label="When"
          value={`${call.dayLabel} ${call.dayNumber} · ${call.timeRange} IST`}
          helper={whenHelper}
        />

        <SidePanelDetailRow
          icon={<CreditCardIcon className="h-4 w-4" />}
          label="Payment"
          value={`${call.price} paid`}
          helper="Confirmed booking · Payout settles after the call."
        />
      </div>

      {/* Lobby / Room Preview */}
      <div className="mt-5 flex flex-col items-center gap-3.5 rounded-[var(--radius-lg)] bg-surface-dark p-6 text-center text-text-on-dark">
        <Avatar
          initials={call.initials}
          size="xl"
          className="bg-surface-dark-pill text-text-on-dark"
        />

        <div className="flex flex-col gap-1">
          <p className="text-sm font-semibold">
            {inCall
              ? `Connected with ${call.name}`
              : isLive
                ? `${firstName} is waiting in the room`
                : isJoinOpen
                  ? "Camera and mic look good"
                  : "Session lobby opens soon"}
          </p>
          <p className="text-xs text-text-on-dark-muted">
            {inCall
              ? `${micEnabled ? "Mic active" : "Mic muted"}${
                  call.callType === "Video"
                    ? ` · ${cameraEnabled ? "Camera on" : "Camera off"}`
                    : ""
                }`
              : isLive
                ? "Click Join now below to enter your 1:1 call."
                : isJoinOpen
                  ? `You can wait here until ${firstName} joins.`
                  : `${call.dayLabel} ${call.dayNumber} · ${call.timeRange}`}
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
          <button
            type="button"
            onClick={() => setMicEnabled((prev) => !prev)}
            className={cn(
              "rounded-[var(--radius-pill)] border px-3 py-1.5 text-[11.5px] font-medium transition-colors cursor-pointer",
              micEnabled
                ? "border-white/20 bg-white/10 text-text-on-dark hover:bg-white/15"
                : "border-error/40 bg-error-strong/20 text-error-text",
            )}
          >
            {micEnabled ? "Mic: On" : "Mic: Muted"}
          </button>

          {call.callType === "Video" && (
            <button
              type="button"
              onClick={() => setCameraEnabled((prev) => !prev)}
              className={cn(
                "rounded-[var(--radius-pill)] border px-3 py-1.5 text-[11.5px] font-medium transition-colors cursor-pointer",
                cameraEnabled
                  ? "border-white/20 bg-white/10 text-text-on-dark hover:bg-white/15"
                  : "border-error/40 bg-error-strong/20 text-error-text",
              )}
            >
              {cameraEnabled ? "Camera: On" : "Camera: Off"}
            </button>
          )}

          {canEnter && !inCall && (
            <button
              type="button"
              onClick={() => setInCall(true)}
              className="rounded-[var(--radius-pill)] bg-surface px-3.5 py-1.5 text-[11.5px] font-semibold text-text-primary transition-opacity hover:opacity-90 cursor-pointer"
            >
              {isLive ? "Connect audio & video" : "Enter room"}
            </button>
          )}

          {inCall && (
            <button
              type="button"
              onClick={() => setInCall(false)}
              className="rounded-[var(--radius-pill)] bg-error-strong px-3.5 py-1.5 text-[11.5px] font-semibold text-white transition-opacity hover:opacity-90 cursor-pointer"
            >
              Leave room
            </button>
          )}
        </div>
      </div>
    </>
  );
}

/**
 * Full-height right-side drawer for joining or inspecting an upcoming call
 * (matches Figma C23 Side panel layout for Join / Join call / Open lobby).
 */
export function CallJoinDrawer({
  call,
  onClose,
  onCancelCall,
}: CallJoinDrawerProps) {
  const isLive = call?.status === "live";
  const isJoinOpen = call?.status === "join-open";

  return (
    <SidePanelShell
      open={Boolean(call)}
      onClose={onClose}
      title={call ? `${call.callType} call with ${call.name}` : "Call lobby"}
      closeLabel="Close call panel"
      header={
        call && (
          <div className="flex items-start gap-3.5">
            <Avatar
              initials={call.initials}
              size="lg"
              tone="muted"
              className="h-12 w-12 text-sm"
            />
            <div className="flex flex-col gap-0.5">
              <h2 className="text-[16px] font-semibold leading-snug text-text-primary">
                {call.name}
              </h2>
              <p className="text-[12px] text-text-muted">
                {call.callType} call · {call.duration} · {call.price}
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-1.5">
                {isLive ? (
                  <>
                    <Badge variant="danger" dot className="text-[11px]">
                      Live now
                    </Badge>
                    <Badge variant="neutral" className="text-[11px]">
                      Waiting in room
                    </Badge>
                  </>
                ) : isJoinOpen ? (
                  <>
                    <Badge variant="success" dot className="text-[11px]">
                      {call.countdownText ?? "Starts in 8 min"}
                    </Badge>
                    <Badge variant="neutral" className="text-[11px]">
                      Call lobby
                    </Badge>
                  </>
                ) : (
                  <>
                    <Badge variant="neutral" className="text-[11px]">
                      Scheduled
                    </Badge>
                    <Badge variant="neutral" className="text-[11px]">
                      {call.dayLabel} {call.dayNumber}
                    </Badge>
                  </>
                )}
              </div>
            </div>
          </div>
        )
      }
      footer={
        call && (
          <>
            {onCancelCall && (
              <Button
                variant="danger-outline"
                size="sm"
                onClick={() => onCancelCall(call)}
              >
                Cancel call
              </Button>
            )}
            <Button variant="secondary" size="sm" onClick={onClose}>
              Close
            </Button>
            {(isLive || isJoinOpen) && (
              <Button
                variant={isLive ? "danger" : "primary"}
                size="sm"
                leftIcon={
                  call.callType === "Video" ? (
                    <VideoIcon className="h-3.5 w-3.5" />
                  ) : (
                    <PhoneIcon className="h-3.5 w-3.5" />
                  )
                }
                onClick={onClose}
              >
                {isLive ? "Join now" : "Start call"}
              </Button>
            )}
          </>
        )
      }
    >
      {call && <CallJoinBody key={call.id} call={call} />}
    </SidePanelShell>
  );
}
