import React, { useEffect, useRef } from "react";
import { MessageCircle, X, AlertTriangle } from "lucide-react";

/**
 * Confirms the patient identity + number before any WhatsApp chat is
 * opened. Per the privacy requirements, WhatsApp sharing must never start
 * without this explicit confirmation step.
 */
export default function ShareConfirmationModal({ patientName, phoneNumber, date, onCancel, onConfirm }) {
  const dialogRef = useRef(null);

  useEffect(() => {
    dialogRef.current?.focus();
    const handleKeyDown = (e) => {
      if (e.key === "Escape") onCancel();
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [onCancel]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink-900/50 px-4 animate-fade-in"
      role="presentation"
      onClick={onCancel}
    >
      <div
        ref={dialogRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby="share-modal-heading"
        className="w-full max-w-md rounded-xl2 bg-white p-6 shadow-cardHover outline-none"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-teal-50 text-teal-600">
              <MessageCircle size={20} aria-hidden="true" />
            </span>
            <h2 id="share-modal-heading" className="font-display text-lg font-semibold text-ink-900">
              Confirm WhatsApp Share
            </h2>
          </div>
          <button
            type="button"
            onClick={onCancel}
            className="rounded-md p-1 text-ink-500 hover:bg-ink-100/60"
            aria-label="Close dialog"
          >
            <X size={20} />
          </button>
        </div>

        <p className="text-sm text-ink-700 mb-4">
          You're about to share this patient's health summary. Please verify the details below
          before continuing.
        </p>

        <dl className="space-y-2 rounded-xl bg-surface-50 border border-ink-100 p-4 mb-4">
          <div className="flex justify-between text-sm">
            <dt className="text-ink-500">Patient</dt>
            <dd className="font-semibold text-ink-900">{patientName}</dd>
          </div>
          <div className="flex justify-between text-sm">
            <dt className="text-ink-500">WhatsApp Number</dt>
            <dd className="font-semibold text-ink-900">{phoneNumber}</dd>
          </div>
          <div className="flex justify-between text-sm">
            <dt className="text-ink-500">Report Date</dt>
            <dd className="font-semibold text-ink-900">{date}</dd>
          </div>
        </dl>

        <div className="flex items-start gap-2 rounded-xl bg-vital-elevatedBg border border-vital-elevated/20 p-3 mb-5 text-xs text-vital-elevated">
          <AlertTriangle size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
          <p>
            Browsers can't auto-attach a file to WhatsApp. The PDF will download to this device —
            you'll need to attach it manually in the WhatsApp chat that opens.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <button type="button" onClick={onCancel} className="btn-outline flex-1">
            Cancel
          </button>
          <button type="button" onClick={onConfirm} className="btn-primary flex-1">
            <MessageCircle size={18} aria-hidden="true" />
            Continue to WhatsApp
          </button>
        </div>
      </div>
    </div>
  );
}
