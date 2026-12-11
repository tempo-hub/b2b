"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Wallet,
  Plus,
  ArrowDownLeft,
  ArrowUpRight,
  ShieldCheck,
} from "lucide-react";

export interface WalletTxItem {
  id: string;
  type: "CREDIT" | "DEBIT";
  amountRupees: number;
  refId: string;
  balanceAfterRupees: number;
  createdAt: string;
}

export default function WalletManager({
  initialBalanceRupees,
  initialTransactions,
}: {
  initialBalanceRupees: number;
  initialTransactions: WalletTxItem[];
}) {
  const [balance, setBalance] = useState(initialBalanceRupees);
  const [transactions, setTransactions] =
    useState<WalletTxItem[]>(initialTransactions);
  const [topUpAmount, setTopUpAmount] = useState("5000");
  const [loading, setLoading] = useState(false);

  const quickPresets = ["2000", "5000", "10000", "25000"];

  async function handleAddFunds(e: React.FormEvent) {
    e.preventDefault();
    const numeric = Number(topUpAmount);
    if (!numeric || numeric < 100) return;

    setLoading(true);
    try {
      const res = await fetch("/api/wallet", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amountRupees: numeric }),
      });
      const data = await res.json();
      if (!res.ok) {
        alert(data.error || "Failed to add funds.");
        return;
      }

      const newBal = Math.round(data.wallet.balance / 100);
      setBalance(newBal);
      setTransactions((prev) => [
        {
          id: data.transaction.id,
          type: data.transaction.type,
          amountRupees: Math.round(data.transaction.amount / 100),
          refId: data.transaction.refId ?? "TOPUP",
          balanceAfterRupees: newBal,
          createdAt: "Just now",
        },
        ...prev,
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#f4f7fb] py-8">
      <div className="mx-auto max-w-6xl px-4">
        <div className="mb-6">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0284c7] hover:text-[#0369a1]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Dashboard
          </Link>
          <h1 className="mt-1.5 text-2xl font-extrabold text-slate-900">
            Agent Wallet
          </h1>
          <p className="text-sm text-slate-500">
            Prepay trips from your wallet so your customers pay ₹0 to the driver.
          </p>
        </div>

        <div className="mb-6 grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="flex flex-col justify-between rounded-2xl bg-gradient-to-br from-[#011c48] via-[#042b6b] to-[#083b8c] p-6 text-white shadow-md lg:col-span-5">
            <div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold tracking-wider text-sky-200 uppercase">
                  Available Wallet Balance
                </span>
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-[#f97316]">
                  <Wallet className="h-5 w-5" />
                </span>
              </div>
              <p className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">
                ₹{balance.toLocaleString("en-IN")}
              </p>
            </div>
            <div className="mt-6 flex items-center gap-2 rounded-xl bg-white/10 px-3.5 py-2.5 text-xs text-sky-100">
              <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-400" />
              <span>Zero convenience fee on wallet recharges.</span>
            </div>
          </div>

          <form
            onSubmit={handleAddFunds}
            className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-2xs lg:col-span-7"
          >
            <h2 className="text-sm font-extrabold text-slate-900">
              Add Money to Wallet
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Select a quick preset or enter a custom recharge amount.
            </p>

            <div className="mt-4 flex flex-wrap gap-2">
              {quickPresets.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setTopUpAmount(preset)}
                  className={`rounded-xl border px-3.5 py-1.5 text-xs font-bold transition ${
                    topUpAmount === preset
                      ? "border-[#f97316] bg-[#fff7ed] text-[#ea580c]"
                      : "border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300"
                  }`}
                >
                  + ₹{Number(preset).toLocaleString("en-IN")}
                </button>
              ))}
            </div>

            <div className="mt-4 flex flex-col gap-3 sm:flex-row">
              <div className="relative flex-1">
                <span className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-sm font-bold text-slate-500">
                  ₹
                </span>
                <input
                  type="number"
                  min={100}
                  value={topUpAmount}
                  onChange={(e) => setTopUpAmount(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2.5 pr-4 pl-8 text-sm font-bold text-slate-900 focus:border-[#0284c7] focus:bg-white focus:outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#f97316] px-6 py-2.5 text-sm font-extrabold text-white shadow-sm hover:bg-[#ea580c] disabled:opacity-60"
              >
                <Plus className="h-4 w-4" />
                <span>{loading ? "Adding..." : "Add Funds"}</span>
              </button>
            </div>
          </form>
        </div>

        <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-2xs">
          <div className="border-b border-slate-100 px-5 py-4">
            <h2 className="text-sm font-extrabold text-slate-900">
              Wallet Ledger ({transactions.length})
            </h2>
          </div>

          <div className="divide-y divide-slate-100">
            {transactions.map((tx) => (
              <div
                key={tx.id}
                className="flex flex-wrap items-center justify-between gap-4 px-5 py-4 hover:bg-slate-50/60"
              >
                <div className="flex items-center gap-3.5">
                  <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                      tx.type === "CREDIT"
                        ? "bg-emerald-50 text-emerald-600"
                        : "bg-rose-50 text-rose-600"
                    }`}
                  >
                    {tx.type === "CREDIT" ? (
                      <ArrowDownLeft className="h-5 w-5" />
                    ) : (
                      <ArrowUpRight className="h-5 w-5" />
                    )}
                  </div>
                  <div>
                    <p className="text-sm font-bold text-slate-900">
                      {tx.type === "CREDIT" ? "Wallet Credit" : "Booking Debit"}{" "}
                      &bull; {tx.refId}
                    </p>
                    <p className="mt-0.5 text-xs font-medium text-slate-500">
                      {tx.createdAt}
                    </p>
                  </div>
                </div>

                <div className="text-right">
                  <p
                    className={`text-sm font-extrabold ${
                      tx.type === "CREDIT"
                        ? "text-emerald-600"
                        : "text-slate-900"
                    }`}
                  >
                    {tx.type === "CREDIT" ? "+" : "-"}₹
                    {tx.amountRupees.toLocaleString("en-IN")}
                  </p>
                  <p className="mt-0.5 text-[11px] font-medium text-slate-400">
                    Closing bal: ₹{tx.balanceAfterRupees.toLocaleString("en-IN")}
                  </p>
                </div>
              </div>
            ))}

            {transactions.length === 0 && (
              <div className="px-5 py-10 text-center text-sm text-slate-500">
                No wallet transactions yet. Add funds above to start booking cabs.
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}