import {
  CalendarClock,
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

export default async function VendorDashboardPage() {
  const user = await requirePortalUser("VENDOR");
  const vendor = await prisma.vendor.findUnique({
    where: { userId: user.id },
    select: {
      id: true,
      companyName: true,
      status: true,
      _count: { select: { vehicles: true, drivers: true } },
    },
  });

  let bookingCount = 0;
  let activeBookings = 0;
  let totalValuePaise = 0;
  let recentBookings: {
    id: string;
    bookingNo: string;
    pickup: string;
    drop: string;
    pickupTime: Date;
    status: string;
    total: number;
    user: { companyName: string };
  }[] = [];

  if (vendor) {
    const [count, activeCount, bookingValue, latestBookings] =
      await Promise.all([
        prisma.booking.count({ where: { vendorId: vendor.id } }),
        prisma.booking.count({
          where: {
            vendorId: vendor.id,
            status: { in: ["PENDING", "CONFIRMED", "DRIVER_ASSIGNED"] },
          },
        }),
        prisma.booking.aggregate({
          where: {
            vendorId: vendor.id,
            status: { not: "CANCELLED" },
          },
          _sum: { total: true },
        }),
        prisma.booking.findMany({
          where: { vendorId: vendor.id },
          orderBy: { createdAt: "desc" },
          take: 8,
          select: {
            id: true,
            bookingNo: true,
            pickup: true,
            drop: true,
            pickupTime: true,
            status: true,
            total: true,
            user: { select: { companyName: true } },
          },
        }),
      ]);

    bookingCount = count;
    activeBookings = activeCount;
    totalValuePaise = bookingValue._sum.total ?? 0;
    recentBookings = latestBookings;
  }

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-8">
      <div className="mb-7">
        <p className="text-xs font-bold uppercase tracking-wider text-sky-700">
          {vendor?.companyName ?? user.companyName}
        </p>
        <h1 className="mt-1 text-2xl font-extrabold text-slate-900">
          Vendor dashboard
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Fleet and assigned-booking totals from your vendor account.
          {vendor ? ` Account status: ${vendor.status.toLowerCase()}.` : ""}
        </p>
      </div>

      {!vendor && (
        <p
          role="status"
          className="mb-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800"
        >
          This login does not have a vendor profile yet. Please contact an
          administrator to finish setting up your account.
        </p>
      )}

      <section
        aria-label="Vendor metrics"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        <PortalMetricCard
          label="Vehicles"
          value={(vendor?._count.vehicles ?? 0).toLocaleString("en-IN")}
          detail="Vehicles registered to your company"
          icon={<CarFront className="h-5 w-5" />}
        />
        <PortalMetricCard
          label="Drivers"
          value={(vendor?._count.drivers ?? 0).toLocaleString("en-IN")}
          detail="Drivers in your fleet"
          icon={<Users className="h-5 w-5" />}
        />
        <PortalMetricCard
          label="Assigned bookings"
          value={bookingCount.toLocaleString("en-IN")}
          detail={`${activeBookings.toLocaleString("en-IN")} active`}
          icon={<CalendarClock className="h-5 w-5" />}
        />
        <PortalMetricCard
          label="Booked value"
          value={formatPaise(totalValuePaise)}
          detail="Excludes cancelled bookings"
          icon={<CircleDollarSign className="h-5 w-5" />}
        />
      </section>

      <section className="mt-8 overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <div className="border-b border-slate-100 px-5 py-4">
          <h2 className="text-sm font-bold text-slate-900">
            Recent assigned bookings
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3">Booking</th>
                <th className="px-5 py-3">Route</th>
                <th className="px-5 py-3">Agent</th>
                <th className="px-5 py-3">Pickup</th>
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
                      {booking.status.replaceAll("_", " ")}
                    </p>
                  </td>
                  <td className="px-5 py-3.5 text-slate-700">
                    {booking.pickup} → {booking.drop}
                  </td>
                  <td className="px-5 py-3.5 text-slate-700">
                    {booking.user.companyName}
                  </td>
                  <td className="px-5 py-3.5 text-slate-600">
                    {booking.pickupTime.toLocaleString("en-IN")}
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
                    No bookings have been assigned to your vendor account yet.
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
