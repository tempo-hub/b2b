export const instant = false;

import type { Metadata } from "next";
import VehicleManager from "@/components/admin/VehicleManager";
import { requirePortalUser } from "@/lib/portal-auth";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Manage Vehicles",
  description:
    "Manage vehicle categories, models, and pricing available on the B2B Cab platform.",
  keywords: ["manage cab vehicles", "vehicle categories", "cab pricing"],
};

export default async function AdminVehiclesPage() {
  await requirePortalUser("ADMIN");

  const vehicles = await prisma.vehicleType.findMany({
    orderBy: [{ pricePerKm: "asc" }, { createdAt: "desc" }],
  });

  const serializedVehicles = vehicles.map((v) => ({
    ...v,
    createdAt: v.createdAt.toISOString(),
    updatedAt: v.updatedAt.toISOString(),
  }));

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-8">
      <VehicleManager initialVehicles={serializedVehicles} />
    </main>
  );
}