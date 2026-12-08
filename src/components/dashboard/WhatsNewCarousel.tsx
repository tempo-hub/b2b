"use client";

import React, { useRef, useState, useEffect } from "react";
import Link from "next/link";
import {
  Megaphone,
  ArrowRight,
  ArrowLeft,
  Clock,
  Share2,
  Check,
  MapPin,
} from "lucide-react";

interface FeatureCard {
  id: string;
  status: "LIVE" | "COMING SOON";
  title: string;
  description: string;
  footnote?: string;
  cardBg: string;
  borderColor: string;
  titleColor: string;
  descColor: string;
  ringColor: string;
  illustration: React.ReactNode;
}

export default function WhatsNewCarousel() {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  const checkScrollButtons = () => {
    const el = scrollRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  };

  useEffect(() => {
    checkScrollButtons();
    window.addEventListener("resize", checkScrollButtons);
    return () => window.removeEventListener("resize", checkScrollButtons);
  }, []);

  const handleScroll = (direction: "left" | "right") => {
    const el = scrollRef.current;
    if (!el) return;
    const distance = direction === "left" ? -340 : 340;
    el.scrollBy({ left: distance, behavior: "smooth" });
  };

  const cards: FeatureCard[] = [
    {
      id: "zero-driver-pay",
      status: "LIVE",
      title: "Pay ₹0 to the\ndriver",
      description:
        "Pay from your wallet before the trip starts. Your customer pays nothing.",
      footnote: "*T&C apply",
      cardBg: "bg-gradient-to-br from-[#f3efff] via-[#ece5ff] to-[#e4daff]",
      borderColor: "border-[#dfd4ff]",
      titleColor: "text-[#311b7b]",
      descColor: "text-[#4f3a8f]",
      ringColor: "border-white/50",
      illustration: <WalletPayIllustration />,
    },
    {
      id: "quote-in-click",
      status: "LIVE",
      title: "Quote in a\nclick",
      description: "A PDF with your logo and your prices",
      cardBg: "bg-gradient-to-br from-[#fff1f2] via-[#ffe4e6] to-[#ffd8dc]",
      borderColor: "border-[#fecdd3]",
      titleColor: "text-[#7f1d2e]",
      descColor: "text-[#9f2d40]",
      ringColor: "border-white/55",
      illustration: <QuotePdfIllustration />,
    },
    {
      id: "up-to-5-cabs",
      status: "LIVE",
      title: "Up to 5 cabs",
      description: "One booking for the whole group",
      cardBg: "bg-gradient-to-br from-[#eef2ff] via-[#e2e8ff] to-[#d6dfff]",
      borderColor: "border-[#cbd5ff]",
      titleColor: "text-[#1e296b]",
      descColor: "text-[#39468c]",
      ringColor: "border-white/55",
      illustration: <MultiCabIllustration />,
    },
    {
      id: "track-live",
      status: "LIVE",
      title: "Track live",
      description: "The driver, the car and where they are",
      cardBg: "bg-gradient-to-br from-[#ecfdf8] via-[#d7f7ee] to-[#c4f0e4]",
      borderColor: "border-[#b2e8d9]",
      titleColor: "text-[#0f4c45]",
      descColor: "text-[#22685f]",
      ringColor: "border-white/55",
      illustration: <LiveMapIllustration />,
    },
    {
      id: "book-at-your-price",
      status: "COMING SOON",
      title: "Book at your\nprice",
      description: "Up to 20% below listed fare",
      footnote: "*We review the request before confirming your booking",
      cardBg: "bg-gradient-to-br from-[#fff7ed] via-[#ffedd5] to-[#ffe2c2]",
      borderColor: "border-[#fed7aa]",
      titleColor: "text-[#7c2d12]",
      descColor: "text-[#9a3412]",
      ringColor: "border-white/55",
      illustration: <CustomPriceIllustration />,
    },
  ];

  return (
    <section className="mx-auto w-full max-w-6xl px-4 py-6">
      {/* Header Row */}
      <div className="mb-4 flex items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#fff7ed] text-[#f97316]">
            <Megaphone className="h-4 w-4 -rotate-12" />
          </span>
          <h2 className="text-lg font-bold tracking-tight text-slate-900 sm:text-xl">
            What&apos;s new on B2B Cab
          </h2>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/dashboard/updates"
            className="inline-flex items-center gap-1 text-sm font-semibold text-[#0284c7] transition hover:text-[#0369a1]"
          >
            <span>View all</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => handleScroll("left")}
              disabled={!canScrollLeft}
              aria-label="Scroll left"
              className={`flex h-8 w-8 items-center justify-center rounded-full border transition ${
                canScrollLeft
                  ? "border-slate-200 bg-white text-slate-700 shadow-xs hover:border-slate-300 hover:bg-slate-50"
                  : "cursor-not-allowed border-slate-200/70 bg-slate-100/80 text-slate-300"
              }`}
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => handleScroll("right")}
              disabled={!canScrollRight}
              aria-label="Scroll right"
              className={`flex h-8 w-8 items-center justify-center rounded-full border transition ${
                canScrollRight
                  ? "border-slate-200 bg-white text-slate-700 shadow-xs hover:border-slate-300 hover:bg-slate-50"
                  : "cursor-not-allowed border-slate-200/70 bg-slate-100/80 text-slate-300"
              }`}
            >
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Horizontal Cards Strip */}
      <div
        ref={scrollRef}
        onScroll={checkScrollButtons}
        className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {cards.map((card) => (
          <article
            key={card.id}
            className={`relative flex min-h-[188px] w-[285px] shrink-0 snap-start overflow-hidden rounded-2xl border p-4 shadow-[0_2px_10px_rgba(15,23,42,0.03)] transition hover:-translate-y-0.5 hover:shadow-md sm:w-[300px] ${card.cardBg} ${card.borderColor}`}
          >
            {/* Subtle Concentric Circle Background Accent */}
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute -top-10 right-6 h-52 w-52 rounded-full border-[18px] ${card.ringColor}`}
            />

            {/* Left Copy Column */}
            <div className="relative z-10 flex max-w-[58%] flex-col justify-between">
              <div>
                {/* Status Badge */}
                {card.status === "LIVE" ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-white px-2.5 py-0.5 text-[10px] font-extrabold tracking-wider text-emerald-700 uppercase shadow-2xs">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                    LIVE
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-full border border-amber-300 bg-white px-2.5 py-0.5 text-[10px] font-extrabold tracking-wider text-amber-700 uppercase shadow-2xs">
                    <Clock className="h-2.5 w-2.5" />
                    COMING SOON
                  </span>
                )}

                {/* Card Headline */}
                <h3
                  className={`mt-2.5 whitespace-pre-line text-[18px] leading-[1.2] font-extrabold tracking-tight ${card.titleColor}`}
                >
                  {card.title}
                </h3>

                {/* Card Description */}
                <p
                  className={`mt-2 text-xs leading-relaxed font-medium ${card.descColor}`}
                >
                  {card.description}
                </p>
              </div>

              {/* Optional Footnote */}
              {card.footnote && (
                <p className="mt-2 text-[10px] font-medium text-slate-500/90">
                  {card.footnote}
                </p>
              )}
            </div>

            {/* Right Visual / Illustration */}
            <div className="pointer-events-none relative z-10 flex flex-1 items-end justify-end">
              {card.illustration}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

/* ==================== CARD ILLUSTRATIONS ==================== */

function WalletPayIllustration() {
  return (
    <div className="relative -mr-2 -mb-4 flex h-36 w-28 items-end justify-end">
      {/* Blue Wallet Card */}
      <div className="absolute top-5 left-0 z-10 h-7 w-11 -rotate-12 rounded-md bg-gradient-to-r from-[#0284c7] to-[#38bdf8] p-1 shadow-sm">
        <div className="h-1.5 w-3 rounded-xs bg-amber-300" />
        <div className="mt-1.5 h-1 w-6 rounded-full bg-white/70" />
      </div>

      {/* Stylized Avatar */}
      <svg viewBox="0 0 110 130" className="h-32 w-24 overflow-visible">
        {/* Hair & Head */}
        <circle cx="58" cy="34" r="16" fill="#fed7aa" />
        <path
          d="M42,32 C41,16 74,14 75,32 C72,24 47,23 42,32 Z"
          fill="#1e293b"
        />
        <circle cx="53" cy="34" r="1.5" fill="#1e293b" />
        <circle cx="64" cy="34" r="1.5" fill="#1e293b" />
        <path
          d="M54,40 Q58,44 63,40"
          stroke="#9a3412"
          strokeWidth="1.8"
          fill="none"
          strokeLinecap="round"
        />
        {/* Orange T-Shirt Torso */}
        <path
          d="M32,96 C34,64 44,54 58,54 C72,54 82,64 84,96 Z"
          fill="#f97316"
        />
        {/* Extended Arm holding Card */}
        <path
          d="M38,66 L18,54 L24,46 L44,58 Z"
          fill="#fed7aa"
        />
      </svg>

      {/* Smartphone with Green Check */}
      <div className="absolute right-1 bottom-3 z-20 flex h-14 w-9 flex-col items-center justify-center rounded-lg border-2 border-slate-800 bg-white shadow-md">
        <div className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-500 text-white">
          <Check className="h-3 w-3 stroke-[3]" />
        </div>
        <div className="mt-1.5 h-1 w-4 rounded-full bg-slate-200" />
      </div>
    </div>
  );
}

function QuotePdfIllustration() {
  return (
    <div className="relative -mr-1 my-auto flex h-32 w-28 items-center justify-center">
      {/* Back Tilted Sheet */}
      <div className="absolute h-28 w-20 -rotate-6 rounded-xl border border-slate-200/80 bg-[#dbeafe]/80 shadow-xs" />

      {/* Front PDF Sheet */}
      <div className="relative flex h-28 w-21 rotate-3 flex-col justify-between rounded-xl border border-slate-100 bg-white p-2.5 shadow-md">
        {/* Paperclip */}
        <div className="absolute -top-2 right-3 h-5 w-2.5 rounded-full border-2 border-slate-400" />

        {/* Header Lines */}
        <div className="space-y-1.5">
          <div className="h-2.5 w-6 rounded-sm bg-[#0284c7]" />
          <div className="h-1.5 w-12 rounded-full bg-slate-200" />
          <div className="h-1.5 w-9 rounded-full bg-slate-200" />
        </div>

        {/* Cab Quote Rows */}
        <div className="space-y-1.5">
          <div className="flex items-center gap-1 rounded-md border border-slate-100 bg-slate-50 px-1.5 py-1">
            <span className="h-2 w-3.5 rounded-xs bg-[#0284c7]" />
            <span className="h-1 w-6 rounded-full bg-slate-300" />
          </div>
          <div className="flex items-center gap-1 rounded-md border border-slate-100 bg-slate-50 px-1.5 py-1">
            <span className="h-2 w-3.5 rounded-xs bg-[#2563eb]" />
            <span className="h-1 w-5 rounded-full bg-slate-300" />
          </div>
        </div>
      </div>

      {/* Floating Orange Share Circle */}
      <div className="absolute top-1/2 -left-1 z-20 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-[#f97316] text-white shadow-md">
        <Share2 className="h-3.5 w-3.5" />
      </div>
    </div>
  );
}

function MultiCabIllustration() {
  return (
    <div className="relative -mr-2 -mb-2 flex h-32 w-32 flex-col justify-end">
      {/* Top White Sedan */}
      <svg
        viewBox="0 0 140 44"
        className="-mb-3 ml-3 w-28 drop-shadow-xs"
      >
        <path
          d="M14,28 L26,12 C30,8 38,7 48,7 L84,7 C94,7 102,10 110,18 L128,22 C133,23 135,27 134,32 L10,32 C9,29 11,28 14,28 Z"
          fill="#ffffff"
          stroke="#cbd5e1"
          strokeWidth="1.5"
        />
        <path
          d="M32,18 L42,10 L78,10 L92,18 Z"
          fill="#334155"
        />
        <circle cx="34" cy="32" r="8" fill="#1e293b" />
        <circle cx="34" cy="32" r="3.5" fill="#cbd5e1" />
        <circle cx="106" cy="32" r="8" fill="#1e293b" />
        <circle cx="106" cy="32" r="3.5" fill="#cbd5e1" />
      </svg>

      {/* Middle Sky-Blue Sedan */}
      <svg
        viewBox="0 0 140 44"
        className="relative z-10 -mb-3 ml-1 w-30 drop-shadow-xs"
      >
        <path
          d="M14,28 L26,12 C30,8 38,7 48,7 L84,7 C94,7 102,10 110,18 L128,22 C133,23 135,27 134,32 L10,32 C9,29 11,28 14,28 Z"
          fill="#0ea5e9"
        />
        <path
          d="M32,18 L42,10 L78,10 L92,18 Z"
          fill="#0f172a"
        />
        <circle cx="34" cy="32" r="8" fill="#1e293b" />
        <circle cx="34" cy="32" r="3.5" fill="#e2e8f0" />
        <circle cx="106" cy="32" r="8" fill="#1e293b" />
        <circle cx="106" cy="32" r="3.5" fill="#e2e8f0" />
      </svg>

      {/* Bottom Orange Sedan */}
      <svg
        viewBox="0 0 140 46"
        className="relative z-20 w-32 drop-shadow-sm"
      >
        <path
          d="M14,28 L26,12 C30,8 38,7 48,7 L84,7 C94,7 102,10 110,18 L128,22 C133,23 135,27 134,32 L10,32 C9,29 11,28 14,28 Z"
          fill="#f97316"
        />
        <path
          d="M32,18 L42,10 L78,10 L92,18 Z"
          fill="#1e293b"
        />
        <circle cx="34" cy="32" r="8.5" fill="#0f172a" />
        <circle cx="34" cy="32" r="4" fill="#cbd5e1" />
        <circle cx="106" cy="32" r="8.5" fill="#0f172a" />
        <circle cx="106" cy="32" r="4" fill="#cbd5e1" />
      </svg>
    </div>
  );
}

function LiveMapIllustration() {
  return (
    <div className="relative my-auto h-32 w-28 overflow-hidden rounded-2xl border-2 border-white bg-[#e2e8f0] shadow-md">
      {/* Map Blocks & Park */}
      <svg viewBox="0 0 120 130" className="h-full w-full">
        <rect width="120" height="130" fill="#e5e7eb" />
        {/* Green Park Area */}
        <path d="M10,30 Q45,25 55,55 Q35,85 10,75 Z" fill="#bbf7d0" />
        <circle cx="32" cy="52" r="7" fill="#86efac" />
        {/* White Map Roads */}
        <path
          d="M0,25 L120,45 M25,0 L45,130 M75,0 L65,130 M0,95 L120,80"
          stroke="#ffffff"
          strokeWidth="6"
          fill="none"
        />
        {/* Purple Active Route Line */}
        <path
          d="M35,105 Q55,75 88,48"
          stroke="#7c3aed"
          strokeWidth="3.5"
          strokeDasharray="4 3"
          fill="none"
        />
        {/* Top-Down White Car */}
        <g transform="translate(46, 76) rotate(-38)">
          <rect
            x="-10"
            y="-5"
            width="20"
            height="10"
            rx="3"
            fill="#ffffff"
            stroke="#334155"
            strokeWidth="1.2"
          />
          <rect x="-4" y="-3.5" width="8" height="7" rx="1" fill="#94a3b8" />
        </g>
      </svg>

      {/* "4 min" Pill */}
      <div className="absolute top-2 left-2 flex items-center gap-1 rounded-full bg-white/95 px-1.5 py-0.5 text-[9px] font-bold text-slate-800 shadow-xs">
        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
        4 min
      </div>

      {/* Destination Purple Pin */}
      <div className="absolute top-5 right-3 flex h-6 w-6 items-center justify-center rounded-full bg-[#7c3aed] text-white shadow-sm">
        <MapPin className="h-3.5 w-3.5" />
      </div>
    </div>
  );
}

function CustomPriceIllustration() {
  return (
    <div className="relative my-auto flex h-28 w-24 items-center justify-center">
      <div className="flex h-20 w-20 flex-col items-center justify-center rounded-2xl border border-amber-200 bg-white/90 shadow-sm">
        <span className="text-xl font-black text-[#f97316]">-20%</span>
        <span className="mt-0.5 text-[9px] font-bold tracking-wide text-slate-500 uppercase">
          YOUR FARE
        </span>
      </div>
    </div>
  );
}