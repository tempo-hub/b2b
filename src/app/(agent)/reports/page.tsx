"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Download,
  Calendar,
  Car,
  IndianRupee,
  CheckCircle2,
  Search,
} from "lucide-react";

interface TripReportRow {
  id: string;
  bookingId: string;
  date: string;
  route: string;
  tripType: "One Way" | "Round Trip" | "Local" | "Airport";
  vehicle: string;
  customerName: string;
  farePaise: number;
  commissionPaise: number;
  status: "Completed" | "Upcoming" | "Cancelled";
}

interface ReportSummary {
  totalTrips: number;
  completedTrips: number;
  grossBookingValuePaise: number;
  earningsPaise: number;
}

export default function ReportsPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [reports, setReports] = useState<TripReportRow[]>([]);
  const [summary, setSummary] = useState<ReportSummary>({
    totalTrips: 0,
    completedTrips: 0,
    grossBookingValuePaise: 0,
    earningsPaise: 0,
  });
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadReports() {
      try {
        const response = await fetch("/api/agent/reports", {
          cache: "no-store",
        });
        const result = (await response.json()) as {
          reports?: TripReportRow[];
          summary?: ReportSummary;
          error?: string;
        };
        if (!response.ok) {
          throw new Error(result.error ?? "Unable to load trip reports.");
        }
        if (!Array.isArray(result.reports) || !result.summary) {
          throw new Error("The reports response was invalid.");
        }
        if (!cancelled) {
          setReports(result.reports);
          setSummary(result.summary);
        }
      } catch (error) {
        if (!cancelled) {
          setLoadError(
            error instanceof Error
              ? error.message
              : "Unable to load trip reports.",
          );
        }
      }
    }

    void loadReports();
    return () => {
      cancelled = true;
    };
  }, []);

  const filteredReports = reports.filter((row) => {
    const matchesSearch =
      row.bookingId.toLowerCase().includes(searchQuery.toLowerCase()) ||
      row.route.toLowerCase().includes(searchQuery.toLowerCase()) ||
      row.customerName.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus =
      statusFilter === "ALL" || row.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleExportCsv = () => {
    const headers = [
      "Booking ID",
      "Date",
      "Route",
      "Trip Type",
      "Vehicle",
      "Customer",
      "Fare (INR)",
      "Commission (INR)",
      "Status",
    ];
    const rows = filteredReports.map((r) => [
      r.bookingId,
      r.date,
      `"${r.route}"`,
      r.tripType,
      r.vehicle,
      `"${r.customerName}"`,
      (r.farePaise / 100).toFixed(2),
      (r.commissionPaise / 100).toFixed(2),
      r.status,
    ]);
    const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "b2bcab-trip-reports.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  const formatPaise = (paise: number) =>
    `₹${(paise / 100).toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  const completionRate =
    summary.totalTrips === 0
      ? 0
      : Math.round((summary.completedTrips / summary.totalTrips) * 100);

  return (
    <main className="min-h-screen bg-[#f4f7fb] py-8">
      <div className="mx-auto max-w-6xl px-4">
        {/* Top Breadcrumb & Export */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0284c7] hover:text-[#0369a1]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Dashboard
            </Link>
            <h1 className="mt-1.5 text-2xl font-extrabold text-slate-900">
              Trip Reports
            </h1>
            <p className="text-sm text-slate-500">
              Track completed rides, agent margins, and downloadable billing logs.
            </p>
          </div>

          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-2 rounded-xl bg-[#072654] px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-[#0b3575]"
          >
            <Download className="h-4 w-4" />
            Export CSV
          </button>
        </div>

        {loadError && (
          <p
            role="alert"
            className="mb-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
          >
            {loadError}
          </p>
        )}

        {/* KPI Summary Cards */}
        <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-500 uppercase">
                Total Trips
              </span>
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-100 text-[#7c4dff]">
                <Car className="h-4 w-4" />
              </span>
            </div>
            <p className="mt-3 text-2xl font-extrabold text-slate-900">
              {summary.totalTrips.toLocaleString("en-IN")}
            </p>
            <p className="mt-1 text-xs font-medium text-emerald-600">
              {completionRate}% completed
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-white p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-500 uppercase">
                Gross Booking Value
              </span>
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-100 text-[#00a8d6]">
                <IndianRupee className="h-4 w-4" />
              </span>
            </div>
            <p className="mt-3 text-2xl font-extrabold text-slate-900">
              {formatPaise(summary.grossBookingValuePaise)}
            </p>
            <p className="mt-1 text-xs font-medium text-slate-500">
              Across non-cancelled bookings
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-white p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-500 uppercase">
                Your Total Earnings
              </span>
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-100 text-[#f58a07]">
                <CheckCircle2 className="h-4 w-4" />
              </span>
            </div>
            <p className="mt-3 text-2xl font-extrabold text-slate-900">
              {formatPaise(summary.earningsPaise)}
            </p>
            <p className="mt-1 text-xs font-medium text-emerald-600">
              Markup on completed trips
            </p>
          </div>
        </div>

        {/* Filters & Table */}
        <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-2xs">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-4">
            <div className="relative w-full max-w-xs">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search booking ID, city, customer..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pr-3 pl-9 text-xs font-medium text-slate-900 focus:border-[#0284c7] focus:bg-white focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-slate-400" />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 focus:border-[#0284c7] focus:outline-none"
              >
                <option value="ALL">All Statuses</option>
                <option value="Completed">Completed</option>
                <option value="Upcoming">Upcoming</option>
                <option value="Cancelled">Cancelled</option>
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50/80 text-[11px] font-bold tracking-wider text-slate-500 uppercase">
                <tr>
                  <th className="px-4 py-3">Booking ID</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Route</th>
                  <th className="px-4 py-3">Vehicle</th>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3 text-right">Fare</th>
                  <th className="px-4 py-3 text-right">Margin</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredReports.map((row) => (
                  <tr key={row.id} className="hover:bg-slate-50/60">
                    <td className="px-4 py-3.5 font-bold text-[#0284c7]">
                      {row.bookingId}
                    </td>
                    <td className="px-4 py-3.5 font-medium text-slate-600">
                      {row.date}
                    </td>
                    <td className="px-4 py-3.5">
                      <span className="font-bold text-slate-900">
                        {row.route}
                      </span>
                      <span className="ml-2 rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600">
                        {row.tripType}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 font-medium text-slate-700">
                      {row.vehicle}
                    </td>
                    <td className="px-4 py-3.5 font-medium text-slate-700">
                      {row.customerName}
                    </td>
                    <td className="px-4 py-3.5 text-right font-bold text-slate-900">
                      {formatPaise(row.farePaise)}
                    </td>
                    <td className="px-4 py-3.5 text-right font-bold text-emerald-600">
                      +{formatPaise(row.commissionPaise)}
                    </td>
                    <td className="px-4 py-3.5">
                      <span className="inline-flex rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
                        {row.status}
                      </span>
                    </td>
                  </tr>
                ))}
                {filteredReports.length === 0 && (
                  <tr>
                    <td
                      colSpan={8}
                      className="px-4 py-10 text-center text-sm font-medium text-slate-500"
                    >
                      No trip records match your filter.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </main>
  );
}