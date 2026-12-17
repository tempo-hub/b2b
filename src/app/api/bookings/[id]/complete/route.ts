import { NextRequest, NextResponse } from "next/server";
import { requirePortalUser } from "@/lib/portal-auth";
import { prisma } from "@/lib/prisma";
import { sendWhatsAppText } from "@/lib/whatsapp";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function POST(req: NextRequest, context: RouteContext) {
  try {
    // 1. Authenticate as ADMIN
    const admin = await requirePortalUser("ADMIN");
    const { id } = await context.params;

    if (!id) {
      return NextResponse.json({ error: "Missing booking ID." }, { status: 400 });
    }

    // 2. Fetch booking with user/agent details
    const booking = await prisma.booking.findUnique({
      where: { id },
      include: { user: true },
    });

    if (!booking) {
      return NextResponse.json({ error: "Booking not found." }, { status: 404 });
    }

    if (booking.status === "COMPLETED") {
      return NextResponse.json({ error: "Booking is already completed." }, { status: 400 });
    }

    if (booking.status === "CANCELLED") {
      return NextResponse.json({ error: "Cannot complete a cancelled booking." }, { status: 400 });
    }

    // 3. Mark booking as COMPLETED
    const updated = await prisma.booking.update({
      where: { id },
      data: { status: "COMPLETED" },
    });

    // 4. Send WhatsApp Thank You Messages
    const tripSummary = `${booking.pickup.split(" - ")[0]} to ${booking.drop.split(" - ")[0]}`;

    // Message to Passenger
    if (booking.passengerPhone) {
      await sendWhatsAppText({
        to: booking.passengerPhone,
        userName: booking.passengerName,
        message: `Thank you for choosing B2B CAB! Your journey from ${tripSummary} is successfully completed. We hope you had a comfortable travel experience. Thank you for choosing us for your travel!`,
      });
    }

    // Notification to Booking Agent
    if (booking.user?.mobile) {
      await sendWhatsAppText({
        to: booking.user.mobile,
        userName: booking.user.firstName,
        message: `Trip Completed: Booking ${booking.bookingNo} (${tripSummary}) for passenger ${booking.passengerName} has been marked COMPLETED. Invoice & details are now accessible in your completed bookings tab. Thank you for booking with B2B CAB!`,
      });
    }

    return NextResponse.json({ success: true, status: updated.status }, { status: 200 });
  } catch (error) {
    console.error("POST /api/bookings/[id]/complete error:", error);
    return NextResponse.json(
      { error: "Failed to mark booking as completed." },
      { status: 500 }
    );
  }
}