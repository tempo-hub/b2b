"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Calendar, Clock } from "lucide-react";
import type { SearchRouteContext } from "@/types/cab-search";

interface CabSearchSummaryBarProps {
  route: SearchRouteContext;
  formattedDuration: string;
}

const TRIP_TYPE_LABELS: Record<SearchRouteContext["tripType"], string> = {
  ONE_WAY: "one way",
  ROUND_TRIP: "round trip",
  LOCAL: "local rental",
  AIRPORT: "airport transfer",
};

export default function CabSearchSummaryBar({
  route,
  formattedDuration,
}: CabSearchSummaryBarProps) {
  const tripLabel = TRIP_TYPE_LABELS[route.tripType] || "one way";
  const routeTitle =
    route.tripType === "LOCAL"
      ? `${route.fromCity} ${tripLabel}`
      : `${route.fromCity} to ${route.toCity} ${tripLabel}`;

  return (
    <div className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-8">
        <div>
          <h1 className="text-base font-extrabold text-slate-900 sm:text-lg">
            {routeTitle}
            {route.pricingAvailable &&
              ` | ${route.distanceKm} kms, ${formattedDuration}`}
          </h1>
          {!route.pricingAvailable && (
            <p className="mt-1 text-sm text-slate-600">
              Cab options are available, but local and airport prices are /km
              configured yet.
            </p>
          )}

          <div className="mt-1 flex flex-wrap items-center gap-3 text-xs font-medium text-slate-500 sm:text-sm">
            <span className="inline-flex items-center gap-1.5 font-semibold text-slate-700">
              {route.tripType === "LOCAL" ? (
                <span>{route.fromCity}</span>
              ) : (
                <>
                  <span>{route.fromCity}</span>
                  <ArrowRight className="h-3.5 w-3.5 text-slate-400" />
                  <span>{route.toCity}</span>
                </>
              )}
            </span>

            {route.pickupDate && (
              <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                <Calendar className="h-3.5 w-3.5 text-slate-400" />
                {route.pickupDate}
              </span>
            )}

            {route.pickupTime && (
              <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                <Clock className="h-3.5 w-3.5 text-slate-400" />
                {route.pickupTime}
              </span>
            )}
          </div>
        </div>

        <Link
          href="/dashboard"
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-bold text-slate-700 transition hover:border-slate-300 hover:bg-slate-100"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Modify Search</span>
        </Link>
      </div>
    </div>
  );
}