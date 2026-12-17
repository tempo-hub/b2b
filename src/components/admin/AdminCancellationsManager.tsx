"use client";

import React, { useMemo, useState } from "react";
import {
  BellRing,
  CheckCircle2,
  XCircle,
  Clock,
  MessageSquare,
} from "lucide-react";

export interface AdminCancellationItem {
  id: string;
  bookingId: string;
  bookingNo: string;
  routeLabel: string;
  cabLabel: string;
  userId: string;
  agentName: string;
  companyName: string;
  agentMobile: string;
  reason: string;
  feedback: string | null;
  totalPaidRupees: number;
  chargeRupees: number;
  refundRupees: number;
  status: "PENDING_APPROVAL" | "APPROVED" | "REJECTED";
  adminNote: string | null;
  hoursRemaining: number;
  createdAt: string;
}

export default function AdminCancellationsManager({
  initialItems,
}: {
  initialItems: AdminCancellationItem[];
}) {
  const [items, setItems] = useState<AdminCancellationItem[]>(initialItems);
  const [filter, setFilter] = useState<
    "PENDING_APPROVAL" | "APPROVED" | "REJECTED" | "ALL"
  >("PENDING_APPROVAL");
  const [processingId, setProcessingId] = useState<string | null>(null);

  const pendingCount = useMemo(
    () => items.filter((i) => i.status === "PENDING_APPROVAL").length,
    [items],
  );

  const visibleItems = useMemo(() => {
    if (filter === "ALL") return items;
    return items.filter((i) => i.status === filter);
  }, [items, filter]);

  async function handleDecision(
    item: AdminCancellationItem,
    action: "APPROVE" | "REJECT",
  ) {
    const note =
      action === "REJECT"
        ? window.prompt("Enter reason for declining refund:", "")
        : window.prompt(
            `Approve ₹${item.refundRupees} wallet refund for ${item.bookingNo}? Optional admin note:`,
            "Verified and approved",
          );

    if (note === null) return;

    setProcessingId(item.id);
    try {
      const res = await fetch(`/api/cancellations/${item.id}/approve`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, adminNote: note }),
      });
      const data = await res.json();
      if (!res.ok) {
        alert(data.error || "Failed to update cancellation status.");
        return;
      }

      setItems((prev) =>
        prev.map((row) =>
          row.id === item.id
            ? {
                ...row,
                status: action === "APPROVE" ? "APPROVED" : "REJECTED",
                adminNote: note || null,
              }
            : row,
        ),
      );
    } finally {
      setProcessingId(null);
    }
  }

  return (
    <>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-xs font-extrabold text-amber-800">
              <BellRing className="h-3.5 w-3.5 text-amber-600" />
              {pendingCount} Pending Route Cancellation
              {pendingCount === 1 ? "" : "s"}
            </span>
          </div>
          <h1 className="mt-2 text-2xl font-extrabold text-slate-900">
            Cancellation Notifications &amp; Refund Approvals
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Wallet refunds remain on hold until confirmed here (48-hour SLA).
          </p>
        </div>

        <div className="flex items-center gap-1.5 rounded-xl bg-slate-200/70 p-1">
          {(
            [
              { id: "PENDING_APPROVAL", label: `Pending (${pendingCount})` },
              { id: "APPROVED", label: "Approved" },
              { id: "REJECTED", label: "Rejected" },
              { id: "ALL", label: "All" },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                filter === tab.id
                  ? "bg-white text-slate-900 shadow-2xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        {visibleItems.map((item) => (
          <div
            key={item.id}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs"
          >
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-lg bg-sky-50 px-2.5 py-1 text-xs font-extrabold text-sky-700">
                    {item.bookingNo}
                  </span>
                  <span className="text-sm font-extrabold text-slate-900">
                    {item.routeLabel}
                  </span>
                  <span className="text-xs font-medium text-slate-500">
                    ({item.cabLabel})
                  </span>
                </div>

                <p className="mt-1.5 text-xs text-slate-600">
                  Cancelled by{" "}
                  <strong className="text-slate-900">
                    {item.companyName || item.agentName}
                  </strong>{" "}
                  ({item.agentName} &bull; {item.agentMobile}) &bull; User ID:{" "}
                  <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[11px]">
                    {item.userId}
                  </code>
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div className="text-right">
                  <p className="text-xs text-slate-500">
                    Paid ₹{item.totalPaidRupees} &bull; Fee ₹{item.chargeRupees}
                  </p>
                  <p className="text-base font-extrabold text-emerald-700">
                    Refund: ₹{item.refundRupees.toLocaleString("en-IN")}
                  </p>
                </div>

                {item.status === "PENDING_APPROVAL" ? (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={processingId === item.id}
                      onClick={() => handleDecision(item, "APPROVE")}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-extrabold text-white shadow-2xs hover:bg-emerald-700 disabled:opacity-50"
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      <span>Confirm &amp; Credit Wallet</span>
                    </button>
                    <button
                      type="button"
                      disabled={processingId === item.id}
                      onClick={() => handleDecision(item, "REJECT")}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-bold text-rose-700 hover:bg-rose-100 disabled:opacity-50"
                    >
                      <XCircle className="h-4 w-4" />
                      <span>Reject</span>
                    </button>
                  </div>
                ) : (
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-extrabold ${
                      item.status === "APPROVED"
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-rose-50 text-rose-700"
                    }`}
                  >
                    {item.status === "APPROVED"
                      ? "Refund Credited to Wallet"
                      : "Refund Rejected"}
                  </span>
                )}
              </div>
            </div>

            <div className="mt-3.5 flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="space-y-1">
                <p className="font-semibold text-slate-800">
                  Reason: <span className="font-normal">{item.reason}</span>
                </p>
                {item.feedback && (
                  <p className="inline-flex items-center gap-1.5 text-slate-600">
                    <MessageSquare className="h-3.5 w-3.5 text-slate-400" />
                    <span>Feedback: “{item.feedback}”</span>
                  </p>
                )}
              </div>

              {item.status === "PENDING_APPROVAL" && (
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-amber-50 px-2.5 py-1 font-bold text-amber-800">
                  <Clock className="h-3.5 w-3.5 text-amber-600" />
                  {item.hoursRemaining}h remaining in 48h refund window
                </span>
              )}
            </div>
          </div>
        ))}

        {visibleItems.length === 0 && (
          <div className="rounded-2xl border border-slate-200 bg-white px-6 py-12 text-center text-sm text-slate-500">
            No cancellation requests in this category.
          </div>
        )}
      </div>
    </>
  );
}