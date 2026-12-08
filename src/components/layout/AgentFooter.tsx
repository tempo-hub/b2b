import Link from "next/link";

export default function AgentFooter() {
  return (
    <footer className="w-full bg-[#061838] text-white pt-8 pb-6 border-t border-slate-800/80">
      <div className="mx-auto max-w-7xl px-4 sm:px-8">
        {/* Top Row: Brand Logo, Center Navigation Links, Right Support & Email */}
        <div className="flex flex-col items-start justify-between gap-6 pb-7 md:flex-row md:items-center">
          {/* Left: B2B CAB Logo */}
          <Link href="/dashboard" className="flex items-center gap-2.5 shrink-0">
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
              {/* Right Top White Accent */}
              <path d="M19.5 4H25.5L23.2 11H17.2L19.5 4Z" fill="#ffffff" />
            </svg>
            <div className="text-[22px] tracking-tight leading-none flex items-center">
              <span className="font-extrabold text-white">B2B</span>
              <span className="font-normal text-[#18a4e0] ml-0.5">CAB</span>
            </div>
          </Link>

          {/* Center: Horizontal Navigation Links */}
          <nav className="flex flex-wrap items-center gap-6 sm:gap-8 text-xs sm:text-sm font-medium text-slate-300">
            <Link href="/about" className="transition-colors hover:text-white">
              About Us
            </Link>
            <Link href="/contact" className="transition-colors hover:text-white">
              Contact Us
            </Link>
            <Link href="/privacy" className="transition-colors hover:text-white">
              Privacy Policy
            </Link>
            <Link href="/terms" className="transition-colors hover:text-white">
              Terms &amp; Conditions
            </Link>
          </nav>

          {/* Right: 24x7 Support Phone + Email */}
          <div className="flex flex-wrap items-center gap-6">
            {/* 24x7 Support Block */}
            <a href="tel:07971111865" className="flex items-center gap-3 group">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#0b2948] border border-[#143d66] text-[#2dd4bf]">
                <svg
                  className="h-4 w-4"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.9"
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
                <div className="text-sm sm:text-base font-extrabold text-white group-hover:text-[#18a4e0] transition-colors">
                  079 7111 1865
                </div>
              </div>
            </a>

            {/* Support Email */}
            <a
              href="mailto:info@savaari.com"
              className="inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-slate-300 transition-colors hover:text-white"
            >
              <svg
                className="h-4 w-4 text-slate-400 shrink-0"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25H4.5a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75"
                />
              </svg>
              <span>info@savaari.com</span>
            </a>
          </div>
        </div>

        {/* Bottom Copyright Row */}
        <div className="flex flex-col items-center justify-between gap-2 border-t border-slate-700/60 pt-5 text-xs text-slate-400 sm:flex-row">
          <p>© 2026 B2B CAB. All rights reserved.</p>
          <p>
            Powered by{" "}
            <span className="font-semibold text-slate-200">
              Savaari Car Rentals Pvt Ltd
            </span>
          </p>
        </div>
      </div>
    </footer>
  );
}