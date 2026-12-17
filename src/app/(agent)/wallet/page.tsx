export const instant = false;

import WalletManager from "@/components/wallet/WalletManager";
import { requirePortalUser } from "@/lib/portal-auth";
import { prisma } from "@/lib/prisma";

export default async function AgentWalletPage() {
  const user = await requirePortalUser("AGENT");

  const [wallet, agentRecord] = await Promise.all([
    prisma.wallet.findUnique({
      where: { userId: user.id },
      include: {
        transactions: {
          orderBy: { createdAt: "desc" },
          take: 25,
        },
      },
    }),
    prisma.user.findUnique({
      where: { id: user.id },
      select: { email: true, mobile: true },
    }),
  ]);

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
      agentInfo={{
        name: `${user.firstName} ${user.lastName}`.trim(),
        email: agentRecord?.email ?? "",
        mobile: agentRecord?.mobile ?? "",
      }}
    />
  );
}