export const instant = false;

import type { Metadata } from "next";
import AdminTransactionsManager from "@/components/admin/AdminTransactionsManager";
import { requirePortalUser } from "@/lib/portal-auth";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Wallet Transactions",
  description:
    "Review agent wallet transactions and account activity in the B2B Cab administration portal.",
  keywords: ["agent wallet transactions", "cab platform transactions"],
};

export default async function AdminTransactionsPage() {
  await requirePortalUser("ADMIN");

  const transactions = await prisma.walletTransaction.findMany({
    orderBy: { createdAt: "desc" },
    take: 200,
    include: {
      wallet: {
        select: {
          id: true,
          userId: true,
          user: {
            select: {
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

  const serialized = transactions.map((tx) => ({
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

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-8">
      <AdminTransactionsManager initialTransactions={serialized} />
    </main>
  );
}