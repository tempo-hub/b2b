const stats = [
  {
    value: "20+",
    label: "Years of Experience",
    icon: (
      <svg
        className="h-6 w-6 text-white"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5m-9-6l1.5 1.5 3-3"
        />
      </svg>
    ),
  },
  {
    value: "2,000+",
    label: "Cities Covered",
    icon: (
      <svg
        className="h-6 w-6 text-white"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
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
    ),
  },
  {
    value: "15L+",
    label: "Routes Served",
    icon: (
      <svg
        className="h-6 w-6 text-white"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M7.5 6.75h7.125a2.625 2.625 0 010 5.25H9.375a2.625 2.625 0 000 5.25H16.5"
        />
        <circle cx="5.5" cy="6.75" r="1.75" />
        <circle cx="18.5" cy="17.25" r="1.75" />
      </svg>
    ),
  },
  {
    value: "55+",
    label: "NPS Every Month",
    icon: (
      <svg
        className="h-6 w-6 text-white"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M11.48 3.499a.562.562 0 011.04 0l2.125 5.111a.563.563 0 00.475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 00-.182.557l1.285 5.385a.562.562 0 01-.84.61l-4.725-2.885a.563.563 0 00-.586 0L6.982 20.54a.562.562 0 01-.84-.61l1.285-5.386a.562.562 0 00-.182-.557l-4.204-3.602a.563.563 0 01.321-.988l5.518-.442a.563.563 0 00.475-.345L11.48 3.5z"
        />
      </svg>
    ),
  },
];

export default function AboutSection() {
  return (
    <section className="w-full bg-white py-20 lg:py-24 border-t border-slate-100">
      <div className="mx-auto max-w-6xl px-4 sm:px-8">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Left Column: About Copy */}
          <div className="lg:col-span-6">
            <p className="mb-3 text-xs font-bold uppercase tracking-widest text-[#0ea5e9]">
              ABOUT B2B CAB
            </p>
            <h2 className="mb-6 text-3xl font-extrabold leading-[1.18] tracking-tight text-[#1e293b] sm:text-4xl lg:text-[40px]">
              India&apos;s Most Trusted Cab Partner for Travel Agents
            </h2>

            <div className="space-y-4 text-sm sm:text-[15px] leading-relaxed text-[#4b5563]">
              <p>
                With 20+ years of experience, B2B CAB helps travel agents book
                reliable cabs across India with ease. Our fully verified fleet
                ensures smooth trips, minimal cancellations, and consistent
                service quality — so you can deliver a better experience to your
                customers.
              </p>
              <p>
                All drivers and vehicles are fully audited, documented, and
                regularly verified for complete peace of mind. We cover 2,000+
                cities and 15L+ routes across metros, towns, and remote regions —
                giving you unmatched reach across India.
              </p>
              <p>
                We also offer airport transfers across 130+ airports and local
                rentals in 200+ cities, making us your one-stop solution for all
                travel needs.
              </p>
            </div>
          </div>

          {/* Right Column: Stacked Stat Cards with Cyan Left Accent */}
          <div className="lg:col-span-6 flex flex-col gap-4">
            {stats.map((stat) => (
              <div
                key={stat.label}
                className="flex items-center gap-5 rounded-2xl border-l-[3px] border-l-[#0ea5e9] bg-[#f8fafc] px-6 py-5 shadow-[0_2px_10px_rgba(15,23,42,0.03)] transition-transform duration-200 hover:translate-x-1"
              >
                {/* Solid Cyan Rounded-Square Icon Box */}
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#0095d9] shadow-sm">
                  {stat.icon}
                </div>

                {/* Metric Value & Label */}
                <div>
                  <div className="text-2xl sm:text-[26px] font-extrabold leading-tight text-[#111827]">
                    {stat.value}
                  </div>
                  <div className="mt-0.5 text-xs sm:text-sm font-medium text-[#6b7280]">
                    {stat.label}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}