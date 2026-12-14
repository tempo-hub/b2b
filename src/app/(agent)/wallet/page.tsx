export const instant = false;

import type { Metadata } from "next";
import WalletManager from "@/components/wallet/WalletManager";
import { requirePortalUser } from "@/lib/portal-auth";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Agent Wallet",
  description:
    "Check your B2B Cab wallet balance and review recent wallet transactions.",
  keywords: ["travel agent wallet", "B2B Cab wallet", "wallet transactions"],
};

export default async function AgentWalletPage() {
  const user = await requirePortalUser("AGENT");

  const wallet = await prisma.wallet.findUnique({
    where: { userId: user.id },
    include: {
      transactions: {
        orderBy: { createdAt: "desc" },
        take: 25,
      },
    },
  });

  const balanceRupees = Math.round((wallet?.balance ?? 0) / 100);
  const transactions = (wallet?.transactions ?? []).map((tx) => ({
    id: tx.id,
    type: tx.type,
    amountRupees: Math.round(tx.amount / 100),
    refId: tx.refId ?? "WALLET-TXN",
    balanceAfterRupees: Math.round(tx.balanceAfter / 100),
    createdAt: tx.createdAt.toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }),
  }));

  return (
    <WalletManager
      initialBalanceRupees={balanceRupees}
      initialTransactions={transactions}
    />
  );
}