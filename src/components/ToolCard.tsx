import Link from "next/link";
import type { Tool } from "@/lib/registry";
import { CATEGORIES } from "@/lib/registry";
import { accentForTool, toolIcon } from "@/lib/nav";

export function ToolCard({ tool, compact = false }: { tool: Tool; compact?: boolean }) {
  const cat = CATEGORIES.find((c) => c.id === tool.category)!;
  const icon = toolIcon(tool, cat.icon);
  const a = accentForTool(tool);
  if (compact) {
    return (
      <Link
        href={`/tools/${tool.slug}/`}
        className={`press group flex min-w-0 items-center gap-3 rounded-xl border border-slate-200 bg-white p-3 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md dark:border-slate-800 dark:bg-slate-900 ${a.hoverBorder}`}
      >
        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-xl ${a.chip}`}
        >
          <span className="tool-icon inline-block">{icon}</span>
        </div>
        <div className="min-w-0">
          <div
            className={`truncate font-semibold text-slate-900 dark:text-white ${a.hoverText}`}
          >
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
      className={`press group flex flex-col gap-1 rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md dark:border-slate-800 dark:bg-slate-900 ${a.hoverBorder}`}
    >
      <div className="flex items-center justify-between">
        <div
          className={`flex h-10 w-10 items-center justify-center rounded-lg text-xl ${a.chip}`}
        >
          <span className="tool-icon inline-block">{icon}</span>
        </div>
        {tool.category === "ai" && (
          <span className="rounded-full bg-violet-100 px-2 py-0.5 text-[10px] font-semibold text-violet-700 dark:bg-violet-900 dark:text-violet-300">
            ✨ AI on-device
          </span>
        )}
      </div>
      <div
        className={`mt-1 font-semibold text-slate-900 dark:text-white ${a.hoverText}`}
      >
        {tool.name}
      </div>
      <div className="text-sm text-slate-500">{tool.short}</div>
    </Link>
  );
}
