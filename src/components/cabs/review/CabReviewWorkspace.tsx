"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle } from "lucide-react";
import ReviewRouteHeader from "@/components/cabs/review/ReviewRouteHeader";
import ReviewCabSummaryCard, {
  type SelectedReviewVehicle,
} from "@/components/cabs/review/ReviewCabSummaryCard";
import PassengerDetailsForm, {
  type PassengerFormValues,
} from "@/components/cabs/review/PassengerDetailsForm";
import FareSummarySidebar from "@/components/cabs/review/FareSummarySidebar";

interface CabReviewWorkspaceProps {
  vehicle: SelectedReviewVehicle;
  route: {
    fromCity: string;
    toCity: string;
    tripType: "ONE_WAY" | "ROUND_TRIP" | "LOCAL" | "AIRPORT";
    pickupDate: string;
    pickupTime: string;
    returnDate?: string;
    distanceKm: number;
  };
  pricing: {
    baseFareRupees: number;
    taxesRupees: number;
  };
  walletBalanceRupees: number;
  defaultPassenger: {
    name: string;
    phone: string;
    email: string;
  };
  backHref: string;
}

export default function CabReviewWorkspace({
  vehicle,
  route,
  pricing,
  walletBalanceRupees,
  defaultPassenger,
  backHref,
}: CabReviewWorkspaceProps) {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [agentMarkupRupees, setAgentMarkupRupees] = useState(300);

  const [formValues, setFormValues] = useState<PassengerFormValues>({
    pickupAddress: "",
    dropAddress: "",
    passengerName: defaultPassenger.name,
    passengerPhone: defaultPassenger.phone,
    passengerEmail: defaultPassenger.email,
    passengerCount: 1,
  });

  function handleFieldChange<K extends keyof PassengerFormValues>(
    field: K,
    value: PassengerFormValues[K],
  ) {
    setFormValues((prev) => ({ ...prev, [field]: value }));
  }

  async function handleConfirmBooking(e: React.FormEvent) {
    e.preventDefault();
    setErrorMessage("");
    setSubmitting(true);

    try {
      const response = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          vehicleTypeId: vehicle.id,
          fromCity: route.fromCity,
          toCity: route.toCity,
          tripType: route.tripType,
          pickupDate: route.pickupDate,
          pickupTime: route.pickupTime,
          returnDate: route.returnDate,
          distanceKm: route.distanceKm,
          baseFareRupees: pricing.baseFareRupees,
          taxesRupees: pricing.taxesRupees,
          markupRupees: agentMarkupRupees,
          ...formValues,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        setErrorMessage(data.error || "Unable to complete booking.");
        setSubmitting(false);
        return;
      }

      router.push("/dashboard/bookings");
      router.refresh();
    } catch {
      setErrorMessage("Network error while confirming booking. Please try again.");
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#f4f7fb] pb-14">
      <ReviewRouteHeader
        fromCity={route.fromCity}
        toCity={route.toCity}
        tripType={route.tripType}
        pickupDate={route.pickupDate}
        pickupTime={route.pickupTime}
        returnDate={route.returnDate}
        distanceKm={route.distanceKm}
        backHref={backHref}
      />

      <form
        onSubmit={handleConfirmBooking}
        className="mx-auto mt-6 max-w-6xl px-4 sm:px-8"
      >
        {errorMessage && (
          <div
            role="alert"
            className="mb-5 flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700 sm:text-sm"
          >
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
          {/* Left Column: Selected Cab + Passenger Details */}
          <div className="flex-1 space-y-5">
            <ReviewCabSummaryCard
              vehicle={vehicle}
              distanceKm={route.distanceKm}
            />
            <PassengerDetailsForm
              fromCity={route.fromCity}
              toCity={route.toCity}
              maxSeats={vehicle.seats}
              values={formValues}
              onChange={handleFieldChange}
            />
          </div>

          {/* Right Column: Fare Summary & Confirm CTA */}
          <FareSummarySidebar
            baseFareRupees={pricing.baseFareRupees}
            taxesRupees={pricing.taxesRupees}
            agentMarkupRupees={agentMarkupRupees}
            onMarkupChange={setAgentMarkupRupees}
            walletBalanceRupees={walletBalanceRupees}
            submitting={submitting}
          />
        </div>
      </form>
    </div>
  );
}