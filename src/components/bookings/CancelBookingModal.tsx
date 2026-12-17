"use client";

import React, { useState } from "react";
import {
  X,
  AlertTriangle,
  MessageSquareText,
  Clock,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
} from "lucide-react";
import type { AgentBookingItem } from "@/components/bookings/BookingsManager";

interface CancelBookingModalProps {
  booking: AgentBookingItem;
  onClose: () => void;
  onSuccess: (updated: {
    reason: string;
    feedback: string | null;
    chargeRupees: number;
    refundRupees: number;
    status: "PENDING_APPROVAL";
  }) => void;
}

const CANCELLATION_REASONS = [
  "Customer travel plan postponed / cancelled",
  "Booked wrong date, time, or route",
  "Customer found alternative transport",
  "Cab category change needed",
  "Other reason",
];

export default function CancelBookingModal({
  booking,
  onClose,
  onSuccess,
}: CancelBookingModalProps) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [selectedReason, setSelectedReason] = useState(
    CANCELLATION_REASONS[0],
  );
  const [feedback, setFeedback] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [resultSummary, setResultSummary] = useState<{
    chargeRupees: number;
    refundRupees: number;
  } | null>(null);

  async function handleConfirmCancel() {
    setErrorMsg("");
    setSubmitting(true);

    try {
      const res = await fetch(`/api/bookings/${booking.id}/cancel`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          reason: selectedReason,
          feedback: feedback.trim() || null,
        }),
      });
      const data = await res.json();

      if (!res.ok) {
        setErrorMsg(data.error || "Unable to cancel booking.");
        setSubmitting(false);
        return;
      }

      const chargeRupees = Math.round(data.cancellation.charge / 100);
      const refundRupees = Math.round(data.cancellation.refundAmount / 100);

      setResultSummary({ chargeRupees, refundRupees });
      setStep(3);
      onSuccess({
        reason: data.cancellation.reason,
        feedback: data.cancellation.feedback,
        chargeRupees,
        refundRupees,
        status: "PENDING_APPROVAL",
      });
    } catch {
      setErrorMsg("Network error while submitting cancellation.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 p-4 backdrop-blur-xs"
    >
      <div className="w-full max-w-lg overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div>
            <span className="text-[11px] font-extrabold tracking-wider text-rose-600 uppercase">
              {step === 3
                ? "Cancellation Submitted"
                : `Step ${step} of 2 • Cancel Booking ${booking.bookingNo}`}
            </span>
            <h2 className="mt-0.5 text-base font-extrabold text-slate-900">
              {step === 1 && "Tell us why you are cancelling"}
              {step === 2 && "Review refund & 48-hour approval policy"}
              {step === 3 && "Cancellation request sent to Admin"}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Step 1: Reason & Feedback */}
        {step === 1 && (
          <div className="space-y-4 px-6 py-5">
            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-700">
                Select cancellation reason <span className="text-rose-500">*</span>
              </label>
              {CANCELLATION_REASONS.map((reason) => (
                <label
                  key={reason}
                  className={`flex cursor-pointer items-center gap-3 rounded-xl border px-3.5 py-2.5 text-xs font-semibold transition sm:text-sm ${
                    selectedReason === reason
                      ? "border-[#1d7dfa] bg-sky-50/70 text-slate-900"
                      : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  <input
                    type="radio"
                    name="cancelReason"
                    checked={selectedReason === reason}
                    onChange={() => setSelectedReason(reason)}
                    className="h-4 w-4 accent-[#1d7dfa]"
                  />
                  <span>{reason}</span>
                </label>
              ))}
            </div>

            <div>
              <label className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-slate-700">
                <MessageSquareText className="h-3.5 w-3.5 text-slate-400" />
                Additional feedback for our team (optional)
              </label>
              <textarea
                rows={3}
                value={feedback}
                onChange={(e) => setFeedback(e.target.value)}
                placeholder="Share any route, driver, or booking feedback..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-xs font-medium text-slate-900 focus:border-[#1d7dfa] focus:bg-white focus:outline-none sm:text-sm"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-bold text-slate-600 hover:bg-slate-50"
              >
                Keep Booking
              </button>
              <button
                type="button"
                onClick={() => setStep(2)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-5 py-2.5 text-xs font-extrabold text-white hover:bg-slate-800"
              >
                <span>Continue</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* Step 2: Review & 48-Hour SLA Notice */}
        {step === 2 && (
          <div className="space-y-4 px-6 py-5">
            {errorMsg && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-700">
                {errorMsg}
              </div>
            )}

            <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-4 text-xs sm:text-sm">
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Route</span>
                <span className="font-bold text-slate-900">
                  {booking.pickup} &rarr; {booking.drop}
                </span>
              </div>
              <div className="mt-2 flex items-center justify-between">
                <span className="text-slate-500">Amount paid from wallet</span>
                <span className="font-extrabold text-slate-900">
                  ₹{booking.totalRupees.toLocaleString("en-IN")}
                </span>
              </div>
              <div className="mt-2 flex items-center justify-between">
                <span className="text-slate-500">Reason</span>
                <span className="font-semibold text-slate-800">
                  {selectedReason}
                </span>
              </div>
            </div>

            <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50/80 p-4 text-xs text-amber-900">
              <Clock className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
              <div>
                <p className="font-extrabold">
                  Refund credited within 48 hours after Admin verification
                </p>
                <p className="mt-1 leading-relaxed text-amber-800">
                  Once you confirm cancellation, your request is sent to the
                  Admin panel for route verification. After approval, the
                  eligible refund amount will return directly to your agent
                  wallet within <strong>48 hours</strong>.
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between pt-2">
              <button
                type="button"
                disabled={submitting}
                onClick={() => setStep(1)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Back</span>
              </button>

              <button
                type="button"
                disabled={submitting}
                onClick={handleConfirmCancel}
                className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-5 py-2.5 text-xs font-extrabold text-white shadow-sm hover:bg-rose-700 disabled:opacity-60"
              >
                <AlertTriangle className="h-3.5 w-3.5" />
                <span>
                  {submitting
                    ? "Submitting..."
                    : "Confirm Cancellation & Request Refund"}
                </span>
              </button>
            </div>
          </div>
        )}

        {/* Step 3: Done */}
        {step === 3 && resultSummary && (
          <div className="space-y-4 px-6 py-6 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
              <CheckCircle2 className="h-7 w-7" />
            </div>

            <div>
              <h3 className="text-base font-extrabold text-slate-900">
                Booking {booking.bookingNo} Cancelled
              </h3>
              <p className="mt-1 text-xs text-slate-500 sm:text-sm">
                Eligible refund of{" "}
                <strong className="text-slate-900">
                  ₹{resultSummary.refundRupees.toLocaleString("en-IN")}
                </strong>{" "}
                (deduction: ₹{resultSummary.chargeRupees.toLocaleString("en-IN")})
                is pending Admin confirmation and will be credited to your
                wallet within <strong>48 hours</strong>.
              </p>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="w-full rounded-xl bg-slate-900 px-5 py-2.5 text-xs font-extrabold text-white hover:bg-slate-800"
            >
              Done
            </button>
          </div>
        )}
      </div>
    </div>
  );
}