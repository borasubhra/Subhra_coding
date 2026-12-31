"use client";

export const inr = (v: number) =>
  "₹" +
  Math.round(v).toLocaleString("en-IN", { maximumFractionDigits: 0 });

export function Stat({ label, value, highlight }: { label: string; value: string; highlight?: boolean }) {
  return (
    <div className={`rounded-xl p-4 text-center ${highlight ? "bg-indigo-50 dark:bg-indigo-950" : "bg-slate-50 dark:bg-slate-900"}`}>
      <div className={`text-xl font-bold sm:text-2xl ${highlight ? "text-indigo-600 dark:text-indigo-400" : ""}`}>{value}</div>
      <div className="mt-1 text-xs text-slate-500">{label}</div>
    </div>
  );
}

export function NumField({
  label,
  value,
  onChange,
  min = 0,
  max,
  step,
  suffix,
  width = "w-36",
}: {
  label: string;
  value: number | "";
  onChange: (v: number | "") => void;
  min?: number;
  max?: number;
  step?: number | string;
  suffix?: string;
  width?: string;
}) {
  return (
    <div className="space-y-1">
      <label className="block text-sm font-medium text-slate-600 dark:text-slate-300">{label}</label>
      <div className="flex items-center gap-2">
        <input
          type="number"
          value={value}
          min={min}
          max={max}
          step={step}
          onChange={(e) => onChange(e.target.value === "" ? "" : Number(e.target.value))}
          className={`rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm shadow-sm focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 ${width}`}
        />
        {suffix && <span className="text-sm text-slate-500">{suffix}</span>}
      </div>
    </div>
  );
}

/** simple two-segment donut showing a part of a whole */
export function Donut({ part, whole, partLabel, wholeLabel }: { part: number; whole: number; partLabel: string; wholeLabel: string }) {
  const pct = whole > 0 ? Math.min(100, (part / whole) * 100) : 0;
  return (
    <div className="flex items-center gap-4">
      <div
        className="h-24 w-24 shrink-0 rounded-full"
        style={{ background: `conic-gradient(#6366f1 0% ${pct}%, #c7d2fe ${pct}% 100%)` }}
      >
        <div className="relative left-1/2 top-1/2 flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white text-xs font-bold dark:bg-slate-950">
          {pct.toFixed(0)}%
        </div>
      </div>
      <div className="space-y-1 text-sm">
        <div className="flex items-center gap-2">
          <span className="h-3 w-3 rounded-sm" style={{ background: "#6366f1" }} /> {partLabel}
        </div>
        <div className="flex items-center gap-2">
          <span className="h-3 w-3 rounded-sm" style={{ background: "#c7d2fe" }} /> {wholeLabel}
        </div>
      </div>
    </div>
  );
}

export const Insights = ({ items }: { items: string[] }) =>
  items.length ? (
    <div className="rounded-xl border border-indigo-200 bg-indigo-50/60 p-4 text-sm dark:border-indigo-900 dark:bg-indigo-950/40">
      <div className="mb-1 font-semibold text-indigo-700 dark:text-indigo-300">🧠 Smart insights</div>
      <ul className="list-disc space-y-1 pl-5 text-slate-700 dark:text-slate-200">
        {items.map((t, i) => (
          <li key={i}>{t}</li>
        ))}
      </ul>
    </div>
  ) : null;
