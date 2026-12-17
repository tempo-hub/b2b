import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { requirePortalUser } from "@/lib/portal-auth";
import { prisma } from "@/lib/prisma";
import { sendWhatsAppText } from "@/lib/whatsapp";

export async function POST(req: NextRequest) {
  try {
    const user = await requirePortalUser("AGENT");
    const body = await req.json();

    const razorpayOrderId =
      typeof body.razorpay_order_id === "string"
        ? body.razorpay_order_id.trim()
        : "";
    const razorpayPaymentId =
      typeof body.razorpay_payment_id === "string"
        ? body.razorpay_payment_id.trim()
        : "";
    const razorpaySignature =
      typeof body.razorpay_signature === "string"
        ? body.razorpay_signature.trim()
        : "";
    const amountPaise = Math.round(Number(body.amountPaise || 0));

    if (
      !razorpayOrderId ||
      !razorpayPaymentId ||
      !razorpaySignature ||
      amountPaise < 10000
    ) {
      return NextResponse.json(
        { error: "Invalid Razorpay verification payload." },
        { status: 400 },
      );
    }

    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    if (!keySecret) {
      return NextResponse.json(
        { error: "Razorpay secret is missing on the server." },
        { status: 500 },
      );
    }

    // 1. Verify HMAC-SHA256 signature
    const expectedSignature = crypto
      .createHmac("sha256", keySecret)
      .update(`${razorpayOrderId}|${razorpayPaymentId}`)
      .digest("hex");

    if (expectedSignature !== razorpaySignature) {
      return NextResponse.json(
        { error: "Payment signature verification failed." },
        { status: 400 },
      );
    }

    // 2. Idempotency check: avoid double-crediting the same Razorpay payment ID
    const existingTx = await prisma.walletTransaction.findFirst({
      where: { refId: razorpayPaymentId },
    });

    if (existingTx) {
      const existingWallet = await prisma.wallet.findUnique({
        where: { userId: user.id },
      });
      return NextResponse.json(
        { wallet: existingWallet, transaction: existingTx },
        { status: 200 },
      );
    }

    // 3. Atomically credit wallet and record ledger entry
    const result = await prisma.$transaction(async (tx) => {
      const wallet = await tx.wallet.upsert({
        where: { userId: user.id },
        update: { balance: { increment: amountPaise } },
        create: { userId: user.id, balance: amountPaise },
      });

      const transaction = await tx.walletTransaction.create({
        data: {
          walletId: wallet.id,
          type: "CREDIT",
          amount: amountPaise,
          refId: razorpayPaymentId,
          balanceAfter: wallet.balance,
        },
      });

      return { wallet, transaction };
    });
    const agent = await prisma.user.findUnique({
  where: { id: user.id },
  select: { firstName: true, mobile: true },
});

if (agent?.mobile) {
  const addedRupees = Math.round(amountPaise / 100).toLocaleString("en-IN");
  const newBalanceRupees = Math.round(result.wallet.balance / 100).toLocaleString("en-IN");

  await sendWhatsAppText({
    to: agent.mobile,
    message: `Hi ${agent.firstName}, ₹${addedRupees} has been added to your B2B CAB wallet (Ref: ${razorpayPaymentId}). New balance: ₹${newBalanceRupees}.`,
  });
}

    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    console.error("POST /api/wallet/razorpay/verify error:", error);
    return NextResponse.json(
      { error: "Failed to verify payment and update wallet." },
      { status: 500 },
    );
  }
}