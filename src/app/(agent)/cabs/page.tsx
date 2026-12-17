export const instant = false;

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import CabResultsWorkspace from "@/components/cabs/CabResultsWorkspace";
import { requirePortalUser } from "@/lib/portal-auth";
import { prisma } from "@/lib/prisma";
import type { SearchCabOption, SearchRouteContext } from "@/types/cab-search";

export const metadata: Metadata = {
  title: "Search Inter-City Cabs",
  description:
    "Search available vehicles and fares for one-way, round-trip, and inter-city cab journeys across India.",
  keywords: [
    "search inter-city cabs",
    "cab fares India",
    "travel agent cab booking",
  ],
};

interface CabSearchPageProps {
  searchParams: Promise<{
    from?: string;
    to?: string;
    tripType?: string;
    date?: string;
    time?: string;
    returnDate?: string;
    returnTime?: string;
    stops?: string;
  }>;
}

export default async function CabSearchPage({
  searchParams,
}: CabSearchPageProps) {
  await requirePortalUser("AGENT");

  const params = await searchParams;
  const fromQuery = params.from?.trim() || "";
  const toQuery = params.to?.trim() || "";
  const rawTripType = params.tripType?.toUpperCase();
  const tripType: SearchRouteContext["tripType"] =
    rawTripType === "ROUND_TRIP" ||
    rawTripType === "LOCAL" ||
    rawTripType === "AIRPORT"
      ? rawTripType
      : "ONE_WAY";

  if (!fromQuery || !toQuery) {
    notFound();
  }

  const pricingAvailable =
    tripType === "ONE_WAY" || tripType === "ROUND_TRIP";
  let fromCity = fromQuery;
  let toCity = toQuery;
  let effectiveDistanceKm = 0;
  let effectiveDurationMin = 0;
  let routeTollRupees = 0;

  if (pricingAvailable) {
    const [fromCityRecord, toCityRecord] = await Promise.all([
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
    ]);

    if (!fromCityRecord || !toCityRecord) {
      notFound();
    }

    const matchedRoute = await prisma.route.findFirst({
      where: {
        fromCityId: fromCityRecord.id,
        toCityId: toCityRecord.id,
        isActive: true,
      },
      include: { taxesTolls: true },
    });

    if (!matchedRoute) {
      notFound();
    }

    fromCity = fromCityRecord.name;
    toCity = toCityRecord.name;
    const roundTripMultiplier = tripType === "ROUND_TRIP" ? 2 : 1;
    effectiveDistanceKm = matchedRoute.distanceKm * roundTripMultiplier;
    effectiveDurationMin = matchedRoute.durationMin * roundTripMultiplier;
    routeTollRupees = matchedRoute.taxesTolls
      ? Math.round(
          (matchedRoute.taxesTolls.tollAmount +
            matchedRoute.taxesTolls.stateTax) /
            100,
        )
      : 0;
  }

  const [vehicleTypes, activeCities] = await Promise.all([
    prisma.vehicleType.findMany({
      where: { isActive: true },
      orderBy: [{ pricePerKm: "asc" }, { seats: "asc" }],
    }),
    prisma.city.findMany({
      where: { isActive: true },
      orderBy: { name: "asc" },
      select: { id: true, name: true, state: true },
    }),
  ]);

  const cabOptions: SearchCabOption[] = vehicleTypes.map((vt) => {
    const ratePerKm = vt.pricePerKm > 0 ? vt.pricePerKm : 14;
    const discountedFare = pricingAvailable
      ? Math.round(effectiveDistanceKm * ratePerKm)
      : 0;
    const discountPercent = pricingAvailable ? 15 : 0;
    const originalFare = pricingAvailable
      ? Math.round(discountedFare / (1 - discountPercent / 100))
      : 0;
    const gstAmount = Math.round(discountedFare * 0.05);
    const taxesAndCharges = routeTollRupees + gstAmount;

    return {
      id: vt.id,
      category: vt.name,
      modelsLabel: vt.modelsLabel || vt.name,
      similarSuffix: vt.similarSuffix || "or similar",
      subTitle: vt.subTitle || `${vt.name} Cab`,
      seats: vt.seats,
      luggage: vt.luggage,
      isAc: vt.isAc,
      image: vt.image,
      rating: vt.rating,
      ratingsCount: vt.ratingsCount,
      pricePerKm: vt.pricePerKm,
      extraKmFare: vt.extraKmRate ?? Number((ratePerKm + 2).toFixed(1)),
      fuelType: vt.name.toLowerCase().includes("suv")
        ? "Diesel with refill breaks"
        : "CNG with refill breaks",
      cancellationPolicy: "Free till 1 hour of departure",
      discountPercent,
      originalFare,
      discountedFare,
      taxesAndCharges,
    };
  });

  const parsedStops = params.stops
    ? params.stops
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean)
    : [];

  const routeContext: SearchRouteContext = {
    fromCity,
    toCity,
    tripType,
    pickupDate: params.date || "",
    pickupTime: params.time || "10:00",
    returnDate: params.returnDate || "",
    returnTime: params.returnTime || "",
    stops: parsedStops,
    distanceKm: effectiveDistanceKm,
    durationMin: effectiveDurationMin,
    pricingAvailable,
  };

  return (
    <CabResultsWorkspace
      route={routeContext}
      cabs={cabOptions}
      cities={activeCities}
    />
  );
}