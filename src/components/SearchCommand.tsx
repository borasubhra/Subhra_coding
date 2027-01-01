"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import { TOOLS, Tool } from "@/lib/registry";
import { POPULAR, groupForTool, toolIcon } from "@/lib/nav";
import { readRecents } from "@/lib/recents";

function rank(tool: Tool, q: string): number {
  const name = tool.name.toLowerCase();
  if (name.startsWith(q)) return 0;
  if (name.includes(q)) return 1;
  if (tool.slug.includes(q)) return 2;
  if (tool.keywords.some((k) => k.includes(q))) return 3;
  if (tool.short.toLowerCase().includes(q)) return 4;
  return -1;
}

export function SearchCommand() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const [recents, setRecents] = useState<string[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  // global shortcuts: "/" or Ctrl/Cmd+K
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = document.activeElement as HTMLElement | null;
      const typing =
        el &&
        (el.tagName === "INPUT" || el.tagName === "TEXTAREA" || el.isContentEditable);
      if ((e.key === "/" && !typing) || ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k")) {
        e.preventDefault();
        setOpen(true);
      } else if (e.key === "Escape") {
        setOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    if (open) {
      setQuery("");
      setActive(0);
      setRecents(readRecents());
      setTimeout(() => inputRef.current?.focus(), 0);
    }
  }, [open]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      const shown = new Set<string>();
      const list: Tool[] = [];
      for (const slug of [...recents, ...POPULAR]) {
        if (shown.has(slug)) continue;
        const t = TOOLS.find((x) => x.slug === slug);
        if (t) {
          list.push(t);
          shown.add(slug);
        }
        if (list.length >= 8) break;
      }
      return list;
    }
    return TOOLS.map((t) => ({ t, r: rank(t, q) }))
      .filter((x) => x.r >= 0)
      .sort((a, b) => a.r - b.r)
      .slice(0, 9)
      .map((x) => x.t);
  }, [query, recents]);

  useEffect(() => setActive(0), [results.length, query]);

  const go = (tool: Tool) => {
    setOpen(false);
    router.push(`/tools/${tool.slug}/`);
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label="Search tools"
        className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-1.5 text-sm text-slate-500 hover:border-slate-300 hover:text-slate-700 dark:border-slate-700 dark:text-slate-400 dark:hover:text-slate-200"
      >
        🔍 <span className="hidden sm:inline">Search</span>
        <kbd className="hidden rounded border border-slate-200 px-1.5 text-xs text-slate-400 dark:border-slate-700 md:inline">
          /
        </kbd>
      </button>

      {open &&
        createPortal(
        <div
          className="fixed inset-0 z-50 flex items-start justify-center bg-slate-900/40 p-3 pt-[8vh] sm:p-4 sm:pt-[12vh] backdrop-blur-sm"
          onClick={() => setOpen(false)}
        >
          <div
            role="dialog"
            aria-label="Tool search"
            className="anim-pop-in w-full max-w-lg overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-slate-900"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center border-b border-slate-100 dark:border-slate-800">
            <input
              ref={inputRef}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "ArrowDown") {
                  e.preventDefault();
                  setActive((a) => Math.min(a + 1, results.length - 1));
                } else if (e.key === "ArrowUp") {
                  e.preventDefault();
                  setActive((a) => Math.max(a - 1, 0));
                } else if (e.key === "Enter" && results[active]) {
                  go(results[active]);
                }
              }}
              placeholder={`Search ${TOOLS.length} tools… (e.g. compress pdf)`}
              className="w-full min-w-0 flex-1 bg-transparent px-5 py-4 text-base outline-none placeholder:text-slate-400 dark:text-white"
            />
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close search"
              className="press mx-3 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-lg text-slate-500 hover:bg-slate-100 hover:text-slate-800 dark:border-slate-700 dark:hover:bg-slate-800 dark:hover:text-white"
            >
              ✕
            </button>
            </div>
            <ul className="max-h-[55vh] overflow-auto p-2 sm:max-h-80">
              {!query.trim() && results.length > 0 && (
                <li className="px-3 py-1 text-xs font-medium uppercase tracking-wide text-slate-400">
                  {recents.length ? "Recent & popular" : "Popular"}
                </li>
              )}
              {results.map((t, i) => {
                const g = groupForTool(t);
                return (
                  <li key={t.slug}>
                    <button
                      type="button"
                      onClick={() => go(t)}
                      onMouseEnter={() => setActive(i)}
                      className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left ${
                        i === active
                          ? "bg-indigo-50 dark:bg-slate-800"
                          : ""
                      }`}
                    >
                      <span className="text-xl">{toolIcon(t, "🧰")}</span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-medium text-slate-900 dark:text-white">
                          {t.name}
                        </span>
                        <span className="block truncate text-xs text-slate-500">{t.short}</span>
                      </span>
                      {g && (
                        <span className="shrink-0 text-xs text-slate-400">{g.name}</span>
                      )}
                    </button>
                  </li>
                );
              })}
              {query.trim() && results.length === 0 && (
                <li className="px-3 py-6 text-center text-sm text-slate-400">
                  No tools match &ldquo;{query}&rdquo;
                </li>
              )}
            </ul>
            <div className="border-t border-slate-100 px-4 py-2 text-xs text-slate-400 dark:border-slate-800">
              ↑↓ navigate · Enter open · Esc or ✕ close · click outside to dismiss
            </div>
          </div>
        </div>,
        document.body,
      )}
    </>
  );
}
