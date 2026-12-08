"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Wallet,
  Plus,
  ArrowDownLeft,
  ArrowUpRight,
  ShieldCheck,
} from "lucide-react";

interface WalletTransaction {
  id: string;
  date: string;
  description: string;
  reference: string;
  type: "CREDIT" | "DEBIT";
  amount: number;
  closingBalance: number;
}

export default function WalletPage() {
  const [balance, setBalance] = useState(0);
  const [topUpAmount, setTopUpAmount] = useState("5000");
  const [transactions, setTransactions] = useState<WalletTransaction[]>([]);
  const [walletMessage, setWalletMessage] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const quickPresets = ["2000", "5000", "10000", "25000"];

  useEffect(() => {
    let cancelled = false;

    async function loadWallet() {
      try {
        const response = await fetch("/api/agent/wallet", {
          cache: "no-store",
        });
        const result = await response.json();
        if (!response.ok) {
          throw new Error(
            typeof result?.error === "string"
              ? result.error
              : "Unable to load wallet details.",
          );
        }

        if (cancelled) return;
        setBalance(result.balancePaise / 100);
        setTransactions(
          result.transactions.map(
            (transaction: {
              id: string;
              date: string;
              description: string;
              reference: string;
              type: "CREDIT" | "DEBIT";
              amountPaise: number;
              closingBalancePaise: number;
            }) => ({
              id: transaction.id,
              date: new Date(transaction.date).toLocaleString("en-IN"),
              description: transaction.description,
              reference: transaction.reference,
              type: transaction.type,
              amount: transaction.amountPaise / 100,
              closingBalance: transaction.closingBalancePaise / 100,
            }),
          ),
        );
        setWalletMessage("");
      } catch (error) {
        if (!cancelled) {
          setWalletMessage(
            error instanceof Error
              ? error.message
              : "Unable to load wallet details.",
          );
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    void loadWallet();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleAddFunds = async (e: React.FormEvent) => {
    e.preventDefault();
    const numeric = parseInt(topUpAmount, 10);
    if (!numeric || numeric <= 0) return;

    setIsSubmitting(true);
    setWalletMessage("");
    try {
      const response = await fetch("/api/agent/wallet", { method: "POST" });
      const result = await response.json();
      setWalletMessage(
        typeof result?.error === "string"
          ? result.error
          : response.ok
            ? "Wallet top-up request received."
            : "Unable to start a wallet top-up.",
      );
    } catch (error) {
      setWalletMessage(
        error instanceof Error
          ? error.message
          : "Unable to start a wallet top-up.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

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

        {/* Top Balance & Add Money Grid */}
        <div className="mb-6 grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Navy Balance Card */}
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
                ₹{balance.toLocaleString("en-IN", { maximumFractionDigits: 2 })}
              </p>
            </div>

            <div className="mt-6 flex items-center gap-2 rounded-xl bg-white/10 px-3.5 py-2.5 text-xs text-sky-100">
              <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-400" />
              <span>Zero convenience fee on UPI &amp; NEFT wallet recharges.</span>
            </div>
          </div>

          {/* Add Money Form */}
          <form
            onSubmit={handleAddFunds}
            className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-2xs lg:col-span-7"
          >
            <h2 className="text-sm font-extrabold text-slate-900">
              Add Money to Wallet
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Select a quick amount or enter a custom recharge value.
            </p>
            {walletMessage && (
              <p
                role="status"
                className="mt-3 rounded-lg bg-amber-50 p-3 text-xs font-medium text-amber-800"
              >
                {walletMessage}
              </p>
            )}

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
                  min="100"
                  value={topUpAmount}
                  onChange={(e) => setTopUpAmount(e.target.value)}
                  placeholder="Enter amount"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2.5 pr-4 pl-8 text-sm font-bold text-slate-900 focus:border-[#0284c7] focus:bg-white focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={isLoading || isSubmitting}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#f97316] px-6 py-2.5 text-sm font-extrabold text-white shadow-sm transition hover:bg-[#ea580c]"
              >
                <Plus className="h-4 w-4" />
                {isSubmitting ? "Please wait..." : "Add Funds"}
              </button>
            </div>
          </form>
        </div>

        {/* Transaction Ledger */}
        <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-2xs">
          <div className="border-b border-slate-100 px-5 py-4">
            <h2 className="text-sm font-extrabold text-slate-900">
              Recent Transactions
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
                      {tx.description}
                    </p>
                    <p className="mt-0.5 text-xs font-medium text-slate-500">
                      {tx.date} &bull; Ref: {tx.reference}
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
                    {tx.amount.toLocaleString("en-IN")}
                  </p>
                  <p className="mt-0.5 text-[11px] font-medium text-slate-400">
                    Bal: ₹{tx.closingBalance.toLocaleString("en-IN")}
                  </p>
                </div>
              </div>
            ))}
            {!isLoading && transactions.length === 0 && (
              <p className="px-5 py-8 text-center text-sm text-slate-500">
                No wallet transactions yet.
              </p>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}