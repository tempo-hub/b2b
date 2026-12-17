import { NextRequest, NextResponse } from "next/server";
import Razorpay from "razorpay";
import { requirePortalUser } from "@/lib/portal-auth";

export async function POST(req: NextRequest) {
  try {
    const user = await requirePortalUser("AGENT");
    const body = await req.json();

    const amountRupees = Number(body.amountRupees || 0);
    if (Number.isNaN(amountRupees) || amountRupees < 100) {
      return NextResponse.json(
        { error: "Minimum wallet top-up amount is ₹100." },
        { status: 400 },
      );
    }

    const keyId = process.env.RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;

    if (!keyId || !keySecret) {
      return NextResponse.json(
        { error: "Razorpay credentials are not configured on the server." },
        { status: 500 },
      );
    }

    const razorpay = new Razorpay({
      key_id: keyId,
      key_secret: keySecret,
    });

    const amountPaise = Math.round(amountRupees * 100);
    // Razorpay receipt max length is 40 characters
    const receipt = `wlt_${user.id.slice(-8)}_${Date.now()}`;

    const order = await razorpay.orders.create({
      amount: amountPaise,
      currency: "INR",
      receipt,
      notes: {
        userId: user.id,
        purpose: "AGENT_WALLET_TOPUP",
      },
    });

    return NextResponse.json(
      {
        orderId: order.id,
        amount: order.amount,
        currency: order.currency,
        keyId,
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("POST /api/wallet/razorpay/create-order error:", error);
    return NextResponse.json(
      { error: "Failed to initialize Razorpay order." },
      { status: 500 },
    );
  }
}