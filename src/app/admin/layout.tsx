export const instant = false;
import type { Metadata } from "next";
import PortalHeader from "@/components/layout/PortalHeader";
import { requirePortalUser } from "@/lib/portal-auth";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: {
    default: "Admin Portal",
    template: "%s | Admin Portal | B2B Cab",
  },
  description:
    "Manage vehicles, service locations, routes, and transactions in the B2B Cab administration portal.",
  keywords: ["B2B Cab administration portal", "cab platform administration"],
  robots: { index: false, follow: false },
};

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requirePortalUser("ADMIN");
  const pendingCancellationsCount = await prisma.cancellation.count({
  where: { status: "PENDING_APPROVAL" },
});

  return (
    <div className="min-h-screen bg-slate-50">
      <PortalHeader
        homeHref="/admin"
        portalName="Admin portal"
        userName={`${user.firstName} ${user.lastName}`}
        links={[{ href: "/admin", label: "Overview" },
          { href: "/admin/vehicles", label: "Vehicles" },
          { href: "/admin/locations", label: "Locations" },
          { href: "/admin/transactions", label: "Transactions" },
          {
    href: "/admin/cancellations",
    label:
      pendingCancellationsCount > 0
        ? `Cancellations (${pendingCancellationsCount})`
        : "Cancellations",
  },
  { href: "/admin/users", label: "Agents & Users" },
  { href: "/admin/bookings", label: "Manage All Bookings" },  
        ]}
      />
      {children}
    </div>
  );
}
