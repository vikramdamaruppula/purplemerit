"use client";

import { Button, Modal } from "@/components/ui";

export interface UnsavedChangesModalProps {
  open: boolean;
  variant: "leave" | "switch-tab";
  onDiscard: () => void;
  onSave: () => void;
  onKeepEditing: () => void;
}

/**
 * Figma C41 (Leave Availability) & C42 (Switch to Pricing tab with unsaved changes).
 */
export function UnsavedChangesModal({
  open,
  variant,
  onDiscard,
  onSave,
  onKeepEditing,
}: UnsavedChangesModalProps) {
  const isSwitchTab = variant === "switch-tab";

  return (
    <Modal
      open={open}
      onClose={onKeepEditing}
      hideCloseButton
      maxWidthClassName="max-w-[400px]"
    >
      <div className="flex flex-col items-start gap-2 pt-1">
        <h2 className="text-[16px] font-semibold tracking-tight text-text-primary">
          Save changes to availability?
        </h2>
        <p className="text-[13px] leading-relaxed text-text-muted">
          {isSwitchTab
            ? "You changed your weekly hours. Save them before you switch to Pricing, or they'll be lost."
            : "You changed your weekly hours. If you leave now, these changes won't be saved."}
        </p>

        <div className="mt-3 grid w-full grid-cols-2 gap-2.5">
          <Button variant="secondary" size="md" onClick={onDiscard}>
            Discard
          </Button>
          <Button variant="primary" size="md" onClick={onSave}>
            {isSwitchTab ? "Save availability" : "Save and leave"}
          </Button>
        </div>

        <button
          type="button"
          onClick={onKeepEditing}
          className="mt-1 w-full py-1 text-center text-xs font-medium text-text-secondary transition-colors hover:text-text-primary cursor-pointer"
        >
          {isSwitchTab ? "Stay on Availability" : "Keep editing"}
        </button>
      </div>
    </Modal>
  );
}
