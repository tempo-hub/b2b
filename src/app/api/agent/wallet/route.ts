import { NextResponse } from "next/server";
import { requireAgentApiContext } from "@/lib/agent-api";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const context = await requireAgentApiContext();
  if ("errorResponse" in context) {
    return context.errorResponse;
  }

  const wallet = await prisma.wallet.findUnique({
    where: { userId: context.user.id },
    select: {
      balance: true,
      transactions: {
        orderBy: { createdAt: "desc" },
        take: 30,
        select: {
          id: true,
          type: true,
          amount: true,
          refId: true,
          balanceAfter: true,
          createdAt: true,
        },
      },
    },
  });

  return NextResponse.json({
    balancePaise: wallet?.balance ?? 0,
    transactions: wallet?.transactions.map((transaction) => ({
      id: transaction.id,
      date: transaction.createdAt.toISOString(),
      description:
        transaction.type === "CREDIT" ? "Wallet credit" : "Wallet debit",
      reference: transaction.refId ?? transaction.id,
      type: transaction.type,
      amountPaise: transaction.amount,
      closingBalancePaise: transaction.balanceAfter,
    })) ?? [],
  });
}

export async function POST() {
  const context = await requireAgentApiContext();
  if ("errorResponse" in context) {
    return context.errorResponse;
  }

  return NextResponse.json(
    {
      error:
        "Wallet top-ups are unavailable until a payment gateway is configured.",
    },
    { status: 503 },
  );
}
