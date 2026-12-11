"use client";

import React, { useMemo, useState } from "react";
import {
  MapPin,
  Route as RouteIcon,
  Plus,
  Search,
  Pencil,
  Trash2,
  Check,
  X,
  Clock,
  Navigation,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import type { CityRecord, RouteRecord } from "@/types/location";

interface LocationManagerProps {
  initialCities: CityRecord[];
  initialRoutes: RouteRecord[];
}

function formatDuration(minutes: number): string {
  const hrs = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (hrs === 0) return `${mins}m`;
  if (mins === 0) return `${hrs}h`;
  return `${hrs}h ${mins}m`;
}

export default function LocationManager({
  initialCities,
  initialRoutes,
}: LocationManagerProps) {
  const [activeTab, setActiveTab] = useState<"CITIES" | "ROUTES">("CITIES");
  const [cities, setCities] = useState<CityRecord[]>(initialCities);
  const [routes, setRoutes] = useState<RouteRecord[]>(initialRoutes);
  const [searchQuery, setSearchQuery] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [banner, setBanner] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  // City form state (used for both Add and Edit)
  const [editingCityId, setEditingCityId] = useState<string | null>(null);
  const [cityName, setCityName] = useState("");
  const [cityState, setCityState] = useState("");
  const [cityLat, setCityLat] = useState("");
  const [cityLng, setCityLng] = useState("");
  const [cityIsActive, setCityIsActive] = useState(true);
  const [savingCity, setSavingCity] = useState(false);

  // Route form state (used for both Add and Edit)
  const [editingRouteId, setEditingRouteId] = useState<string | null>(null);
  const [fromCityId, setFromCityId] = useState(initialCities[0]?.id ?? "");
  const [toCityId, setToCityId] = useState(initialCities[1]?.id ?? "");
  const [distanceKm, setDistanceKm] = useState("");
  const [durationMin, setDurationMin] = useState("");
  const [savingRoute, setSavingRoute] = useState(false);

  const filteredCities = useMemo(() => {
    if (!searchQuery.trim()) return cities;
    const q = searchQuery.toLowerCase();
    return cities.filter(
      (c) =>
        c.name.toLowerCase().includes(q) || c.state.toLowerCase().includes(q),
    );
  }, [cities, searchQuery]);

  const filteredRoutes = useMemo(() => {
    if (!searchQuery.trim()) return routes;
    const q = searchQuery.toLowerCase();
    return routes.filter(
      (r) =>
        r.fromCity.name.toLowerCase().includes(q) ||
        r.toCity.name.toLowerCase().includes(q) ||
        r.fromCity.state.toLowerCase().includes(q) ||
        r.toCity.state.toLowerCase().includes(q),
    );
  }, [routes, searchQuery]);

  function resetCityForm() {
    setEditingCityId(null);
    setCityName("");
    setCityState("");
    setCityLat("");
    setCityLng("");
    setCityIsActive(true);
  }

  function startEditCity(city: CityRecord) {
    setEditingCityId(city.id);
    setCityName(city.name);
    setCityState(city.state);
    setCityLat(city.lat !== null ? String(city.lat) : "");
    setCityLng(city.lng !== null ? String(city.lng) : "");
    setCityIsActive(city.isActive);
    setBanner(null);
  }

  async function handleSaveCity(e: React.FormEvent) {
    e.preventDefault();
    setBanner(null);
    setSavingCity(true);

    try {
      const url = editingCityId
        ? `/api/locations/cities/${editingCityId}`
        : "/api/locations/cities";
      const method = editingCityId ? "PATCH" : "POST";

      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: cityName,
          state: cityState,
          lat: cityLat,
          lng: cityLng,
          isActive: cityIsActive,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        setBanner({
          type: "error",
          text: data.error || "Unable to save city.",
        });
        return;
      }

      if (editingCityId) {
        setCities((prev) =>
          prev.map((c) => (c.id === editingCityId ? data.city : c)),
        );
        setRoutes((prev) =>
          prev.map((r) => ({
            ...r,
            fromCity:
              r.fromCityId === editingCityId
                ? {
                    id: data.city.id,
                    name: data.city.name,
                    state: data.city.state,
                  }
                : r.fromCity,
            toCity:
              r.toCityId === editingCityId
                ? {
                    id: data.city.id,
                    name: data.city.name,
                    state: data.city.state,
                  }
                : r.toCity,
          })),
        );
        setBanner({
          type: "success",
          text: `Updated "${data.city.name}, ${data.city.state}".`,
        });
      } else {
        setCities((prev) =>
          [...prev, data.city].sort((a, b) => a.name.localeCompare(b.name)),
        );
        if (!fromCityId) setFromCityId(data.city.id);
        else if (!toCityId) setToCityId(data.city.id);
        setBanner({
          type: "success",
          text: `Added "${data.city.name}, ${data.city.state}".`,
        });
      }

      resetCityForm();
    } catch {
      setBanner({
        type: "error",
        text: "Network error while saving city.",
      });
    } finally {
      setSavingCity(false);
    }
  }

  async function handleToggleCityStatus(city: CityRecord) {
    setBusyId(city.id);
    setBanner(null);

    try {
      const response = await fetch(`/api/locations/cities/${city.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !city.isActive }),
      });
      const data = await response.json();
      if (!response.ok) {
        setBanner({
          type: "error",
          text: data.error || "Failed to update city status.",
        });
        return;
      }

      setCities((prev) =>
        prev.map((c) => (c.id === city.id ? data.city : c)),
      );
    } catch {
      setBanner({
        type: "error",
        text: "Network error while updating city status.",
      });
    } finally {
      setBusyId(null);
    }
  }

  async function handleDeleteCity(city: CityRecord) {
    if (!window.confirm(`Delete "${city.name}, ${city.state}"?`)) return;

    setBusyId(city.id);
    setBanner(null);

    try {
      const response = await fetch(`/api/locations/cities/${city.id}`, {
        method: "DELETE",
      });
      const data = await response.json();
      if (!response.ok) {
        setBanner({
          type: "error",
          text: data.error || "Unable to delete city.",
        });
        return;
      }

      setCities((prev) => prev.filter((c) => c.id !== city.id));
      if (editingCityId === city.id) resetCityForm();
      setBanner({
        type: "success",
        text: `Deleted "${city.name}".`,
      });
    } catch {
      setBanner({
        type: "error",
        text: "Network error while deleting city.",
      });
    } finally {
      setBusyId(null);
    }
  }

  function resetRouteForm() {
    setEditingRouteId(null);
    setDistanceKm("");
    setDurationMin("");
  }

  function startEditRoute(route: RouteRecord) {
    setEditingRouteId(route.id);
    setFromCityId(route.fromCityId);
    setToCityId(route.toCityId);
    setDistanceKm(String(route.distanceKm));
    setDurationMin(String(route.durationMin));
    setBanner(null);
  }

  async function handleSaveRoute(e: React.FormEvent) {
    e.preventDefault();
    setBanner(null);
    setSavingRoute(true);

    try {
      const url = editingRouteId
        ? `/api/locations/routes/${editingRouteId}`
        : "/api/locations/routes";
      const method = editingRouteId ? "PATCH" : "POST";

      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fromCityId,
          toCityId,
          distanceKm: Number(distanceKm),
          durationMin: parseInt(durationMin, 10),
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        setBanner({
          type: "error",
          text: data.error || "Unable to save route.",
        });
        return;
      }

      if (editingRouteId) {
        setRoutes((prev) =>
          prev.map((r) => (r.id === editingRouteId ? data.route : r)),
        );
        setBanner({
          type: "success",
          text: `Updated route ${data.route.fromCity.name} → ${data.route.toCity.name}.`,
        });
      } else {
        setRoutes((prev) => [data.route, ...prev]);
        setBanner({
          type: "success",
          text: `Added route ${data.route.fromCity.name} → ${data.route.toCity.name}.`,
        });
      }

      resetRouteForm();
    } catch {
      setBanner({
        type: "error",
        text: "Network error while saving route.",
      });
    } finally {
      setSavingRoute(false);
    }
  }

  async function handleDeleteRoute(route: RouteRecord) {
    if (
      !window.confirm(
        `Delete route ${route.fromCity.name} → ${route.toCity.name}?`,
      )
    ) {
      return;
    }

    setBusyId(route.id);
    setBanner(null);

    try {
      const response = await fetch(`/api/locations/routes/${route.id}`, {
        method: "DELETE",
      });
      const data = await response.json();
      if (!response.ok) {
        setBanner({
          type: "error",
          text: data.error || "Unable to delete route.",
        });
        return;
      }

      setRoutes((prev) => prev.filter((r) => r.id !== route.id));
      if (editingRouteId === route.id) resetRouteForm();
      setBanner({
        type: "success",
        text: `Deleted route ${route.fromCity.name} → ${route.toCity.name}.`,
      });
    } catch {
      setBanner({
        type: "error",
        text: "Network error while deleting route.",
      });
    } finally {
      setBusyId(null);
    }
  }

  return (
    <>
      {/* Page Header */}
      <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-sky-700">
            Service coverage &amp; distances
          </p>
          <h1 className="mt-1 text-2xl font-extrabold text-slate-900">
            Locations &amp; routes
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Manage serviceable cities and intercity route distances and travel durations.
          </p>
        </div>

        {/* Section Switcher */}
        <div className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white p-1">
          <button
            type="button"
            onClick={() => {
              setActiveTab("CITIES");
              setSearchQuery("");
            }}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-bold transition sm:text-sm ${
              activeTab === "CITIES"
                ? "bg-sky-700 text-white"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <MapPin className="h-4 w-4" />
            <span>Cities ({cities.length})</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab("ROUTES");
              setSearchQuery("");
            }}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-bold transition sm:text-sm ${
              activeTab === "ROUTES"
                ? "bg-sky-700 text-white"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <RouteIcon className="h-4 w-4" />
            <span>Routes ({routes.length})</span>
          </button>
        </div>
      </div>

      {/* Status Alert Banner */}
      {banner && (
        <div
          role="status"
          className={`mb-5 flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-xs font-semibold sm:text-sm ${
            banner.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-rose-200 bg-rose-50 text-rose-800"
          }`}
        >
          <div className="flex items-center gap-2">
            {banner.type === "success" ? (
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
            ) : (
              <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
            )}
            <span>{banner.text}</span>
          </div>
          <button
            type="button"
            onClick={() => setBanner(null)}
            className="text-xs underline opacity-75 hover:opacity-100"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* ==================== TAB 1: CITIES ==================== */}
      {activeTab === "CITIES" && (
        <div className="space-y-6">
          {/* Add / Edit City Card */}
          <form
            onSubmit={handleSaveCity}
            className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6"
          >
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-sm font-bold text-slate-900">
                {editingCityId ? "Edit city" : "Add new city"}
              </h2>
              {editingCityId && (
                <button
                  type="button"
                  onClick={resetCityForm}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-slate-800"
                >
                  <X className="h-3.5 w-3.5" />
                  Cancel edit
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-6">
              <div className="lg:col-span-2">
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  City name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={cityName}
                  onChange={(e) => setCityName(e.target.value)}
                  placeholder="e.g. Lucknow"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm font-semibold text-slate-900 focus:border-sky-600 focus:bg-white focus:outline-none"
                />
              </div>

              <div className="lg:col-span-2">
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  State <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={cityState}
                  onChange={(e) => setCityState(e.target.value)}
                  placeholder="e.g. Uttar Pradesh"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm font-semibold text-slate-900 focus:border-sky-600 focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  Latitude (opt.)
                </label>
                <input
                  type="number"
                  step="any"
                  value={cityLat}
                  onChange={(e) => setCityLat(e.target.value)}
                  placeholder="26.8467"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm font-medium text-slate-900 focus:border-sky-600 focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  Longitude (opt.)
                </label>
                <input
                  type="number"
                  step="any"
                  value={cityLng}
                  onChange={(e) => setCityLng(e.target.value)}
                  placeholder="80.9462"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm font-medium text-slate-900 focus:border-sky-600 focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
              <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-bold text-slate-700">
                <input
                  type="checkbox"
                  checked={cityIsActive}
                  onChange={(e) => setCityIsActive(e.target.checked)}
                  className="h-4 w-4 accent-sky-700"
                />
                <span>Active for booking search</span>
              </label>

              <button
                type="submit"
                disabled={savingCity}
                className="inline-flex items-center gap-2 rounded-xl bg-sky-700 px-5 py-2.5 text-xs font-bold text-white transition hover:bg-sky-800 disabled:opacity-60 sm:text-sm"
              >
                {editingCityId ? (
                  <>
                    <Check className="h-4 w-4" />
                    <span>{savingCity ? "Updating..." : "Update city"}</span>
                  </>
                ) : (
                  <>
                    <Plus className="h-4 w-4" />
                    <span>{savingCity ? "Saving..." : "Add city"}</span>
                  </>
                )}
              </button>
            </div>
          </form>

          {/* Saved Cities Table */}
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
              <h2 className="text-sm font-bold text-slate-900">
                Saved cities ({filteredCities.length})
              </h2>

              <div className="relative w-full max-w-xs">
                <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Filter by city or state..."
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pr-3 pl-9 text-xs font-medium text-slate-900 focus:border-sky-600 focus:bg-white focus:outline-none sm:text-sm"
                />
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[680px] text-left text-sm">
                <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-500">
                  <tr>
                    <th className="px-5 py-3">City</th>
                    <th className="px-5 py-3">State</th>
                    <th className="px-5 py-3">Coordinates</th>
                    <th className="px-5 py-3">Linked routes</th>
                    <th className="px-5 py-3">Status</th>
                    <th className="px-5 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredCities.map((city) => {
                    const isBusy = busyId === city.id;
                    const linkedCount =
                      (city._count?.routesFrom ?? 0) +
                      (city._count?.routesTo ?? 0);

                    return (
                      <tr key={city.id} className="hover:bg-slate-50/60">
                        <td className="px-5 py-3.5 font-bold text-slate-900">
                          {city.name}
                        </td>
                        <td className="px-5 py-3.5 text-slate-700">
                          {city.state}
                        </td>
                        <td className="px-5 py-3.5 text-xs text-slate-500">
                          {city.lat !== null && city.lng !== null
                            ? `${city.lat.toFixed(4)}, ${city.lng.toFixed(4)}`
                            : "—"}
                        </td>
                        <td className="px-5 py-3.5 text-xs font-semibold text-slate-600">
                          {linkedCount} route{linkedCount === 1 ? "" : "s"}
                        </td>
                        <td className="px-5 py-3.5">
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleToggleCityStatus(city)}
                            className={`rounded-full px-2.5 py-1 text-xs font-semibold transition ${
                              city.isActive
                                ? "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                            }`}
                          >
                            {city.isActive ? "Active" : "Inactive"}
                          </button>
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => startEditCity(city)}
                              title="Edit city"
                              className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:border-sky-300 hover:bg-sky-50 hover:text-sky-700 disabled:opacity-50"
                            >
                              <Pencil className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => handleDeleteCity(city)}
                              title="Delete city"
                              className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700 disabled:opacity-50"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}

                  {filteredCities.length === 0 && (
                    <tr>
                      <td
                        colSpan={6}
                        className="px-5 py-10 text-center text-sm text-slate-500"
                      >
                        No cities found. Add your first city above.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ==================== TAB 2: ROUTES ==================== */}
      {activeTab === "ROUTES" && (
        <div className="space-y-6">
          {/* Add / Edit Route Card */}
          <form
            onSubmit={handleSaveRoute}
            className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6"
          >
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-sm font-bold text-slate-900">
                {editingRouteId ? "Edit route" : "Add new intercity route"}
              </h2>
              {editingRouteId && (
                <button
                  type="button"
                  onClick={resetRouteForm}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-slate-800"
                >
                  <X className="h-3.5 w-3.5" />
                  Cancel edit
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  From city <span className="text-rose-500">*</span>
                </label>
                <select
                  required
                  value={fromCityId}
                  onChange={(e) => setFromCityId(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm font-semibold text-slate-900 focus:border-sky-600 focus:bg-white focus:outline-none"
                >
                  <option value="" disabled>
                    Select origin city
                  </option>
                  {cities.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.state})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  To city <span className="text-rose-500">*</span>
                </label>
                <select
                  required
                  value={toCityId}
                  onChange={(e) => setToCityId(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm font-semibold text-slate-900 focus:border-sky-600 focus:bg-white focus:outline-none"
                >
                  <option value="" disabled>
                    Select destination city
                  </option>
                  {cities.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.state})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  Distance (km) <span className="text-rose-500">*</span>
                </label>
                <input
                  type="number"
                  step="0.1"
                  min={1}
                  required
                  value={distanceKm}
                  onChange={(e) => setDistanceKm(e.target.value)}
                  placeholder="e.g. 535"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm font-semibold text-slate-900 focus:border-sky-600 focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  Duration (minutes) <span className="text-rose-500">*</span>
                </label>
                <input
                  type="number"
                  min={1}
                  required
                  value={durationMin}
                  onChange={(e) => setDurationMin(e.target.value)}
                  placeholder="e.g. 480 (8 hrs)"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm font-semibold text-slate-900 focus:border-sky-600 focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <div className="mt-4 flex justify-end border-t border-slate-100 pt-4">
              <button
                type="submit"
                disabled={savingRoute || cities.length < 2}
                className="inline-flex items-center gap-2 rounded-xl bg-sky-700 px-5 py-2.5 text-xs font-bold text-white transition hover:bg-sky-800 disabled:opacity-60 sm:text-sm"
              >
                {editingRouteId ? (
                  <>
                    <Check className="h-4 w-4" />
                    <span>{savingRoute ? "Updating..." : "Update route"}</span>
                  </>
                ) : (
                  <>
                    <Plus className="h-4 w-4" />
                    <span>{savingRoute ? "Saving..." : "Add route"}</span>
                  </>
                )}
              </button>
            </div>
          </form>

          {/* Saved Routes Table */}
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
              <h2 className="text-sm font-bold text-slate-900">
                Saved routes ({filteredRoutes.length})
              </h2>

              <div className="relative w-full max-w-xs">
                <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search origin or destination..."
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pr-3 pl-9 text-xs font-medium text-slate-900 focus:border-sky-600 focus:bg-white focus:outline-none sm:text-sm"
                />
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[680px] text-left text-sm">
                <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-500">
                  <tr>
                    <th className="px-5 py-3">Route</th>
                    <th className="px-5 py-3">Distance</th>
                    <th className="px-5 py-3">Est. duration</th>
                    <th className="px-5 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredRoutes.map((route) => {
                    const isBusy = busyId === route.id;
                    return (
                      <tr key={route.id} className="hover:bg-slate-50/60">
                        <td className="px-5 py-3.5">
                          <p className="font-bold text-slate-900">
                            {route.fromCity.name} &rarr; {route.toCity.name}
                          </p>
                          <p className="mt-0.5 text-xs text-slate-500">
                            {route.fromCity.state} to {route.toCity.state}
                          </p>
                        </td>
                        <td className="px-5 py-3.5">
                          <span className="inline-flex items-center gap-1.5 font-bold text-slate-800">
                            <Navigation className="h-3.5 w-3.5 text-sky-700" />
                            {route.distanceKm} km
                          </span>
                        </td>
                        <td className="px-5 py-3.5">
                          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600">
                            <Clock className="h-3.5 w-3.5 text-slate-400" />
                            {formatDuration(route.durationMin)} ({route.durationMin}{" "}
                            min)
                          </span>
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => startEditRoute(route)}
                              title="Edit route"
                              className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:border-sky-300 hover:bg-sky-50 hover:text-sky-700 disabled:opacity-50"
                            >
                              <Pencil className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => handleDeleteRoute(route)}
                              title="Delete route"
                              className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700 disabled:opacity-50"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}

                  {filteredRoutes.length === 0 && (
                    <tr>
                      <td
                        colSpan={4}
                        className="px-5 py-10 text-center text-sm text-slate-500"
                      >
                        {cities.length < 2
                          ? "Add at least two cities first before creating routes."
                          : "No routes configured yet."}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </>
  );
}