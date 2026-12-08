import Link from "next/link";

const solutions = [
  {
    title: "MICE Support",
    description:
      "Seamless cab management for events, group travel, and large bookings. Handle multiple vehicles and schedules with ease.",
    features: [
      "Bulk cab bookings",
      "Real-time coordination",
      "Dedicated support for events",
    ],
    href: "/solutions/mice",
    icon: (
      <svg
        className="h-6 w-6 text-[#0095d9]"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z"
        />
      </svg>
    ),
  },
  {
    title: "Cab-Only Packages",
    description:
      "Offer ready-to-sell cab packages for popular routes and trips. Ideal for agents looking to scale quickly.",
    features: [
      "Fixed route pricing",
      "Multi-day & intercity trips",
      "Easy booking & management",
    ],
    href: "/solutions/packages",
    icon: (
      <svg
        className="h-6 w-6 text-[#0095d9]"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M21 7.5l-9-5.25L3 7.5m18 0l-9 5.25m9-5.25v9l-9 5.25M3 7.5l9 5.25M3 7.5v9l9 5.25m0-9v9"
        />
      </svg>
    ),
  },
  {
    title: "White-Label Solutions",
    description:
      "Run cab bookings under your own brand with a fully managed backend. Build trust while we handle operations.",
    features: [
      "Your branding, our platform",
      "Seamless booking experience",
      "Reliable backend support",
    ],
    href: "/solutions/white-label",
    icon: (
      <svg
        className="h-6 w-6 text-[#0095d9]"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M9.568 3H5.25A2.25 2.25 0 003 5.25v4.318c0 .597.237 1.17.659 1.591l9.581 9.581c.699.699 1.78.872 2.607.33a18.095 18.095 0 005.223-5.223c.542-.827.369-1.908-.33-2.607L11.16 3.659A2.25 2.25 0 009.568 3z"
        />
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M6 7.5h.008v.008H6V7.5z"
        />
      </svg>
    ),
  },
];

export default function SolutionsSection() {
  return (
    <section className="w-full bg-white py-20 lg:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-8">
        {/* Section Heading */}
        <div className="mx-auto mb-14 text-center">
          <p className="mb-2.5 text-xs font-bold uppercase tracking-widest text-[#0095d9]">
            SOLUTIONS
          </p>
          <h2 className="text-3xl font-extrabold leading-[1.18] tracking-tight text-[#111827] sm:text-4xl lg:text-[40px]">
            Built for Travel Agents
          </h2>
        </div>

        {/* Outer Container Card with Divider Border Layout */}
        <div className="grid grid-cols-1 overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-[0_4px_24px_rgba(15,23,42,0.03)] md:grid-cols-3">
          {solutions.map((item, index) => (
            <div
              key={item.title}
              className={`flex flex-col justify-between p-8 sm:p-10 transition-colors duration-200 hover:bg-[#f8fafc]/50 ${
                index !== 0 ? "border-t md:border-t-0 md:border-l border-slate-100" : ""
              }`}
            >
              <div>
                {/* Icon Box */}
                <div className="mb-7 flex h-12 w-12 items-center justify-center rounded-xl bg-[#e0f2fe]">
                  {item.icon}
                </div>

                {/* Title & Description */}
                <h3 className="mb-3 text-[19px] font-bold text-[#111827]">
                  {item.title}
                </h3>
                <p className="mb-6 text-sm leading-relaxed text-[#6b7280]">
                  {item.description}
                </p>

                {/* Checked Feature List */}
                <ul className="mb-8 space-y-3">
                  {item.features.map((feature) => (
                    <li key={feature} className="flex items-center gap-2.5 text-sm font-medium text-[#374151]">
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#dcfce7] text-[#15803d]">
                        <svg
                          className="h-3 w-3"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="3"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M4.5 12.75l6 6 9-13.5"
                          />
                        </svg>
                      </span>
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Learn More Action */}
              <div>
                <Link
                  href={item.href}
                  className="inline-flex items-center gap-1.5 text-sm font-bold text-[#0095d9] transition-colors hover:text-[#0072a6]"
                >
                  <span>Learn more</span>
                  <svg
                    className="h-4 w-4"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3"
                    />
                  </svg>
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}