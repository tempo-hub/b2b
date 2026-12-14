export const instant = false;

import type { Metadata } from "next";
import LocationManager from "@/components/admin/LocationManager";
import { requirePortalUser } from "@/lib/portal-auth";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Manage Locations and Routes",
  description:
    "Manage the cities and inter-city routes served by the B2B Cab booking platform.",
  keywords: ["cab service locations", "inter-city cab routes", "manage cab routes"],
};

export default async function AdminLocationsPage() {
  await requirePortalUser("ADMIN");

  const [cities, routes] = await Promise.all([
    prisma.city.findMany({
      orderBy: [{ name: "asc" }, { state: "asc" }],
      include: {
        _count: {
          select: { routesFrom: true, routesTo: true },
        },
      },
    }),
    prisma.route.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        fromCity: { select: { id: true, name: true, state: true } },
        toCity: { select: { id: true, name: true, state: true } },
      },
    }),
  ]);

  const serializedCities = cities.map((c) => ({
    ...c,
    createdAt: c.createdAt.toISOString(),
    updatedAt: c.updatedAt.toISOString(),
  }));

  const serializedRoutes = routes.map((r) => ({
    ...r,
    createdAt: r.createdAt.toISOString(),
    updatedAt: r.updatedAt.toISOString(),
  }));

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-8">
      <LocationManager
        initialCities={serializedCities}
        initialRoutes={serializedRoutes}
      />
    </main>
  );
}