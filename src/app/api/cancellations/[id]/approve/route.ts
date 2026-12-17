import { NextRequest, NextResponse } from "next/server";
import { requirePortalUser } from "@/lib/portal-auth";
import { prisma } from "@/lib/prisma";
import { sendWhatsAppText } from "@/lib/whatsapp";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function POST(req: NextRequest, context: RouteContext) {
  try {
    const admin = await requirePortalUser("ADMIN");
    const { id } = await context.params;
    const body = await req.json();

    const action = body.action === "REJECT" ? "REJECT" : "APPROVE";
    const adminNote =
      typeof body.adminNote === "string" && body.adminNote.trim()
        ? body.adminNote.trim()
        : null;

    const cancellation = await prisma.cancellation.findUnique({
      where: { id },
      include: {
        booking: {
          select: {
            id: true,
            bookingNo: true,
            userId: true,
            pickup: true,
            drop: true,
          },
        },
      },
    });

    if (!cancellation) {
      return NextResponse.json(
        { error: "Cancellation request not found." },
        { status: 404 },
      );
    }

    if (cancellation.status !== "PENDING_APPROVAL") {
      return NextResponse.json(
        { error: "This cancellation request has already been processed." },
        { status: 409 },
      );
    }

    const updated = await prisma.$transaction(async (tx) => {
      const updatedCancellation = await tx.cancellation.update({
        where: { id: cancellation.id },
        data: {
          status: action === "APPROVE" ? "APPROVED" : "REJECTED",
          reviewedBy: admin.id,
          reviewedAt: new Date(),
          adminNote,
        },
      });

      if (action === "APPROVE" && cancellation.refundAmount > 0) {
        const wallet = await tx.wallet.upsert({
          where: { userId: cancellation.booking.userId },
          update: { balance: { increment: cancellation.refundAmount } },
          create: {
            userId: cancellation.booking.userId,
            balance: cancellation.refundAmount,
          },
        });

        await tx.walletTransaction.create({
          data: {
            walletId: wallet.id,
            type: "CREDIT",
            amount: cancellation.refundAmount,
            refId: `REFUND-${cancellation.booking.bookingNo}`,
            balanceAfter: wallet.balance,
          },
        });
      }

      await tx.notification.create({
        data: {
          userId: cancellation.booking.userId,
          type: "REFUND_UPDATE",
          title:
            action === "APPROVE"
              ? `Refund Approved: ${cancellation.booking.bookingNo}`
              : `Refund Rejected: ${cancellation.booking.bookingNo}`,
          body:
            action === "APPROVE"
              ? `Your cancellation refund of ₹${Math.round(cancellation.refundAmount / 100)} for ${cancellation.booking.pickup} → ${cancellation.booking.drop} has been credited to your wallet.`
              : `Your refund request for ${cancellation.booking.bookingNo} was declined by Admin.${adminNote ? ` Note: ${adminNote}` : ""}`,
        },
      });

      return updatedCancellation;
    });
    const agent = await prisma.user.findUnique({
  where: { id: cancellation.booking.userId },
  select: { firstName: true, mobile: true },
});

if (agent?.mobile) {
  const refundRupees = Math.round(cancellation.refundAmount / 100).toLocaleString("en-IN");

  await sendWhatsAppText({
    to: agent.mobile,
    message:
      action === "APPROVE"
        ? `Hi ${agent.firstName}, your refund of ₹${refundRupees} for cancelled booking ${cancellation.booking.bookingNo} has been credited to your B2B CAB wallet.`
        : `Hi ${agent.firstName}, your refund request for booking ${cancellation.booking.bookingNo} was declined by Admin.${adminNote ? ` Note: ${adminNote}` : ""}`,
  });
}
    return NextResponse.json({ cancellation: updated }, { status: 200 });
  } catch (error) {
    console.error("POST /api/cancellations/[id]/approve error:", error);
    return NextResponse.json(
      { error: "Failed to process cancellation approval." },
      { status: 500 },
    );
  }
}