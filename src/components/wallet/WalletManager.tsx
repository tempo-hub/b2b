"use client";

import React, { useState } from "react";
import Link from "next/link";
import Script from "next/script";
import {
  ArrowLeft,
  Wallet,
  Plus,
  ArrowDownLeft,
  ArrowUpRight,
  ShieldCheck,
  AlertCircle,
} from "lucide-react";

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => {
      open: () => void;
      on: (
        event: string,
        handler: (res: { error?: { description?: string } }) => void,
      ) => void;
    };
  }
}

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
  agentInfo,
}: {
  initialBalanceRupees: number;
  initialTransactions: WalletTxItem[];
  agentInfo?: { name: string; email: string; mobile: string };
}) {
  const [balance, setBalance] = useState(initialBalanceRupees);
  const [transactions, setTransactions] =
    useState<WalletTxItem[]>(initialTransactions);
  const [topUpAmount, setTopUpAmount] = useState("5000");
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [sdkReady, setSdkReady] = useState(false);

  const quickPresets = ["2000", "5000", "10000", "25000"];

  async function handleRazorpayTopUp(e: React.FormEvent) {
    e.preventDefault();
    setErrorMessage("");

    const numeric = Number(topUpAmount);
    if (!numeric || numeric < 100) {
      setErrorMessage("Minimum wallet recharge is ₹100.");
      return;
    }

    if (!sdkReady || !window.Razorpay) {
      setErrorMessage(
        "Razorpay checkout is still loading. Please try again in a moment.",
      );
      return;
    }

    setLoading(true);
    try {
      // 1. Create order on server
      const orderRes = await fetch("/api/wallet/razorpay/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amountRupees: numeric }),
      });

      const orderData = await orderRes.json();
      if (!orderRes.ok) {
        setErrorMessage(orderData.error || "Could not create Razorpay order.");
        setLoading(false);
        return;
      }

      // 2. Open Razorpay Checkout Modal
      const rzp = new window.Razorpay({
        key: orderData.keyId,
        amount: orderData.amount,
        currency: orderData.currency,
        name: "B2B CAB",
        description: "Agent Wallet Top-up",
        order_id: orderData.orderId,
        prefill: {
          name: agentInfo?.name ?? "",
          email: agentInfo?.email ?? "",
          contact: agentInfo?.mobile ?? "",
        },
        theme: { color: "#042b6b" },
        modal: {
          ondismiss: () => setLoading(false),
        },
        handler: async (response: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) => {
          try {
            // 3. Verify signature & credit wallet in DB
            const verifyRes = await fetch("/api/wallet/razorpay/verify", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                ...response,
                amountPaise: orderData.amount,
              }),
            });

            const verifyData = await verifyRes.json();
            if (!verifyRes.ok) {
              setErrorMessage(
                verifyData.error || "Payment verification failed.",
              );
              return;
            }

            const newBal = Math.round(verifyData.wallet.balance / 100);
            setBalance(newBal);
            setTransactions((prev) => [
              {
                id: verifyData.transaction.id,
                type: verifyData.transaction.type,
                amountRupees: Math.round(verifyData.transaction.amount / 100),
                refId:
                  verifyData.transaction.refId ?? response.razorpay_payment_id,
                balanceAfterRupees: newBal,
                createdAt: "Just now",
              },
              ...prev,
            ]);
          } catch {
            setErrorMessage("Error confirming payment with server.");
          } finally {
            setLoading(false);
          }
        },
      });

      rzp.on("payment.failed", (failRes) => {
        setErrorMessage(
          failRes.error?.description || "Payment failed. Please try again.",
        );
        setLoading(false);
      });

      rzp.open();
    } catch {
      setErrorMessage("Network error while connecting to Razorpay.");
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#f4f7fb] py-8">
      <Script
        src="https://checkout.razorpay.com/v1/checkout.js"
        strategy="afterInteractive"
        onLoad={() => setSdkReady(true)}
      />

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
            Recharge instantly via Razorpay (UPI, NetBanking, Cards) so your customers pay ₹0 to the driver.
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
              <span>Secured by Razorpay &bull; Instant wallet credit.</span>
            </div>
          </div>

          <form
            onSubmit={handleRazorpayTopUp}
            className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-2xs lg:col-span-7"
          >
            <h2 className="text-sm font-extrabold text-slate-900">
              Add Money via Razorpay
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Select a quick preset or enter a custom recharge amount (min ₹100).
            </p>

            {errorMessage && (
              <div
                role="alert"
                className="mt-3 flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-700"
              >
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{errorMessage}</span>
              </div>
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
                <span>{loading ? "Processing..." : "Pay with Razorpay"}</span>
              </button>
            </div>
          </form>
        </div>

        {/* Wallet Ledger */}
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
                      {tx.type === "CREDIT" ? "Razorpay Top-up" : "Booking Debit"}{" "}
                      &bull;{" "}
                      <span className="font-mono text-xs">{tx.refId}</span>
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
                No wallet transactions yet. Add funds above using Razorpay.
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}