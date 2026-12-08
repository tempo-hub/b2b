import { NextResponse } from "next/server";
import { requireAgentApiContext } from "@/lib/agent-api";
import { prisma } from "@/lib/prisma";

function isIsoDate(value: string | null): value is string {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }
  const parsed = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

function istDayStart(value: string) {
  return new Date(Date.parse(`${value}T00:00:00.000Z`) - 330 * 60_000);
}

function istDateKey(date: Date) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const part = (type: string) => parts.find((value) => value.type === type)?.value;
  return `${part("year")}-${part("month")}-${part("day")}`;
}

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

export async function GET(request: Request) {
  const context = await requireAgentApiContext();
  if ("errorResponse" in context) {
    return context.errorResponse;
  }

  const params = new URL(request.url).searchParams;
  const from = params.get("from");
  const to = params.get("to");
  if (!isIsoDate(from) || !isIsoDate(to) || from > to) {
    return NextResponse.json(
      { error: "Choose a valid date range." },
      { status: 400 },
    );
  }

  const start = istDayStart(from);
  const end = new Date(istDayStart(to).getTime() + 24 * 60 * 60_000);
  const bookings = await prisma.booking.findMany({
    where: {
      userId: context.user.id,
      pickupTime: { gte: start, lt: end },
    },
    orderBy: { pickupTime: "asc" },
    select: {
      id: true,
      bookingNo: true,
      status: true,
      pickupTime: true,
      pickup: true,
      drop: true,
      tripType: true,
      passengerName: true,
      passengerPhone: true,
      total: true,
      vehicleType: { select: { name: true } },
      assignments: {
        orderBy: { assignedAt: "desc" },
        take: 1,
        select: {
          driver: { select: { name: true, phone: true } },
          vehicle: { select: { regNo: true } },
        },
      },
    },
  });

  return NextResponse.json({
    bookings: bookings.map((booking) => {
      const assignment = booking.assignments[0];
      return {
        id: booking.id,
        tripId: booking.bookingNo,
        status:
          booking.status === "COMPLETED"
            ? "COMPLETED"
            : booking.status === "CANCELLED"
              ? "CANCELLED"
              : "UPCOMING",
        pickupDateIso: istDateKey(booking.pickupTime),
        pickupTime: booking.pickupTime.toLocaleTimeString("en-IN", {
          timeZone: "Asia/Kolkata",
          hour: "2-digit",
          minute: "2-digit",
        }),
        fromCity: booking.pickup,
        toCity: booking.drop,
        tripType: tripTypeLabel(booking.tripType),
        customerName: booking.passengerName,
        customerPhone: booking.passengerPhone,
        cabCategory: booking.vehicleType.name,
        fare: booking.total / 100,
        driverName: assignment?.driver.name,
        driverPhone: assignment?.driver.phone,
        vehicleNumber: assignment?.vehicle.regNo,
      };
    }),
  });
}
