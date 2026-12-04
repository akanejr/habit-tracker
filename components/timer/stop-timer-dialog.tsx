"use client";

import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";

type StopTimerDialogProps = {
  isOpen: boolean;
  habitName: string;
  onCancel: () => void;
  onConfirm: () => void;
};

export function StopTimerDialog({
  isOpen,
  habitName,
  onCancel,
  onConfirm,
}: StopTimerDialogProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const cancelButtonRef = useRef<HTMLButtonElement>(null);

  // Focus management and escape key handling
  useEffect(() => {
    if (!isOpen) return;

    // Focus the cancel button when dialog opens
    cancelButtonRef.current?.focus();

    // Handle escape key
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onCancel();
      }
    };

    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, [isOpen, onCancel]);

  // Prevent body scroll when dialog is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return createPortal(
    <div
      className="bloom-stop-dialog-overlay"
      onClick={onCancel}
      role="presentation"
    >
      <div
        ref={dialogRef}
        className="bloom-stop-dialog"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="stop-dialog-title"
        aria-describedby="stop-dialog-message"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bloom-stop-dialog-content">
          <h2 id="stop-dialog-title" className="bloom-stop-dialog-title">
            Stop this timer?
          </h2>
          <p id="stop-dialog-message" className="bloom-stop-dialog-message">
            Are you sure you want to stop the timer for <strong>{habitName}</strong>? Your current session will be ended.
          </p>
          
          <div className="bloom-stop-dialog-actions">
            <button
              ref={cancelButtonRef}
              type="button"
              className="bloom-stop-dialog-button bloom-stop-dialog-button-cancel"
              onClick={onCancel}
            >
              Cancel
            </button>
            <button
              type="button"
              className="bloom-stop-dialog-button bloom-stop-dialog-button-stop"
              onClick={onConfirm}
            >
              Stop Timer
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
