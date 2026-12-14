export const instant = false;

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import CabReviewWorkspace from "@/components/cabs/review/CabReviewWorkspace";
import { requirePortalUser } from "@/lib/portal-auth";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Review Cab Booking",
  description:
    "Review your selected cab, route, and trip details before confirming a booking.",
  keywords: ["review cab booking", "confirm cab reservation", "cab trip details"],
};

interface CabReviewPageProps {
  searchParams: Promise<{
    vehicleId?: string;
    from?: string;
    to?: string;
    tripType?: string;
    date?: string;
    time?: string;
    returnDate?: string;
    stops?: string;
  }>;
}

export default async function CabReviewPage({
  searchParams,
}: CabReviewPageProps) {
  const user = await requirePortalUser("AGENT");
  const params = await searchParams;

  const vehicleId = params.vehicleId?.trim() || "";
  const fromQuery = params.from?.trim() || "";
  const toQuery = params.to?.trim() || "";

  if (!vehicleId || !fromQuery || !toQuery) {
    notFound();
  }

  const rawTripType = params.tripType?.toUpperCase();
  const tripType: "ONE_WAY" | "ROUND_TRIP" | "LOCAL" | "AIRPORT" =
    rawTripType === "ROUND_TRIP" ||
    rawTripType === "LOCAL" ||
    rawTripType === "AIRPORT"
      ? rawTripType
      : "ONE_WAY";

  const [vehicle, fromCityRecord, toCityRecord, wallet, agentRecord] =
    await Promise.all([
      prisma.vehicleType.findFirst({
        where: { id: vehicleId, isActive: true },
      }),
      prisma.city.findFirst({
        where: {
          name: { equals: fromQuery, mode: "insensitive" },
          isActive: true,
        },
      }),
      prisma.city.findFirst({
        where: {
          name: { equals: toQuery, mode: "insensitive" },
          isActive: true,
        },
      }),
      prisma.wallet.findUnique({
        where: { userId: user.id },
        select: { balance: true },
      }),
      prisma.user.findUnique({
        where: { id: user.id },
        select: { email: true, mobile: true },
      }),
    ]);

  if (!vehicle || !fromCityRecord || !toCityRecord) {
    notFound();
  }

  const matchedRoute = await prisma.route.findFirst({
    where: {
      fromCityId: fromCityRecord.id,
      toCityId: toCityRecord.id,
    },
    include: { taxesTolls: true },
  });

  if (!matchedRoute) {
    notFound();
  }

  const effectiveDistanceKm =
    tripType === "ROUND_TRIP"
      ? matchedRoute.distanceKm * 2
      : matchedRoute.distanceKm;

  const ratePerKm = vehicle.pricePerKm > 0 ? vehicle.pricePerKm : 14;
  const baseFareRupees = Math.round(effectiveDistanceKm * ratePerKm);

  const routeTollRupees = matchedRoute.taxesTolls
    ? Math.round(
        (matchedRoute.taxesTolls.tollAmount + matchedRoute.taxesTolls.stateTax) /
          100,
      )
    : 0;
  const gstAmount = Math.round(baseFareRupees * 0.05);
  const taxesRupees = routeTollRupees + gstAmount;

  const backParams = new URLSearchParams({
    from: fromCityRecord.name,
    to: toCityRecord.name,
    tripType,
    date: params.date || "2026-12-13",
    time: params.time || "10:00",
  });
  if (params.returnDate) backParams.set("returnDate", params.returnDate);
  if (params.stops) backParams.set("stops", params.stops);

  const walletBalanceRupees = Math.round((wallet?.balance ?? 0) / 100);

  return (
    <CabReviewWorkspace
      vehicle={{
        id: vehicle.id,
        name: vehicle.name,
        modelsLabel: vehicle.modelsLabel,
        similarSuffix: vehicle.similarSuffix,
        subTitle: vehicle.subTitle,
        seats: vehicle.seats,
        luggage: vehicle.luggage,
        isAc: vehicle.isAc,
        image: vehicle.image,
        rating: vehicle.rating,
        ratingsCount: vehicle.ratingsCount,
        pricePerKm: ratePerKm,
      }}
      route={{
        fromCity: fromCityRecord.name,
        toCity: toCityRecord.name,
        tripType,
        pickupDate: params.date || "2026-12-13",
        pickupTime: params.time || "10:00",
        returnDate: params.returnDate || undefined,
        distanceKm: effectiveDistanceKm,
      }}
      pricing={{
        baseFareRupees,
        taxesRupees,
      }}
      walletBalanceRupees={walletBalanceRupees}
      defaultPassenger={{
        name: `${user.firstName} ${user.lastName}`.trim(),
        phone: agentRecord?.mobile ?? "",
        email: agentRecord?.email ?? "",
      }}
      backHref={`/cabs?${backParams.toString()}`}
    />
  );
}