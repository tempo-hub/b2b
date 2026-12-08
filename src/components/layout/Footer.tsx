import Link from "next/link";

export default function Footer() {
  return (
    <footer className="w-full bg-[#095575] text-white pt-16 pb-10">
      <div className="mx-auto max-w-6xl px-4 sm:px-8">
        {/* Top 4-Column Grid */}
        <div className="grid grid-cols-1 gap-10 pb-14 sm:grid-cols-2 lg:grid-cols-12 lg:gap-8">
          {/* Column 1: Brand Logo & Tagline */}
          <div className="lg:col-span-4">
            <Link href="/" className="inline-flex items-center gap-2 mb-5">
              <svg
                width="24"
                height="24"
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
              <div className="text-xl tracking-tight leading-none flex items-center">
                <span className="font-extrabold text-white">B2B</span>
                <span className="font-normal text-[#18a4e0] ml-0.5">CAB</span>
              </div>
            </Link>

            <p className="max-w-xs text-sm leading-relaxed text-white/80">
              India&apos;s trusted B2B cab booking platform for travel agents.
            </p>
          </div>

          {/* Column 2: Quick Links */}
          <div className="lg:col-span-3">
            <h3 className="mb-4 text-xs font-bold uppercase tracking-wider text-white">
              QUICK LINKS
            </h3>
            <ul className="space-y-3 text-sm text-white/80">
              <li>
                <Link
                  href="#solutions"
                  className="transition-colors hover:text-white"
                >
                  Solutions
                </Link>
              </li>
              <li>
                <Link
                  href="#why-b2b-cab"
                  className="transition-colors hover:text-white"
                >
                  Why B2B CAB
                </Link>
              </li>
              <li>
                <Link
                  href="#about"
                  className="transition-colors hover:text-white"
                >
                  About
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Company */}
          <div className="lg:col-span-3">
            <h3 className="mb-4 text-xs font-bold uppercase tracking-wider text-white">
              COMPANY
            </h3>
            <ul className="space-y-3 text-sm text-white/80">
              <li>
                <Link
                  href="/about"
                  className="transition-colors hover:text-white"
                >
                  About Us
                </Link>
              </li>
              <li>
                <Link
                  href="/privacy"
                  className="transition-colors hover:text-white"
                >
                  Privacy
                </Link>
              </li>
              <li>
                <Link
                  href="/terms"
                  className="transition-colors hover:text-white"
                >
                  Terms
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Contact */}
          <div className="lg:col-span-2">
            <h3 className="mb-4 text-xs font-bold uppercase tracking-wider text-white">
              CONTACT
            </h3>
            <ul className="space-y-3 text-sm text-white/80">
              <li>
                <Link
                  href="/contact"
                  className="transition-colors hover:text-white"
                >
                  Contact Us
                </Link>
              </li>
              <li>
                <a
                  href="tel:+9179XXXXXXXXX"
                  className="inline-flex items-center gap-2 transition-colors hover:text-white"
                >
                  {/* Headset / Support Icon */}
                  <svg
                    className="h-4 w-4 text-white/80 shrink-0"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M3 13.5v-1.5a9 9 0 0118 0v1.5m-18 0a2.25 2.25 0 002.25 2.25h.75a1.5 1.5 0 001.5-1.5v-3a1.5 1.5 0 00-1.5-1.5H4.5A1.5 1.5 0 003 11.25v2.25zm18 0a2.25 2.25 0 01-2.25 2.25h-.75a1.5 1.5 0 01-1.5-1.5v-3a1.5 1.5 0 011.5-1.5h1.5A1.5 1.5 0 0121 11.25v2.25zm-3.75 2.25v1.5a2.25 2.25 0 01-2.25 2.25h-2.25"
                    />
                  </svg>
                  <span>+91 79XXXXXXXXX</span>
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Horizontal Divider & Bottom Copyright Bar */}
        <div className="flex flex-col items-center justify-between gap-3 border-t border-white/15 pt-7 text-xs text-white/75 sm:flex-row">
          <p>© B2B CAB</p>
          <p>Powered by GeoGo Info Tech Pvt Ltd</p>
        </div>
      </div>
    </footer>
  );
}