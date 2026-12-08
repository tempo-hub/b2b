import PortalHeader from "@/components/layout/PortalHeader";
import { requirePortalUser } from "@/lib/portal-auth";

export default async function VendorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requirePortalUser("VENDOR");

  return (
    <div className="min-h-screen bg-slate-50">
      <PortalHeader
        homeHref="/vendor"
        portalName="Vendor portal"
        userName={`${user.firstName} ${user.lastName}`}
        links={[{ href: "/vendor", label: "Overview" }]}
      />
      {children}
    </div>
  );
}
