"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Search,
  RefreshCw,
  CalendarClock,
  CheckCircle2,
  XCircle,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Car,
  Calendar,
  ArrowRight,
  MapPin,
  Phone,
  User,
} from "lucide-react";

type BookingStatusTab = "UPCOMING" | "COMPLETED" | "CANCELLED";

export interface BookingRecord {
  id: string;
  tripId: string;
  status: BookingStatusTab;
  pickupDateIso: string; // YYYY-MM-DD
  pickupTime: string;
  fromCity: string;
  toCity: string;
  tripType: "One Way" | "Round Trip" | "Local" | "Airport";
  customerName: string;
  customerPhone: string;
  cabCategory: string;
  fare: number;
  driverName?: string;
  driverPhone?: string;
  vehicleNumber?: string;
}

function toIsoDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function addDays(base: Date, days: number): Date {
  const copy = new Date(base);
  copy.setDate(copy.getDate() + days);
  return copy;
}

export default function ManageBookingsPage() {
  const todayDate = useMemo(() => new Date(), []);
  const todayIso = useMemo(() => toIsoDate(todayDate), [todayDate]);

  const [activeTab, setActiveTab] = useState<BookingStatusTab>("UPCOMING");
  const [searchQuery, setSearchQuery] = useState("");
  const [weekStartDate, setWeekStartDate] = useState<Date>(todayDate);
  const [selectedDateIso, setSelectedDateIso] = useState<string>(todayIso);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [bookings, setBookings] = useState<BookingRecord[]>([]);
  const [loadError, setLoadError] = useState("");

  const fetchBookings = useCallback(async () => {
    const params = new URLSearchParams({
      from: toIsoDate(weekStartDate),
      to: toIsoDate(addDays(weekStartDate, 6)),
    });
    const response = await fetch(`/api/agent/bookings?${params}`, {
      cache: "no-store",
    });
    const result = (await response.json()) as {
      bookings?: BookingRecord[];
      error?: string;
    };
    if (!response.ok) {
      throw new Error(result.error ?? "Unable to load bookings.");
    }
    if (!Array.isArray(result.bookings)) {
      throw new Error("The bookings response was invalid.");
    }

    return result.bookings;
  }, [weekStartDate]);

  useEffect(() => {
    let cancelled = false;
    void fetchBookings()
      .then((loadedBookings) => {
        if (!cancelled) {
          setBookings(loadedBookings);
          setLoadError("");
        }
      })
      .catch((error: unknown) => {
        if (!cancelled) {
          setBookings([]);
          setLoadError(
            error instanceof Error
              ? error.message
              : "Unable to load bookings.",
          );
        }
      });

    return () => {
      cancelled = true;
    };
  }, [fetchBookings]);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    setLoadError("");
    try {
      setBookings(await fetchBookings());
    } catch (error) {
      setLoadError(
        error instanceof Error ? error.message : "Unable to load bookings.",
      );
    } finally {
      setIsRefreshing(false);
    }
  };

  // Build 7 consecutive days starting from weekStartDate
  const visibleDays = useMemo(() => {
    return Array.from({ length: 7 }, (_, idx) => {
      const date = addDays(weekStartDate, idx);
      const iso = toIsoDate(date);
      const isToday = iso === todayIso;
      const weekday = isToday
        ? "TODAY"
        : date
            .toLocaleDateString("en-US", { weekday: "short" })
            .toUpperCase();

      return {
        iso,
        dayNumber: date.getDate(),
        weekday,
        isToday,
        dateObj: date,
      };
    });
  }, [weekStartDate, todayIso]);

  // Month & Year label derived from the currently selected or starting date
  const monthYearLabel = useMemo(() => {
    const activeObj =
      visibleDays.find((d) => d.iso === selectedDateIso)?.dateObj ??
      weekStartDate;
    return activeObj.toLocaleDateString("en-US", {
      month: "long",
      year: "numeric",
    });
  }, [visibleDays, selectedDateIso, weekStartDate]);

  const handleShiftDays = (offset: number) => {
    const nextStart = addDays(weekStartDate, offset);
    setWeekStartDate(nextStart);
    setSelectedDateIso(toIsoDate(nextStart));
  };

  const handleMonthPickerChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.value) return;
    const [y, m] = e.target.value.split("-").map(Number);
    const firstOfMonth = new Date(y, m - 1, 1);
    setWeekStartDate(firstOfMonth);
    setSelectedDateIso(toIsoDate(firstOfMonth));
  };

  const filteredBookings = useMemo(() => {
    return bookings.filter((b) => {
      if (b.status !== activeTab) return false;
      if (selectedDateIso && b.pickupDateIso !== selectedDateIso) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matches =
          b.tripId.toLowerCase().includes(q) ||
          b.customerName.toLowerCase().includes(q) ||
          b.fromCity.toLowerCase().includes(q) ||
          b.toCity.toLowerCase().includes(q);
        if (!matches) return false;
      }
      return true;
    });
  }, [bookings, activeTab, selectedDateIso, searchQuery]);

  const tabs: {
    id: BookingStatusTab;
    label: string;
    icon: React.ReactNode;
  }[] = [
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

  const emptyStateCopy: Record<
    BookingStatusTab,
    { title: string; subtitle: string }
  > = {
    UPCOMING: {
      title: "No upcoming trips",
      subtitle:
        "Trips you book show here, with the driver’s details once a cab is assigned.",
    },
    COMPLETED: {
      title: "No completed trips",
      subtitle:
        "Completed rides and downloadable trip invoices will appear here.",
    },
    CANCELLED: {
      title: "No cancelled trips",
      subtitle: "Any cancelled bookings for the selected date will show here.",
    },
  };

  return (
    <main className="min-h-screen bg-[#f4f7fb] pb-14">
      {/* ==================== DARK NAVY HEADER BANNER ==================== */}
      <div className="relative overflow-hidden rounded-b-3xl bg-gradient-to-b from-[#011c48] via-[#042b6b] to-[#083b8c] pt-7 pb-24">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-amber-500/20 via-sky-400/10 to-transparent"
        />
        <SkylineEdgeDecor />

        <div className="relative z-10 mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4">
          {/* Left: Back Arrow + Page Title */}
          <div className="flex items-center gap-3.5">
            <Link
              href="/dashboard"
              aria-label="Back to Dashboard"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/10 text-white transition hover:bg-white/20"
            >
              <ArrowLeft className="h-4 w-4" />
            </Link>
            <h1 className="text-xl font-extrabold tracking-tight text-white sm:text-2xl">
              Manage Bookings
            </h1>
          </div>

          {/* Right: Search Input + Refresh Button */}
          <div className="flex w-full items-center gap-2.5 sm:w-auto">
            <div className="relative flex-1 sm:w-72 md:w-80">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by Trip ID, name, city..."
                className="w-full rounded-xl bg-white py-2.5 pr-4 pl-10 text-xs font-medium text-slate-900 shadow-sm placeholder:text-slate-400 focus:ring-2 focus:ring-[#f97316] focus:outline-none sm:text-[13px]"
              />
            </div>

            <button
              type="button"
              onClick={() => void handleRefresh()}
              aria-label="Refresh bookings"
              title="Refresh bookings"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-white/10 text-white transition hover:bg-white/20"
            >
              <RefreshCw
                className={`h-4 w-4 ${isRefreshing ? "animate-spin" : ""}`}
              />
            </button>
          </div>
        </div>
      </div>

      {/* ==================== TABS & 7-DAY DATE STRIP CARD ==================== */}
      <div className="relative z-20 mx-auto -mt-16 max-w-6xl px-4">
        {/* Folder-Style Status Tabs */}
        <div className="ml-2 flex flex-wrap items-end gap-1.5 sm:ml-4">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`group relative flex items-center gap-2 rounded-t-xl px-4 py-2.5 text-xs font-bold transition-all sm:px-5 sm:py-3 sm:text-sm ${
                  isActive
                    ? "z-20 bg-white text-[#072654] shadow-[0_-2px_10px_rgba(0,0,0,0.08)]"
                    : "bg-[#1b3d73]/90 text-white/90 hover:bg-[#234a87] hover:text-white"
                }`}
              >
                <span
                  className={
                    isActive
                      ? "text-[#f97316]"
                      : "text-white/80 group-hover:text-white"
                  }
                >
                  {tab.icon}
                </span>
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* White Horizontal Calendar Strip Container */}
        <div className="rounded-2xl bg-white p-4 shadow-[0_10px_30px_rgba(7,38,84,0.08)] ring-1 ring-slate-200/80 sm:px-5 sm:py-4">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
            {/* Left Controls: < > Arrows + Month Year Dropdown */}
            <div className="flex shrink-0 items-center gap-2.5">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => handleShiftDays(-7)}
                  aria-label="Previous week"
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:border-slate-300 hover:bg-slate-50"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleShiftDays(7)}
                  aria-label="Next week"
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:border-slate-300 hover:bg-slate-50"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>

              {/* Interactive Month/Year Selector */}
              <label className="relative inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-2 py-1 text-sm font-extrabold text-slate-900 transition hover:bg-slate-100">
                <span>{monthYearLabel}</span>
                <ChevronDown className="h-4 w-4 text-[#0284c7]" />
                <input
                  type="month"
                  value={selectedDateIso.slice(0, 7)}
                  onChange={handleMonthPickerChange}
                  className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                />
              </label>
            </div>

            {/* Right: 7-Day Date Pills */}
            <div className="grid flex-1 grid-cols-7 gap-2 overflow-x-auto">
              {visibleDays.map((day) => {
                const isSelected = selectedDateIso === day.iso;
                return (
                  <button
                    key={day.iso}
                    type="button"
                    onClick={() => setSelectedDateIso(day.iso)}
                    className={`flex min-w-[54px] flex-col items-center justify-center rounded-xl border py-2.5 transition ${
                      isSelected
                        ? "border-[#042b6b] bg-[#042b6b] text-white shadow-md"
                        : "border-slate-200/90 bg-white text-slate-800 hover:border-slate-300 hover:bg-slate-50"
                    }`}
                  >
                    <span
                      className={`text-[10px] font-extrabold tracking-wider uppercase ${
                        isSelected
                          ? "text-[#38bdf8]"
                          : day.isToday
                            ? "text-[#0284c7]"
                            : "text-slate-400"
                      }`}
                    >
                      {day.weekday}
                    </span>
                    <span className="mt-0.5 text-base font-extrabold leading-tight sm:text-lg">
                      {day.dayNumber}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* ==================== BOOKINGS LIST OR EMPTY STATE ==================== */}
        {loadError && (
          <p
            role="alert"
            className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
          >
            {loadError}
          </p>
        )}
        <div className="mt-5">
          {filteredBookings.length === 0 ? (
            <div className="flex min-h-[340px] flex-col items-center justify-center rounded-2xl border border-slate-200/80 bg-white px-4 py-14 text-center shadow-[0_4px_20px_rgba(15,23,42,0.03)]">
              {/* Cyan Rounded-Square Car Icon with Calendar Badge */}
              <div className="relative mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#00a8e8] text-white shadow-sm ring-8 ring-[#e0f2fe]">
                <Car className="h-8 w-8" />
                <span className="absolute -right-2 -bottom-2 flex h-7 w-7 items-center justify-center rounded-full border border-slate-200 bg-white text-[#0284c7] shadow-xs">
                  <Calendar className="h-3.5 w-3.5" />
                </span>
              </div>

              <h2 className="text-base font-extrabold text-slate-900 sm:text-lg">
                {emptyStateCopy[activeTab].title}
              </h2>
              <p className="mt-1.5 max-w-md text-xs font-medium text-slate-500 sm:text-sm">
                {emptyStateCopy[activeTab].subtitle}
              </p>

              <Link
                href="/dashboard"
                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#f97316] px-6 py-3 text-xs font-extrabold text-white shadow-[0_8px_20px_rgba(249,115,22,0.32)] transition hover:bg-[#ea580c] sm:text-sm"
              >
                <span>Book a cab</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          ) : (
            <div className="space-y-3.5">
              {filteredBookings.map((booking) => (
                <div
                  key={booking.id}
                  className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs transition hover:border-slate-300"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3.5">
                    <div className="flex items-center gap-2.5">
                      <span className="rounded-lg bg-sky-50 px-2.5 py-1 text-xs font-extrabold text-[#0284c7]">
                        {booking.tripId}
                      </span>
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-600">
                        {booking.tripType}
                      </span>
                      <span className="text-xs font-semibold text-slate-500">
                        {booking.cabCategory}
                      </span>
                    </div>

                    <div className="text-right">
                      <span className="text-base font-extrabold text-slate-900">
                        ₹{booking.fare.toLocaleString("en-IN")}
                      </span>
                    </div>
                  </div>

                  <div className="mt-3.5 grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <div className="flex items-start gap-2.5">
                      <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#f97316]" />
                      <div>
                        <p className="text-xs font-bold text-slate-900">
                          {booking.fromCity} &rarr; {booking.toCity}
                        </p>
                        <p className="mt-0.5 text-xs text-slate-500">
                          Pickup: {booking.pickupDateIso} at {booking.pickupTime}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-2.5">
                      <User className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                      <div>
                        <p className="text-xs font-bold text-slate-900">
                          {booking.customerName}
                        </p>
                        <p className="mt-0.5 text-xs text-slate-500">
                          {booking.customerPhone}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-2.5">
                      <Phone className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                      <div>
                        <p className="text-xs font-bold text-slate-900">
                          {booking.driverName
                            ? `${booking.driverName} (${booking.vehicleNumber})`
                            : "Driver details not available yet"}
                        </p>
                        <p className="mt-0.5 text-xs text-slate-500">
                          {booking.driverPhone || "Contact support for assistance"}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </main>
  );
}

/* ==================== NAVY BANNER EDGE SKYLINE DECOR ==================== */

function SkylineEdgeDecor() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 1440 80"
      preserveAspectRatio="none"
      className="pointer-events-none absolute inset-x-0 bottom-0 h-14 w-full text-amber-400/20"
    >
      <path
        fill="currentColor"
        d="M0,80 L0,42 L18,42 L18,22 L28,12 L38,22 L38,42 L62,42 L62,28 C74,14 94,14 106,28 L106,42 L134,42 L134,20 L156,20 L156,42 L180,42 L180,80 Z M1260,80 L1260,42 L1284,42 L1284,18 L1296,8 L1308,18 L1308,42 L1336,42 L1336,26 C1348,14 1368,14 1380,26 L1380,42 L1408,42 L1408,22 L1440,22 L1440,80 Z"
      />
    </svg>
  );
}