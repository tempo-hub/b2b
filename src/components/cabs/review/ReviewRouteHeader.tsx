"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Calendar, Clock, Navigation } from "lucide-react";

interface ReviewRouteHeaderProps {
  fromCity: string;
  toCity: string;
  tripType: string;
  pickupDate: string;
  pickupTime: string;
  returnDate?: string;
  distanceKm: number;
  backHref: string;
}

export default function ReviewRouteHeader({
  fromCity,
  toCity,
  tripType,
  pickupDate,
  pickupTime,
  returnDate,
  distanceKm,
  backHref,
}: ReviewRouteHeaderProps) {
  const tripLabel =
    tripType === "ROUND_TRIP"
      ? "Round Trip"
      : tripType === "LOCAL"
        ? "Local Rental"
        : tripType === "AIRPORT"
          ? "Airport Transfer"
          : "One Way";

  return (
    <div className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-8">
        <div className="flex items-center gap-3.5">
          <Link
            href={backHref}
            aria-label="Back to cab selection"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-slate-50 text-slate-700 transition hover:border-slate-300 hover:bg-slate-100"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>

          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-md bg-sky-50 px-2 py-0.5 text-[11px] font-extrabold tracking-wide text-[#0284c7] uppercase">
                {tripLabel}
              </span>
              <h1 className="flex items-center gap-1.5 text-base font-extrabold text-slate-900 sm:text-lg">
                <span>{fromCity}</span>
                <ArrowRight className="h-4 w-4 text-slate-400" />
                <span>{toCity}</span>
              </h1>
            </div>

            <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-medium text-slate-500">
              <span className="inline-flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5 text-slate-400" />
                {pickupDate || "Scheduled date"}
                {returnDate ? ` → ${returnDate}` : ""}
              </span>
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3.5 w-3.5 text-slate-400" />
                {pickupTime || "10:00"}
              </span>
              <span className="inline-flex items-center gap-1 font-semibold text-slate-700">
                <Navigation className="h-3.5 w-3.5 text-[#0284c7]" />
                {distanceKm} kms included
              </span>
            </div>
          </div>
        </div>

        <Link
          href={backHref}
          className="text-xs font-bold text-[#1d7dfa] hover:underline"
        >
          Change cab
        </Link>
      </div>
    </div>
  );
}