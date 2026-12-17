import { NextRequest, NextResponse } from "next/server";
import { requirePortalUser } from "@/lib/portal-auth";
import { prisma } from "@/lib/prisma";
import { sendWhatsAppText } from "@/lib/whatsapp";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function POST(req: NextRequest, context: RouteContext) {
  try {
    const user = await requirePortalUser("AGENT");
    const { id } = await context.params;
    const body = await req.json();

    const reason =
      typeof body.reason === "string" && body.reason.trim()
        ? body.reason.trim()
        : "";
    const feedback =
      typeof body.feedback === "string" && body.feedback.trim()
        ? body.feedback.trim()
        : null;

    if (!reason) {
      return NextResponse.json(
        { error: "Please select a cancellation reason." },
        { status: 400 },
      );
    }

    const booking = await prisma.booking.findFirst({
      where: { id, userId: user.id },
      include: { cancellation: true },
    });

    if (!booking) {
      return NextResponse.json(
        { error: "Booking not found." },
        { status: 404 },
      );
    }

    if (booking.status === "CANCELLED" || booking.cancellation) {
      return NextResponse.json(
        { error: "This booking has already been cancelled." },
        { status: 409 },
      );
    }

    if (booking.status === "COMPLETED") {
      return NextResponse.json(
        { error: "Completed trips cannot be cancelled." },
        { status: 400 },
      );
    }

    const msUntilPickup = booking.pickupTime.getTime() - Date.now();
    const isFreeCancellation = msUntilPickup > 60 * 60 * 1000;
    const chargePaise = isFreeCancellation
      ? 0
      : Math.round(booking.total * 0.1);
    const refundAmountPaise = Math.max(0, booking.total - chargePaise);

    const updated = await prisma.$transaction(async (tx) => {
      const updatedBooking = await tx.booking.update({
        where: { id: booking.id },
        data: { status: "CANCELLED" },
      });

      const cancellation = await tx.cancellation.create({
        data: {
          bookingId: booking.id,
          reason,
          feedback,
          charge: chargePaise,
          refundAmount: refundAmountPaise,
          status: "PENDING_APPROVAL",
        },
      });

      const admins = await tx.user.findMany({
        where: { role: "ADMIN", status: "ACTIVE" },
        select: { id: true },
      });

      if (admins.length > 0) {
        await tx.notification.createMany({
          data: admins.map((admin) => ({
            userId: admin.id,
            type: "CANCELLATION_REVIEW",
            title: `Cancellation Request: ${booking.bookingNo}`,
            body: `${user.firstName} ${user.lastName} cancelled ${booking.pickup} → ${booking.drop}. Reason: ${reason}. Refund ₹${Math.round(refundAmountPaise / 100)} awaiting approval (48h SLA).`,
          })),
        });
      }

      return { booking: updatedBooking, cancellation };
    });
    const agent = await prisma.user.findUnique({
  where: { id: user.id },
  select: { firstName: true, mobile: true, companyName: true },
});

const refundRupees = Math.round(refundAmountPaise / 100).toLocaleString("en-IN");
const chargeRupees = Math.round(chargePaise / 100).toLocaleString("en-IN");

if (agent?.mobile) {
  await sendWhatsAppText({
    to: agent.mobile,
    message: `Booking ${booking.bookingNo} (${booking.pickup} → ${booking.drop}) cancelled. Reason: ${reason}. Fee: ₹${chargeRupees}. Refund of ₹${refundRupees} will be credited to your wallet within 48 hours after Admin approval.`,
  });
}

if (process.env.ADMIN_WHATSAPP_NUMBER) {
  await sendWhatsAppText({
    to: process.env.ADMIN_WHATSAPP_NUMBER,
    message: `Admin Alert: ${agent?.companyName || agent?.firstName || "Agent"} cancelled ${booking.bookingNo} (${booking.pickup} → ${booking.drop}). Refund ₹${refundRupees} awaiting approval (48h SLA).`,
  });
}
    return NextResponse.json(updated, { status: 200 });
  } catch (error) {
    console.error("POST /api/bookings/[id]/cancel error:", error);
    return NextResponse.json(
      { error: "Failed to submit cancellation request." },
      { status: 500 },
    );
  }
}