import Link from "next/link";
import type { Tool } from "@/lib/registry";
import { CATEGORIES } from "@/lib/registry";
import { toolIcon } from "@/lib/nav";

export function ToolCard({ tool, compact = false }: { tool: Tool; compact?: boolean }) {
  const cat = CATEGORIES.find((c) => c.id === tool.category)!;
  const icon = toolIcon(tool, cat.icon);
  if (compact) {
    return (
      <Link
        href={`/tools/${tool.slug}/`}
        className="group flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-3 shadow-sm transition-all hover:-translate-y-0.5 hover:border-indigo-300 hover:shadow-md dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-700"
      >
        <div className="text-2xl">{icon}</div>
        <div className="min-w-0">
          <div className="truncate font-semibold text-slate-900 group-hover:text-indigo-600 dark:text-white dark:group-hover:text-indigo-400">
            {tool.name}
          </div>
          <div className="truncate text-xs text-slate-500">{tool.short}</div>
        </div>
      </Link>
    );
  }
  return (
    <Link
      href={`/tools/${tool.slug}/`}
      className="group flex flex-col gap-1 rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition-all hover:-translate-y-0.5 hover:border-indigo-300 hover:shadow-md dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-700"
    >
      <div className="flex items-center justify-between">
        <div className="text-2xl">{icon}</div>
        {tool.category === "ai" && (
          <span className="rounded-full bg-violet-100 px-2 py-0.5 text-[10px] font-semibold text-violet-700 dark:bg-violet-900 dark:text-violet-300">
            ✨ AI on-device
          </span>
        )}
      </div>
      <div className="font-semibold text-slate-900 group-hover:text-indigo-600 dark:text-white dark:group-hover:text-indigo-400">
        {tool.name}
      </div>
      <div className="text-sm text-slate-500">{tool.short}</div>
    </Link>
  );
}
