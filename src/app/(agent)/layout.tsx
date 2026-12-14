export const instant = false;
import type { Metadata } from "next";
import AgentFooter from "@/components/layout/AgentFooter";
import AgentHeader from "@/components/layout/AgentHeader";
import { requirePortalUser } from "@/lib/portal-auth";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: {
    default: "Agent Portal",
    template: "%s | Agent Portal | B2B Cab",
  },
  description:
    "Manage cab bookings, reports, wallet, and account settings in the B2B Cab travel agent portal.",
  keywords: ["B2B Cab agent portal", "travel agent booking dashboard"],
  robots: { index: false, follow: false },
};

export default async function AgentLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requirePortalUser("AGENT");
  const wallet = await prisma.wallet.findUnique({
    where: { userId: user.id },
    select: {
      balance: true,
    },
  });

  return (
    <div className="min-h-screen bg-[#f8fafc] flex flex-col">
      <AgentHeader
        agencyName={user.companyName}
        walletBalance={(wallet?.balance ?? 0) / 100}
        userName={`${user.firstName} ${user.lastName}`}
      />
      <main className="flex-1">{children}</main>
      <AgentFooter />
    </div>
  );
}