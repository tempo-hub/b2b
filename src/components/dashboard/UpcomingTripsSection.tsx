"use client";

import React from "react";
import Link from "next/link";
import { Ticket, ArrowRight } from "lucide-react";

export interface RecentSearchItem {
  id: string;
  from: string;
  to: string;
  tripType?: "ONE_WAY" | "ROUND_TRIP" | "LOCAL" | "AIRPORT";
}

export interface UpcomingTripItem {
  id: string;
  bookingRef: string;
  from: string;
  to: string;
  pickupDate: string;
  pickupTime: string;
  cabCategory: string;
  status: "CONFIRMED" | "DRIVER_ASSIGNED" | "PENDING";
}

interface UpcomingTripsSectionProps {
  recentSearches?: RecentSearchItem[];
  upcomingTrips?: UpcomingTripItem[];
  onSelectRecentSearch?: (search: RecentSearchItem) => void;
}

const DEFAULT_RECENT_SEARCHES: RecentSearchItem[] = [
  {
    id: "rs-1",
    from: "Mumbai",
    to: "Bangalore",
    tripType: "ONE_WAY",
  },
];

export default function UpcomingTripsSection({
  recentSearches = DEFAULT_RECENT_SEARCHES,
  upcomingTrips = [],
  onSelectRecentSearch,
}: UpcomingTripsSectionProps) {
  return (
    <section className="mx-auto w-full max-w-6xl px-4 pt-8 pb-6">
      <div className="relative rounded-2xl border border-slate-200/80 bg-[#f1f5f9]/90 px-5 pt-9 pb-6 sm:px-6">
        {/* Floating Centered "Recent searches" Pill Overlapping Top Border */}
        {recentSearches.length > 0 && (
          <div className="absolute inset-x-0 -top-5 z-10 flex justify-center px-4">
            <div className="inline-flex max-w-full flex-wrap items-center gap-2.5 rounded-full border border-slate-200/90 bg-white px-4 py-1.5 shadow-[0_6px_20px_rgba(15,23,42,0.08)]">
              <span className="text-xs font-bold tracking-tight text-slate-900 sm:text-[13px]">
                Recent searches
              </span>

              <div className="flex flex-wrap items-center gap-1.5">
                {recentSearches.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onSelectRecentSearch?.(item)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#eef2f6] px-3 py-1 text-xs font-semibold text-slate-700 transition hover:bg-[#e2e8f0] hover:text-slate-900"
                  >
                    <ArrowRight className="h-3 w-3 text-slate-400" />
                    <span>
                      {item.from} &rarr; {item.to}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Section Header Row */}
        <div className="mb-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Ticket className="h-4 w-4 text-[#0284c7]" />
            <h2 className="text-xs font-extrabold tracking-wider text-slate-900 uppercase sm:text-[13px]">
              UPCOMING TRIPS
            </h2>
          </div>

          <Link
            href="/bookings"
            className="inline-flex items-center gap-1 text-xs font-bold text-[#0284c7] transition hover:text-[#0369a1] sm:text-[13px]"
          >
            <span>View all</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {/* Empty State or Upcoming Trips List */}
        {upcomingTrips.length === 0 ? (
          <div className="flex min-h-[124px] flex-col items-center justify-center rounded-xl border border-dashed border-slate-300/90 bg-white px-4 py-8 text-center">
            <p className="text-sm font-bold text-slate-800">
              No upcoming trips
            </p>
            <p className="mt-1 text-xs font-medium text-slate-500">
              Your next booking will show here.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {upcomingTrips.map((trip) => (
              <div
                key={trip.id}
                className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4 shadow-2xs transition hover:border-slate-300"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="rounded bg-sky-50 px-2 py-0.5 text-[11px] font-bold text-[#0284c7]">
                      {trip.bookingRef}
                    </span>
                    <span className="text-xs font-medium text-slate-500">
                      {trip.cabCategory}
                    </span>
                  </div>
                  <p className="mt-1.5 truncate text-sm font-bold text-slate-900">
                    {trip.from} &rarr; {trip.to}
                  </p>
                  <p className="mt-0.5 text-xs font-medium text-slate-500">
                    {trip.pickupDate} at {trip.pickupTime}
                  </p>
                </div>

                <span className="ml-3 shrink-0 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700">
                  {trip.status.replace("_", " ")}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}