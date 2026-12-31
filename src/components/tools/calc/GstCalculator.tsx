"use client";

import { useState } from "react";
import { NumField, Stat } from "./shared";

const RATES = [0.25, 3, 5, 12, 18, 28];
const fmt = (v: number) =>
  "₹" + v.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export default function GstCalculator() {
  const [amount, setAmount] = useState<number | "">(1000);
  const [rate, setRate] = useState(18);
  const [mode, setMode] = useState<"add" | "remove">("add");

  const A = Number(amount) || 0;
  let net = 0, gst = 0, gross = 0;
  if (A > 0) {
    if (mode === "add") {
      net = A;
      gst = (A * rate) / 100;
      gross = A + gst;
    } else {
      gross = A;
      net = A / (1 + rate / 100);
      gst = gross - net;
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex gap-2">
        {(["add", "remove"] as const).map((m) => (
          <button
            key={m}
            onClick={() => setMode(m)}
            className={`rounded-full px-4 py-1.5 text-sm font-medium ${mode === m ? "bg-indigo-600 text-white" : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300"}`}
          >
            {m === "add" ? "Add GST (exclusive price)" : "Remove GST (inclusive price)"}
          </button>
        ))}
      </div>
      <div className="flex flex-wrap items-end gap-4">
        <NumField
          label={mode === "add" ? "Amount before GST" : "Amount including GST"}
          value={amount}
          onChange={setAmount}
          suffix="₹"
          width="w-40"
        />
        <div className="space-y-1">
          <label className="block text-sm font-medium text-slate-600 dark:text-slate-300">GST rate</label>
          <div className="flex flex-wrap gap-1.5">
            {RATES.map((r) => (
              <button
                key={r}
                onClick={() => setRate(r)}
                className={`rounded-lg px-3 py-2 text-sm font-medium ${rate === r ? "bg-indigo-600 text-white" : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300"}`}
              >
                {r}%
              </button>
            ))}
          </div>
        </div>
      </div>
      {A > 0 && (
        <>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <Stat label="Net amount (before GST)" value={fmt(net)} />
            <Stat label={`GST (${rate}%)`} value={fmt(gst)} />
            <Stat label="Gross amount (with GST)" value={fmt(gross)} highlight />
          </div>
          <p className="text-sm text-slate-500">
            Intra-state split: CGST {fmt(gst / 2)} + SGST {fmt(gst / 2)}. Inter-state: IGST {fmt(gst)}.
          </p>
        </>
      )}
    </div>
  );
}
