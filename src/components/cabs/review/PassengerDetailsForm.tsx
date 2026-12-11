"use client";

import React from "react";
import { MapPin, User, Phone, Mail, Users } from "lucide-react";

export interface PassengerFormValues {
  pickupAddress: string;
  dropAddress: string;
  passengerName: string;
  passengerPhone: string;
  passengerEmail: string;
  passengerCount: number;
}

interface PassengerDetailsFormProps {
  fromCity: string;
  toCity: string;
  maxSeats: number;
  values: PassengerFormValues;
  onChange: <K extends keyof PassengerFormValues>(
    field: K,
    value: PassengerFormValues[K],
  ) => void;
}

export default function PassengerDetailsForm({
  fromCity,
  toCity,
  maxSeats,
  values,
  onChange,
}: PassengerDetailsFormProps) {
  return (
    <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs sm:p-6">
      <div className="mb-4 border-b border-slate-100 pb-3">
        <h2 className="text-base font-extrabold text-slate-900">
          Pickup &amp; Passenger Details
        </h2>
        <p className="mt-0.5 text-xs text-slate-500">
          Driver details and trip updates will be sent to the traveller below.
        </p>
      </div>

      <div className="space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-bold text-slate-700">
              Exact pickup address in {fromCity}{" "}
              <span className="text-rose-500">*</span>
            </label>
            <div className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 focus-within:border-[#1d7dfa] focus-within:bg-white">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#0284c7]" />
              <input
                type="text"
                required
                value={values.pickupAddress}
                onChange={(e) => onChange("pickupAddress", e.target.value)}
                placeholder={`Hotel, station, or street in ${fromCity}`}
                className="w-full bg-transparent text-xs font-semibold text-slate-900 placeholder:font-normal placeholder:text-slate-400 focus:outline-none sm:text-sm"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold text-slate-700">
              Exact drop address in {toCity}{" "}
              <span className="text-rose-500">*</span>
            </label>
            <div className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 focus-within:border-[#f97316] focus-within:bg-white">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#f97316]" />
              <input
                type="text"
                required
                value={values.dropAddress}
                onChange={(e) => onChange("dropAddress", e.target.value)}
                placeholder={`Airport, landmark, or address in ${toCity}`}
                className="w-full bg-transparent text-xs font-semibold text-slate-900 placeholder:font-normal placeholder:text-slate-400 focus:outline-none sm:text-sm"
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label className="mb-1.5 block text-xs font-bold text-slate-700">
              Traveller name <span className="text-rose-500">*</span>
            </label>
            <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2.5 focus-within:border-[#1d7dfa] focus-within:bg-white">
              <User className="h-4 w-4 shrink-0 text-slate-400" />
              <input
                type="text"
                required
                value={values.passengerName}
                onChange={(e) => onChange("passengerName", e.target.value)}
                placeholder="Full name"
                className="w-full bg-transparent text-xs font-semibold text-slate-900 focus:outline-none sm:text-sm"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold text-slate-700">
              Traveller mobile <span className="text-rose-500">*</span>
            </label>
            <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2.5 focus-within:border-[#1d7dfa] focus-within:bg-white">
              <Phone className="h-4 w-4 shrink-0 text-slate-400" />
              <input
                type="tel"
                required
                value={values.passengerPhone}
                onChange={(e) => onChange("passengerPhone", e.target.value)}
                placeholder="+91 98765 43210"
                className="w-full bg-transparent text-xs font-semibold text-slate-900 focus:outline-none sm:text-sm"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold text-slate-700">
              Traveller email
            </label>
            <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2.5 focus-within:border-[#1d7dfa] focus-within:bg-white">
              <Mail className="h-4 w-4 shrink-0 text-slate-400" />
              <input
                type="email"
                value={values.passengerEmail}
                onChange={(e) => onChange("passengerEmail", e.target.value)}
                placeholder="guest@example.com"
                className="w-full bg-transparent text-xs font-semibold text-slate-900 focus:outline-none sm:text-sm"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold text-slate-700">
              Passengers <span className="text-rose-500">*</span>
            </label>
            <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2.5 focus-within:border-[#1d7dfa] focus-within:bg-white">
              <Users className="h-4 w-4 shrink-0 text-slate-400" />
              <select
                value={values.passengerCount}
                onChange={(e) =>
                  onChange("passengerCount", Number(e.target.value))
                }
                className="w-full bg-transparent text-xs font-semibold text-slate-900 focus:outline-none sm:text-sm"
              >
                {Array.from({ length: Math.max(1, maxSeats) }, (_, idx) => (
                  <option key={idx + 1} value={idx + 1}>
                    {idx + 1} {idx === 0 ? "Passenger" : "Passengers"}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}