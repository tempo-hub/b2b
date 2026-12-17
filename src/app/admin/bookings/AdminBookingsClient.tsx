"use client";

import React, { useState, useMemo } from "react";
import {
  Search,
  CheckCircle2,
  Clock,
  Car,
  User,
  MapPin,
  Calendar,
  IndianRupee,
  Phone,
  FileText,
  AlertCircle,
  X,
  XCircle,
  UserCheck,
  CheckSquare,
  Send,
  AlertTriangle,
  RefreshCw,
} from "lucide-react";

export interface AdminBookingItem {
  id: string;
  bookingNo: string;
  tripType: string;
  pickup: string;
  drop: string;
  pickupTimeFormatted: string;
  passengerName: string;
  passengerPhone: string;
  passengerCount: number;
  cabCategory: string;
  totalRupees: number;
  markupRupees: number;
  status: string; // PENDING, CONFIRMED, DRIVER_ASSIGNED, COMPLETED, CANCELLED
  invoiceNo: string | null;
  agentName: string;
  agentPhone: string;
}

export default function AdminBookingsClient({
  initialBookings,
}: {
  initialBookings: AdminBookingItem[];
}) {
  const [bookings, setBookings] = useState<AdminBookingItem[]>(initialBookings);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");

  // Multi-Action Modal States
  const [activeBooking, setActiveBooking] = useState<AdminBookingItem | null>(null);
  const [actionType, setActionType] = useState<"CONFIRM" | "ASSIGN_DRIVER" | "COMPLETE" | "CANCEL" | null>(null);
  
  // Assignment Inputs (Only Vehicle No is mandatory now)
  const [vehicleNo, setVehicleNo] = useState("");
  const [driverName, setDriverName] = useState("");
  const [driverPhone, setDriverPhone] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  // Filters including exact string matching for all 6 states
  const filteredBookings = useMemo(() => {
    return bookings.filter((b) => {
      if (statusFilter !== "ALL") {
        if (b.status !== statusFilter) return false;
      }

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          b.bookingNo.toLowerCase().includes(q) ||
          b.passengerName.toLowerCase().includes(q) ||
          b.pickup.toLowerCase().includes(q) ||
          b.drop.toLowerCase().includes(q) ||
          b.agentName.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [bookings, searchQuery, statusFilter]);

  // Exact 6-way Counter Stats
  const stats = useMemo(() => {
    return {
      total: bookings.length,
      pending: bookings.filter((b) => b.status === "PENDING").length,
      confirmed: bookings.filter((b) => b.status === "CONFIRMED").length,
      driverAssigned: bookings.filter((b) => b.status === "DRIVER_ASSIGNED").length,
      completed: bookings.filter((b) => b.status === "COMPLETED").length,
      cancelled: bookings.filter((b) => b.status === "CANCELLED").length,
    };
  }, [bookings]);

  function openActionModal(booking: AdminBookingItem, type: "CONFIRM" | "ASSIGN_DRIVER" | "COMPLETE" | "CANCEL") {
  setActiveBooking(booking);
  setActionType(type);
  setErrorMsg("");
  setVehicleNo("");
  
  if (type === "ASSIGN_DRIVER") {
    // Automatically use Agent Name and Phone as Driver info
    setDriverName(booking.agentName);
    setDriverPhone(booking.agentPhone);
  } else {
    setDriverName("");
    setDriverPhone("");
  }
}

  async function handleExecuteAction() {
    if (!activeBooking || !actionType) return;
    setErrorMsg("");
    setSubmitting(true);

    let endpoint = "";
    let payload: any = {};

    if (actionType === "CONFIRM") {
      endpoint = `/api/bookings/${activeBooking.id}/confirm`;
    } else if (actionType === "ASSIGN_DRIVER") {
      endpoint = `/api/bookings/${activeBooking.id}/assign-driver`;
      payload = { driverName, driverPhone, vehicleNo };
      if (!vehicleNo.trim()) {
    setErrorMsg("Vehicle Number is required to assign.");
    setSubmitting(false);
    return;
  }
  
  payload = {
    vehicleNo: vehicleNo.trim().toUpperCase(),
    driverName: driverName.trim() || activeBooking.agentName,
    driverPhone: driverPhone.trim() || activeBooking.agentPhone,
  };
    } else if (actionType === "COMPLETE") {
      endpoint = `/api/admin/bookings/${activeBooking.id}/complete`;
    } else if (actionType === "CANCEL") {
      endpoint = `/api/admin/bookings/${activeBooking.id}/cancel`;
    }

    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: Object.keys(payload).length ? JSON.stringify(payload) : undefined,
      });

      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Failed to update booking status.");
        return;
      }

      const nextStatus =
        actionType === "CONFIRM"
          ? "CONFIRMED"
          : actionType === "ASSIGN_DRIVER"
          ? "DRIVER_ASSIGNED"
          : actionType === "COMPLETE"
          ? "COMPLETED"
          : "CANCELLED";

      setBookings((prev) =>
        prev.map((b) => (b.id === activeBooking.id ? { ...b, status: nextStatus } : b))
      );
      setActiveBooking(null);
      setActionType(null);
    } catch {
      setErrorMsg("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-5">
      {/* 6-Way Status Tab Counters */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-6">
        <button
          onClick={() => setStatusFilter("ALL")}
          className={`flex flex-col items-center justify-center p-3.5 rounded-2xl border transition text-center ${
            statusFilter === "ALL"
              ? "border-[#011c48] bg-[#011c48] text-white shadow-xs"
              : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
          }`}
        >
          <Car className="h-5 w-5 mb-1 text-slate-400 group-hover:text-inherit" />
          <span className="text-[10px] font-bold uppercase tracking-wider">ALL</span>
          <p className="text-base font-extrabold mt-0.5">{stats.total}</p>
        </button>

        <button
          onClick={() => setStatusFilter("PENDING")}
          className={`flex flex-col items-center justify-center p-3.5 rounded-2xl border transition text-center ${
            statusFilter === "PENDING"
              ? "border-amber-500 bg-amber-500 text-white shadow-xs"
              : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
          }`}
        >
          <Clock className="h-5 w-5 mb-1" />
          <span className="text-[10px] font-bold uppercase tracking-wider">PENDING</span>
          <p className="text-base font-extrabold mt-0.5">{stats.pending}</p>
        </button>

        <button
          onClick={() => setStatusFilter("CONFIRMED")}
          className={`flex flex-col items-center justify-center p-3.5 rounded-2xl border transition text-center ${
            statusFilter === "CONFIRMED"
              ? "border-sky-600 bg-sky-600 text-white shadow-xs"
              : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
          }`}
        >
          <CheckSquare className="h-5 w-5 mb-1" />
          <span className="text-[10px] font-bold uppercase tracking-wider">CONFIRMED</span>
          <p className="text-base font-extrabold mt-0.5">{stats.confirmed}</p>
        </button>

        <button
          onClick={() => setStatusFilter("DRIVER_ASSIGNED")}
          className={`flex flex-col items-center justify-center p-3.5 rounded-2xl border transition text-center ${
            statusFilter === "DRIVER_ASSIGNED"
              ? "border-purple-600 bg-purple-600 text-white shadow-xs"
              : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
          }`}
        >
          <UserCheck className="h-5 w-5 mb-1" />
          <span className="text-[10px] font-bold uppercase tracking-wider">DRIVER ASSIGNED</span>
          <p className="text-base font-extrabold mt-0.5">{stats.driverAssigned}</p>
        </button>

        <button
          onClick={() => setStatusFilter("COMPLETED")}
          className={`flex flex-col items-center justify-center p-3.5 rounded-2xl border transition text-center ${
            statusFilter === "COMPLETED"
              ? "border-emerald-600 bg-emerald-600 text-white shadow-xs"
              : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
          }`}
        >
          <CheckCircle2 className="h-5 w-5 mb-1" />
          <span className="text-[10px] font-bold uppercase tracking-wider">COMPLETED</span>
          <p className="text-base font-extrabold mt-0.5">{stats.completed}</p>
        </button>

        <button
          onClick={() => setStatusFilter("CANCELLED")}
          className={`flex flex-col items-center justify-center p-3.5 rounded-2xl border transition text-center ${
            statusFilter === "CANCELLED"
              ? "border-rose-600 bg-rose-600 text-white shadow-xs"
              : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
          }`}
        >
          <XCircle className="h-5 w-5 mb-1" />
          <span className="text-[10px] font-bold uppercase tracking-wider">CANCELLED</span>
          <p className="text-base font-extrabold mt-0.5">{stats.cancelled}</p>
        </button>
      </div>

      {/* Search Input Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3.5 rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
        <div className="relative w-full max-w-md">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search Trip ID, passenger, route, agent..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50/50 py-2.5 pr-4 pl-10 text-xs font-medium text-slate-900 focus:border-[#0284c7] focus:bg-white focus:outline-none sm:text-sm"
          />
        </div>
        <div className="text-xs text-slate-500 font-bold">
          Showing {filteredBookings.length} booking{filteredBookings.length !== 1 ? "s" : ""}
        </div>
      </div>

      {/* Bookings List */}
      <div className="space-y-4">
        {filteredBookings.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white py-14 text-center text-slate-400 font-medium">
            No bookings found matching filters.
          </div>
        ) : (
          filteredBookings.map((b) => {
            return (
              <div
                key={b.id}
                className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs hover:border-slate-300 transition"
              >
                {/* Header Row */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3.5">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="rounded-lg bg-sky-50 px-2.5 py-1 text-xs font-extrabold text-[#0284c7]">
                      {b.bookingNo}
                    </span>
                    <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-600">
                      {b.tripType.replace("_", " ")}
                    </span>
                    <span className="text-xs font-bold text-slate-800">
                      {b.cabCategory}
                    </span>
                    {b.invoiceNo && (
                      <span className="inline-flex items-center gap-1 rounded bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                        <FileText className="h-3 w-3" />
                        {b.invoiceNo}
                      </span>
                    )}
                  </div>

                  {/* Actions & Status Badge */}
                  <div className="flex items-center gap-3">
                    <div className="text-right mr-2">
                      <p className="text-sm font-extrabold text-slate-900">
                        ₹{b.totalRupees.toLocaleString("en-IN")}
                      </p>
                      <p className="text-[10px] font-semibold text-slate-500">
                        Agent: {b.agentName}
                      </p>
                    </div>

                    {/* Pending State -> Confirm Button */}
                    {b.status === "PENDING" && (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openActionModal(b, "CONFIRM")}
                          className="inline-flex items-center gap-1 rounded-lg bg-sky-600 hover:bg-sky-700 text-white px-3 py-1.5 text-xs font-bold shadow-xs transition"
                        >
                          <CheckSquare className="h-3.5 w-3.5" />
                          <span>Confirm</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => openActionModal(b, "CANCEL")}
                          className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100 px-2.5 py-1.5 text-xs font-bold transition"
                        >
                          Cancel
                        </button>
                      </div>
                    )}

                    {/* Confirmed State -> Assign Driver Button */}
                    {b.status === "CONFIRMED" && (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openActionModal(b, "ASSIGN_DRIVER")}
                          className="inline-flex items-center gap-1 rounded-lg bg-purple-600 hover:bg-purple-700 text-white px-3 py-1.5 text-xs font-bold shadow-xs transition"
                        >
                          <UserCheck className="h-3.5 w-3.5" />
                          <span>Assign Driver</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => openActionModal(b, "CANCEL")}
                          className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100 px-2.5 py-1.5 text-xs font-bold transition"
                        >
                          Cancel
                        </button>
                      </div>
                    )}

                    {/* Driver Assigned State -> Complete Button */}
                    {b.status === "DRIVER_ASSIGNED" && (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openActionModal(b, "COMPLETE")}
                          className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-1.5 text-xs font-bold shadow-xs transition"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          <span>Complete Trip</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => openActionModal(b, "CANCEL")}
                          className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100 px-2.5 py-1.5 text-xs font-bold transition"
                        >
                          Cancel
                        </button>
                      </div>
                    )}

                    {/* Completed Badge */}
                    {b.status === "COMPLETED" && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-extrabold text-emerald-700">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        <span>Completed</span>
                      </span>
                    )}

                    {/* Cancelled Badge */}
                    {b.status === "CANCELLED" && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 border border-rose-200 px-3 py-1 text-xs font-extrabold text-rose-700">
                        <XCircle className="h-3.5 w-3.5" />
                        <span>Cancelled</span>
                      </span>
                    )}
                  </div>
                </div>

                {/* Details Section */}
                <div className="mt-3.5 grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div className="flex items-start gap-2.5">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#f97316]" />
                    <div>
                      <p className="text-xs font-bold text-slate-900">{b.pickup} &rarr; {b.drop}</p>
                      <p className="mt-0.5 text-xs text-slate-500 font-medium">Pickup: {b.pickupTimeFormatted}</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5">
                    <User className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                    <div>
                      <p className="text-xs font-bold text-slate-900">{b.passengerName} ({b.passengerCount} pax)</p>
                      <p className="mt-0.5 text-xs text-slate-500">{b.passengerPhone}</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5">
                    <Phone className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                    <div>
                      <p className="text-xs font-bold text-slate-900">Agent Details</p>
                      <p className="mt-0.5 text-xs text-slate-500">{b.agentName}</p>
                      <p className="text-[10px] text-slate-400">{b.agentPhone}</p>
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Confirmation & Action Modal */}
      {activeBooking && actionType && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 p-4 backdrop-blur-xs"
        >
          <div className="w-full max-w-md overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
              <div className="flex items-center gap-2">
                {actionType === "CONFIRM" && <CheckSquare className="text-sky-600 h-5 w-5" />}
                {actionType === "ASSIGN_DRIVER" && <UserCheck className="text-purple-600 h-5 w-5" />}
                {actionType === "COMPLETE" && <CheckCircle2 className="text-emerald-600 h-5 w-5" />}
                {actionType === "CANCEL" && <AlertTriangle className="text-rose-600 h-5 w-5" />}
                <h3 className="text-base font-extrabold text-slate-900">
                  {actionType === "CONFIRM" && `Confirm Booking ${activeBooking.bookingNo}`}
                  {actionType === "ASSIGN_DRIVER" && `Assign Driver - ${activeBooking.bookingNo}`}
                  {actionType === "COMPLETE" && `Complete Trip ${activeBooking.bookingNo}`}
                  {actionType === "CANCEL" && `Cancel Booking ${activeBooking.bookingNo}`}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => {
                  setActiveBooking(null);
                  setActionType(null);
                }}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              {errorMsg && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-700">
                  {errorMsg}
                </div>
              )}

              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs space-y-1.5">
                <p><strong>Route:</strong> {activeBooking.pickup} &rarr; {activeBooking.drop}</p>
                <p><strong>Passenger:</strong> {activeBooking.passengerName} ({activeBooking.passengerPhone})</p>
                <p><strong>Agent:</strong> {activeBooking.agentName}</p>
              </div>

              {/* Action-Specific Content */}
             {actionType === "ASSIGN_DRIVER" && (
  <div className="space-y-4">
    {/* Read-only Agent Assigned Details */}
    <div className="grid grid-cols-2 gap-3 bg-slate-50 p-3 rounded-xl border border-slate-200 text-xs">
      <div>
        <p className="text-[10px] font-bold text-slate-400 uppercase">Assigned Driver (Agent)</p>
        <p className="font-extrabold text-slate-800 mt-0.5">{activeBooking.agentName}</p>
      </div>
      <div>
        <p className="text-[10px] font-bold text-slate-400 uppercase">Driver Contact (Agent)</p>
        <p className="font-extrabold text-slate-800 mt-0.5">{activeBooking.agentPhone}</p>
      </div>
    </div>

    {/* Only Vehicle Plate input is required */}
    <div>
      <label className="block text-xs font-bold text-slate-700 mb-1.5">
        Vehicle Plate Number <span className="text-rose-500">*</span>
      </label>
      <input
        type="text"
        required
        value={vehicleNo}
        onChange={(e) => setVehicleNo(e.target.value.toUpperCase())}
        placeholder="e.g. DL 1C A 1234, UP 16 AT 5678"
        className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-bold text-slate-900 focus:border-[#0284c7] focus:ring-1 focus:ring-[#0284c7] focus:outline-none"
        autoFocus
      />
      <p className="text-[10px] text-slate-400 mt-1">
        Enter the vehicle registration number to confirm the dispatch.
      </p>
    </div>
  </div>
)}

              {/* Informative WhatsApp Alert Preview */}
              <div className="rounded-xl border border-blue-100 bg-blue-50/70 p-3 text-xs text-blue-800 leading-relaxed">
                <span className="font-extrabold flex items-center gap-1.5 text-blue-900 mb-1">
                  <Send className="h-3.5 w-3.5" /> WhatsApp Message Alert Triggered:
                </span>
                {actionType === "CONFIRM" && (
                  <p className="italic text-blue-700">
                    &quot;Your B2B CAB booking {activeBooking.bookingNo} from {activeBooking.pickup.split(" - ")[0]} to {activeBooking.drop.split(" - ")[0]} is CONFIRMED. Your travel schedule is locked in!&quot;
                  </p>
                )}
                {actionType === "ASSIGN_DRIVER" && (
                  <p className="italic text-blue-700">
                    &quot;Driver assigned for {activeBooking.bookingNo}! Driver: [Name], Mobile: [Phone], Vehicle: [Plate]. Cab is confirmed for departure.&quot;
                  </p>
                )}
                {actionType === "COMPLETE" && (
                  <p className="italic text-blue-700">
                    &quot;Thank you for choosing B2B CAB! Your journey is completed. We hope you had a comfortable travel experience. Thank you for choosing us!&quot;
                  </p>
                )}
                {actionType === "CANCEL" && (
                  <p className="italic text-blue-700">
                    &quot;Your booking {activeBooking.bookingNo} has been CANCELLED. Refund initiated to wallet if applicable.&quot;
                  </p>
                )}
              </div>

              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setActiveBooking(null);
                    setActionType(null);
                  }}
                  className="rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-bold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={submitting}
                  onClick={handleExecuteAction}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-extrabold text-white shadow-xs disabled:opacity-60 ${
                    actionType === "CONFIRM"
                      ? "bg-sky-600 hover:bg-sky-700"
                      : actionType === "ASSIGN_DRIVER"
                      ? "bg-purple-600 hover:bg-purple-700"
                      : actionType === "COMPLETE"
                      ? "bg-emerald-600 hover:bg-emerald-700"
                      : "bg-rose-600 hover:bg-rose-700"
                  }`}
                >
                  {submitting ? "Processing..." : `Confirm ${actionType.replace("_", " ")}`}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}