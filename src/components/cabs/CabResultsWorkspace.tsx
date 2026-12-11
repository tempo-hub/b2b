"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { CarFront } from "lucide-react";
import type { SearchCabOption, SearchCityOption, SearchRouteContext } from "@/types/cab-search";
import CabSearchSummaryBar from "@/components/cabs/CabSearchSummaryBar";
import CabFilterSidebar, {
  type FilterBucket,
} from "@/components/cabs/CabFilterSidebar";
import CabResultCard from "@/components/cabs/CabResultCard";
import CabTopSearchBar from "./CabTopSearchBar";

interface CabResultsWorkspaceProps {
  route: SearchRouteContext;
  cabs: SearchCabOption[];
  cities?: SearchCityOption[];
}

function formatDuration(minutes: number): string {
  const hrs = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (hrs === 0) return `${mins} mins`;
  if (mins === 0) return `${hrs} hrs`;
  return `${hrs} hrs ${mins} mins`;
}

export default function CabResultsWorkspace({
  route,
  cabs,
  cities = [],
}: CabResultsWorkspaceProps) {
  const router = useRouter();
  const [selectedTypes, setSelectedTypes] = useState<string[]>([]);
  const [selectedModels, setSelectedModels] = useState<string[]>([]);
  const [selectedFuels, setSelectedFuels] = useState<string[]>([]);

  // Build dynamic filter counts from available cabs
  const cabTypes: FilterBucket[] = useMemo(() => {
    const map = new Map<string, number>();
    for (const cab of cabs) {
      const key = cab.category.toUpperCase();
      map.set(key, (map.get(key) ?? 0) + 1);
    }
    return Array.from(map.entries()).map(([label, count]) => ({ label, count }));
  }, [cabs]);

  const cabModels: FilterBucket[] = useMemo(() => {
    const map = new Map<string, number>();
    for (const cab of cabs) {
      const parts = cab.modelsLabel
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      for (const model of parts) {
        map.set(model, (map.get(model) ?? 0) + 1);
      }
    }
    return Array.from(map.entries()).map(([label, count]) => ({ label, count }));
  }, [cabs]);

  const fuelTypes: FilterBucket[] = useMemo(() => {
    const map = new Map<string, number>();
    for (const cab of cabs) {
      const primaryFuel = cab.fuelType.split(/[\s/]+/)[0] || "CNG";
      map.set(primaryFuel, (map.get(primaryFuel) ?? 0) + 1);
    }
    return Array.from(map.entries()).map(([label, count]) => ({ label, count }));
  }, [cabs]);

  const filteredCabs = useMemo(() => {
    return cabs.filter((cab) => {
      if (
        selectedTypes.length > 0 &&
        !selectedTypes.includes(cab.category.toUpperCase())
      ) {
        return false;
      }

      if (selectedModels.length > 0) {
        const models = cab.modelsLabel.split(",").map((s) => s.trim());
        const matchesModel = selectedModels.some((m) => models.includes(m));
        if (!matchesModel) return false;
      }

      if (selectedFuels.length > 0) {
        const primaryFuel = cab.fuelType.split(/[\s/]+/)[0] || "CNG";
        if (!selectedFuels.includes(primaryFuel)) return false;
      }

      return true;
    });
  }, [cabs, selectedTypes, selectedModels, selectedFuels]);

  function toggleFilter(
    list: string[],
    setter: React.Dispatch<React.SetStateAction<string[]>>,
    value: string,
  ) {
    setter(
      list.includes(value) ? list.filter((x) => x !== value) : [...list, value],
    );
  }

  function handleBookNow(cab: SearchCabOption) {
  const params = new URLSearchParams({
    vehicleId: cab.id,
    from: route.fromCity,
    to: route.toCity,
    tripType: route.tripType,
    date: route.pickupDate,
    time: route.pickupTime,
    distanceKm: String(route.distanceKm),
    fare: String(cab.discountedFare),
    taxes: String(cab.taxesAndCharges),
  });
  if (route.returnDate) params.set("returnDate", route.returnDate);
  if (route.stops && route.stops.length > 0) {
    params.set("stops", route.stops.join(","));
  }
  router.push(`/cabs/review?${params.toString()}`);
}

  const formattedDuration = formatDuration(route.durationMin);
  const tripLabel =
    route.tripType === "ROUND_TRIP"
      ? "round trip"
      : route.tripType === "LOCAL"
        ? "local rental"
        : route.tripType === "AIRPORT"
          ? "airport transfer"
          : "one way";
  const routeTitle =
    route.tripType === "LOCAL"
      ? `${route.fromCity} ${tripLabel}`
      : `${route.fromCity} to ${route.toCity} ${tripLabel}`;

  return (
    <div className="min-h-screen bg-[#f4f7fb] pb-14">
        {/* Dark Navy Top Search Bar */}
      <CabTopSearchBar route={route} cities={cities} />

      <CabSearchSummaryBar
        route={route}
        formattedDuration={formattedDuration}
      />

      <div className="mx-auto mt-6 flex max-w-7xl flex-col gap-6 px-4 sm:px-8 lg:flex-row lg:items-start">
        {/* Left Sidebar Filters */}
        <CabFilterSidebar
          cabTypes={cabTypes}
          cabModels={cabModels}
          fuelTypes={fuelTypes}
          selectedTypes={selectedTypes}
          selectedModels={selectedModels}
          selectedFuels={selectedFuels}
          onToggleType={(val) =>
            toggleFilter(selectedTypes, setSelectedTypes, val)
          }
          onToggleModel={(val) =>
            toggleFilter(selectedModels, setSelectedModels, val)
          }
          onToggleFuel={(val) =>
            toggleFilter(selectedFuels, setSelectedFuels, val)
          }
          onClearAll={() => {
            setSelectedTypes([]);
            setSelectedModels([]);
            setSelectedFuels([]);
          }}
        />

        {/* Main Results Column */}
        <section className="flex-1 space-y-4">
          <h2 className="text-lg font-extrabold text-slate-900 sm:text-xl">
            {routeTitle}
            {route.pricingAvailable && (
              <>
                {" | "}
                {route.distanceKm} kms |{" "}
                {tripLabel.charAt(0).toUpperCase() + tripLabel.slice(1)}{" "}
                duration {formattedDuration}
              </>
            )}
          </h2>

          {filteredCabs.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white px-6 py-14 text-center">
              <CarFront className="mb-3 h-10 w-10 text-slate-300" />
              <p className="text-base font-extrabold text-slate-900">
                No cabs match your selected filters
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Try clearing one or more filters on the left to see available vehicles.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredCabs.map((cab, index) => (
                <CabResultCard
                  key={cab.id}
                  cab={cab}
                  distanceKm={route.distanceKm}
                  pricingAvailable={route.pricingAvailable}
                  isHighlighted={index === 0}
                  onBookNow={handleBookNow}
                />
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}