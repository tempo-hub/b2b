import React from "react";
import Link from "next/link";
import { BarChart2, Settings, Wallet, ArrowRight } from "lucide-react";

interface QuickActionItem {
  id: string;
  title: string;
  subtitle: string;
  href: string;
  iconBg: string;
  iconRing: string;
  icon: React.ReactNode;
}

export default function QuickActionsSection() {
  const actions: QuickActionItem[] = [
    {
      id: "reports",
      title: "Reports",
      subtitle: "View trip reports",
      href: "/reports",
      iconBg: "bg-[#7c4dff]",
      iconRing: "ring-[#ede9fe]",
      icon: <BarChart2 className="h-5 w-5 text-white" />,
    },
    {
      id: "settings",
      title: "Settings",
      subtitle: "Account & profile",
      href: "/settings",
      iconBg: "bg-[#00a8d6]",
      iconRing: "ring-[#e0f7fa]",
      icon: <Settings className="h-5 w-5 text-white" />,
    },
    {
      id: "wallet",
      title: "Wallet",
      subtitle: "Balance & transactions",
      href: "/wallet",
      iconBg: "bg-[#f58a07]",
      iconRing: "ring-[#fff3e0]",
      icon: <Wallet className="h-5 w-5 text-white" />,
    },
  ];

  return (
    <section className="mx-auto w-full max-w-6xl px-4 pt-2 pb-12">
      <h2 className="mb-4 text-xs font-extrabold tracking-wider text-slate-900 uppercase sm:text-[13px]">
        QUICK ACTIONS
      </h2>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {actions.map((action) => (
          <Link
            key={action.id}
            href={action.href}
            className="group flex items-center justify-between rounded-2xl border border-slate-200/80 bg-white p-4 shadow-[0_2px_12px_rgba(15,23,42,0.03)] transition hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-[0_8px_24px_rgba(15,23,42,0.07)] sm:p-5"
          >
            <div className="flex items-center gap-4">
              <div
                className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ring-4 ${action.iconBg} ${action.iconRing}`}
              >
                {action.icon}
              </div>

              <div>
                <h3 className="text-[15px] font-bold text-slate-900 group-hover:text-[#072654]">
                  {action.title}
                </h3>
                <p className="mt-0.5 text-xs font-medium text-slate-500">
                  {action.subtitle}
                </p>
              </div>
            </div>

            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-500 transition group-hover:bg-slate-200/80 group-hover:text-slate-800">
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}