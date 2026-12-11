"use client";

import React, { useEffect, useState } from "react";
import { X, CarFront, Check, AlertCircle } from "lucide-react";
import type { VehicleFormPayload, VehicleTypeRecord } from "@/types/vehicle";

interface VehicleFormModalProps {
  isOpen: boolean;
  editingVehicle: VehicleTypeRecord | null;
  onClose: () => void;
  onSaved: (vehicle: VehicleTypeRecord, isEdit: boolean) => void;
}

const EMPTY_FORM: VehicleFormPayload = {
  name: "",
  modelsLabel: "",
  similarSuffix: "or similar",
  subTitle: "",
  seats: 4,
  luggage: 2,
  isAc: true,
  image: "",
  rating: 4.5,
  ratingsCount: 0,
  recentBookingsText: "",
  pricePerKm: 12,
  isActive: true,
};

export default function VehicleFormModal({
  isOpen,
  editingVehicle,
  onClose,
  onSaved,
}: VehicleFormModalProps) {
  const [form, setForm] = useState<VehicleFormPayload>(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isOpen) return;
    setError("");

    if (editingVehicle) {
      setForm({
        name: editingVehicle.name,
        modelsLabel: editingVehicle.modelsLabel ?? "",
        similarSuffix: editingVehicle.similarSuffix || "or similar",
        subTitle: editingVehicle.subTitle ?? "",
        seats: editingVehicle.seats,
        luggage: editingVehicle.luggage,
        isAc: editingVehicle.isAc,
        image: editingVehicle.image ?? "",
        rating: editingVehicle.rating,
        ratingsCount: editingVehicle.ratingsCount,
        recentBookingsText: editingVehicle.recentBookingsText ?? "",
        pricePerKm: editingVehicle.pricePerKm,
        isActive: editingVehicle.isActive,
      });
    } else {
      setForm(EMPTY_FORM);
    }
  }, [isOpen, editingVehicle]);

  if (!isOpen) return null;

  function updateField<K extends keyof VehicleFormPayload>(
    key: K,
    value: VehicleFormPayload[K],
  ) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const url = editingVehicle
        ? `/api/vehicles/${editingVehicle.id}`
        : "/api/vehicles";
      const method = editingVehicle ? "PATCH" : "POST";

      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = await response.json();
      if (!response.ok) {
        setError(data.error || "Unable to save vehicle details.");
        setSubmitting(false);
        return;
      }

      onSaved(data.vehicle, Boolean(editingVehicle));
      onClose();
    } catch {
      setError("Network error while saving vehicle. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="vehicle-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
    >
      <div className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-50 text-sky-700">
              <CarFront className="h-5 w-5" />
            </span>
            <div>
              <h2
                id="vehicle-modal-title"
                className="text-base font-extrabold text-slate-900"
              >
                {editingVehicle ? "Edit vehicle type" : "Add new vehicle type"}
              </h2>
              <p className="text-xs text-slate-500">
                Set fleet specifications and per-kilometer fare rate (₹/km).
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close form"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Form Body */}
        <form
          onSubmit={handleSubmit}
          className="flex-1 space-y-6 overflow-y-auto px-6 py-5"
        >
          {error && (
            <div
              role="alert"
              className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700"
            >
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Section 1: Category & Models */}
          <div>
            <p className="mb-3 text-xs font-bold uppercase tracking-wider text-sky-700">
              1. Category &amp; Models
            </p>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  Category name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => updateField("name", e.target.value)}
                  placeholder="e.g. Hatchback, Sedan, SUV"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm font-semibold text-slate-900 focus:border-sky-600 focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  Models label
                </label>
                <input
                  type="text"
                  value={form.modelsLabel}
                  onChange={(e) => updateField("modelsLabel", e.target.value)}
                  placeholder="e.g. Wagonr, Swift"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm font-semibold text-slate-900 focus:border-sky-600 focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  Subtitle badge
                </label>
                <input
                  type="text"
                  value={form.subTitle}
                  onChange={(e) => updateField("subTitle", e.target.value)}
                  placeholder="e.g. Compact Car"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm font-semibold text-slate-900 focus:border-sky-600 focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  Similar suffix
                </label>
                <input
                  type="text"
                  value={form.similarSuffix}
                  onChange={(e) => updateField("similarSuffix", e.target.value)}
                  placeholder="or similar"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm font-semibold text-slate-900 focus:border-sky-600 focus:bg-white focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Section 2: Capacity & Rate per Km */}
          <div>
            <p className="mb-3 text-xs font-bold uppercase tracking-wider text-sky-700">
              2. Capacity &amp; Per-Km Rate
            </p>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  Rate per km (₹) <span className="text-rose-500">*</span>
                </label>
                <input
                  type="number"
                  step="0.5"
                  min={1}
                  required
                  value={form.pricePerKm}
                  onChange={(e) =>
                    updateField("pricePerKm", parseFloat(e.target.value || "0"))
                  }
                  placeholder="e.g. 12"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm font-bold text-slate-900 focus:border-sky-600 focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  Passenger seats <span className="text-rose-500">*</span>
                </label>
                <input
                  type="number"
                  min={1}
                  max={50}
                  required
                  value={form.seats}
                  onChange={(e) =>
                    updateField("seats", parseInt(e.target.value || "0", 10))
                  }
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm font-semibold text-slate-900 focus:border-sky-600 focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  Luggage bags <span className="text-rose-500">*</span>
                </label>
                <input
                  type="number"
                  min={0}
                  max={30}
                  required
                  value={form.luggage}
                  onChange={(e) =>
                    updateField("luggage", parseInt(e.target.value || "0", 10))
                  }
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm font-semibold text-slate-900 focus:border-sky-600 focus:bg-white focus:outline-none"
                />
              </div>

              <div className="flex flex-col justify-end">
                <label className="flex cursor-pointer items-center justify-between rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5">
                  <span className="text-xs font-bold text-slate-700">AC</span>
                  <input
                    type="checkbox"
                    checked={form.isAc}
                    onChange={(e) => updateField("isAc", e.target.checked)}
                    className="h-4 w-4 accent-sky-700"
                  />
                </label>
              </div>

              <div className="sm:col-span-4">
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  Vehicle image URL (optional)
                </label>
                <input
                  type="url"
                  value={form.image}
                  onChange={(e) => updateField("image", e.target.value)}
                  placeholder="https://example.com/hatchback.png"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm font-medium text-slate-900 focus:border-sky-600 focus:bg-white focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Section 3: Ratings & Visibility */}
          <div>
            <p className="mb-3 text-xs font-bold uppercase tracking-wider text-sky-700">
              3. Ratings, Social Proof &amp; Visibility
            </p>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  Rating (out of 5)
                </label>
                <input
                  type="number"
                  step="0.1"
                  min={1}
                  max={5}
                  value={form.rating}
                  onChange={(e) =>
                    updateField("rating", parseFloat(e.target.value || "4.5"))
                  }
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm font-semibold text-slate-900 focus:border-sky-600 focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  Total ratings count
                </label>
                <input
                  type="number"
                  min={0}
                  value={form.ratingsCount}
                  onChange={(e) =>
                    updateField(
                      "ratingsCount",
                      parseInt(e.target.value || "0", 10),
                    )
                  }
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm font-semibold text-slate-900 focus:border-sky-600 focus:bg-white focus:outline-none"
                />
              </div>

              <div className="flex flex-col justify-end">
                <label className="flex cursor-pointer items-center justify-between rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5">
                  <span className="text-xs font-bold text-slate-700">
                    Active in search
                  </span>
                  <input
                    type="checkbox"
                    checked={form.isActive}
                    onChange={(e) => updateField("isActive", e.target.checked)}
                    className="h-4 w-4 accent-sky-700"
                  />
                </label>
              </div>

              <div className="sm:col-span-3">
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  Recent bookings highlight text
                </label>
                <input
                  type="text"
                  value={form.recentBookingsText}
                  onChange={(e) =>
                    updateField("recentBookingsText", e.target.value)
                  }
                  placeholder="e.g. 20+ people booked this cab in last 7 days"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm font-medium text-slate-900 focus:border-sky-600 focus:bg-white focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Footer Actions */}
          <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50 sm:text-sm"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-xl bg-sky-700 px-5 py-2.5 text-xs font-bold text-white shadow-xs transition hover:bg-sky-800 disabled:opacity-60 sm:text-sm"
            >
              <Check className="h-4 w-4" />
              <span>
                {submitting
                  ? "Saving..."
                  : editingVehicle
                    ? "Save changes"
                    : "Create vehicle"}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}