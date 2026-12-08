"use client";

import React, { useState } from "react";
import {
  ArrowRight,
  RefreshCw,
  MapPin,
  Plane,
  ArrowLeftRight,
  Calendar,
  Clock,
  X,
  Plus,
  Send,
  ChevronDown,
} from "lucide-react";

type TripTab = "ONE_WAY" | "ROUND_TRIP" | "LOCAL" | "AIRPORT";
type AirportTripType = "DROP_TO_AIRPORT" | "PICKUP_FROM_AIRPORT";

interface HeroCabSearchProps {
  agentName?: string;
}

export default function HeroCabSearch({ agentName = "John" }: HeroCabSearchProps) {
  const [activeTab, setActiveTab] = useState<TripTab>("ONE_WAY");

  // Outstation (One Way / Round Trip) state
  const [fromCity, setFromCity] = useState("Mumbai, Maharashtra");
  const [toCity, setToCity] = useState("Bangalore, Karnataka");
  const [extraCities, setExtraCities] = useState<string[]>([]);
  const [pickupDate, setPickupDate] = useState("2026-12-09");
  const [pickupTime, setPickupTime] = useState("18:00");
  const [returnDate, setReturnDate] = useState("2026-12-10");

  // Local state
  const [localCity, setLocalCity] = useState("Mumbai, Maharashtra");

  // Airport state
  const [airportTripType, setAirportTripType] =
    useState<AirportTripType>("DROP_TO_AIRPORT");
  const [airportAddress, setAirportAddress] = useState("");
  const [airportName, setAirportName] = useState("");

  // Dynamic time-of-day greeting
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 17) return "Good afternoon";
    return "Good evening";
  };

  const formatDisplayDate = (isoDate: string) => {
    if (!isoDate) return "Select date";
    const date = new Date(`${isoDate}T00:00:00`);
    return date.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const formatDisplayTime = (time24: string) => {
    if (!time24) return "Select time";
    const [hStr, mStr] = time24.split(":");
    const hour = parseInt(hStr, 10);
    const ampm = hour >= 12 ? "PM" : "AM";
    const hour12 = hour % 12 || 12;
    return `${String(hour12).padStart(2, "0")}:${mStr} ${ampm}`;
  };

  const handleSwapCities = () => {
    setFromCity(toCity);
    setToCity(fromCity);
  };

  const handleAddCity = () => {
    setExtraCities((prev) => [...prev, ""]);
  };

  const handleUpdateExtraCity = (index: number, value: string) => {
    setExtraCities((prev) => prev.map((c, i) => (i === index ? value : c)));
  };

  const handleRemoveExtraCity = (index: number) => {
    setExtraCities((prev) => prev.filter((_, i) => i !== index));
  };

  const handleExploreCabs = (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      tripType: activeTab,
      fromCity,
      toCity,
      extraCities,
      localCity,
      airportTripType,
      airportAddress,
      airportName,
      pickupDate,
      pickupTime,
      returnDate: activeTab === "ROUND_TRIP" ? returnDate : undefined,
    };
    console.log("Searching cabs:", payload);
    // Navigate to search results page: router.push(...)
  };

  const tabs: { id: TripTab; label: string; icon: React.ReactNode }[] = [
    {
      id: "ONE_WAY",
      label: "One Way",
      icon: <ArrowRight className="h-4 w-4" />,
    },
    {
      id: "ROUND_TRIP",
      label: "Round Trip",
      icon: <RefreshCw className="h-4 w-4" />,
    },
    {
      id: "LOCAL",
      label: "Local",
      icon: <MapPin className="h-4 w-4" />,
    },
    {
      id: "AIRPORT",
      label: "Airport",
      icon: <Plane className="h-4 w-4" />,
    },
  ];

  return (
    <section className="relative w-full pb-12">
      {/* Dark Navy Hero Banner with Bottom Skyline Accent */}
      <div className="relative overflow-hidden rounded-b-3xl bg-gradient-to-b from-[#011c48] via-[#042b6b] to-[#083b8c] pt-9 pb-36">
        {/* Decorative warm city lights glow along bottom edges */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-amber-500/20 via-sky-400/10 to-transparent"
        />
        <SkylineEdgeDecor />

        <div className="relative z-10 mx-auto max-w-6xl px-4 text-center">
          <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
            {getGreeting()},{" "}
            <span className="text-[#f97316]">{agentName}</span>
          </h1>
        </div>
      </div>

      {/* Main Search Container Overlapping the Hero Banner */}
      <div className="relative z-20 mx-auto -mt-28 max-w-6xl px-4">
        {/* Folder-Style Tabs */}
        <div className="ml-2 flex flex-wrap items-end gap-1.5 sm:ml-4">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`group relative flex items-center gap-2 rounded-t-xl px-4 py-2.5 text-sm font-semibold transition-all sm:px-5 sm:py-3 ${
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

        {/* White Search Card */}
        <form
          onSubmit={handleExploreCabs}
          className="relative rounded-2xl bg-white p-5 pb-14 shadow-[0_14px_40px_rgba(7,38,84,0.12)] ring-1 ring-slate-200/80 sm:p-6 sm:pb-16"
        >
          {/* Subtle Grayscale Indian Monuments Watermark at Bottom of Card */}
          <CardSkylineWatermark />

          {/* ==================== TAB 1 & 2: ONE WAY / ROUND TRIP ==================== */}
          {(activeTab === "ONE_WAY" || activeTab === "ROUND_TRIP") && (
            <div className="relative z-10 space-y-4">
              {/* Row 1: FROM <-> TO */}
              <div className="relative grid grid-cols-1 gap-3 md:grid-cols-2 md:gap-6">
                {/* FROM Input */}
                <div className="group flex items-center justify-between rounded-xl border border-[#7dd3fc] bg-[#f8fafc]/60 px-3.5 py-2.5 transition focus-within:border-[#0284c7] focus-within:bg-white focus-within:ring-2 focus-within:ring-[#0284c7]/15">
                  <div className="flex min-w-0 flex-1 items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#bae6fd] bg-[#e0f2fe]/70 text-[#0284c7]">
                      <MapPin className="h-5 w-5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <label className="block text-[11px] font-bold tracking-wider text-slate-500 uppercase">
                        FROM
                      </label>
                      <input
                        type="text"
                        value={fromCity}
                        onChange={(e) => setFromCity(e.target.value)}
                        placeholder="Enter pickup city"
                        className="w-full truncate bg-transparent text-[15px] font-bold text-slate-900 placeholder:font-normal placeholder:text-slate-400 focus:outline-none"
                      />
                    </div>
                  </div>
                  {fromCity && (
                    <button
                      type="button"
                      onClick={() => setFromCity("")}
                      aria-label="Clear pickup city"
                      className="ml-2 rounded-full p-1 text-slate-400 hover:bg-slate-200/70 hover:text-slate-600"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>

                {/* Floating Swap Button */}
                <button
                  type="button"
                  onClick={handleSwapCities}
                  title="Swap cities"
                  className="mx-auto -my-1.5 z-20 flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-[#0284c7] shadow-md transition hover:scale-105 hover:border-[#0284c7] md:absolute md:top-1/2 md:left-1/2 md:my-0 md:-translate-x-1/2 md:-translate-y-1/2"
                >
                  <ArrowLeftRight className="h-4 w-4" />
                </button>

                {/* TO Input with + ADD CITY pill */}
                <div className="relative flex items-center justify-between rounded-xl border border-slate-200 bg-[#f8fafc]/60 px-3.5 py-2.5 transition focus-within:border-[#f97316] focus-within:bg-white focus-within:ring-2 focus-within:ring-[#f97316]/15">
                  <div className="flex min-w-0 flex-1 items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#fed7aa] bg-[#fff7ed] text-[#f97316]">
                      <MapPin className="h-5 w-5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <label className="block text-[11px] font-bold tracking-wider text-slate-500 uppercase">
                        TO
                      </label>
                      <input
                        type="text"
                        value={toCity}
                        onChange={(e) => setToCity(e.target.value)}
                        placeholder="Enter destination city"
                        className="w-full truncate bg-transparent text-[15px] font-bold text-slate-900 placeholder:font-normal placeholder:text-slate-400 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="ml-2 flex flex-col items-end gap-1">
                    <button
                      type="button"
                      onClick={handleAddCity}
                      className="inline-flex items-center gap-1 rounded-md border border-[#fed7aa] bg-[#fff7ed] px-2 py-0.5 text-[10px] font-bold tracking-wide text-[#ea580c] uppercase transition hover:bg-[#ffedd5]"
                    >
                      <Plus className="h-3 w-3" />
                      ADD CITY
                    </button>
                    {toCity && (
                      <button
                        type="button"
                        onClick={() => setToCity("")}
                        aria-label="Clear destination city"
                        className="rounded-full p-0.5 text-slate-400 hover:bg-slate-200/70 hover:text-slate-600"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Optional Multi-City Stops when "+ ADD CITY" is clicked */}
              {extraCities.length > 0 && (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {extraCities.map((city, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2"
                    >
                      <div className="flex min-w-0 flex-1 items-center gap-2.5">
                        <MapPin className="h-4 w-4 shrink-0 text-[#f97316]" />
                        <div className="min-w-0 flex-1">
                          <span className="block text-[10px] font-bold text-slate-500 uppercase">
                            STOP {idx + 1}
                          </span>
                          <input
                            type="text"
                            value={city}
                            onChange={(e) =>
                              handleUpdateExtraCity(idx, e.target.value)
                            }
                            placeholder="Enter stopover city"
                            className="w-full bg-transparent text-sm font-semibold text-slate-900 focus:outline-none"
                          />
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRemoveExtraCity(idx)}
                        className="ml-2 rounded-full p-1 text-slate-400 hover:bg-slate-200 hover:text-slate-700"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {/* Row 2: PICKUP DATE | PICKUP TIME | (RETURN DATE if Round Trip) */}
              <div
                className={`grid grid-cols-1 gap-3 ${
                  activeTab === "ROUND_TRIP" ? "md:grid-cols-3" : "md:grid-cols-2"
                }`}
              >
                {/* PICKUP DATE */}
                <DatePickerBox
                  label="PICKUP DATE"
                  value={pickupDate}
                  displayValue={formatDisplayDate(pickupDate)}
                  onChange={setPickupDate}
                  accent="sky"
                />

                {/* PICKUP TIME */}
                <TimePickerBox
                  label="PICKUP TIME"
                  value={pickupTime}
                  displayValue={formatDisplayTime(pickupTime)}
                  onChange={setPickupTime}
                />

                {/* RETURN DATE (Round Trip only) */}
                {activeTab === "ROUND_TRIP" && (
                  <DatePickerBox
                    label="RETURN DATE"
                    required
                    value={returnDate}
                    displayValue={formatDisplayDate(returnDate)}
                    onChange={setReturnDate}
                    accent="orange"
                  />
                )}
              </div>
            </div>
          )}

          {/* ==================== TAB 3: LOCAL ==================== */}
          {activeTab === "LOCAL" && (
            <div className="relative z-10 space-y-4">
              {/* Full-Width CITY Input */}
              <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-[#f8fafc]/60 px-3.5 py-2.5 transition focus-within:border-[#0284c7] focus-within:bg-white focus-within:ring-2 focus-within:ring-[#0284c7]/15">
                <div className="flex min-w-0 flex-1 items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#bae6fd] bg-[#e0f2fe]/70 text-[#0284c7]">
                    <MapPin className="h-5 w-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <label className="block text-[11px] font-bold tracking-wider text-slate-500 uppercase">
                      CITY
                    </label>
                    <input
                      type="text"
                      value={localCity}
                      onChange={(e) => setLocalCity(e.target.value)}
                      placeholder="Select city for local rental"
                      className="w-full truncate bg-transparent text-[15px] font-bold text-slate-900 placeholder:font-normal placeholder:text-slate-400 focus:outline-none"
                    />
                  </div>
                </div>
                {localCity && (
                  <button
                    type="button"
                    onClick={() => setLocalCity("")}
                    aria-label="Clear city"
                    className="ml-2 rounded-full p-1 text-slate-400 hover:bg-slate-200/70 hover:text-slate-600"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              {/* Row 2: PICK UP | PICK UP AT */}
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                <DatePickerBox
                  label="PICK UP"
                  value={pickupDate}
                  displayValue={formatDisplayDate(pickupDate)}
                  onChange={setPickupDate}
                  accent="sky"
                />
                <TimePickerBox
                  label="PICK UP AT"
                  value={pickupTime}
                  displayValue={formatDisplayTime(pickupTime)}
                  onChange={setPickupTime}
                />
              </div>
            </div>
          )}

          {/* ==================== TAB 4: AIRPORT ==================== */}
          {activeTab === "AIRPORT" && (
            <div className="relative z-10 space-y-4">
              {/* Row 1: TRIP * | PICKUP ADDRESS * | DROP AIRPORT * */}
              <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
                {/* TRIP Dropdown (3 cols) */}
                <div className="relative flex items-center rounded-xl border border-slate-200 bg-[#f8fafc]/60 px-3.5 py-2.5 transition focus-within:border-[#0284c7] focus-within:bg-white md:col-span-3">
                  <div className="flex min-w-0 flex-1 items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#bae6fd] bg-[#e0f2fe]/70 text-[#0284c7]">
                      <Send className="h-4 w-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <label className="block text-[11px] font-bold tracking-wider text-slate-500 uppercase">
                        TRIP <span className="text-red-500">*</span>
                      </label>
                      <div className="relative flex items-center">
                        <select
                          value={airportTripType}
                          onChange={(e) =>
                            setAirportTripType(
                              e.target.value as AirportTripType
                            )
                          }
                          className="w-full appearance-none bg-transparent pr-5 text-[15px] font-bold text-slate-900 focus:outline-none"
                        >
                          <option value="DROP_TO_AIRPORT">
                            Drop to Airport
                          </option>
                          <option value="PICKUP_FROM_AIRPORT">
                            Pickup from Airport
                          </option>
                        </select>
                        <ChevronDown className="pointer-events-none absolute right-0 h-4 w-4 text-slate-500" />
                      </div>
                    </div>
                  </div>
                </div>

                {/* PICKUP ADDRESS / DROP ADDRESS (5 cols) */}
                <div className="flex items-center rounded-xl border border-slate-200 bg-[#f8fafc]/60 px-3.5 py-2.5 transition focus-within:border-[#f97316] focus-within:bg-white md:col-span-5">
                  <div className="flex min-w-0 flex-1 items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#fed7aa] bg-[#fff7ed] text-[#f97316]">
                      <MapPin className="h-5 w-5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <label className="block text-[11px] font-bold tracking-wider text-slate-500 uppercase">
                        {airportTripType === "DROP_TO_AIRPORT"
                          ? "PICKUP ADDRESS"
                          : "DROP ADDRESS"}{" "}
                        <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        value={airportAddress}
                        onChange={(e) => setAirportAddress(e.target.value)}
                        placeholder="Start typing address"
                        className="w-full truncate bg-transparent text-[15px] font-semibold text-slate-900 placeholder:font-normal placeholder:text-slate-400 focus:outline-none"
                      />
                    </div>
                  </div>
                </div>

                {/* DROP AIRPORT / PICKUP AIRPORT (4 cols) */}
                <div className="flex items-center rounded-xl border border-slate-200 bg-[#f8fafc]/60 px-3.5 py-2.5 transition focus-within:border-[#0284c7] focus-within:bg-white md:col-span-4">
                  <div className="flex min-w-0 flex-1 items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#bae6fd] bg-[#e0f2fe]/70 text-[#0284c7]">
                      <Plane className="h-5 w-5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <label className="block text-[11px] font-bold tracking-wider text-slate-500 uppercase">
                        {airportTripType === "DROP_TO_AIRPORT"
                          ? "DROP AIRPORT"
                          : "PICKUP AIRPORT"}{" "}
                        <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        value={airportName}
                        onChange={(e) => setAirportName(e.target.value)}
                        placeholder="Search airport"
                        className="w-full truncate bg-transparent text-[15px] font-semibold text-slate-900 placeholder:font-normal placeholder:text-slate-400 focus:outline-none"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Row 2: PICK UP | PICK UP AT */}
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                <DatePickerBox
                  label="PICK UP"
                  value={pickupDate}
                  displayValue={formatDisplayDate(pickupDate)}
                  onChange={setPickupDate}
                  accent="sky"
                />
                <TimePickerBox
                  label="PICK UP AT"
                  value={pickupTime}
                  displayValue={formatDisplayTime(pickupTime)}
                  onChange={setPickupTime}
                />
              </div>
            </div>
          )}

          {/* Overlapping Bottom CTA Button */}
          <div className="absolute inset-x-0 -bottom-6 z-30 flex justify-center">
            <button
              type="submit"
              className="rounded-xl bg-[#f97316] px-11 py-3.5 text-sm font-extrabold tracking-wider text-white uppercase shadow-[0_10px_24px_rgba(249,115,22,0.42)] transition hover:bg-[#ea580c] active:scale-[0.99] sm:px-14 sm:text-base"
            >
              EXPLORE CABS
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}

/* ==================== REUSABLE DATE & TIME INPUT BOXES ==================== */

function DatePickerBox({
  label,
  value,
  displayValue,
  onChange,
  accent = "sky",
  required = false,
}: {
  label: string;
  value: string;
  displayValue: string;
  onChange: (val: string) => void;
  accent?: "sky" | "orange";
  required?: boolean;
}) {
  const iconStyles =
    accent === "orange"
      ? "border-[#fed7aa] bg-[#fff7ed] text-[#f97316]"
      : "border-[#bae6fd] bg-[#e0f2fe]/70 text-[#0284c7]";

  return (
    <label className="relative flex cursor-pointer items-center gap-3 rounded-xl border border-slate-200 bg-[#f8fafc]/60 px-3.5 py-2.5 transition hover:border-slate-300 focus-within:border-[#0284c7] focus-within:bg-white">
      <div
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${iconStyles}`}
      >
        <Calendar className="h-5 w-5" />
      </div>
      <div className="min-w-0 flex-1">
        <span className="block text-[11px] font-bold tracking-wider text-slate-500 uppercase">
          {label} {required && <span className="text-red-500">*</span>}
        </span>
        <span className="block text-[15px] font-bold text-slate-900">
          {displayValue}
        </span>
      </div>
      <input
        type="date"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
      />
    </label>
  );
}

function TimePickerBox({
  label,
  value,
  displayValue,
  onChange,
}: {
  label: string;
  value: string;
  displayValue: string;
  onChange: (val: string) => void;
}) {
  return (
    <label className="relative flex cursor-pointer items-center gap-3 rounded-xl border border-slate-200 bg-[#f8fafc]/60 px-3.5 py-2.5 transition hover:border-slate-300 focus-within:border-[#0284c7] focus-within:bg-white">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#bae6fd] bg-[#e0f2fe]/70 text-[#0284c7]">
        <Clock className="h-5 w-5" />
      </div>
      <div className="min-w-0 flex-1">
        <span className="block text-[11px] font-bold tracking-wider text-slate-500 uppercase">
          {label}
        </span>
        <span className="block text-[15px] font-bold text-slate-900">
          {displayValue}
        </span>
      </div>
      <input
        type="time"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
      />
    </label>
  );
}

/* ==================== SUBTLE SKYLINE DECORATIONS ==================== */

function CardSkylineWatermark() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 1200 70"
      preserveAspectRatio="none"
      className="pointer-events-none absolute inset-x-0 bottom-0 h-11 w-full rounded-b-2xl text-slate-200/75"
    >
      <path
        fill="currentColor"
        d="M0,70 L0,45 L25,45 L25,30 L35,20 L45,30 L45,45 L70,45 L70,25 L90,25 L90,45 L115,45 L115,35 C125,22 145,22 155,35 L155,45 L185,45 L185,18 L195,12 L205,18 L205,45 L240,45 L240,32 L275,32 L275,45 L310,45 L310,22 C325,10 345,10 360,22 L360,45 L395,45 L395,28 L420,28 L420,45 L455,45 L455,15 L465,8 L475,15 L475,45 L510,45 L510,30 C525,16 555,16 570,30 L570,45 L610,45 L610,24 L635,24 L635,45 L675,45 L675,20 L685,10 L695,20 L695,45 L735,45 L735,32 L770,32 L770,45 L805,45 L805,18 C820,8 845,8 860,18 L860,45 L900,45 L900,26 L925,26 L925,45 L960,45 L960,16 L970,8 L980,16 L980,45 L1020,45 L1020,30 L1055,30 L1055,45 L1090,45 L1090,22 C1105,12 1125,12 1140,22 L1140,45 L1175,45 L1175,28 L1200,28 L1200,70 Z"
      />
    </svg>
  );
}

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