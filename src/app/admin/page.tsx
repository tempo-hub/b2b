import {
  Activity,
  Building2,
  CarFront,
  CircleDollarSign,
  Users,
} from "lucide-react";
import PortalMetricCard from "@/components/dashboard/PortalMetricCard";
import { requirePortalUser } from "@/lib/portal-auth";
import { prisma } from "@/lib/prisma";

function formatPaise(amount: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(amount / 100);
}

export default async function AdminDashboardPage() {
  await requirePortalUser("ADMIN");

  const [
    users,
    agents,
    vendors,
    activeVendors,
    bookings,
    activeBookings,
    bookingValue,
    recentBookings,
  ] = await Promise.all([
    prisma.user.count(),
    prisma.user.count({ where: { role: "AGENT" } }),
    prisma.vendor.count(),
    prisma.vendor.count({ where: { status: "ACTIVE" } }),
    prisma.booking.count(),
    prisma.booking.count({
      where: {
        status: { in: ["PENDING", "CONFIRMED", "DRIVER_ASSIGNED"] },
      },
    }),
    prisma.booking.aggregate({
      where: { status: { not: "CANCELLED" } },
      _sum: { total: true },
    }),
    prisma.booking.findMany({
      orderBy: { createdAt: "desc" },
      take: 8,
      select: {
        id: true,
        bookingNo: true,
        pickup: true,
        drop: true,
        total: true,
        status: true,
        createdAt: true,
        user: { select: { companyName: true } },
        vendor: { select: { companyName: true } },
      },
    }),
  ]);

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-8">
      <div className="mb-7">
        <p className="text-xs font-bold uppercase tracking-wider text-sky-700">
          Platform overview
        </p>
        <h1 className="mt-1 text-2xl font-extrabold text-slate-900">
          Admin dashboard
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Live account, fleet, and booking totals from the platform database.
        </p>
      </div>

      <section
        aria-label="Platform metrics"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        <PortalMetricCard
          label="Users"
          value={users.toLocaleString("en-IN")}
          detail={`${agents.toLocaleString("en-IN")} agent accounts`}
          icon={<Users className="h-5 w-5" />}
        />
        <PortalMetricCard
          label="Vendors"
          value={vendors.toLocaleString("en-IN")}
          detail={`${activeVendors.toLocaleString("en-IN")} active`}
          icon={<Building2 className="h-5 w-5" />}
        />
        <PortalMetricCard
          label="Bookings"
          value={bookings.toLocaleString("en-IN")}
          detail={`${activeBookings.toLocaleString("en-IN")} active`}
          icon={<CarFront className="h-5 w-5" />}
        />
        <PortalMetricCard
          label="Booked value"
          value={formatPaise(bookingValue._sum.total ?? 0)}
          detail="Excludes cancelled bookings"
          icon={<CircleDollarSign className="h-5 w-5" />}
        />
      </section>

      <section className="mt-8 overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <div className="flex items-center gap-2 border-b border-slate-100 px-5 py-4">
          <Activity className="h-4 w-4 text-sky-700" />
          <h2 className="text-sm font-bold text-slate-900">
            Recent bookings
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3">Booking</th>
                <th className="px-5 py-3">Route</th>
                <th className="px-5 py-3">Agent / vendor</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 text-right">Fare</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {recentBookings.map((booking) => (
                <tr key={booking.id}>
                  <td className="px-5 py-3.5">
                    <p className="font-bold text-slate-900">
                      {booking.bookingNo}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {booking.createdAt.toLocaleDateString("en-IN")}
                    </p>
                  </td>
                  <td className="px-5 py-3.5 text-slate-700">
                    {booking.pickup} → {booking.drop}
                  </td>
                  <td className="px-5 py-3.5">
                    <p className="text-slate-700">{booking.user.companyName}</p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {booking.vendor?.companyName ?? "Not assigned"}
                    </p>
                  </td>
                  <td className="px-5 py-3.5">
                    <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
                      {booking.status.replaceAll("_", " ")}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-right font-semibold text-slate-900">
                    {formatPaise(booking.total)}
                  </td>
                </tr>
              ))}
              {recentBookings.length === 0 && (
                <tr>
                  <td
                    colSpan={5}
                    className="px-5 py-10 text-center text-sm text-slate-500"
                  >
                    No bookings have been created yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}
