"use client";

import React, { useMemo, useState } from "react";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  CarFront,
  CheckCircle2,
  EyeOff,
  Users,
  Briefcase,
  Star,
  AlertCircle,
} from "lucide-react";
import type { VehicleTypeRecord } from "@/types/vehicle";
import VehicleFormModal from "@/components/admin/VehicleFormModal";

interface VehicleManagerProps {
  initialVehicles: VehicleTypeRecord[];
}

export default function VehicleManager({
  initialVehicles,
}: VehicleManagerProps) {
  const [vehicles, setVehicles] =
    useState<VehicleTypeRecord[]>(initialVehicles);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"ALL" | "ACTIVE" | "HIDDEN">(
    "ALL",
  );
  const [modalOpen, setModalOpen] = useState(false);
  const [editingVehicle, setEditingVehicle] =
    useState<VehicleTypeRecord | null>(null);
  const [bannerMessage, setBannerMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const filteredVehicles = useMemo(() => {
    return vehicles.filter((v) => {
      if (statusFilter === "ACTIVE" && !v.isActive) return false;
      if (statusFilter === "HIDDEN" && v.isActive) return false;

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matches =
          v.name.toLowerCase().includes(q) ||
          v.modelsLabel.toLowerCase().includes(q) ||
          v.subTitle.toLowerCase().includes(q);
        if (!matches) return false;
      }
      return true;
    });
  }, [vehicles, searchQuery, statusFilter]);

  const activeCount = useMemo(
    () => vehicles.filter((v) => v.isActive).length,
    [vehicles],
  );

  function openCreateModal() {
    setEditingVehicle(null);
    setModalOpen(true);
  }

  function openEditModal(vehicle: VehicleTypeRecord) {
    setEditingVehicle(vehicle);
    setModalOpen(true);
  }

  function handleSaved(saved: VehicleTypeRecord, isEdit: boolean) {
    if (isEdit) {
      setVehicles((prev) =>
        prev.map((item) => (item.id === saved.id ? saved : item)),
      );
      setBannerMessage({
        type: "success",
        text: `Updated "${saved.name}" (₹${saved.pricePerKm}/km).`,
      });
    } else {
      setVehicles((prev) => [saved, ...prev]);
      setBannerMessage({
        type: "success",
        text: `Added "${saved.name}" at ₹${saved.pricePerKm}/km.`,
      });
    }
  }

  async function handleToggleActive(vehicle: VehicleTypeRecord) {
    setBusyId(vehicle.id);
    setBannerMessage(null);

    try {
      const response = await fetch(`/api/vehicles/${vehicle.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !vehicle.isActive }),
      });

      const data = await response.json();
      if (!response.ok) {
        setBannerMessage({
          type: "error",
          text: data.error || "Failed to update visibility.",
        });
        return;
      }

      setVehicles((prev) =>
        prev.map((item) => (item.id === vehicle.id ? data.vehicle : item)),
      );
      setBannerMessage({
        type: "success",
        text: `${data.vehicle.name} is now ${
          data.vehicle.isActive ? "visible to agents" : "hidden from search"
        }.`,
      });
    } catch {
      setBannerMessage({
        type: "error",
        text: "Network error while updating status.",
      });
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(vehicle: VehicleTypeRecord) {
    const confirmed = window.confirm(
      `Delete "${vehicle.name}"? This action cannot be undone.`,
    );
    if (!confirmed) return;

    setBusyId(vehicle.id);
    setBannerMessage(null);

    try {
      const response = await fetch(`/api/vehicles/${vehicle.id}`, {
        method: "DELETE",
      });

      const data = await response.json();
      if (!response.ok) {
        setBannerMessage({
          type: "error",
          text: data.error || "Could not delete vehicle type.",
        });
        return;
      }

      setVehicles((prev) => prev.filter((item) => item.id !== vehicle.id));
      setBannerMessage({
        type: "success",
        text: `Deleted "${vehicle.name}".`,
      });
    } catch {
      setBannerMessage({
        type: "error",
        text: "Network error while deleting vehicle.",
      });
    } finally {
      setBusyId(null);
    }
  }

  return (
    <>
      {/* Top Page Title & Primary CTA */}
      <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-sky-700">
            Fleet &amp; per-km rate management
          </p>
          <h1 className="mt-1 text-2xl font-extrabold text-slate-900">
            Vehicle types
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Configure cab categories and set per-kilometer rates (₹/km) used to calculate trip fares.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center gap-2 rounded-xl bg-sky-700 px-4 py-2.5 text-sm font-bold text-white shadow-xs transition hover:bg-sky-800"
        >
          <Plus className="h-4 w-4" />
          <span>Add vehicle</span>
        </button>
      </div>

      {/* Feedback Alert Banner */}
      {bannerMessage && (
        <div
          role="status"
          className={`mb-5 flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-xs font-semibold sm:text-sm ${
            bannerMessage.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-rose-200 bg-rose-50 text-rose-800"
          }`}
        >
          <div className="flex items-center gap-2">
            {bannerMessage.type === "success" ? (
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
            ) : (
              <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
            )}
            <span>{bannerMessage.text}</span>
          </div>
          <button
            type="button"
            onClick={() => setBannerMessage(null)}
            className="text-xs underline opacity-75 hover:opacity-100"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Quick Summary Cards */}
      <section
        aria-label="Vehicle summary"
        className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3"
      >
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Total categories
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-50 text-sky-700">
              <CarFront className="h-5 w-5" />
            </span>
          </div>
          <p className="mt-3 text-2xl font-extrabold text-slate-900">
            {vehicles.length}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Configured in platform database
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Active in search
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
              <CheckCircle2 className="h-5 w-5" />
            </span>
          </div>
          <p className="mt-3 text-2xl font-extrabold text-slate-900">
            {activeCount}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Visible to B2B travel agents
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Hidden categories
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
              <EyeOff className="h-5 w-5" />
            </span>
          </div>
          <p className="mt-3 text-2xl font-extrabold text-slate-900">
            {vehicles.length - activeCount}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Paused without deleting history
          </p>
        </div>
      </section>

      {/* Saved Vehicles Table Card */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        {/* Filter Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
          <div className="relative w-full max-w-xs">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search category, model, badge..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pr-3 pl-9 text-xs font-medium text-slate-900 focus:border-sky-600 focus:bg-white focus:outline-none sm:text-sm"
            />
          </div>

          <div className="flex items-center gap-1.5 rounded-xl bg-slate-100 p-1">
            {(["ALL", "ACTIVE", "HIDDEN"] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setStatusFilter(tab)}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                  statusFilter === tab
                    ? "bg-white text-slate-900 shadow-2xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {tab === "ALL"
                  ? "All"
                  : tab === "ACTIVE"
                    ? "Active"
                    : "Hidden"}
              </button>
            ))}
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[780px] text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3">Category &amp; Models</th>
                <th className="px-5 py-3">Capacity</th>
                <th className="px-5 py-3">Rating</th>
                <th className="px-5 py-3">Rate (/km)</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredVehicles.map((vehicle) => {
                const isBusy = busyId === vehicle.id;
                return (
                  <tr key={vehicle.id} className="hover:bg-slate-50/60">
                    {/* Category & Models */}
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="flex h-11 w-14 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-sky-50 text-sky-700">
                          {vehicle.image ? (
                            <img
                              src={vehicle.image}
                              alt={vehicle.name}
                              className="h-full w-full object-contain"
                            />
                          ) : (
                            <CarFront className="h-5 w-5" />
                          )}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <p className="font-bold text-slate-900">
                              {vehicle.name}
                            </p>
                            {vehicle.subTitle && (
                              <span className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600">
                                {vehicle.subTitle}
                              </span>
                            )}
                          </div>
                          <p className="mt-0.5 text-xs text-slate-500">
                            {vehicle.modelsLabel
                              ? `${vehicle.modelsLabel} ${vehicle.similarSuffix}`
                              : "No models listed"}
                          </p>
                        </div>
                      </div>
                    </td>

                    {/* Capacity */}
                    <td className="px-5 py-3.5 text-xs font-semibold text-slate-700">
                      <div className="flex items-center gap-3">
                        <span className="inline-flex items-center gap-1">
                          <Users className="h-3.5 w-3.5 text-slate-400" />
                          {vehicle.seats} Seats
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Briefcase className="h-3.5 w-3.5 text-slate-400" />
                          {vehicle.luggage} Bags
                        </span>
                        <span className="rounded bg-sky-50 px-1.5 py-0.5 text-[11px] font-bold text-sky-700">
                          {vehicle.isAc ? "AC" : "Non-AC"}
                        </span>
                      </div>
                    </td>

                    {/* Rating */}
                    <td className="px-5 py-3.5 text-xs">
                      <div className="inline-flex items-center gap-1 rounded bg-emerald-600 px-1.5 py-0.5 font-bold text-white">
                        <Star className="h-3 w-3 fill-current" />
                        <span>{vehicle.rating.toFixed(1)}</span>
                      </div>
                      <p className="mt-1 text-[11px] text-slate-500">
                        {vehicle.ratingsCount.toLocaleString("en-IN")} ratings
                      </p>
                    </td>

                    {/* Rate (/km) */}
                    <td className="px-5 py-3.5">
                      <span className="text-base font-extrabold text-slate-900">
                        ₹{vehicle.pricePerKm.toLocaleString("en-IN")}
                      </span>
                      <span className="ml-0.5 text-xs font-semibold text-slate-500">
                        /km
                      </span>
                    </td>

                    {/* Status Toggle */}
                    <td className="px-5 py-3.5">
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleToggleActive(vehicle)}
                        className={`rounded-full px-2.5 py-1 text-xs font-semibold transition ${
                          vehicle.isActive
                            ? "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                            : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                        }`}
                      >
                        {vehicle.isActive ? "Active" : "Hidden"}
                      </button>
                    </td>

                    {/* Actions */}
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => openEditModal(vehicle)}
                          title="Edit vehicle"
                          className="rounded-lg border border-slate-200 p-2 text-slate-600 transition hover:border-sky-300 hover:bg-sky-50 hover:text-sky-700 disabled:opacity-50"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleDelete(vehicle)}
                          title="Delete vehicle"
                          className="rounded-lg border border-slate-200 p-2 text-slate-600 transition hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700 disabled:opacity-50"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}

              {filteredVehicles.length === 0 && (
                <tr>
                  <td
                    colSpan={6}
                    className="px-5 py-12 text-center text-sm text-slate-500"
                  >
                    {vehicles.length === 0
                      ? 'No vehicle categories saved yet. Click "Add vehicle" to create your first cab option.'
                      : "No vehicle categories match your current filter."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Create / Edit Modal */}
      <VehicleFormModal
        isOpen={modalOpen}
        editingVehicle={editingVehicle}
        onClose={() => setModalOpen(false)}
        onSaved={handleSaved}
      />
    </>
  );
}