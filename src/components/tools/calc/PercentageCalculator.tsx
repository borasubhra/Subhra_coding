"use client";

import { useState } from "react";
import { NumField, Stat } from "./shared";

const fmt = (v: number) =>
  Number.isFinite(v) ? v.toLocaleString("en-US", { maximumFractionDigits: 4 }) : "—";

// Defined at module scope: an inline component would remount on every
// render and make the inputs drop focus after each keystroke.
const Row = ({ children, result, label }: { children: React.ReactNode; result: number; label: string }) => (
  <div className="flex flex-wrap items-end gap-4 rounded-xl border border-slate-200 p-4 dark:border-slate-800">
    {children}
    <div className="ml-auto">
      <Stat label={label} value={fmt(result)} highlight />
    </div>
  </div>
);

export default function PercentageCalculator() {
  const [a1, setA1] = useState<number | "">(25);
  const [b1, setB1] = useState<number | "">(200);
  const [a2, setA2] = useState<number | "">(50);
  const [b2, setB2] = useState<number | "">(400);
  const [a3, setA3] = useState<number | "">(800);
  const [b3, setB3] = useState<number | "">(1000);

  const r1 = ((Number(a1) || 0) / 100) * (Number(b1) || 0);
  const r2 = Number(b2) ? ((Number(a2) || 0) / Number(b2)) * 100 : NaN;
  const r3 = Number(a3) ? (((Number(b3) || 0) - Number(a3)) / Number(a3)) * 100 : NaN;

  return (
    <div className="space-y-4">
      <Row result={r1} label="Result">
        <NumField label="What is X %" value={a1} onChange={setA1} suffix="%" width="w-24" />
        <NumField label="of Y" value={b1} onChange={setB1} width="w-32" />
      </Row>
      <Row result={r2} label="Percentage">
        <NumField label="X is" value={a2} onChange={setA2} width="w-32" />
        <NumField label="what % of Y" value={b2} onChange={setB2} width="w-32" />
      </Row>
      <Row result={r3} label={r3 >= 0 ? "% increase" : "% decrease"}>
        <NumField label="% change from X" value={a3} onChange={setA3} width="w-32" />
        <NumField label="to Y" value={b3} onChange={setB3} width="w-32" />
      </Row>
    </div>
  );
}
