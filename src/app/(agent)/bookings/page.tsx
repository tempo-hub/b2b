export const instant = false;

import type { Metadata } from "next";
import BookingsManager, {
  type AgentBookingItem,
} from "@/components/bookings/BookingsManager";
import { requirePortalUser } from "@/lib/portal-auth";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Manage Cab Bookings",
  description:
    "View and manage your cab reservations, trip details, invoices, and booking status.",
  keywords: ["manage cab bookings", "travel agent reservations", "cab trips"],
};

export default async function ManageBookingsPage() {
  const user = await requirePortalUser("AGENT");

  const bookings = await prisma.booking.findMany({
    where: { userId: user.id },
    orderBy: { pickupTime: "desc" },
    include: {
      vehicleType: {
        select: { name: true, modelsLabel: true },
      },
      invoices: {
        select: { invoiceNo: true, gstAmount: true },
        take: 1,
      },
      cancellation: {
        select: {
          reason: true,
          feedback: true,
          charge: true,
          refundAmount: true,
          status: true,
          adminNote: true,
        },
      },
    },
  });

  const serialized: AgentBookingItem[] = bookings.map((b) => {
    const year = b.pickupTime.getFullYear();
    const month = String(b.pickupTime.getMonth() + 1).padStart(2, "0");
    const day = String(b.pickupTime.getDate()).padStart(2, "0");

    return {
      id: b.id,
      bookingNo: b.bookingNo,
      tripType: b.tripType,
      pickup: b.pickup,
      drop: b.drop,
      pickupDateIso: `${year}-${month}-${day}`,
      pickupTimeFormatted: b.pickupTime.toLocaleTimeString("en-IN", {
        hour: "2-digit",
        minute: "2-digit",
      }),
      passengerName: b.passengerName,
      passengerPhone: b.passengerPhone,
      passengerCount: b.passengerCount,
      cabCategory: b.vehicleType.modelsLabel || b.vehicleType.name,
      totalRupees: Math.round(b.total / 100),
      markupRupees: Math.round(b.markup / 100),
      status: b.status,
      invoiceNo: b.invoices[0]?.invoiceNo ?? null,
      cancellation: b.cancellation
        ? {
            reason: b.cancellation.reason,
            feedback: b.cancellation.feedback,
            chargeRupees: Math.round(b.cancellation.charge / 100),
            refundRupees: Math.round(b.cancellation.refundAmount / 100),
            status: b.cancellation.status,
            adminNote: b.cancellation.adminNote,
          }
        : null,
    };
  });

  return <BookingsManager initialBookings={serialized} />;
}