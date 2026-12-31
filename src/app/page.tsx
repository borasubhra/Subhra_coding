import Link from "next/link";
import { TOOLS, getTool, toolsByCategory } from "@/lib/registry";
import { NAV_GROUPS, POPULAR, toolsForGroup, accentForGroup } from "@/lib/nav";
import { RecentTools } from "@/components/RecentTools";
import { Reveal, StaggerGrid, StaggerItem } from "@/components/Motion";
import { ToolCard } from "@/components/ToolCard";
import { ToolSearch } from "@/components/ToolSearch";

export default function Home() {
  const popularTools = POPULAR.map((s) => getTool(s)!).filter(Boolean);
  const aiTools = toolsByCategory("ai");

  return (
    <div className="mx-auto max-w-6xl px-4">
      {/* Hero */}
      <section className="py-10 text-center sm:py-16">
        <h1 className="mx-auto max-w-3xl text-3xl font-extrabold tracking-tight sm:text-5xl">
          Every file tool you need.
          <span className="block bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent">
            Nothing ever uploaded.
          </span>
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-base text-slate-500 sm:text-lg">
          {TOOLS.length} free tools for PDFs, images, video and more — running{" "}
          <strong>100% in your browser</strong>. No sign-up. No ads. No
          tracking. Your files never leave your device.
        </p>
        <div className="mx-auto mt-8 max-w-2xl">
          <ToolSearch />
        </div>
        <div className="mt-4 flex flex-wrap justify-center gap-2 text-xs text-slate-500">
          <span className="rounded-full bg-slate-100 px-3 py-1 dark:bg-slate-800">
            ✈️ Works offline once loaded
          </span>
          <span className="rounded-full bg-slate-100 px-3 py-1 dark:bg-slate-800">
            🔒 {TOOLS.length} tools, 0 uploads
          </span>
          <span className="rounded-full bg-slate-100 px-3 py-1 dark:bg-slate-800">
            💸 Free forever, no watermark
          </span>
        </div>
      </section>

      <RecentTools />

      {/* Popular tools */}
      <section className="py-6">
        <h2 className="text-2xl font-bold">🔥 Popular tools</h2>
        <StaggerGrid className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {popularTools.map((t) => (
            <StaggerItem key={t.slug}>
              <ToolCard tool={t} compact />
            </StaggerItem>
          ))}
        </StaggerGrid>
      </section>

      {/* Category tiles */}
      <section className="py-8">
        <h2 className="text-2xl font-bold">Browse by category</h2>
        <StaggerGrid className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {NAV_GROUPS.map((g) => {
            const tools = toolsForGroup(g);
            const a = accentForGroup(g.slug);
            return (
              <StaggerItem key={g.slug}>
              <Link
                href={`/${g.slug}/`}
                className={`group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md dark:border-slate-800 dark:bg-slate-900 ${a.hoverBorder}`}
              >
                <div className="flex items-center justify-between">
                  <div className={`flex h-12 w-12 items-center justify-center rounded-xl text-2xl ${a.chip}`}>{g.icon}</div>
                  <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${a.badge}`}>
                    {tools.length} tools
                  </span>
                </div>
                <div className={`mt-2 text-lg font-bold text-slate-900 dark:text-white ${a.hoverText}`}>
                  {g.name} Tools
                </div>
                <p className="mt-1 text-sm text-slate-500">{g.blurb}</p>
                <p className="mt-3 text-sm font-medium text-indigo-600 dark:text-indigo-400">
                  View all {tools.length} →
                </p>
              </Link>
              </StaggerItem>
            );
          })}
        </StaggerGrid>
      </section>

      {/* AI featured row */}
      {aiTools.length > 0 && (
        <section className="py-8">
          <div className="mb-4">
            <h2 className="text-2xl font-bold">✨ AI — on your device</h2>
            <p className="text-sm text-slate-500">
              Real AI models running in your browser. Even these never upload
              anything.
            </p>
          </div>
          <StaggerGrid className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {aiTools.map((t) => (
              <StaggerItem key={t.slug}>
                <ToolCard tool={t} />
              </StaggerItem>
            ))}
          </StaggerGrid>
        </section>
      )}

      {/* Trust section */}
      <Reveal>
      <section className="my-12 rounded-2xl bg-slate-50 p-8 dark:bg-slate-900">
        <h2 className="text-center text-2xl font-bold">Why local tools?</h2>
        <div className="mt-6 grid gap-6 text-center sm:grid-cols-3">
          <div>
            <div className="text-3xl">🔒</div>
            <h3 className="mt-2 font-semibold">Truly private</h3>
            <p className="mt-1 text-sm text-slate-500">
              Files are processed by your own browser. Open DevTools and watch:
              zero network uploads.
            </p>
          </div>
          <div>
            <div className="text-3xl">⚡</div>
            <h3 className="mt-2 font-semibold">Instant</h3>
            <p className="mt-1 text-sm text-slate-500">
              No upload / queue / download round-trip. Processing starts the
              moment you drop a file.
            </p>
          </div>
          <div>
            <div className="text-3xl">💸</div>
            <h3 className="mt-2 font-semibold">Free forever</h3>
            <p className="mt-1 text-sm text-slate-500">
              No servers crunching your files means no costs to pass on. No
              ads, no accounts, no limits.
            </p>
          </div>
        </div>
        <p className="mt-6 text-center">
          <Link
            href="/all-tools/"
            className="font-medium text-indigo-600 hover:underline dark:text-indigo-400"
          >
            Browse all {TOOLS.length} tools →
          </Link>
        </p>
      </section>
      </Reveal>
    </div>
  );
}
