import Link from "next/link";

export default function CtaBannerSection() {
  return (
    <section className="w-full bg-gradient-to-r from-[#0699d5] via-[#0c89bd] to-[#11739d] py-16 sm:py-20">
      <div className="mx-auto max-w-4xl px-4 sm:px-8 text-center">
        {/* Main Heading */}
        <h2 className="mb-3.5 text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-[42px]">
          Never Say &quot;Cab Not Available&quot;!
        </h2>

        {/* Italic Subtitle */}
        <p className="mx-auto mb-8 max-w-xl text-sm sm:text-base italic leading-relaxed text-white/90">
          More bookings, less hassle. With 15L+ routes and reliable supply,
          <br className="hidden sm:inline" /> book confidently every time.
        </p>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center justify-center gap-3.5">
          <Link
            href="/login"
            className="min-w-[116px] rounded-lg bg-white px-7 py-3 text-sm font-bold text-[#0c89bd] shadow-[0_8px_20px_rgba(0,0,0,0.12)] transition-all duration-200 hover:bg-slate-50"
          >
            Login
          </Link>
          <Link
            href="/register"
            className="min-w-[116px] rounded-lg border border-white/30 bg-white/5 px-7 py-3 text-sm font-bold text-white transition-all duration-200 hover:bg-white/15"
          >
            Register
          </Link>
        </div>
      </div>
    </section>
  );
}