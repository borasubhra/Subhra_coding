"use client";

import { useEffect, useState } from "react";
import { TOOLS, Tool } from "@/lib/registry";
import { readRecents, recordRecent } from "@/lib/recents";
import { ToolCard } from "@/components/ToolCard";

/** Invisible: records a tool-page visit in localStorage. */
export function RecentTracker({ slug }: { slug: string }) {
  useEffect(() => {
    recordRecent(slug);
  }, [slug]);
  return null;
}

/** Homepage shelf: shows the user's recently used tools. Renders nothing until mounted (and nothing when empty), so SSG markup never mismatches. */
export function RecentTools() {
  const [tools, setTools] = useState<Tool[]>([]);
  useEffect(() => {
    const slugs = readRecents();
    setTools(
      slugs
        .map((s) => TOOLS.find((t) => t.slug === s))
        .filter((t): t is Tool => Boolean(t))
        .slice(0, 4)
    );
  }, []);
  if (tools.length === 0) return null;
  return (
    <section className="mt-10">
      <h2 className="mb-3 text-lg font-bold text-slate-900 dark:text-white">
        ↩ Pick up where you left off
      </h2>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {tools.map((t) => (
          <ToolCard key={t.slug} tool={t} compact />
        ))}
      </div>
    </section>
  );
}
