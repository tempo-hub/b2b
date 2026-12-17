import React from "react";
import { prisma } from "@/lib/prisma";
import { requirePortalUser } from "@/lib/portal-auth";
import AdminBookingsClient from "./AdminBookingsClient";

export const instant = false;

export default async function AdminBookingsPage() {
  await requirePortalUser("ADMIN");

  const bookings = await prisma.booking.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      user: {
        select: { firstName: true, companyName: true, mobile: true },
      },
      vehicleType: {
        select: { name: true },
      },
      invoices: {
        select: { invoiceNo: true },
      },
    },
  });

  const formattedBookings = bookings.map((b) => ({
    id: b.id,
    bookingNo: b.bookingNo,
    tripType: b.tripType,
    pickup: b.pickup,
    drop: b.drop,
    pickupTimeFormatted: b.pickupTime.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }),
    passengerName: b.passengerName,
    passengerPhone: b.passengerPhone,
    passengerCount: b.passengerCount,
    cabCategory: b.vehicleType?.name || "Standard",
    totalRupees: Math.round(b.total / 100),
    markupRupees: Math.round(b.markup / 100),
    status: b.status,
    invoiceNo: b.invoices[0]?.invoiceNo || null,
    agentName: b.user ? `${b.user.firstName} (${b.user.companyName || "Agent"})` : "N/A",
    agentPhone: b.user?.mobile || "N/A",
  }));

  return (
    <main className="min-h-screen bg-[#f8fafc] pb-16">
      <div className="bg-gradient-to-b from-[#011c48] via-[#042b6b] to-[#083b8c] pt-8 pb-16 text-white">
        <div className="mx-auto max-w-7xl px-4">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3.5 py-1 text-[11px] font-bold tracking-wider uppercase">
            🚗 Central Dispatch Control
          </span>
          <h1 className="mt-3 text-2xl font-extrabold sm:text-3xl">
            All Network Bookings
          </h1>
          <p className="mt-1.5 text-xs text-sky-100 sm:text-sm">
            Monitor all agent rides, manage active statuses, and complete ongoing trips to trigger instant client notifications.
          </p>
        </div>
      </div>

      <div className="mx-auto -mt-10 max-w-7xl px-4">
        <AdminBookingsClient initialBookings={formattedBookings} />
      </div>
    </main>
  );
}