const features = [
  {
    title: "Pan-India Coverage",
    description:
      "Book cabs across metros, towns, and remote routes with one single platform.",
    badge: "2,000+ CITIES",
    iconBg: "bg-[#cffafe]",
    iconColor: "text-[#0891b2]",
    badgeBg: "bg-[#ecfeff]",
    badgeText: "text-[#0891b2]",
    badgeBorder: "border-[#a5f3fc]",
    topAccent: null,
    icon: (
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
    title: "Smart Agent Dashboard",
    description:
      "Search, book, track, and manage all trips with full control and visibility.",
    badge: "ONE DASHBOARD",
    iconBg: "bg-[#e0e7ff]",
    iconColor: "text-[#2563eb]",
    badgeBg: "bg-[#eff6ff]",
    badgeText: "text-[#2563eb]",
    badgeBorder: "border-[#bfdbfe]",
    topAccent: null,
    icon: (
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
          d="M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25V6zM3.75 15.75A2.25 2.25 0 016 13.5h2.25a2.25 2.25 0 012.25 2.25V18a2.25 2.25 0 01-2.25 2.25H6A2.25 2.25 0 013.75 18v-2.25zM13.5 6a2.25 2.25 0 012.25-2.25H18A2.25 2.25 0 0120.25 6v2.25A2.25 2.25 0 0118 10.5h-2.25a2.25 2.25 0 01-2.25-2.25V6zM13.5 15.75a2.25 2.25 0 012.25-2.25H18a2.25 2.25 0 012.25 2.25V18A2.25 2.25 0 0118 20.25h-2.25A2.25 2.25 0 0113.5 18v-2.25z"
        />
      </svg>
    ),
  },
  {
    title: "Easy GST Billing",
    description:
      "Download clean invoices and manage billing effortlessly for all bookings.",
    badge: "GST READY",
    iconBg: "bg-[#dcfce7]",
    iconColor: "text-[#059669]",
    badgeBg: "bg-[#ecfdf5]",
    badgeText: "text-[#059669]",
    badgeBorder: "border-[#a7f3d0]",
    topAccent: null,
    icon: (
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
          d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z"
        />
      </svg>
    ),
  },
  {
    title: "Flexible Wallet System",
    description:
      "Add funds and pay easily with a seamless wallet experience.",
    badge: "INSTANT PAYMENTS",
    iconBg: "bg-[#fef3c7]",
    iconColor: "text-[#d97706]",
    badgeBg: "bg-[#fffbeb]",
    badgeText: "text-[#d97706]",
    badgeBorder: "border-[#fde68a]",
    topAccent: null,
    icon: (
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
          d="M21 12a2.25 2.25 0 00-2.25-2.25H15a3 3 0 11-6 0H5.25A2.25 2.25 0 003 12m18 0v6a2.25 2.25 0 01-2.25 2.25H5.25A2.25 2.25 0 013 18v-6m18 0V9M3 12V9m18 0a2.25 2.25 0 00-2.25-2.25H5.25A2.25 2.25 0 003 9m18 0V6a2.25 2.25 0 00-2.25-2.25H5.25A2.25 2.25 0 003 6v3"
        />
      </svg>
    ),
  },
  {
    title: "24/7 Dedicated Support",
    description:
      "Get quick help anytime with a team that understands your needs.",
    badge: "ALWAYS AVAILABLE",
    iconBg: "bg-[#ede9fe]",
    iconColor: "text-[#7c3aed]",
    badgeBg: "bg-[#f5f3ff]",
    badgeText: "text-[#7c3aed]",
    badgeBorder: "border-[#ddd6fe]",
    topAccent: null,
    icon: (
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
          d="M12 18.75a6 6 0 006-6v-1.5m-6 7.5a6 6 0 01-6-6v-1.5m6 7.5v3.75m-3.75 0h7.5M12 15.75a3 3 0 01-3-3V4.5a3 3 0 116 0v8.25a3 3 0 01-3 3z"
        />
      </svg>
    ),
  },
  {
    title: "High Fulfillment & On-Time Rides",
    description:
      "99% trips executed with 97% on-time performance — no last-minute issues.",
    badge: "100% RELIABLE",
    iconBg: "bg-[#ffe4e6]",
    iconColor: "text-[#e11d48]",
    badgeBg: "bg-[#fff1f2]",
    badgeText: "text-[#e11d48]",
    badgeBorder: "border-[#fecdd3]",
    topAccent: "bg-gradient-to-r from-[#f43f5e] to-[#ec4899]",
    icon: (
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
          d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z"
        />
      </svg>
    ),
  },
];

export default function WhyChooseSection() {
  return (
    <section className="w-full bg-[#f8fafc] py-20 lg:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-8">
        {/* Section Heading */}
        <div className="mx-auto mb-14 max-w-3xl text-center">
          <p className="mb-3 text-xs font-bold uppercase tracking-widest text-[#f58216]">
            WHY CHOOSE B2B CAB
          </p>
          <h2 className="text-3xl font-extrabold leading-[1.18] tracking-tight text-[#111827] sm:text-4xl lg:text-[42px]">
            Everything Your Enterprise Needs for{" "}
            <span className="block text-[#18a4e0]">Ground Mobility</span>
          </h2>
        </div>

        {/* 3x2 Feature Cards Grid */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 lg:gap-7">
          {features.map((item) => (
            <div
              key={item.title}
              className="relative overflow-hidden rounded-2xl bg-white p-7 shadow-[0_10px_30px_rgba(15,23,42,0.04)] border border-slate-100/80 transition-all duration-200 hover:-translate-y-1 hover:shadow-[0_16px_36px_rgba(15,23,42,0.08)]"
            >
              {/* Optional Top Gradient Strip (Card 6) */}
              {item.topAccent && (
                <div
                  aria-hidden="true"
                  className={`absolute top-0 left-0 right-0 h-1 ${item.topAccent}`}
                />
              )}

              {/* Card Top Row: Icon + Pill Badge */}
              <div className="mb-7 flex items-center justify-between gap-3">
                <div
                  className={`flex h-11 w-11 items-center justify-center rounded-xl ${item.iconBg} ${item.iconColor}`}
                >
                  {item.icon}
                </div>

                <span
                  className={`rounded-full border px-3 py-1 text-[10px] font-bold uppercase tracking-wider ${item.badgeBg} ${item.badgeText} ${item.badgeBorder}`}
                >
                  {item.badge}
                </span>
              </div>

              {/* Card Title & Description */}
              <h3 className="mb-2.5 text-[17px] font-bold text-[#111827]">
                {item.title}
              </h3>
              <p className="text-sm leading-relaxed text-[#6b7280]">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}