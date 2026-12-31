"use client";

import { useState } from "react";
import { Insights, NumField, Stat } from "./shared";
import { bmiInsights } from "@/lib/smart";

const BANDS = [
  { max: 18.5, label: "Underweight", color: "#60a5fa" },
  { max: 25, label: "Normal weight", color: "#34d399" },
  { max: 30, label: "Overweight", color: "#fbbf24" },
  { max: Infinity, label: "Obese", color: "#f87171" },
];

export default function BmiCalculator() {
  const [unit, setUnit] = useState<"metric" | "imperial">("metric");
  const [cm, setCm] = useState<number | "">(170);
  const [kg, setKg] = useState<number | "">(70);
  const [ft, setFt] = useState<number | "">(5);
  const [inch, setInch] = useState<number | "">(7);
  const [lb, setLb] = useState<number | "">(154);

  let hM = 0, wKg = 0;
  if (unit === "metric") {
    hM = (Number(cm) || 0) / 100;
    wKg = Number(kg) || 0;
  } else {
    hM = ((Number(ft) || 0) * 12 + (Number(inch) || 0)) * 0.0254;
    wKg = (Number(lb) || 0) * 0.453592;
  }
  const bmi = hM > 0 && wKg > 0 ? wKg / (hM * hM) : 0;
  const band = BANDS.find((b) => bmi < b.max)!;
  const healthyMin = 18.5 * hM * hM;
  const healthyMax = 24.9 * hM * hM;

  return (
    <div className="space-y-6">
      <div className="flex gap-2">
        {(["metric", "imperial"] as const).map((u) => (
          <button
            key={u}
            onClick={() => setUnit(u)}
            className={`rounded-full px-4 py-1.5 text-sm font-medium ${unit === u ? "bg-indigo-600 text-white" : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300"}`}
          >
            {u === "metric" ? "cm / kg" : "ft-in / lb"}
          </button>
        ))}
      </div>
      <div className="flex flex-wrap items-end gap-4">
        {unit === "metric" ? (
          <>
            <NumField label="Height" value={cm} onChange={setCm} suffix="cm" width="w-28" />
            <NumField label="Weight" value={kg} onChange={setKg} suffix="kg" width="w-28" />
          </>
        ) : (
          <>
            <NumField label="Height" value={ft} onChange={setFt} suffix="ft" width="w-20" />
            <NumField label=" " value={inch} onChange={setInch} suffix="in" width="w-20" />
            <NumField label="Weight" value={lb} onChange={setLb} suffix="lb" width="w-28" />
          </>
        )}
      </div>
      {bmi > 0 && (
        <>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Stat label="Your BMI" value={bmi.toFixed(1)} highlight />
            <div className="rounded-xl p-4 text-center" style={{ background: band.color + "22" }}>
              <div className="text-xl font-bold sm:text-2xl" style={{ color: band.color }}>
                {band.label}
              </div>
              <div className="mt-1 text-xs text-slate-500">WHO category</div>
            </div>
          </div>
          <div>
            <div className="flex h-3 overflow-hidden rounded-full">
              {BANDS.map((b, i) => (
                <div key={i} className="flex-1" style={{ background: b.color, opacity: b === band ? 1 : 0.35 }} />
              ))}
            </div>
            <div className="mt-1 flex justify-between text-[10px] text-slate-400">
              <span>&lt;18.5</span><span>18.5–24.9</span><span>25–29.9</span><span>≥30</span>
            </div>
          </div>
          <p className="text-sm text-slate-500">
            Healthy weight range for this height: <strong>{healthyMin.toFixed(1)}–{healthyMax.toFixed(1)} kg</strong>
            {unit === "imperial" && <> ({(healthyMin / 0.453592).toFixed(0)}–{(healthyMax / 0.453592).toFixed(0)} lb)</>}.
            BMI is a screening measure, not a medical diagnosis.
          </p>
          <Insights items={bmiInsights(hM, wKg)} />
        </>
      )}
    </div>
  );
}
