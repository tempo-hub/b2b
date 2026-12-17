import { NextRequest, NextResponse } from "next/server";
import { requirePortalUser } from "@/lib/portal-auth";
import { prisma } from "@/lib/prisma";
import { sendWhatsAppText } from "@/lib/whatsapp";

type RouteContext = { params: Promise<{ id: string }> };

export async function POST(req: NextRequest, context: RouteContext) {
  try {
    await requirePortalUser("ADMIN");
    const { id } = await context.params;

    const booking = await prisma.booking.findUnique({
      where: { id },
      include: { user: true },
    });

    if (!booking) return NextResponse.json({ error: "Booking not found." }, { status: 404 });
    if (booking.status !== "PENDING") {
      return NextResponse.json({ error: `Cannot confirm a booking with status ${booking.status}` }, { status: 400 });
    }

    const updated = await prisma.booking.update({
      where: { id },
      data: { status: "CONFIRMED" },
    });

    // Notify Agent via WhatsApp
    if (booking.user?.mobile) {
      const tripSummary = `${booking.pickup.split(" - ")[0]} to ${booking.drop.split(" - ")[0]}`;
      await sendWhatsAppText({
        to: booking.user.mobile,
        userName: booking.user.firstName,
        message: `Booking Confirmed: B2B CAB ${booking.bookingNo} (${tripSummary}) for passenger${booking.passengerName} has been CONFIRMED by Admin. Vehicle & driver assignment is in progress.`,
      });
    }

    return NextResponse.json({ success: true, status: updated.status });
  } catch (error: any) {
    console.error(error);
    return NextResponse.json({ error: "Failed to confirm booking." }, { status: 500 });
  }
}