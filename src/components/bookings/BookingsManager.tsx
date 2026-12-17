"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Search,
  RefreshCw,
  CalendarClock,
  CheckCircle2,
  XCircle,
  Car,
  Calendar,
  ArrowRight,
  MapPin,
  User,
  FileText,
} from "lucide-react";
import CancelBookingModal from "./CancelBookingModal";

type StatusTab = "UPCOMING" | "COMPLETED" | "CANCELLED";

export interface AgentBookingItem {
  id: string;
  bookingNo: string;
  tripType: string;
  pickup: string;
  drop: string;
  pickupDateIso: string;
  pickupTimeFormatted: string;
  passengerName: string;
  passengerPhone: string;
  passengerCount: number;
  cabCategory: string;
  totalRupees: number;
  markupRupees: number;
  status: string;
  invoiceNo: string | null;
  cancellation: {
    reason: string;
    feedback?: string | null;
    chargeRupees: number;
    refundRupees: number;
    status: "PENDING_APPROVAL" | "APPROVED" | "REJECTED";
    adminNote: string | null;
  } | null;
}

export default function BookingsManager({
  initialBookings,
}: {
  initialBookings: AgentBookingItem[];
}) {
  const [bookings, setBookings] =
    useState<AgentBookingItem[]>(initialBookings);
  const [activeTab, setActiveTab] = useState<StatusTab>("UPCOMING");
  const [searchQuery, setSearchQuery] = useState("");
  const [cancelModalBooking, setCancelModalBooking] =
    useState<AgentBookingItem | null>(null);

  const filteredBookings = useMemo(() => {
    return bookings.filter((b) => {
      const isUpcoming =
        b.status === "PENDING" ||
        b.status === "CONFIRMED" ||
        b.status === "DRIVER_ASSIGNED";
      if (activeTab === "UPCOMING" && !isUpcoming) return false;
      if (activeTab === "COMPLETED" && b.status !== "COMPLETED") return false;
      if (activeTab === "CANCELLED" && b.status !== "CANCELLED") return false;

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          b.bookingNo.toLowerCase().includes(q) ||
          b.passengerName.toLowerCase().includes(q) ||
          b.pickup.toLowerCase().includes(q) ||
          b.drop.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [bookings, activeTab, searchQuery]);

  const tabs: { id: StatusTab; label: string; icon: React.ReactNode }[] = [
    {
      id: "UPCOMING",
      label: "Upcoming",
      icon: <CalendarClock className="h-4 w-4" />,
    },
    {
      id: "COMPLETED",
      label: "Completed",
      icon: <CheckCircle2 className="h-4 w-4" />,
    },
    {
      id: "CANCELLED",
      label: "Cancelled",
      icon: <XCircle className="h-4 w-4" />,
    },
  ];

  return (
    <main className="min-h-screen bg-[#f4f7fb] pb-14">
      {/* Dark Navy Banner */}
      <div className="relative overflow-hidden rounded-b-3xl bg-gradient-to-b from-[#011c48] via-[#042b6b] to-[#083b8c] pt-7 pb-20">
        <div className="relative z-10 mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4">
          <div className="flex items-center gap-3.5">
            <Link
              href="/dashboard"
              aria-label="Back to Dashboard"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/10 text-white transition hover:bg-white/20"
            >
              <ArrowLeft className="h-4 w-4" />
            </Link>
            <h1 className="text-xl font-extrabold text-white sm:text-2xl">
              Manage Bookings
            </h1>
          </div>

          <div className="flex w-full items-center gap-2.5 sm:w-auto">
            <div className="relative flex-1 sm:w-80">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by Trip ID, name, city..."
                className="w-full rounded-xl bg-white py-2.5 pr-4 pl-10 text-xs font-medium text-slate-900 shadow-sm focus:outline-none sm:text-[13px]"
              />
            </div>
            <button
              type="button"
              onClick={() => window.location.reload()}
              aria-label="Refresh"
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-white/10 text-white hover:bg-white/20"
            >
              <RefreshCw className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Folder Tabs + List */}
      <div className="relative z-20 mx-auto -mt-12 max-w-6xl px-4">
        <div className="ml-2 flex flex-wrap items-end gap-1.5 sm:ml-4">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 rounded-t-xl px-4 py-2.5 text-xs font-bold transition sm:px-5 sm:py-3 sm:text-sm ${
                  isActive
                    ? "bg-white text-[#072654] shadow-xs"
                    : "bg-[#1b3d73]/90 text-white/90 hover:bg-[#234a87]"
                }`}
              >
                <span className={isActive ? "text-[#f97316]" : "text-white/80"}>
                  {tab.icon}
                </span>
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        <div className="mt-0 space-y-4">
          {filteredBookings.length === 0 ? (
            <div className="flex min-h-[320px] flex-col items-center justify-center rounded-2xl border border-slate-200/80 bg-white px-4 py-14 text-center shadow-2xs">
              <div className="relative mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#00a8e8] text-white ring-8 ring-[#e0f2fe]">
                <Car className="h-8 w-8" />
                <span className="absolute -right-2 -bottom-2 flex h-7 w-7 items-center justify-center rounded-full border border-slate-200 bg-white text-[#0284c7]">
                  <Calendar className="h-3.5 w-3.5" />
                </span>
              </div>
              <h2 className="text-base font-extrabold text-slate-900 sm:text-lg">
                No {activeTab.toLowerCase()} trips
              </h2>
              <p className="mt-1.5 max-w-md text-xs font-medium text-slate-500 sm:text-sm">
                Trips you book show here, with invoice numbers and driver details once assigned.
              </p>
              <Link
                href="/dashboard"
                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#f97316] px-6 py-3 text-xs font-extrabold text-white shadow-sm hover:bg-[#ea580c] sm:text-sm"
              >
                <span>Book a cab</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          ) : (
            filteredBookings.map((b) => (
              <div
                key={b.id}
                className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3.5">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="rounded-lg bg-sky-50 px-2.5 py-1 text-xs font-extrabold text-[#0284c7]">
                      {b.bookingNo}
                    </span>
                    <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-600">
                      {b.tripType.replace("_", " ")}
                    </span>
                    <span className="text-xs font-bold text-slate-800">
                      {b.cabCategory}
                    </span>
                    {b.invoiceNo && (
                      <span className="inline-flex items-center gap-1 rounded bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                        <FileText className="h-3 w-3" />
                        {b.invoiceNo}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <p className="text-base font-extrabold text-slate-900">
                        ₹{b.totalRupees.toLocaleString("en-IN")}
                      </p>
                      {b.markupRupees > 0 && (
                        <p className="text-[11px] font-semibold text-emerald-600">
                          Customer quote: ₹
                          {(b.totalRupees + b.markupRupees).toLocaleString(
                            "en-IN",
                          )}
                        </p>
                      )}
                    </div>

                    {activeTab === "UPCOMING" && (
                      <button
                        type="button"
                        onClick={() => setCancelModalBooking(b)}
                        className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-700 hover:bg-rose-100"
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </div>

                <div className="mt-3.5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="flex items-start gap-2.5">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#f97316]" />
                    <div>
                      <p className="text-xs font-bold text-slate-900">
                        {b.pickup} &rarr; {b.drop}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500">
                        Pickup: {b.pickupDateIso} at {b.pickupTimeFormatted}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5">
                    <User className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                    <div>
                      <p className="text-xs font-bold text-slate-900">
                        {b.passengerName} ({b.passengerCount} pax)
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500">
                        {b.passengerPhone}
                      </p>
                    </div>
                  </div>
                </div>

                {b.cancellation && (
                  <div
                    className={`mt-3 rounded-xl px-3.5 py-2.5 text-xs ${
                      b.cancellation.status === "APPROVED"
                        ? "bg-emerald-50/80 text-emerald-800"
                        : b.cancellation.status === "REJECTED"
                          ? "bg-rose-50 text-rose-800"
                          : "bg-amber-50/90 text-amber-900"
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span>
                        <strong>Cancelled:</strong> {b.cancellation.reason}{" "}
                        &bull; Fee: ₹{b.cancellation.chargeRupees} &bull;
                        Refund: ₹{b.cancellation.refundRupees}
                      </span>
                      <span className="rounded-md bg-white/80 px-2 py-0.5 text-[11px] font-extrabold uppercase">
                        {b.cancellation.status === "APPROVED"
                          ? "Credited to Wallet"
                          : b.cancellation.status === "REJECTED"
                            ? "Refund Declined"
                            : "Pending Admin Approval (Within 48h)"}
                      </span>
                    </div>
                    {b.cancellation.adminNote && (
                      <p className="mt-1 text-[11px] opacity-85">
                        Admin note: {b.cancellation.adminNote}
                      </p>
                    )}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>

      {cancelModalBooking && (
        <CancelBookingModal
          booking={cancelModalBooking}
          onClose={() => setCancelModalBooking(null)}
          onSuccess={(updated) => {
            setBookings((prev) =>
              prev.map((item) =>
                item.id === cancelModalBooking.id
                  ? {
                      ...item,
                      status: "CANCELLED",
                      cancellation: {
                        ...updated,
                        adminNote: null,
                      },
                    }
                  : item,
              ),
            );
          }}
        />
      )}
    </main>
  );
}