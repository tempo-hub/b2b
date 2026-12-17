"use client";

import React, { useMemo, useState } from "react";
import {
  Search,
  Users,
  ShieldAlert,
  ShieldCheck,
  Ban,
  UserCheck,
  Wallet,
  Calendar,
  Building2,
  Phone,
  Mail,
  AlertTriangle,
  X,
} from "lucide-react";

export interface UserItem {
  id: string;
  name: string;
  email: string;
  mobile: string;
  companyName: string;
  role: string;
  status: string;
  walletBalanceRupees: number;
  bookingCount: number;
  createdAtFormatted: string;
}

export default function AdminUsersClient({
  initialUsers,
}: {
  initialUsers: UserItem[];
}) {
  const [users, setUsers] = useState<UserItem[]>(initialUsers);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"ALL" | "ACTIVE" | "BLOCKED">("ALL");

  // Moderation Modal State
  const [moderatingUser, setModeratingUser] = useState<UserItem | null>(null);
  const [actionType, setActionType] = useState<"BLOCK" | "UNBLOCK">("BLOCK");
  const [reason, setReason] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const filteredUsers = useMemo(() => {
    return users.filter((u) => {
      if (statusFilter === "ACTIVE" && u.status !== "ACTIVE") return false;
      if (statusFilter === "BLOCKED" && u.status !== "BLOCKED") return false;

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          u.name.toLowerCase().includes(q) ||
          u.email.toLowerCase().includes(q) ||
          u.mobile.toLowerCase().includes(q) ||
          u.companyName.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [users, searchQuery, statusFilter]);

  const stats = useMemo(() => {
    const total = users.length;
    const active = users.filter((u) => u.status === "ACTIVE").length;
    const blocked = users.filter((u) => u.status === "BLOCKED").length;
    return { total, active, blocked };
  }, [users]);

  function openModerationModal(user: UserItem, type: "BLOCK" | "UNBLOCK") {
    setModeratingUser(user);
    setActionType(type);
    setReason(
      type === "BLOCK"
        ? "Irrelevant activity / policy violation"
        : "Authorized to resume operations"
    );
    setErrorMsg("");
  }

  async function handleConfirmAction() {
    if (!moderatingUser) return;
    setErrorMsg("");
    setSubmitting(true);

    try {
      const targetStatus = actionType === "BLOCK" ? "BLOCKED" : "ACTIVE";
      const res = await fetch(`/api/admin/users/${moderatingUser.id}/status`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: targetStatus, reason }),
      });

      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Failed to update user status.");
        return;
      }

      setUsers((prev) =>
        prev.map((u) =>
          u.id === moderatingUser.id ? { ...u, status: targetStatus } : u
        )
      );
      setModeratingUser(null);
    } catch {
      setErrorMsg("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-5">
      {/* Overview Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-sky-50 text-sky-600">
            <Users className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500">Total Registered Agents</p>
            <p className="text-xl font-extrabold text-slate-900">{stats.total}</p>
          </div>
        </div>

        <div className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500">Active Partners</p>
            <p className="text-xl font-extrabold text-emerald-700">{stats.active}</p>
          </div>
        </div>

        <div className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
            <ShieldAlert className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500">Blocked / Restricted</p>
            <p className="text-xl font-extrabold text-rose-700">{stats.blocked}</p>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3.5 rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
        <div className="relative w-full max-w-md">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by name, email, mobile, agency..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50/50 py-2.5 pr-4 pl-10 text-xs font-medium text-slate-900 focus:border-[#0284c7] focus:bg-white focus:outline-none sm:text-sm"
          />
        </div>

        <div className="flex items-center gap-1.5 rounded-xl bg-slate-100 p-1 text-xs font-bold">
          <button
            type="button"
            onClick={() => setStatusFilter("ALL")}
            className={`rounded-lg px-3.5 py-1.5 transition ${
              statusFilter === "ALL"
                ? "bg-white text-[#011c48] shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            All ({stats.total})
          </button>
          <button
            type="button"
            onClick={() => setStatusFilter("ACTIVE")}
            className={`rounded-lg px-3.5 py-1.5 transition ${
              statusFilter === "ACTIVE"
                ? "bg-white text-emerald-700 shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Active ({stats.active})
          </button>
          <button
            type="button"
            onClick={() => setStatusFilter("BLOCKED")}
            className={`rounded-lg px-3.5 py-1.5 transition ${
              statusFilter === "BLOCKED"
                ? "bg-white text-rose-700 shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Blocked ({stats.blocked})
          </button>
        </div>
      </div>

      {/* Users Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xs">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs sm:text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-bold text-slate-600 uppercase">
              <tr>
                <th className="px-5 py-3.5">Agent Details</th>
                <th className="px-5 py-3.5">Contact Information</th>
                <th className="px-5 py-3.5">Wallet & Usage</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-14 text-center text-slate-400 font-medium">
                    No users matching your search criteria.
                  </td>
                </tr>
              ) : (
                filteredUsers.map((u) => {
                  const isBlocked = u.status === "BLOCKED";
                  return (
                    <tr key={u.id} className="hover:bg-slate-50/50 transition">
                      {/* Name & Agency */}
                      <td className="px-5 py-4">
                        <div>
                          <p className="font-extrabold text-slate-900">{u.name}</p>
                          <div className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
                            <Building2 className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                            <span>{u.companyName}</span>
                          </div>
                          <div className="mt-1 flex items-center gap-1.5 text-[11px] text-slate-400">
                            <Calendar className="h-3.5 w-3.5 shrink-0" />
                            <span>Joined: {u.createdAtFormatted}</span>
                          </div>
                        </div>
                      </td>

                      {/* Contact Info */}
                      <td className="px-5 py-4">
                        <div className="space-y-1">
                          <div className="flex items-center gap-1.5 font-medium text-slate-800">
                            <Mail className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                            <span>{u.email}</span>
                          </div>
                          <div className="flex items-center gap-1.5 font-medium text-slate-800">
                            <Phone className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                            <span>{u.mobile}</span>
                          </div>
                        </div>
                      </td>

                      {/* Wallet & Activity */}
                      <td className="px-5 py-4">
                        <div>
                          <div className="flex items-center gap-1.5 font-bold text-slate-900">
                            <Wallet className="h-4 w-4 text-emerald-600 shrink-0" />
                            <span>₹{u.walletBalanceRupees.toLocaleString("en-IN")}</span>
                          </div>
                          <span className="mt-1 inline-flex rounded-md bg-sky-50 px-2 py-0.5 text-[11px] font-bold text-sky-700">
                            {u.bookingCount} Booking{u.bookingCount !== 1 ? "s" : ""}
                          </span>
                        </div>
                      </td>

                      {/* Status Badge */}
                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-extrabold uppercase ${
                            isBlocked
                              ? "bg-rose-50 text-rose-700 ring-1 ring-rose-200"
                              : "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200"
                          }`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${
                              isBlocked ? "bg-rose-500" : "bg-emerald-500"
                            }`}
                          />
                          {u.status}
                        </span>
                      </td>

                      {/* Moderation Trigger */}
                      <td className="px-5 py-4 text-right">
                        {isBlocked ? (
                          <button
                            type="button"
                            onClick={() => openModerationModal(u, "UNBLOCK")}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700 hover:bg-emerald-100"
                          >
                            <UserCheck className="h-3.5 w-3.5" />
                            <span>Unblock</span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => openModerationModal(u, "BLOCK")}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-700 hover:bg-rose-100"
                          >
                            <Ban className="h-3.5 w-3.5" />
                            <span>Block User</span>
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Moderation Action Modal */}
      {moderatingUser && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 p-4 backdrop-blur-xs"
        >
          <div className="w-full max-w-md overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
              <div className="flex items-center gap-2">
                <AlertTriangle
                  className={`h-5 w-5 ${
                    actionType === "BLOCK" ? "text-rose-600" : "text-emerald-600"
                  }`}
                />
                <h3 className="text-base font-extrabold text-slate-900">
                  {actionType === "BLOCK" ? "Block Agent Account" : "Unblock Agent Account"}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setModeratingUser(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              {errorMsg && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-700">
                  {errorMsg}
                </div>
              )}

              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs leading-relaxed">
                <p className="font-bold text-slate-900">{moderatingUser.name}</p>
                <p className="text-slate-500">{moderatingUser.companyName}</p>
                <p className="mt-1 text-slate-500">
                  Email: {moderatingUser.email} &bull; Mobile: {moderatingUser.mobile}
                </p>
              </div>

              {actionType === "BLOCK" ? (
                <p className="text-xs text-rose-800 bg-rose-50/70 p-3 rounded-xl border border-rose-100 leading-relaxed">
                  <strong>Warning:</strong> Blocking this user will restrict them from searching cabs, creating bookings, re-charging their wallet, or accessing portal resources.
                </p>
              ) : (
                <p className="text-xs text-emerald-800 bg-emerald-50/70 p-3 rounded-xl border border-emerald-100 leading-relaxed">
                  This will restore the agent&apos;s full access to the portal, allowing them to resume booking cabs and utilizing their wallet.
                </p>
              )}

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Reason for {actionType === "BLOCK" ? "blocking" : "unblocking"} <span className="text-rose-500">*</span>
                </label>
                <textarea
                  rows={3}
                  required
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="E.g., Suspicious activity, irrelevant bookings, policy violation..."
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/50 p-3 text-xs font-medium text-slate-900 focus:border-[#0284c7] focus:bg-white focus:outline-none sm:text-sm"
                />
              </div>

              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setModeratingUser(null)}
                  className="rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-bold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={submitting || !reason.trim()}
                  onClick={handleConfirmAction}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-extrabold text-white shadow-xs disabled:opacity-60 ${
                    actionType === "BLOCK"
                      ? "bg-rose-600 hover:bg-rose-700"
                      : "bg-emerald-600 hover:bg-emerald-700"
                  }`}
                >
                  {submitting ? "Updating..." : actionType === "BLOCK" ? "Confirm Block" : "Confirm Unblock"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}