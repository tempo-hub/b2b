"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";

export default function HeroSection() {
  const pickupDateInput = useRef<HTMLInputElement>(null);
  const pickupTimeInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const defaultPickup = new Date(Date.now() + 60 * 60 * 1000);
    if (pickupDateInput.current) {
      pickupDateInput.current.value = defaultPickup.toLocaleDateString("en-CA", {
        timeZone: "Asia/Kolkata",
      });
    }
    if (pickupTimeInput.current) {
      pickupTimeInput.current.value = defaultPickup.toLocaleTimeString(
        "en-GB",
        {
          timeZone: "Asia/Kolkata",
          hour: "2-digit",
          minute: "2-digit",
          hourCycle: "h23",
        },
      );
    }
  }, []);

  return (
    <section className="relative w-full min-h-[540px] lg:min-h-[600px] flex items-center overflow-hidden bg-[#1e293b]">
      {/* Background Scenic Image */}
      {/* Replace '/images/hero-bg.jpg' with your actual background image path in the public folder */}
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{
          backgroundImage: `url('/home/hero-bg-innova.jpg')`,
        }}
      />

      {/* Dark Gradient Overlay for Left Text Readability */}
      <div className="absolute inset-0 bg-gradient-to-r from-[#182230]/95 via-[#182230]/75 to-transparent" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#111926]/80 via-transparent to-[#182230]/40" />

      {/* Main Content Container */}
      <div className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-8 py-14 lg:py-20">
        <div className="max-w-2xl">
          {/* Top Trust Badge */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/15 mb-6">
            <svg
              className="w-4 h-4 text-[#f58216]"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 21a9.004 9.004 0 008.716-6.747M12 21a9.004 9.004 0 01-8.716-6.747M12 21c2.485 0 4.5-4.03 4.5-9S14.485 3 12 3m0 18c-2.485 0-4.5-4.03-4.5-9S9.515 3 12 3m0 0a8.997 8.997 0 017.843 4.582M12 3a8.997 8.997 0 00-7.843 4.582m15.686 0A11.953 11.953 0 0112 10.5c-2.998 0-5.74-1.1-7.843-2.918m15.686 0A8.959 8.959 0 0121 12c0 .778-.099 1.533-.284 2.253m0 0A17.919 17.919 0 0112 16.5c-3.162 0-6.133-.815-8.716-2.247m0 0A9.015 9.015 0 013 12c0-1.605.42-3.113 1.157-4.418"
              />
            </svg>
            <span className="text-[11px] sm:text-xs font-bold tracking-wider uppercase text-slate-100">
              TRUSTED BY 5,000+ AGENTS
            </span>
          </div>

          {/* Hero Main Heading */}
          <h1 className="text-4xl sm:text-5xl lg:text-[54px] font-extrabold leading-[1.12] tracking-tight mb-5">
            <span className="block text-white">
              Your <span className="text-[#18a4e0]">Bookings</span>
            </span>
            <span className="block text-white">Our Cab</span>
            <span className="block text-[#f58216]">Maximum Earnings</span>
          </h1>

          {/* Subtitle */}
          <p className="text-slate-200 text-sm sm:text-base lg:text-lg max-w-lg leading-relaxed mb-8 font-normal">
            Book Round-Trip, One-Way, Airport Transfers, and Local rentals
            across 2,000+ cities. Confirmed rides, GST invoices, best prices.
          </p>

          <div className="mb-8 grid max-w-lg grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="rounded-lg border border-white/20 bg-white/10 px-4 py-2.5 text-left backdrop-blur-md">
              <span className="mb-1 block text-xs font-semibold text-slate-200">
                Pickup date
              </span>
              <input
                ref={pickupDateInput}
                type="date"
                className="w-full bg-transparent text-sm font-semibold text-white focus:outline-none"
              />
            </label>
            <label className="rounded-lg border border-white/20 bg-white/10 px-4 py-2.5 text-left backdrop-blur-md">
              <span className="mb-1 block text-xs font-semibold text-slate-200">
                Pickup time
              </span>
              <input
                ref={pickupTimeInput}
                type="time"
                className="w-full bg-transparent text-sm font-semibold text-white focus:outline-none"
              />
            </label>
          </div>

          {/* CTA Buttons */}
          <div className="flex flex-wrap items-center gap-3.5 mb-12">
            <Link
              href="/login"
              className="bg-[#f58216] hover:bg-[#e0720b] text-white font-semibold text-sm sm:text-base px-8 py-3 rounded-lg transition-colors shadow-md"
            >
              Login
            </Link>
            <Link
              href="/register"
              className="bg-[#0ea5e9] hover:bg-[#0284c7] text-white font-semibold text-sm sm:text-base px-8 py-3 rounded-lg transition-colors shadow-md"
            >
              Register
            </Link>
          </div>

          {/* Bottom Stats Bar */}
          <div className="flex flex-wrap items-center gap-6 sm:gap-10 pt-2">
            {/* Stat 1 */}
            <div className="flex items-center gap-2.5">
              <svg
                className="w-6 h-6 text-[#0ea5e9] shrink-0"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M9 6.75V15m6-6v8.25m.503 3.498l4.875-2.437c.381-.19.622-.58.622-1.006V4.82c0-.836-.88-1.38-1.628-1.006l-3.869 1.934c-.317.159-.69.159-1.006 0L9.503 3.252a1.125 1.125 0 00-1.006 0L3.622 5.689C3.24 5.88 3 6.27 3 6.695V19.18c0 .836.88 1.38 1.628 1.006l3.869-1.934c.317-.159.69-.159 1.006 0l4.994 2.497c.317.158.69.158 1.006 0z"
                />
              </svg>
              <div className="flex items-center gap-2">
                <span className="text-2xl sm:text-3xl font-extrabold text-[#18a4e0]">
                  15L+
                </span>
                <span className="text-[11px] sm:text-xs font-medium text-slate-200 leading-tight">
                  Routes
                  <br />
                  Served
                </span>
              </div>
            </div>

            {/* Stat 2 */}
            <div className="flex items-center gap-2.5">
              <svg
                className="w-6 h-6 text-[#0ea5e9] shrink-0"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z"
                />
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z"
                />
              </svg>
              <div className="flex items-center gap-2">
                <span className="text-2xl sm:text-3xl font-extrabold text-[#18a4e0]">
                  99.7%
                </span>
                <span className="text-[11px] sm:text-xs font-medium text-slate-200 leading-tight">
                  Trips
                  <br />
                  Executed
                </span>
              </div>
            </div>

            {/* Stat 3 */}
            <div className="flex items-center gap-2.5">
              <svg
                className="w-6 h-6 text-[#0ea5e9] shrink-0"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M8.25 18.75a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h6m-9 0H3.375a1.125 1.125 0 01-1.125-1.125V14.25m17.25 4.5a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h1.125c.621 0 1.129-.504 1.09-1.124a17.902 17.902 0 00-3.213-9.193 2.056 2.056 0 00-1.58-.86H14.25M16.5 18.75h-2.25m0-11.177v-.958c0-.568-.422-1.048-.987-1.106a48.554 48.554 0 00-10.026 0 1.106 1.106 0 00-.987 1.106v7.635m12-6.677v6.677m0 4.5v-4.5m0 0h-12"
                />
              </svg>
              <div className="flex items-center gap-2">
                <span className="text-2xl sm:text-3xl font-extrabold text-[#18a4e0]">
                  100%
                </span>
                <span className="text-[11px] sm:text-xs font-medium text-slate-200 leading-tight">
                  Verified
                  <br />
                  Fleet
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      
    </section>
  );
}