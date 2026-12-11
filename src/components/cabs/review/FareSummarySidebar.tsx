"use client";

import React from "react";
import Link from "next/link";
import { Wallet, ArrowRight, AlertCircle, ShieldCheck } from "lucide-react";

interface FareSummarySidebarProps {
  baseFareRupees: number;
  taxesRupees: number;
  agentMarkupRupees: number;
  onMarkupChange: (val: number) => void;
  walletBalanceRupees: number;
  submitting: boolean;
}

export default function FareSummarySidebar({
  baseFareRupees,
  taxesRupees,
  agentMarkupRupees,
  onMarkupChange,
  walletBalanceRupees,
  submitting,
}: FareSummarySidebarProps) {
  const netPayableRupees = baseFareRupees + taxesRupees;
  const customerQuoteRupees = netPayableRupees + agentMarkupRupees;
  const hasSufficientBalance = walletBalanceRupees >= netPayableRupees;

  return (
    <aside className="w-full shrink-0 lg:sticky lg:top-6 lg:w-88">
      <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-2xs">
        <div className="border-b border-slate-100 bg-slate-50/70 px-5 py-4">
          <h2 className="text-sm font-extrabold text-slate-900">
            Fare Summary
          </h2>
          <p className="mt-0.5 text-[11px] text-slate-500">
            B2B net fare debited from your agent wallet
          </p>
        </div>

        <div className="space-y-3.5 p-5 text-xs sm:text-[13px]">
          <div className="flex items-center justify-between text-slate-600">
            <span>Base cab fare</span>
            <span className="font-bold text-slate-900">
              ₹{baseFareRupees.toLocaleString("en-IN")}
            </span>
          </div>

          <div className="flex items-center justify-between text-slate-600">
            <span>Tolls, state tax &amp; GST</span>
            <span className="font-bold text-slate-900">
              ₹{taxesRupees.toLocaleString("en-IN")}
            </span>
          </div>

          <div className="flex items-center justify-between border-t border-slate-100 pt-3 text-sm font-extrabold text-slate-900">
            <span>B2B Net Payable</span>
            <span>₹{netPayableRupees.toLocaleString("en-IN")}</span>
          </div>

          {/* Optional Agent Markup for Customer Voucher */}
          <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="agent-markup-input"
                className="text-xs font-bold text-slate-700"
              >
                Your commission markup (₹)
              </label>
              <input
                id="agent-markup-input"
                type="number"
                min={0}
                step={50}
                value={agentMarkupRupees}
                onChange={(e) =>
                  onMarkupChange(Math.max(0, Number(e.target.value || 0)))
                }
                className="w-24 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-right text-xs font-extrabold text-slate-900 focus:border-[#1d7dfa] focus:outline-none"
              />
            </div>
            <div className="mt-2 flex items-center justify-between text-[11px] font-semibold text-slate-500">
              <span>Customer voucher total</span>
              <span className="font-extrabold text-emerald-700">
                ₹{customerQuoteRupees.toLocaleString("en-IN")}
              </span>
            </div>
          </div>

          {/* Wallet Balance Box */}
          <div
            className={`flex items-center justify-between rounded-xl px-3.5 py-2.5 text-xs ${
              hasSufficientBalance
                ? "bg-sky-50/80 text-slate-700"
                : "bg-rose-50 text-rose-700"
            }`}
          >
            <span className="inline-flex items-center gap-1.5 font-bold">
              <Wallet className="h-4 w-4 text-[#0284c7]" />
              Wallet Balance
            </span>
            <span className="font-extrabold">
              ₹{walletBalanceRupees.toLocaleString("en-IN")}
            </span>
          </div>

          {!hasSufficientBalance && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700">
              <div className="flex items-start gap-2">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <div>
                  <p className="font-bold">Insufficient wallet balance</p>
                  <p className="mt-0.5">
                    Add at least ₹
                    {(netPayableRupees - walletBalanceRupees).toLocaleString(
                      "en-IN",
                    )}{" "}
                    to confirm this booking.
                  </p>
                  <Link
                    href="/wallet"
                    className="mt-2 inline-block font-extrabold text-[#ea580c] underline"
                  >
                    Top up wallet &rarr;
                  </Link>
                </div>
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={submitting || !hasSufficientBalance}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#f97316] px-5 py-3 text-sm font-extrabold text-white shadow-[0_8px_20px_rgba(249,115,22,0.34)] transition hover:bg-[#ea580c] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <span>
              {submitting
                ? "Confirming booking..."
                : `Pay ₹${netPayableRupees.toLocaleString("en-IN")} & Book`}
            </span>
            <ArrowRight className="h-4 w-4" />
          </button>

          <p className="flex items-center justify-center gap-1.5 text-center text-[11px] font-medium text-slate-400">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
            Zero extra charges collected from your customer
          </p>
        </div>
      </div>
    </aside>
  );
}