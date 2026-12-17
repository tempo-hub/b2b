import React from "react";
import { prisma } from "@/lib/prisma";
import { requirePortalUser } from "@/lib/portal-auth";
import AdminUsersClient from "./AdminUsersClient";
export const instant = false;

export default async function AdminUsersPage() {
  // Ensure the request is authenticated as ADMIN
  await requirePortalUser("ADMIN");

  // Fetch all agents and sub-agents with wallet balance and booking counts
  const users = await prisma.user.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      wallet: {
        select: { balance: true },
      },
      _count: {
        select: { bookings: true },
      },
    },
  });

  const formattedUsers = users.map((u) => ({
    id: u.id,
    name: `${u.firstName} ${u.lastName || ""}`.trim() || "N/A",
    email: u.email || "N/A",
    mobile: u.mobile || "N/A",
    companyName: u.companyName || "N/A",
    role: u.role || "AGENT",
    status: u.status || "ACTIVE",
    walletBalanceRupees: u.wallet ? Math.round(u.wallet.balance / 100) : 0,
    bookingCount: u._count.bookings,
    createdAtFormatted: u.createdAt.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }),
  }));

  return (
    <main className="min-h-screen bg-[#f8fafc] pb-16">
      <div className="bg-gradient-to-b from-[#011c48] via-[#042b6b] to-[#083b8c] pt-8 pb-16 text-white">
        <div className="mx-auto max-w-7xl px-4">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3.5 py-1 text-[11px] font-bold tracking-wider uppercase">
            🛡️ Administrative Control
          </span>
          <h1 className="mt-3 text-2xl font-extrabold sm:text-3xl">
            User Moderation & Agent Control
          </h1>
          <p className="mt-1.5 text-xs text-sky-100 sm:text-sm">
            View, search, and manage registered agents. Restrict or block accounts engaging in irregular activity or policy violations.
          </p>
        </div>
      </div>

      <div className="mx-auto -mt-10 max-w-7xl px-4">
        <AdminUsersClient initialUsers={formattedUsers} />
      </div>
    </main>
  );
}