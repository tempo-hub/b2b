"use client";

import React, { useMemo, useState } from "react";
import {
  Search,
  ArrowDownLeft,
  ArrowUpRight,
  Copy,
  Check,
  Receipt,
  Wallet,
  UserCheck,
  Eye,
  X,
} from "lucide-react";
import type { AdminTransactionItem } from "@/types/admin-transaction";

interface AdminTransactionsManagerProps {
  initialTransactions: AdminTransactionItem[];
}

function formatPaise(paise: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(paise / 100);
}

function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function AdminTransactionsManager({
  initialTransactions,
}: AdminTransactionsManagerProps) {
  const [transactions] = useState<AdminTransactionItem[]>(initialTransactions);
  const [typeFilter, setTypeFilter] = useState<"ALL" | "CREDIT" | "DEBIT">(
    "ALL",
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [selectedTx, setSelectedTx] = useState<AdminTransactionItem | null>(
    null,
  );

  const filteredTransactions = useMemo(() => {
    return transactions.filter((tx) => {
      if (typeFilter !== "ALL" && tx.type !== typeFilter) return false;

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          tx.id.toLowerCase().includes(q) ||
          tx.userId.toLowerCase().includes(q) ||
          (tx.refId ?? "").toLowerCase().includes(q) ||
          tx.agentName.toLowerCase().includes(q) ||
          tx.companyName.toLowerCase().includes(q) ||
          tx.agentEmail.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [transactions, typeFilter, searchQuery]);

  const totals = useMemo(() => {
    let totalCreditPaise = 0;
    let totalDebitPaise = 0;
    const uniqueUsers = new Set<string>();

    for (const tx of transactions) {
      uniqueUsers.add(tx.userId);
      if (tx.type === "CREDIT") totalCreditPaise += tx.amountPaise;
      else totalDebitPaise += tx.amountPaise;
    }

    return {
      totalCreditPaise,
      totalDebitPaise,
      uniqueAgentCount: uniqueUsers.size,
    };
  }, [transactions]);

  async function handleCopy(text: string, key: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(key);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // ignore clipboard error
    }
  }

  return (
    <>
      {/* Page Header */}
      <div className="mb-7">
        <p className="text-xs font-bold uppercase tracking-wider text-sky-700">
          Financial ledger &amp; audit
        </p>
        <h1 className="mt-1 text-2xl font-extrabold text-slate-900">
          All wallet transactions
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Inspect every credit, booking debit, reference ID, and the exact User ID behind each transaction.
        </p>
      </div>

      {/* Summary Cards */}
      <section
        aria-label="Transaction metrics"
        className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3"
      >
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Total wallet credits
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
              <ArrowDownLeft className="h-5 w-5" />
            </span>
          </div>
          <p className="mt-3 text-2xl font-extrabold text-slate-900">
            {formatPaise(totals.totalCreditPaise)}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Top-ups &amp; cancellation refunds
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Total booking debits
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-50 text-rose-700">
              <ArrowUpRight className="h-5 w-5" />
            </span>
          </div>
          <p className="mt-3 text-2xl font-extrabold text-slate-900">
            {formatPaise(totals.totalDebitPaise)}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Net fares deducted for bookings
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Transacting users
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-50 text-sky-700">
              <UserCheck className="h-5 w-5" />
            </span>
          </div>
          <p className="mt-3 text-2xl font-extrabold text-slate-900">
            {totals.uniqueAgentCount.toLocaleString("en-IN")}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Across {transactions.length.toLocaleString("en-IN")} ledger entries
          </p>
        </div>
      </section>

      {/* Transactions Table Card */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        {/* Filter & Search Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
          <div className="relative w-full max-w-md">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by User ID, Txn ID, Ref ID, agent or company..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pr-3 pl-9 text-xs font-medium text-slate-900 focus:border-sky-600 focus:bg-white focus:outline-none sm:text-sm"
            />
          </div>

          <div className="flex items-center gap-1.5 rounded-xl bg-slate-100 p-1">
            {(["ALL", "CREDIT", "DEBIT"] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setTypeFilter(tab)}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                  typeFilter === tab
                    ? "bg-white text-slate-900 shadow-2xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {tab === "ALL"
                  ? "All"
                  : tab === "CREDIT"
                    ? "Credits"
                    : "Debits"}
              </button>
            ))}
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[960px] text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3">Transaction &amp; Ref</th>
                <th className="px-5 py-3">User ID</th>
                <th className="px-5 py-3">Agent / Company</th>
                <th className="px-5 py-3">Type</th>
                <th className="px-5 py-3 text-right">Amount</th>
                <th className="px-5 py-3 text-right">Closing Balance</th>
                <th className="px-5 py-3 text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredTransactions.map((tx) => {
                const isCredit = tx.type === "CREDIT";
                const userCopyKey = `user-${tx.id}`;

                return (
                  <tr key={tx.id} className="hover:bg-slate-50/60">
                    {/* Transaction ID & Ref ID */}
                    <td className="px-5 py-3.5">
                      <p className="font-bold text-slate-900">
                        {tx.refId || tx.id}
                      </p>
                      <p className="mt-0.5 font-mono text-[11px] text-slate-500">
                        {tx.id}
                      </p>
                      <p className="mt-0.5 text-[11px] text-slate-400">
                        {formatDateTime(tx.createdAt)}
                      </p>
                    </td>

                    {/* Exact User ID with Copy Button */}
                    <td className="px-5 py-3.5">
                      <div className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1">
                        <code className="font-mono text-xs font-semibold text-slate-800">
                          {tx.userId}
                        </code>
                        <button
                          type="button"
                          onClick={() => handleCopy(tx.userId, userCopyKey)}
                          title="Copy User ID"
                          className="text-slate-400 hover:text-sky-700"
                        >
                          {copiedId === userCopyKey ? (
                            <Check className="h-3.5 w-3.5 text-emerald-600" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" />
                          )}
                        </button>
                      </div>
                    </td>

                    {/* Agent & Company */}
                    <td className="px-5 py-3.5">
                      <p className="font-bold text-slate-900">
                        {tx.companyName || tx.agentName}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500">
                        {tx.agentName} &bull; {tx.agentEmail}
                      </p>
                    </td>

                    {/* CREDIT / DEBIT Pill */}
                    <td className="px-5 py-3.5">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold ${
                          isCredit
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-rose-50 text-rose-700"
                        }`}
                      >
                        {isCredit ? (
                          <ArrowDownLeft className="h-3.5 w-3.5" />
                        ) : (
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        )}
                        {tx.type}
                      </span>
                    </td>

                    {/* Amount */}
                    <td
                      className={`px-5 py-3.5 text-right font-extrabold ${
                        isCredit ? "text-emerald-700" : "text-slate-900"
                      }`}
                    >
                      {isCredit ? "+" : "-"}
                      {formatPaise(tx.amountPaise)}
                    </td>

                    {/* Balance After */}
                    <td className="px-5 py-3.5 text-right font-semibold text-slate-700">
                      {formatPaise(tx.balanceAfterPaise)}
                    </td>

                    {/* View Modal Button */}
                    <td className="px-5 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => setSelectedTx(tx)}
                        title="Inspect transaction"
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:border-sky-300 hover:bg-sky-50 hover:text-sky-700"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        <span>View</span>
                      </button>
                    </td>
                  </tr>
                );
              })}

              {filteredTransactions.length === 0 && (
                <tr>
                  <td
                    colSpan={7}
                    className="px-5 py-12 text-center text-sm text-slate-500"
                  >
                    No wallet transactions match your current filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Transaction Inspection Modal */}
      {selectedTx && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
        >
          <div className="w-full max-w-lg overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-50 text-sky-700">
                  <Receipt className="h-5 w-5" />
                </span>
                <div>
                  <h2 className="text-base font-extrabold text-slate-900">
                    Transaction audit details
                  </h2>
                  <p className="text-xs text-slate-500">
                    {formatDateTime(selectedTx.createdAt)}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedTx(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-3.5 px-6 py-5 text-xs sm:text-sm">
              <DetailRow label="Transaction ID" value={selectedTx.id} mono />
              <DetailRow
                label="Reference ID"
                value={selectedTx.refId || "—"}
                mono
              />
              <DetailRow label="User ID" value={selectedTx.userId} mono />
              <DetailRow label="Wallet ID" value={selectedTx.walletId} mono />
              <DetailRow
                label="Performed by"
                value={`${selectedTx.agentName} (${selectedTx.companyName})`}
              />
              <DetailRow
                label="Contact"
                value={`${selectedTx.agentEmail} • ${selectedTx.agentMobile}`}
              />
              <DetailRow label="Transaction type" value={selectedTx.type} />
              <DetailRow
                label="Amount"
                value={`${selectedTx.type === "CREDIT" ? "+" : "-"}${formatPaise(
                  selectedTx.amountPaise,
                )}`}
              />
              <DetailRow
                label="Closing wallet balance"
                value={formatPaise(selectedTx.balanceAfterPaise)}
              />
            </div>

            <div className="flex justify-end border-t border-slate-100 bg-slate-50/70 px-6 py-3.5">
              <button
                type="button"
                onClick={() => setSelectedTx(null)}
                className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white hover:bg-slate-800"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function DetailRow({
  label,
  value,
  mono = false,
}: {
  label: string;
  value: string;
  mono?: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-slate-100 pb-2.5 last:border-b-0 last:pb-0">
      <span className="font-semibold text-slate-500">{label}</span>
      <span
        className={`text-right font-bold text-slate-900 ${
          mono ? "font-mono text-xs" : ""
        }`}
      >
        {value}
      </span>
    </div>
  );
}