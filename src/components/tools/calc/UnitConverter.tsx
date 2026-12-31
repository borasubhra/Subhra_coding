"use client";

import { useState } from "react";
import Link from "next/link";
import { UNIT_CATEGORIES, UNIT_PAIRS, convertUnit } from "@/lib/units";

const fmt = (v: number) =>
  Number.isFinite(v)
    ? v.toLocaleString("en-US", { maximumFractionDigits: 6 })
    : "—";

export default function UnitConverter({
  initialCat = "length",
  initialFrom,
  initialTo,
  hideLinks = false,
}: {
  initialCat?: string;
  initialFrom?: string;
  initialTo?: string;
  hideLinks?: boolean;
}) {
  const [catId, setCatId] = useState(initialCat);
  const cat = UNIT_CATEGORIES.find((c) => c.id === catId) ?? UNIT_CATEGORIES[0];
  const [from, setFrom] = useState(initialFrom ?? cat.units[1]?.id ?? cat.units[0].id);
  const [to, setTo] = useState(initialTo ?? cat.units[4]?.id ?? cat.units[0].id);
  const [value, setValue] = useState<string>("1");

  const num = parseFloat(value);
  const result = Number.isFinite(num) ? convertUnit(cat.id, from, to, num) : NaN;

  const pickCat = (id: string) => {
    const c = UNIT_CATEGORIES.find((x) => x.id === id)!;
    setCatId(id);
    setFrom(c.units[0].id);
    setTo(c.units[1]?.id ?? c.units[0].id);
  };

  const select =
    "rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm shadow-sm focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900";

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-1.5">
        {UNIT_CATEGORIES.map((c) => (
          <button
            key={c.id}
            onClick={() => pickCat(c.id)}
            className={`rounded-full px-4 py-1.5 text-sm font-medium ${cat.id === c.id ? "bg-indigo-600 text-white" : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300"}`}
          >
            {c.name}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <input
          type="number"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          className={`${select} w-36`}
        />
        <select value={from} onChange={(e) => setFrom(e.target.value)} className={select}>
          {cat.units.map((un) => (
            <option key={un.id} value={un.id}>{un.name}</option>
          ))}
        </select>
        <button
          onClick={() => { setFrom(to); setTo(from); }}
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm hover:border-indigo-400 dark:border-slate-700"
          title="Swap"
        >
          ⇄
        </button>
        <select value={to} onChange={(e) => setTo(e.target.value)} className={select}>
          {cat.units.map((un) => (
            <option key={un.id} value={un.id}>{un.name}</option>
          ))}
        </select>
      </div>

      <div className="rounded-xl bg-indigo-50 p-5 text-center dark:bg-indigo-950">
        <div className="text-2xl font-bold text-indigo-700 dark:text-indigo-300">
          {fmt(num)} {cat.units.find((u) => u.id === from)?.name.toLowerCase()} ={" "}
          {fmt(result)} {cat.units.find((u) => u.id === to)?.name.toLowerCase()}
        </div>
      </div>

      {!hideLinks && (
        <div className="flex flex-wrap gap-2">
          {UNIT_PAIRS.map((p) => (
            <Link
              key={p.slug}
              href={`/unit/${p.slug}/`}
              className="rounded-full border border-slate-200 px-3 py-1.5 text-xs text-slate-500 hover:border-indigo-400 hover:text-indigo-600 dark:border-slate-700 dark:text-slate-400"
            >
              {p.slug.replace(/-/g, " ")}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
