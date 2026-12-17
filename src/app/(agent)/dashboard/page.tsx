export const instant = false;

import type { Metadata } from "next";
import HeroCabSearch from "@/components/dashboard/HeroCabSearch";
import PortalMetricCard from "@/components/dashboard/PortalMetricCard";
import { requirePortalUser } from "@/lib/portal-auth";
import { prisma } from "@/lib/prisma";
import WhatsNewCarousel from "@/components/dashboard/WhatsNewCarousel";
import UpcomingTripsSection, {
  type UpcomingTripItem,
} from "@/components/dashboard/UpcomingTripsSection";
import QuickActionsSection from "@/components/dashboard/QuickActionsSection";
import { CalendarClock, Car, Wallet } from "lucide-react";

export const metadata: Metadata = {
  title: "Agent Dashboard",
  description:
    "View your cab booking activity, upcoming trips, wallet balance, and travel business metrics in one dashboard.",
  keywords: ["travel agent dashboard", "cab booking dashboard", "B2B Cab"],
};

function getIndiaDateInputValue(date: Date) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const part = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((item) => item.type === type)?.value ?? "";

  return `${part("year")}-${part("month")}-${part("day")}`;
}

export default async function AgentDashboardPage() {
  const user = await requirePortalUser("AGENT");
  const now = new Date();
  const initialPickupDate = getIndiaDateInputValue(
    new Date(now.getTime() + 24 * 60 * 60 * 1000),
  );

  const [totalBookings, value, bookings, wallet, activeCities] =
    await Promise.all([
      prisma.booking.count({ where: { userId: user.id } }),
      prisma.booking.aggregate({
        where: { userId: user.id, status: { not: "CANCELLED" } },
        _sum: { total: true },
      }),
      prisma.booking.findMany({
        where: {
          userId: user.id,
          pickupTime: { gte: now },
          status: { in: ["PENDING", "CONFIRMED", "DRIVER_ASSIGNED"] },
        },
        orderBy: { pickupTime: "asc" },
        take: 4,
        select: {
          id: true,
          bookingNo: true,
          pickup: true,
          drop: true,
          pickupTime: true,
          status: true,
          vehicleType: { select: { name: true } },
        },
      }),
      prisma.wallet.findUnique({
        where: { userId: user.id },
        select: { balance: true },
      }),
      prisma.city.findMany({
        where: { isActive: true },
        orderBy: { name: "asc" },
        select: { id: true, name: true, state: true },
      }),
    ]);

  const bookingValuePaise = value._sum.total ?? 0;

  const upcomingTrips: UpcomingTripItem[] = bookings.map((booking) => ({
    id: booking.id,
    bookingRef: booking.bookingNo,
    from: booking.pickup,
    to: booking.drop,
    pickupDate: booking.pickupTime.toLocaleDateString("en-IN"),
    pickupTime: booking.pickupTime.toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
    }),
    cabCategory: booking.vehicleType.name,
    status:
      booking.status === "PENDING" || booking.status === "CONFIRMED"
        ? booking.status
        : "DRIVER_ASSIGNED",
  }));

  const walletBalancePaise = wallet?.balance ?? 0;
  const formatRupees = (paise: number) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2,
    }).format(paise / 100);

  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-8">
      <HeroCabSearch
        agentName={user.firstName}
        cities={activeCities}
        initialPickupDate={initialPickupDate}
      />

      <div className="mx-auto grid w-full max-w-6xl grid-cols-1 gap-4 px-4 pt-6 sm:grid-cols-3">
        <PortalMetricCard
          label="Total bookings"
          value={totalBookings.toLocaleString("en-IN")}
          detail="Bookings on your account"
          icon={<Car className="h-5 w-5" />}
        />
        <PortalMetricCard
          label="Upcoming trips"
          value={upcomingTrips.length.toLocaleString("en-IN")}
          detail="Scheduled trips shown below"
          icon={<CalendarClock className="h-5 w-5" />}
        />
        <PortalMetricCard
          label="Wallet balance"
          value={formatRupees(walletBalancePaise)}
          detail={`Booked value ${formatRupees(bookingValuePaise)}`}
          icon={<Wallet className="h-5 w-5" />}
        />
      </div>

      <WhatsNewCarousel />
      <UpcomingTripsSection recentSearches={[]} upcomingTrips={upcomingTrips} />
      <QuickActionsSection />
    </section>
  );
}