import Link from "next/link";
import type { Tool } from "@/lib/registry";
import { CATEGORIES } from "@/lib/registry";

export function ToolCard({ tool }: { tool: Tool }) {
  const cat = CATEGORIES.find((c) => c.id === tool.category)!;
  return (
    <Link
      href={`/tools/${tool.slug}/`}
      className="group flex flex-col gap-1 rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition-all hover:-translate-y-0.5 hover:border-indigo-300 hover:shadow-md dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-700"
    >
      <div className="text-2xl">{cat.icon}</div>
      <div className="font-semibold text-slate-900 group-hover:text-indigo-600 dark:text-white dark:group-hover:text-indigo-400">
        {tool.name}
      </div>
      <div className="text-sm text-slate-500">{tool.short}</div>
    </Link>
  );
}
