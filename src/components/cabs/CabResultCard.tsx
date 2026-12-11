"use client";

import React from "react";
import { MapPin, Fuel, CalendarX2 } from "lucide-react";
import type { SearchCabOption } from "@/types/cab-search";

interface CabResultCardProps {
  cab: SearchCabOption;
  distanceKm: number;
  pricingAvailable?: boolean;
  isHighlighted?: boolean;
  onBookNow: (cab: SearchCabOption) => void;
}

export default function CabResultCard({
  cab,
  distanceKm,
  pricingAvailable = true,
  isHighlighted = false,
  onBookNow,
}: CabResultCardProps) {
  return (
    <article
      className={`flex flex-col justify-between gap-5 rounded-xl bg-white p-5 transition md:flex-row md:items-center ${
        isHighlighted
          ? "border border-[#3b82f6] shadow-[0_4px_16px_rgba(37,99,235,0.08)]"
          : "border border-slate-200/90 shadow-2xs hover:border-[#3b82f6]/60 hover:shadow-md"
      }`}
    >
      {/* Left: Vehicle Thumbnail + Specs & Inclusions */}
      <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
        {/* Light Blue Car Thumbnail Box */}
        <div className="flex h-24 w-32 shrink-0 items-center justify-center rounded-lg bg-[#eef4fc] p-3">
          {cab.image ? (
            <img
              src={cab.image}
              alt={cab.modelsLabel}
              className="h-full w-full object-contain"
            />
          ) : (
            <CarIllustration category={cab.category} />
          )}
        </div>

        {/* Details Column */}
        <div className="space-y-2">
          {/* Title + Rating Badge */}
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-lg font-extrabold tracking-tight text-slate-900 sm:text-xl">
              {cab.modelsLabel}
            </h2>
            <span className="text-sm font-medium text-slate-500">
              {cab.similarSuffix}
            </span>
            <span className="rounded bg-[#22a06b] px-1.5 py-0.5 text-xs font-extrabold text-white">
              {cab.rating.toFixed(1)}/5
            </span>
            <span className="text-xs font-medium text-slate-500">
              {cab.ratingsCount} ratings
            </span>
          </div>

          {/* Category • AC • Seats */}
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-slate-700 sm:text-[13px]">
            <span>{cab.category}</span>
            <span className="text-slate-400">&bull;</span>
            <span>{cab.isAc ? "AC" : "Non-AC"}</span>
            <span className="text-slate-400">&bull;</span>
            <span>{cab.seats} Seats</span>
          </div>

          {/* SubTitle (e.g., Compact Car / Comfortable Sedan) */}
          {cab.subTitle && (
            <p className="pt-0.5 text-sm font-extrabold text-slate-900">
              {cab.subTitle}
            </p>
          )}

          {/* Extra km fare, Fuel Type, Cancellation Rows */}
          <div className="space-y-1.5 pt-1 text-xs sm:text-[13px]">
            {pricingAvailable && (
              <div className="grid grid-cols-[135px_1fr] items-center gap-2">
                <span className="inline-flex items-center gap-2 font-semibold text-slate-600">
                  <MapPin className="h-4 w-4 shrink-0 text-[#2563eb]" />
                  Extra km fare
                </span>
                <span className="text-slate-700">
                  <strong className="font-extrabold text-slate-900">
                    ₹{cab.extraKmFare}/km
                  </strong>{" "}
                  after{" "}
                  <strong className="font-extrabold text-slate-900">
                    {distanceKm} kms
                  </strong>
                </span>
              </div>
            )}

            <div className="grid grid-cols-[135px_1fr] items-center gap-2">
              <span className="inline-flex items-center gap-2 font-semibold text-slate-600">
                <Fuel className="h-4 w-4 shrink-0 text-[#2563eb]" />
                Fuel Type
              </span>
              <span className="text-slate-700">
                <strong className="font-extrabold text-slate-900">
                  {cab.fuelType.split(" ")[0]}
                </strong>
                {cab.fuelType.includes(" ")
                  ? ` ${cab.fuelType.slice(cab.fuelType.indexOf(" ") + 1)}`
                  : ""}
              </span>
            </div>

            <div className="grid grid-cols-[135px_1fr] items-center gap-2">
              <span className="inline-flex items-center gap-2 font-semibold text-slate-600">
                <CalendarX2 className="h-4 w-4 shrink-0 text-[#2563eb]" />
                Cancellation
              </span>
              <span className="text-slate-700">
                <strong className="font-bold text-[#16a34a]">Free</strong>{" "}
                {cab.cancellationPolicy.replace(/^Free\s*/i, "")}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Right: Discount, Total Price, Taxes & Book Now CTA */}
      <div className="flex flex-col items-start border-t border-slate-100 pt-3 md:items-end md:border-t-0 md:pt-0">
        {pricingAvailable ? (
          <>
            {cab.discountPercent > 0 && (
              <span className="text-xs font-semibold text-[#dc2626]">
                {cab.discountPercent}% off
              </span>
            )}

            <div className="mt-0.5 flex items-baseline gap-2">
              {cab.originalFare > cab.discountedFare && (
                <span className="relative text-xs font-medium text-slate-400">
                  ₹ {cab.originalFare}
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 top-1/2 h-[1.5px] -rotate-12 bg-red-500"
                  />
                </span>
              )}
              <span className="text-2xl font-extrabold tracking-tight text-slate-900">
                ₹ {cab.discountedFare}
              </span>
            </div>

            <p className="mt-0.5 text-[11px] font-medium text-slate-600">
              + ₹{cab.taxesAndCharges} (Taxes &amp; Charges)
            </p>

            <button
              type="button"
              onClick={() => onBookNow(cab)}
              className="mt-3 rounded-full bg-gradient-to-r from-[#3898ff] to-[#1d7dfa] px-8 py-2 text-xs font-extrabold tracking-wide text-white uppercase shadow-[0_6px_16px_rgba(29,125,250,0.32)] transition hover:brightness-105 active:scale-[0.99]"
            >
              BOOK NOW
            </button>
          </>
        ) : (
          <div className="text-left md:text-right">
            {cab.pricePerKm > 0 ? (
              <>
                <p className="text-2xl font-extrabold tracking-tight text-slate-900">
                  ₹{cab.pricePerKm.toLocaleString("en-IN")}/km
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Per-kilometer rate
                </p>
              </>
            ) : (
              <p className="text-sm font-bold text-slate-700">
                Per-kilometer rate not configured
              </p>
            )}
            <button
              type="button"
              onClick={() => onBookNow(cab)}
              className="mt-3 rounded-full bg-gradient-to-r from-[#3898ff] to-[#1d7dfa] px-8 py-2 text-xs font-extrabold tracking-wide text-white uppercase shadow-[0_6px_16px_rgba(29,125,250,0.32)] transition hover:brightness-105 active:scale-[0.99]"
            >
              BOOK NOW
            </button>
          </div>
        )}
      </div>
    </article>
  );
}

function CarIllustration({ category }: { category: string }) {
  const isSedan = category.toLowerCase().includes("sedan");
  if (isSedan) {
    return (
      <svg viewBox="0 0 130 68" className="h-14 w-24">
        <path
          d="M12,43 L18,31 L34,17 C38,14 44,13 52,13 L78,13 C86,13 92,16 98,25 L114,30 C119,32 121,36 121,42 L121,46 C121,48 119,50 116,50 L15,50 C12,50 10,48 10,45 C10,44 11,43 12,43 Z"
          fill="#89aee0"
          stroke="#0f172a"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <path
          d="M37,20 L58,20 L58,31 L29,31 Z"
          fill="#1e293b"
          stroke="#0f172a"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path
          d="M64,20 L83,20 L93,31 L64,31 Z"
          fill="#1e293b"
          stroke="#0f172a"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <circle cx="34" cy="50" r="9.5" fill="#0f172a" />
        <circle cx="34" cy="50" r="4" fill="#e2e8f0" />
        <circle cx="96" cy="50" r="9.5" fill="#0f172a" />
        <circle cx="96" cy="50" r="4" fill="#e2e8f0" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 120 70" className="h-14 w-24">
      <path
        d="M16,44 L22,22 C24,16 30,14 38,14 L64,14 C72,14 78,18 85,27 L102,31 C107,32 109,36 109,42 L109,47 C109,49 107,51 104,51 L18,51 C15,51 13,49 13,46 C13,45 14,44 16,44 Z"
        fill="#89aee0"
        stroke="#0f172a"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path
        d="M27,22 L46,22 L46,33 L24,33 Z"
        fill="#1e293b"
        stroke="#0f172a"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M52,22 L66,22 L77,33 L52,33 Z"
        fill="#1e293b"
        stroke="#0f172a"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <circle cx="34" cy="51" r="10" fill="#0f172a" />
      <circle cx="34" cy="51" r="4.5" fill="#e2e8f0" />
      <circle cx="88" cy="51" r="10" fill="#0f172a" />
      <circle cx="88" cy="51" r="4.5" fill="#e2e8f0" />
    </svg>
  );
}