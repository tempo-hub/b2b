export const instant = false;
import PortalHeader from "@/components/layout/PortalHeader";
import { requirePortalUser } from "@/lib/portal-auth";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requirePortalUser("ADMIN");

  return (
    <div className="min-h-screen bg-slate-50">
      <PortalHeader
        homeHref="/admin"
        portalName="Admin portal"
        userName={`${user.firstName} ${user.lastName}`}
        links={[{ href: "/admin", label: "Overview" },
          { href: "/admin/vehicles", label: "Vehicles" },
          { href: "/admin/locations", label: "Locations" },
        ]}
      />
      {children}
    </div>
  );
}
