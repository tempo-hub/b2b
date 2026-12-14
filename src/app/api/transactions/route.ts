import { NextRequest, NextResponse } from "next/server";
import { requirePortalUser } from "@/lib/portal-auth";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  try {
    await requirePortalUser("ADMIN");

    const { searchParams } = new URL(req.url);
    const typeFilter = searchParams.get("type")?.toUpperCase();
    const userIdFilter = searchParams.get("userId")?.trim();
    const q = searchParams.get("q")?.trim();

    const transactions = await prisma.walletTransaction.findMany({
      where: {
        ...(typeFilter === "CREDIT" || typeFilter === "DEBIT"
          ? { type: typeFilter }
          : {}),
        ...(userIdFilter
          ? { wallet: { userId: userIdFilter } }
          : {}),
        ...(q
          ? {
              OR: [
                { id: { contains: q, mode: "insensitive" } },
                { refId: { contains: q, mode: "insensitive" } },
                {
                  wallet: {
                    userId: { contains: q, mode: "insensitive" },
                  },
                },
                {
                  wallet: {
                    user: {
                      OR: [
                        { firstName: { contains: q, mode: "insensitive" } },
                        { lastName: { contains: q, mode: "insensitive" } },
                        { companyName: { contains: q, mode: "insensitive" } },
                        { email: { contains: q, mode: "insensitive" } },
                      ],
                    },
                  },
                },
              ],
            }
          : {}),
      },
      orderBy: { createdAt: "desc" },
      take: 200,
      include: {
        wallet: {
          select: {
            id: true,
            userId: true,
            user: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
                companyName: true,
                email: true,
                mobile: true,
              },
            },
          },
        },
      },
    });

    const formatted = transactions.map((tx) => ({
      id: tx.id,
      walletId: tx.walletId,
      userId: tx.wallet.userId,
      agentName: `${tx.wallet.user.firstName} ${tx.wallet.user.lastName}`.trim(),
      companyName: tx.wallet.user.companyName,
      agentEmail: tx.wallet.user.email,
      agentMobile: tx.wallet.user.mobile,
      type: tx.type,
      amountPaise: tx.amount,
      balanceAfterPaise: tx.balanceAfter,
      refId: tx.refId,
      createdAt: tx.createdAt.toISOString(),
    }));

    return NextResponse.json({ transactions: formatted }, { status: 200 });
  } catch (error) {
    console.error("GET /api/admin/transactions error:", error);
    return NextResponse.json(
      { error: "Failed to load platform transactions." },
      { status: 500 },
    );
  }
}