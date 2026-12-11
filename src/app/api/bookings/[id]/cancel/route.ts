import { NextRequest, NextResponse } from "next/server";
import { requirePortalUser } from "@/lib/portal-auth";
import { prisma } from "@/lib/prisma";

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
        : "Cancelled by agent";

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
        { error: "This booking is already cancelled." },
        { status: 409 },
      );
    }

    if (booking.status === "COMPLETED") {
      return NextResponse.json(
        { error: "Completed trips cannot be cancelled." },
        { status: 400 },
      );
    }

    // Free cancellation if > 1 hour before pickupTime; otherwise 10% cancellation fee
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
          charge: chargePaise,
          refundAmount: refundAmountPaise,
        },
      });

      if (refundAmountPaise > 0) {
        const wallet = await tx.wallet.upsert({
          where: { userId: user.id },
          update: { balance: { increment: refundAmountPaise } },
          create: { userId: user.id, balance: refundAmountPaise },
        });

        await tx.walletTransaction.create({
          data: {
            walletId: wallet.id,
            type: "CREDIT",
            amount: refundAmountPaise,
            refId: `REFUND-${booking.bookingNo}`,
            balanceAfter: wallet.balance,
          },
        });
      }

      return { booking: updatedBooking, cancellation };
    });

    return NextResponse.json(updated, { status: 200 });
  } catch (error) {
    console.error("POST /api/bookings/[id]/cancel error:", error);
    return NextResponse.json(
      { error: "Failed to cancel booking." },
      { status: 500 },
    );
  }
}