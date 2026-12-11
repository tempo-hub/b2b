"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronDown, Plus, X } from "lucide-react";
import type { SearchCityOption, SearchRouteContext } from "@/types/cab-search";

function formatLocalDate(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function getNextDate(dateValue: string) {
  if (!dateValue) return "";
  const date = new Date(`${dateValue}T00:00:00`);
  date.setDate(date.getDate() + 1);
  return formatLocalDate(date);
}

interface CabTopSearchBarProps {
  route: SearchRouteContext;
  cities?: SearchCityOption[];
}

export default function CabTopSearchBar({
  route,
  cities = [],
}: CabTopSearchBarProps) {
  const router = useRouter();

  const [tripType, setTripType] = useState<SearchRouteContext["tripType"]>(
    route.tripType,
  );
  const [fromCity, setFromCity] = useState(route.fromCity);
  const [toCity, setToCity] = useState(route.toCity);
  const [stops, setStops] = useState<string[]>(route.stops ?? []);
  const [showStopsRow, setShowStopsRow] = useState(
    (route.stops?.length ?? 0) > 0,
  );
  const [pickupDate, setPickupDate] = useState(route.pickupDate || "");
  const [returnDate, setReturnDate] = useState(
    route.returnDate ||
      (route.tripType === "ROUND_TRIP" && route.pickupDate
        ? getNextDate(route.pickupDate)
        : ""),
  );
  const [pickupTime, setPickupTime] = useState(route.pickupTime || "10:00");
  const [returnTime, setReturnTime] = useState(
    route.returnTime || route.pickupTime || "10:00",
  );

  function activateRoundTrip() {
    setTripType("ROUND_TRIP");
    if (pickupDate && (!returnDate || returnDate < pickupDate)) {
      setReturnDate(getNextDate(pickupDate));
    }
  }

  function handleAddStop() {
    setShowStopsRow(true);
    setStops((prev) => [...prev, ""]);
  }

  function handleUpdateStop(index: number, value: string) {
    setStops((prev) => prev.map((s, i) => (i === index ? value : s)));
  }

  function handleRemoveStop(index: number) {
    setStops((prev) => {
      const next = prev.filter((_, i) => i !== index);
      if (next.length === 0) setShowStopsRow(false);
      return next;
    });
  }

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    const cleanFrom = fromCity.split(",")[0].trim();
    const cleanTo = toCity.split(",")[0].trim();
    if (!cleanFrom || !cleanTo) return;

    const params = new URLSearchParams({
      from: cleanFrom,
      to: cleanTo,
      tripType,
      date: pickupDate,
      time: pickupTime,
    });

    if (tripType === "ROUND_TRIP" && returnDate) {
      params.set("returnDate", returnDate);
      params.set("returnTime", returnTime);
    }

    const validStops = stops.map((s) => s.split(",")[0].trim()).filter(Boolean);
    if (validStops.length > 0) {
      params.set("stops", validStops.join(","));
    }

    router.push(`/cabs?${params.toString()}`);
  }

  return (
    <div className="sticky top-0 z-30 w-full bg-[#041936] py-3 shadow-md">
      <datalist id="cabs-top-city-list">
        {cities.map((c) => (
          <option key={c.id} value={c.name}>
            {c.name}, {c.state}
          </option>
        ))}
      </datalist>

      <form
        onSubmit={handleSearchSubmit}
        className="mx-auto max-w-7xl px-4 sm:px-8"
      >
        <div className="flex flex-col items-stretch gap-2 lg:flex-row lg:flex-wrap lg:items-center">
          {/* 1. TRIP TYPE */}
          <div className="relative flex min-w-[165px] flex-col justify-center rounded-md bg-[#122b4d] px-3.5 py-2 transition focus-within:ring-1 focus-within:ring-[#38bdf8]">
            <label
              htmlFor="top-trip-type"
              className="text-[10px] font-bold tracking-wider text-[#2699fb] uppercase"
            >
              TRIP TYPE
            </label>
            <div className="relative mt-0.5 flex items-center">
              <select
                id="top-trip-type"
                value={tripType}
                onChange={(e) => {
                  const nextType = e.target
                    .value as SearchRouteContext["tripType"];
                  if (nextType === "ROUND_TRIP") {
                    activateRoundTrip();
                  } else {
                    setTripType(nextType);
                  }
                }}
                className="w-full cursor-pointer appearance-none bg-transparent pr-5 text-sm font-semibold text-white focus:outline-none"
              >
                <option value="ONE_WAY" className="bg-[#041936] text-white">
                  Outstation One-way
                </option>
                <option value="ROUND_TRIP" className="bg-[#041936] text-white">
                  Outstation Round-trip
                </option>
                <option value="LOCAL" className="bg-[#041936] text-white">
                  Local Rental
                </option>
                <option value="AIRPORT" className="bg-[#041936] text-white">
                  Airport Transfer
                </option>
              </select>
              <ChevronDown className="pointer-events-none absolute right-0 h-4 w-4 text-white/80" />
            </div>
          </div>

          {/* 2. FROM */}
          <div className="flex min-w-[130px] flex-1 flex-col justify-center rounded-md bg-[#122b4d] px-3.5 py-2 transition focus-within:ring-1 focus-within:ring-[#38bdf8]">
            <label
              htmlFor="top-from-city"
              className="text-[10px] font-bold tracking-wider text-[#2699fb] uppercase"
            >
              FROM
            </label>
            <input
              id="top-from-city"
              type="text"
              list="cabs-top-city-list"
              value={fromCity}
              onChange={(e) => setFromCity(e.target.value)}
              placeholder="Pickup city"
              className="mt-0.5 w-full truncate bg-transparent text-sm font-semibold text-white placeholder:text-slate-400 focus:outline-none"
            />
          </div>

          {/* 3. + ADD STOPS with "new" badge */}
          <button
            type="button"
            onClick={handleAddStop}
            className="relative flex shrink-0 items-center justify-center gap-1 rounded-md bg-[#122b4d] px-4 py-3.5 text-xs font-extrabold tracking-wide text-[#2699fb] uppercase transition hover:bg-[#193863] lg:self-stretch"
          >
            <span className="absolute -top-2 right-1.5 rounded bg-white px-1.5 py-[1px] text-[10px] font-extrabold leading-tight tracking-normal text-[#9333ea] lowercase shadow-xs">
              new
            </span>
            <Plus className="h-3.5 w-3.5 stroke-[2.5]" />
            <span>ADD STOPS</span>
          </button>

          {/* 4. TO */}
          <div className="flex min-w-[130px] flex-1 flex-col justify-center rounded-md bg-[#122b4d] px-3.5 py-2 transition focus-within:ring-1 focus-within:ring-[#38bdf8]">
            <label
              htmlFor="top-to-city"
              className="text-[10px] font-bold tracking-wider text-[#2699fb] uppercase"
            >
              TO
            </label>
            <input
              id="top-to-city"
              type="text"
              list="cabs-top-city-list"
              value={toCity}
              onChange={(e) => setToCity(e.target.value)}
              placeholder="Drop city"
              className="mt-0.5 w-full truncate bg-transparent text-sm font-semibold text-white placeholder:text-slate-400 focus:outline-none"
            />
          </div>

          {/* 5. PICK - UP DATE */}
          <div className="flex min-w-[145px] flex-col justify-center rounded-md bg-[#122b4d] px-3.5 py-2 transition hover:bg-[#193863] focus-within:ring-1 focus-within:ring-[#38bdf8]">
            <label
              htmlFor="top-pickup-date"
              className="text-[10px] font-bold tracking-wider text-[#2699fb] uppercase"
            >
              PICK - UP DATE
            </label>
            <input
              id="top-pickup-date"
              type="date"
              value={pickupDate}
              required
              onChange={(e) => {
                const nextDate = e.target.value;
                setPickupDate(nextDate);
                if (
                  (tripType === "ROUND_TRIP" && !returnDate) ||
                  (returnDate && returnDate < nextDate)
                ) {
                  setReturnDate(getNextDate(nextDate));
                }
              }}
              className="mt-1 w-full cursor-pointer bg-transparent text-sm font-semibold text-white focus:outline-none [color-scheme:dark]"
            />
          </div>

          {/* 6. DROP DATE */}
          <div className="flex min-w-[180px] max-w-[220px] flex-col justify-center rounded-md bg-[#122b4d] px-3.5 py-2 transition hover:bg-[#193863] focus-within:ring-1 focus-within:ring-[#38bdf8]">
            <label
              htmlFor="top-drop-date"
              className="text-[10px] font-bold tracking-wider text-[#2699fb] uppercase"
            >
              DROP DATE
            </label>
            <input
              id="top-drop-date"
              type="date"
              value={returnDate}
              min={pickupDate}
              required={tripType === "ROUND_TRIP"}
              onChange={(e) => {
                setReturnDate(e.target.value);
                setTripType("ROUND_TRIP");
              }}
              className="mt-1 w-full cursor-pointer bg-transparent text-sm font-semibold text-white focus:outline-none [color-scheme:dark]"
            />
          </div>

          {/* 7. PICK-UP TIME */}
          <div className="flex min-w-[130px] flex-col justify-center rounded-md bg-[#122b4d] px-3.5 py-2 transition hover:bg-[#193863] focus-within:ring-1 focus-within:ring-[#38bdf8]">
            <label
              htmlFor="top-pickup-time"
              className="text-[10px] font-bold tracking-wider text-[#2699fb] uppercase"
            >
              PICK-UP TIME
            </label>
            <input
              id="top-pickup-time"
              type="time"
              value={pickupTime}
              onChange={(e) => setPickupTime(e.target.value)}
              required
              className="mt-1 w-full cursor-pointer bg-transparent text-sm font-semibold text-white focus:outline-none [color-scheme:dark]"
            />
          </div>

          {/* 8. DROP TIME */}
          <div className="flex min-w-[130px] flex-col justify-center rounded-md bg-[#122b4d] px-3.5 py-2 transition hover:bg-[#193863] focus-within:ring-1 focus-within:ring-[#38bdf8]">
            <label
              htmlFor="top-drop-time"
              className="text-[10px] font-bold tracking-wider text-[#2699fb] uppercase"
            >
              DROP TIME
            </label>
            <input
              id="top-drop-time"
              type="time"
              value={returnTime}
              onChange={(e) => {
                setReturnTime(e.target.value);
                activateRoundTrip();
              }}
              required={tripType === "ROUND_TRIP"}
              className="mt-1 w-full cursor-pointer bg-transparent text-sm font-semibold text-white focus:outline-none [color-scheme:dark]"
            />
          </div>

          {/* 9. SEARCH CTA BUTTON */}
          <button
            type="submit"
            className="shrink-0 rounded-full bg-gradient-to-r from-[#4facfe] to-[#1d7dfa] px-8 py-3 text-sm font-extrabold tracking-wider text-white uppercase shadow-[0_6px_18px_rgba(29,125,250,0.4)] transition hover:brightness-105 active:scale-[0.99]"
          >
            SEARCH
          </button>
        </div>

        {/* Expandable Stopover Cities Row when "+ ADD STOPS" is clicked */}
        {showStopsRow && stops.length > 0 && (
          <div className="mt-2.5 flex flex-wrap items-center gap-2 border-t border-white/10 pt-2.5">
            <span className="text-[11px] font-bold tracking-wider text-[#2699fb] uppercase">
              STOPS:
            </span>
            {stops.map((stop, idx) => (
              <div
                key={idx}
                className="flex items-center gap-1.5 rounded-md bg-[#122b4d] px-2.5 py-1.5 ring-1 ring-white/10"
              >
                <span className="text-[10px] font-bold text-slate-400">
                  #{idx + 1}
                </span>
                <input
                  type="text"
                  list="cabs-top-city-list"
                  value={stop}
                  onChange={(e) => handleUpdateStop(idx, e.target.value)}
                  placeholder="Enter stop city"
                  className="w-32 bg-transparent text-xs font-semibold text-white placeholder:text-slate-400 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => handleRemoveStop(idx)}
                  aria-label="Remove stop"
                  className="text-slate-400 hover:text-white"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </form>
    </div>
  );
}