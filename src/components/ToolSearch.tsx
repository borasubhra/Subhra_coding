"use client";

import { useMemo, useState } from "react";
import { TOOLS, CATEGORIES, type CategoryId } from "@/lib/registry";
import { ToolCard } from "@/components/ToolCard";

export function ToolSearch({ initialCategory }: { initialCategory?: CategoryId }) {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState<CategoryId | "all">(initialCategory ?? "all");

  const results = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return TOOLS.filter((t) => {
      if (cat !== "all" && t.category !== cat) return false;
      if (!needle) return true;
      return (
        t.name.toLowerCase().includes(needle) ||
        t.short.toLowerCase().includes(needle) ||
        t.keywords.some((k) => k.includes(needle))
      );
    });
  }, [q, cat]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row">
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder={`Search ${TOOLS.length} tools… (e.g. "pdf", "json", "resize")`}
          className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900 shadow-sm focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
        />
      </div>
      <div className="flex flex-wrap gap-2">
        <CategoryChip active={cat === "all"} onClick={() => setCat("all")}>
          All
        </CategoryChip>
        {CATEGORIES.map((c) => (
          <CategoryChip key={c.id} active={cat === c.id} onClick={() => setCat(c.id)}>
            {c.icon} {c.name}
          </CategoryChip>
        ))}
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {results.map((t) => (
          <ToolCard key={t.slug} tool={t} />
        ))}
      </div>
      {results.length === 0 && (
        <p className="py-10 text-center text-slate-500">
          No tools match “{q}”. Try a different keyword.
        </p>
      )}
    </div>
  );
}

function CategoryChip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={`cursor-pointer rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
        active
          ? "bg-indigo-600 text-white"
          : "bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
      }`}
    >
      {children}
    </button>
  );
}
