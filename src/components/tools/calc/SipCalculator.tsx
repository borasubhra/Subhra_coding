"use client";

import { useState } from "react";
import { Donut, Insights, NumField, Stat, inr } from "./shared";
import { sipInsights } from "@/lib/smart";

export default function SipCalculator() {
  const [monthly, setMonthly] = useState<number | "">(5000);
  const [rate, setRate] = useState<number | "">(12);
  const [years, setYears] = useState<number | "">(10);
  const [mode, setMode] = useState<"sip" | "lumpsum">("sip");

  const P = Number(monthly) || 0;
  const annual = Number(rate) || 0;
  const yrs = Number(years) || 0;
  const n = yrs * 12;
  const i = annual / 12 / 100;

  let futureValue = 0;
  let invested = 0;
  if (P > 0 && n > 0) {
    if (mode === "sip") {
      invested = P * n;
      futureValue = i === 0 ? invested : P * ((Math.pow(1 + i, n) - 1) / i) * (1 + i);
    } else {
      invested = P;
      futureValue = P * Math.pow(1 + annual / 100, yrs);
    }
  }
  const gains = futureValue - invested;

  return (
    <div className="space-y-6">
      <div className="flex gap-2">
        {(["sip", "lumpsum"] as const).map((m) => (
          <button
            key={m}
            onClick={() => setMode(m)}
            className={`rounded-full px-4 py-1.5 text-sm font-medium ${mode === m ? "bg-indigo-600 text-white" : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300"}`}
          >
            {m === "sip" ? "Monthly SIP" : "One-time (lumpsum)"}
          </button>
        ))}
      </div>
      <div className="flex flex-wrap items-end gap-4">
        <NumField
          label={mode === "sip" ? "Monthly investment" : "One-time investment"}
          value={monthly}
          onChange={setMonthly}
          suffix="₹"
          width="w-36"
        />
        <NumField label="Expected return (yearly)" value={rate} onChange={setRate} step="0.5" suffix="%" width="w-28" />
        <NumField label="Time period" value={years} onChange={setYears} suffix="years" width="w-24" />
      </div>
      {futureValue > 0 && (
        <>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <Stat label="Invested amount" value={inr(invested)} />
            <Stat label="Estimated returns" value={inr(gains)} />
            <Stat label="Total value" value={inr(futureValue)} highlight />
          </div>
          <Donut part={gains} whole={futureValue} partLabel={`Returns ${inr(gains)}`} wholeLabel={`Invested ${inr(invested)}`} />
          <Insights items={sipInsights(P, annual, yrs, mode)} />
          <p className="text-xs text-slate-400">
            Assumes a constant {annual}% annual return compounded monthly. Markets vary — this is an
            estimate, not a guarantee.
          </p>
        </>
      )}
    </div>
  );
}
