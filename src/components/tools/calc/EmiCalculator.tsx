"use client";

import { useState } from "react";
import { Donut, Insights, NumField, Stat, inr } from "./shared";
import { emiInsights } from "@/lib/smart";

export default function EmiCalculator() {
  const [principal, setPrincipal] = useState<number | "">(2500000);
  const [rate, setRate] = useState<number | "">(8.5);
  const [years, setYears] = useState<number | "">(20);

  const P = Number(principal) || 0;
  const annual = Number(rate) || 0;
  const n = (Number(years) || 0) * 12;
  const r = annual / 12 / 100;

  let emi = 0;
  if (P > 0 && n > 0) {
    emi = r === 0 ? P / n : (P * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
  }
  const total = emi * n;
  const interest = total - P;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end gap-4">
        <NumField label="Loan amount" value={principal} onChange={setPrincipal} suffix="₹" width="w-40" />
        <NumField label="Interest rate (yearly)" value={rate} onChange={setRate} step="0.05" suffix="%" width="w-28" />
        <NumField label="Tenure" value={years} onChange={setYears} suffix="years" width="w-24" />
      </div>
      {emi > 0 && (
        <>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <Stat label="Monthly EMI" value={inr(emi)} highlight />
            <Stat label="Total interest" value={inr(interest)} />
            <Stat label="Total payment" value={inr(total)} />
          </div>
          <Donut part={interest} whole={total} partLabel={`Interest ${inr(interest)}`} wholeLabel={`Principal ${inr(P)}`} />
          <Insights items={emiInsights(P, annual, Number(years) || 0)} />
          <p className="text-xs text-slate-400">
            EMI = P × r × (1+r)ⁿ ÷ ((1+r)ⁿ − 1), with monthly rate r and {n.toLocaleString()} monthly
            installments. Indicative only — your bank's figure may differ slightly due to fees and
            rounding.
          </p>
        </>
      )}
    </div>
  );
}
