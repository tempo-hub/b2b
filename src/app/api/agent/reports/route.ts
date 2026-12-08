import { NextResponse } from "next/server";
import { requireAgentApiContext } from "@/lib/agent-api";
import { prisma } from "@/lib/prisma";

function tripTypeLabel(tripType: string) {
  switch (tripType) {
    case "ONE_WAY":
      return "One Way";
    case "ROUND_TRIP":
      return "Round Trip";
    case "AIRPORT":
      return "Airport";
    default:
      return "Local";
  }
}

export async function GET() {
  const context = await requireAgentApiContext();
  if ("errorResponse" in context) {
    return context.errorResponse;
  }

  const [bookings, grossBookingValue, completedBookings, earnings] =
    await Promise.all([
      prisma.booking.findMany({
        where: { userId: context.user.id },
        orderBy: [{ pickupTime: "desc" }, { createdAt: "desc" }],
        select: {
          id: true,
          bookingNo: true,
          pickupTime: true,
          pickup: true,
          drop: true,
          tripType: true,
          passengerName: true,
          total: true,
          markup: true,
          status: true,
          vehicleType: { select: { name: true } },
        },
      }),
      prisma.booking.aggregate({
        where: {
          userId: context.user.id,
          status: { not: "CANCELLED" },
        },
        _sum: { total: true },
      }),
      prisma.booking.count({
        where: { userId: context.user.id, status: "COMPLETED" },
      }),
      prisma.booking.aggregate({
        where: { userId: context.user.id, status: "COMPLETED" },
        _sum: { markup: true },
      }),
    ]);

  return NextResponse.json({
    summary: {
      totalTrips: bookings.length,
      completedTrips: completedBookings,
      grossBookingValuePaise: grossBookingValue._sum.total ?? 0,
      earningsPaise: earnings._sum.markup ?? 0,
    },
    reports: bookings.map((booking) => ({
      id: booking.id,
      bookingId: booking.bookingNo,
      date: booking.pickupTime.toLocaleDateString("en-IN", {
        timeZone: "Asia/Kolkata",
      }),
      route: `${booking.pickup} → ${booking.drop}`,
      tripType: tripTypeLabel(booking.tripType),
      vehicle: booking.vehicleType.name,
      customerName: booking.passengerName,
      farePaise: booking.total,
      commissionPaise: booking.markup,
      status:
        booking.status === "COMPLETED"
          ? "Completed"
          : booking.status === "CANCELLED"
            ? "Cancelled"
            : "Upcoming",
    })),
  });
}
