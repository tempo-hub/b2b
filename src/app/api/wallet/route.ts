import { NextRequest, NextResponse } from "next/server";
import { requirePortalUser } from "@/lib/portal-auth";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  try {
    const user = await requirePortalUser("AGENT");
    const body = await req.json();

    const amountRupees = Number(body.amountRupees || 0);
    if (Number.isNaN(amountRupees) || amountRupees < 100) {
      return NextResponse.json(
        { error: "Minimum top-up amount is ₹100." },
        { status: 400 },
      );
    }

    const amountPaise = Math.round(amountRupees * 100);
    const refId = `TOPUP-${Math.floor(100000 + Math.random() * 900000)}`;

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
          refId,
          balanceAfter: wallet.balance,
        },
      });

      return { wallet, transaction };
    });

    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    console.error("POST /api/wallet error:", error);
    return NextResponse.json(
      { error: "Failed to add funds to wallet." },
      { status: 500 },
    );
  }
}