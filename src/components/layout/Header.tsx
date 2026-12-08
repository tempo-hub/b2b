import Link from "next/link";

export default function Header() {
  return (
    <header className="w-full bg-[#111926] border-b border-slate-800 px-4 sm:px-8 py-3.5">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
        {/* Brand Logo */}
        <Link href="/" className="flex items-center gap-2.5 group">
          {/* Custom Geometric Slanted Bars Icon */}
          <svg
            width="28"
            height="28"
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

          {/* Logo Text */}
          <div className="text-2xl tracking-tight leading-none flex items-center">
            <span className="font-extrabold text-white">B2B</span>
            <span className="font-normal text-[#0ea5e9] ml-0.5">CAB</span>
          </div>
        </Link>

        {/* Center 24x7 Support Pill */}
        <div className="hidden md:flex items-center bg-[#232b38] border border-[#525b69] rounded-lg px-4 py-2 text-white text-sm sm:text-base font-semibold shadow-sm">
          <a
            href="tel:+9179XXXXXXXXX"
            className="flex items-center gap-2.5 hover:text-sky-400 transition-colors"
          >
            {/* Phone Icon */}
            <svg
              className="w-4 h-4 text-slate-300"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 002.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-.282.376-.769.542-1.21.38a12.035 12.035 0 01-7.143-7.143c-.162-.441.004-.928.38-1.21l1.293-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 00-1.091-.852H4.5A2.25 2.25 0 002.25 4.5v2.25z"
              />
            </svg>
            <span>24x7</span>
            <span className="h-4 w-[1px] bg-slate-500 mx-0.5" />
            <span className="tracking-wide">+91 79 XXX XXXX</span>
          </a>
        </div>

        {/* Right Auth Action Buttons */}
        <div className="flex items-center gap-3">
          <Link
            href="/login"
            className="bg-[#f58216] hover:bg-[#e0720b] text-white font-semibold text-sm sm:text-base px-5 py-2.5 rounded-lg transition-colors shadow-sm"
          >
            Login
          </Link>
          <Link
            href="/register"
            className="bg-[#00a8e8] hover:bg-[#0092ca] text-white font-semibold text-sm sm:text-base px-5 py-2.5 rounded-lg transition-colors shadow-sm"
          >
            Register
          </Link>
        </div>
      </div>
    </header>
  );
}