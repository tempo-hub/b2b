import type { ReactNode } from "react";

interface PortalMetricCardProps {
  label: string;
  value: string;
  detail: string;
  icon: ReactNode;
}

export default function PortalMetricCard({
  label,
  value,
  detail,
  icon,
}: PortalMetricCardProps) {
  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wide text-slate-500">
            {label}
          </p>
          <p className="mt-3 text-2xl font-extrabold text-slate-900">{value}</p>
          <p className="mt-1 text-xs text-slate-500">{detail}</p>
        </div>
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-50 text-sky-700">
          {icon}
        </div>
      </div>
    </article>
  );
}
