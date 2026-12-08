"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

interface AgentHeaderProps {
  agencyName?: string;
  walletBalance?: number;
  userName?: string;
  userRole?: string;
}

export default function AgentHeader({
  agencyName = "Brick Field",
  walletBalance = 0,
  userName = "john doe",
  userRole = "Travel Agent",
}: AgentHeaderProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const [logoutError, setLogoutError] = useState("");

  // Extract initials (e.g., "john doe" -> "JD")
  const initials = userName
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  const isDashboard =
    pathname === "/dashboard" || pathname === "/" || !pathname.includes("bookings");
  const isBookings = pathname.includes("/bookings");

  const handleLogout = async () => {
    setLogoutError("");
    try {
      const response = await fetch("/api/auth/session", { method: "DELETE" });
      if (!response.ok) {
        setLogoutError("Unable to sign out. Please try again.");
        return;
      }

      setMenuOpen(false);
      router.replace("/login");
      router.refresh();
    } catch {
      setLogoutError("Unable to reach the server. Please try again.");
    }
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-white border-b border-slate-200 px-4 sm:px-8">
      <div className="mx-auto flex h-[70px] max-w-7xl items-center justify-between gap-4">
        {/* Left Section: B2B CAB Logo + Agency Name */}
        <div className="flex items-center gap-4 sm:gap-5">
          <Link href="/dashboard" className="flex items-center gap-2 shrink-0">
            {/* Custom Slanted Bars Icon (Navy + Cyan for light background) */}
            <svg
              width="26"
              height="26"
              viewBox="0 0 32 32"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="shrink-0"
            >
              {/* Left Cyan Bar */}
              <path d="M8.5 7H14.5L10 21H4L8.5 7Z" fill="#0ea5e9" />
              {/* Right Bottom Cyan Bar */}
              <path d="M16.5 14H22.5L18 28H12L16.5 14Z" fill="#0ea5e9" />
              {/* Right Top Dark Navy Accent */}
              <path d="M19.5 4H25.5L23.2 11H17.2L19.5 4Z" fill="#1e3a8a" />
            </svg>

            <div className="text-[22px] tracking-tight leading-none flex items-center">
              <span className="font-extrabold text-[#1e3a8a]">B2B</span>
              <span className="font-normal text-[#0ea5e9] ml-0.5">CAB</span>
            </div>
          </Link>

          {/* Vertical Divider */}
          <div className="hidden sm:block h-7 w-[1px] bg-slate-200" />

          {/* Agency Pill / Badge */}
          <div className="hidden sm:flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#e0f7fa] text-[#00838f]">
              <svg
                className="h-5 w-5"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M3.75 21h16.5M4.5 3h15M5.25 3v18m13.5-18v18M9 6.75h1.5m-1.5 3h1.5m-1.5 3h1.5m3-6H15m-1.5 3H15m-1.5 3H15M9 21v-3.375c0-.621.504-1.125 1.125-1.125h3.75c.621 0 1.125.504 1.125 1.125V21"
                />
              </svg>
            </div>
            <span className="text-sm sm:text-[15px] font-bold text-[#111827]">
              {agencyName}
            </span>
          </div>
        </div>

        {/* Center Section: 24x7 Support */}
        <a
          href="tel:07971111865"
          className="hidden xl:flex items-center gap-3 group"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#ecfdf5] text-[#10b981] transition-transform group-hover:scale-105">
            <svg
              className="h-4 w-4"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M3 13.5v-1.5a9 9 0 0118 0v1.5m-18 0a2.25 2.25 0 002.25 2.25h.75a1.5 1.5 0 001.5-1.5v-3a1.5 1.5 0 00-1.5-1.5H4.5A1.5 1.5 0 003 11.25v2.25zm18 0a2.25 2.25 0 01-2.25 2.25h-.75a1.5 1.5 0 01-1.5-1.5v-3a1.5 1.5 0 011.5-1.5h1.5A1.5 1.5 0 0121 11.25v2.25zm-3.75 2.25v1.5a2.25 2.25 0 01-2.25 2.25h-2.25"
              />
            </svg>
          </div>
          <div className="leading-tight">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              24X7 SUPPORT
            </div>
            <div className="text-sm font-extrabold text-[#111827] group-hover:text-[#0ea5e9] transition-colors">
              079 7111 1865
            </div>
          </div>
        </a>

        {/* Right Section: Navigation Tabs, Wallet Pill & User Profile Dropdown */}
        <div className="flex items-center gap-4 sm:gap-6 h-full">
          {/* Navigation Links */}
          <nav className="hidden md:flex items-center gap-6 h-full">
            <Link
              href="/dashboard"
              className={`relative flex h-full items-center gap-2 text-sm font-semibold transition-colors ${
                isDashboard
                  ? "text-[#111827]"
                  : "text-slate-500 hover:text-slate-900"
              }`}
            >
              <svg
                className={`h-4 w-4 ${
                  isDashboard ? "text-[#00a8e8]" : "text-slate-400"
                }`}
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25V6zM3.75 15.75A2.25 2.25 0 016 13.5h2.25a2.25 2.25 0 012.25 2.25V18a2.25 2.25 0 01-2.25 2.25H6A2.25 2.25 0 013.75 18v-2.25zM13.5 6a2.25 2.25 0 012.25-2.25H18A2.25 2.25 0 0120.25 6v2.25A2.25 2.25 0 0118 10.5h-2.25a2.25 2.25 0 01-2.25-2.25V6zM13.5 15.75a2.25 2.25 0 012.25-2.25H18a2.25 2.25 0 012.25 2.25V18A2.25 2.25 0 0118 20.25h-2.25A2.25 2.25 0 0113.5 18v-2.25z"
                />
              </svg>
              <span>Dashboard</span>
              {isDashboard && (
                <span className="absolute bottom-0 left-0 right-0 h-[3px] rounded-t-full bg-[#00a8e8]" />
              )}
            </Link>

            <Link
              href="/bookings"
              className={`relative flex h-full items-center gap-2 text-sm font-semibold transition-colors ${
                isBookings
                  ? "text-[#111827]"
                  : "text-slate-500 hover:text-slate-900"
              }`}
            >
              <svg
                className={`h-4 w-4 ${
                  isBookings ? "text-[#00a8e8]" : "text-slate-400"
                }`}
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5m-9-6l1.5 1.5 3-3"
                />
              </svg>
              <span>Bookings</span>
              {isBookings && (
                <span className="absolute bottom-0 left-0 right-0 h-[3px] rounded-t-full bg-[#00a8e8]" />
              )}
            </Link>
          </nav>

          {/* Vertical Divider */}
          <div className="hidden md:block h-7 w-[1px] bg-slate-200" />

          {/* Wallet Pill */}
          <div className="flex items-center gap-2.5 rounded-full border border-slate-200 bg-white pl-1.5 pr-1.5 py-1 shadow-[0_1px_4px_rgba(15,23,42,0.03)]">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#00a8e8] text-white">
              <svg
                className="h-4 w-4"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M21 12a2.25 2.25 0 00-2.25-2.25H15a3 3 0 11-6 0H5.25A2.25 2.25 0 003 12m18 0v6a2.25 2.25 0 01-2.25 2.25H5.25A2.25 2.25 0 013 18v-6m18 0V9M3 12V9m18 0a2.25 2.25 0 00-2.25-2.25H5.25A2.25 2.25 0 003 9m18 0V6a2.25 2.25 0 00-2.25-2.25H5.25A2.25 2.25 0 003 6v3"
                />
              </svg>
            </div>
            <div className="leading-tight pr-1">
              <div className="text-[9px] font-bold uppercase tracking-wider text-slate-400">
                WALLET
              </div>
              <div className="text-xs sm:text-sm font-extrabold text-[#111827]">
                ₹{walletBalance.toLocaleString("en-IN")}
              </div>
            </div>
            <Link
              href="/wallet"
              title="Add Money to Wallet"
              className="flex h-7 w-7 items-center justify-center rounded-full bg-[#e0f2fe] text-[#00a8e8] hover:bg-[#00a8e8] hover:text-white transition-colors"
            >
              <svg
                className="h-4 w-4"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 4.5v15m7.5-7.5h-15"
                />
              </svg>
            </Link>
          </div>

          {/* User Profile Pill & Dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              className="flex items-center gap-2.5 rounded-full border border-slate-200 bg-white pl-1.5 pr-3 py-1 hover:bg-slate-50 transition-colors"
            >
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#f58216] text-xs font-extrabold text-white">
                {initials}
              </div>
              <div className="hidden sm:block text-left leading-tight">
                <div className="text-xs font-bold text-[#111827]">{userName}</div>
                <div className="text-[10px] font-medium text-slate-400">
                  {userRole}
                </div>
              </div>
              <svg
                className={`h-3.5 w-3.5 text-slate-400 transition-transform ${
                  menuOpen ? "rotate-180" : ""
                }`}
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M19.5 8.25l-7.5 7.5-7.5-7.5"
                />
              </svg>
            </button>

            {menuOpen && (
              <div className="absolute right-0 mt-2 w-48 rounded-xl border border-slate-100 bg-white py-1.5 shadow-lg">
                {logoutError && (
                  <p role="alert" className="px-4 py-2 text-xs text-rose-600">
                    {logoutError}
                  </p>
                )}
                <Link
                  href="/profile"
                  onClick={() => setMenuOpen(false)}
                  className="block px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  My Profile
                </Link>
                <Link
                  href="/wallet"
                  onClick={() => setMenuOpen(false)}
                  className="block px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Wallet &amp; Transactions
                </Link>
                <div className="my-1 border-t border-slate-100" />
                <button
                  type="button"
                  onClick={handleLogout}
                  className="block w-full px-4 py-2 text-left text-xs font-semibold text-rose-600 hover:bg-rose-50"
                >
                  Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}