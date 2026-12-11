"use client";

import React from "react";
import {
  CarFront,
  CheckCircle2,
  Fuel,
  MapPin,
  ShieldCheck,
  Users,
  Briefcase,
} from "lucide-react";

export interface SelectedReviewVehicle {
  id: string;
  name: string;
  modelsLabel: string;
  similarSuffix: string;
  subTitle: string;
  seats: number;
  luggage: number;
  isAc: boolean;
  image: string | null;
  rating: number;
  ratingsCount: number;
  pricePerKm: number;
}

interface ReviewCabSummaryCardProps {
  vehicle: SelectedReviewVehicle;
  distanceKm: number;
}

export default function ReviewCabSummaryCard({
  vehicle,
  distanceKm,
}: ReviewCabSummaryCardProps) {
  const extraKmRate = Number((vehicle.pricePerKm + 2).toFixed(1));

  return (
    <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs sm:p-6">
      <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3">
        <span className="text-xs font-extrabold tracking-wider text-slate-500 uppercase">
          Selected Vehicle
        </span>
        <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600">
          <ShieldCheck className="h-4 w-4" />
          Instant B2B Confirmation
        </span>
      </div>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <div className="flex h-24 w-32 shrink-0 items-center justify-center rounded-xl bg-[#eef4fc] p-3 text-[#1d7dfa]">
          {vehicle.image ? (
            <img
              src={vehicle.image}
              alt={vehicle.modelsLabel || vehicle.name}
              className="h-full w-full object-contain"
            />
          ) : (
            <CarFront className="h-10 w-10" />
          )}
        </div>

        <div className="flex-1 space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-lg font-extrabold text-slate-900">
              {vehicle.modelsLabel || vehicle.name}
            </h2>
            <span className="text-xs font-medium text-slate-500">
              {vehicle.similarSuffix}
            </span>
            <span className="rounded bg-[#22a06b] px-1.5 py-0.5 text-xs font-extrabold text-white">
              {vehicle.rating.toFixed(1)}/5
            </span>
            <span className="text-xs text-slate-400">
              ({vehicle.ratingsCount.toLocaleString("en-IN")} ratings)
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs font-semibold text-slate-600">
            <span>{vehicle.name}</span>
            <span>&bull;</span>
            <span className="inline-flex items-center gap-1">
              <Users className="h-3.5 w-3.5 text-slate-400" />
              {vehicle.seats} Seats
            </span>
            <span>&bull;</span>
            <span className="inline-flex items-center gap-1">
              <Briefcase className="h-3.5 w-3.5 text-slate-400" />
              {vehicle.luggage} Bags
            </span>
            <span>&bull;</span>
            <span>{vehicle.isAc ? "AC" : "Non-AC"}</span>
          </div>

          {vehicle.subTitle && (
            <p className="text-xs font-bold text-slate-800">
              {vehicle.subTitle}
            </p>
          )}
        </div>
      </div>

      {/* Included vs Extra Rules */}
      <div className="mt-5 grid grid-cols-1 gap-3 rounded-xl bg-slate-50/80 p-4 text-xs sm:grid-cols-2">
        <div className="flex items-start gap-2">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
          <div>
            <p className="font-bold text-slate-800">Included in base fare</p>
            <p className="mt-0.5 text-slate-500">
              {distanceKm} kms allowance, driver allowance &amp; fuel charges
            </p>
          </div>
        </div>

        <div className="flex items-start gap-2">
          <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#1d7dfa]" />
          <div>
            <p className="font-bold text-slate-800">Extra km &amp; cancellation</p>
            <p className="mt-0.5 text-slate-500">
              ₹{extraKmRate}/km after {distanceKm} kms &bull; Free cancellation
              till 1 hr prior
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}