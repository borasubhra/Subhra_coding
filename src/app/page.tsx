import Link from "next/link";
import { TOOLS, getTool } from "@/lib/registry";
import { NAV_GROUPS, POPULAR, toolsForGroup, accentForGroup } from "@/lib/nav";
import { GUIDES } from "@/lib/guides";
import { RecentTools } from "@/components/RecentTools";
import { Reveal, StaggerGrid, StaggerItem } from "@/components/Motion";
import { ToolCard } from "@/components/ToolCard";
import { ToolSearch } from "@/components/ToolSearch";

export default function Home() {
  const popularTools = POPULAR.map((s) => getTool(s)!).filter(Boolean);

  return (
    <div className="mx-auto max-w-6xl px-4">
      {/* Hero */}
      <section className="py-8 text-center sm:py-12">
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
        <div className="mx-auto mt-6 max-w-2xl">
          <ToolSearch />
        </div>
        {/* Category quick-jump */}
        <div className="mt-5 flex flex-wrap justify-center gap-2">
          {NAV_GROUPS.map((g) => {
            const a = accentForGroup(g.slug);
            return (
              <a
                key={g.slug}
                href={`#${g.slug}`}
                className={`press inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-medium ${a.badge}`}
              >
                {g.icon} {g.name}
              </a>
            );
          })}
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

      {/* Full directory: every tool, grouped — find anything without leaving the page */}
      {NAV_GROUPS.map((g) => {
        const tools = toolsForGroup(g);
        const a = accentForGroup(g.slug);
        return (
          <Reveal key={g.slug}>
            <section id={g.slug} className="scroll-mt-20 py-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="flex items-center gap-2.5 text-xl font-bold sm:text-2xl">
                  <span
                    className={`flex h-10 w-10 items-center justify-center rounded-xl text-xl ${a.chip}`}
                  >
                    {g.icon}
                  </span>
                  {g.name} Tools
                  <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${a.badge}`}>
                    {tools.length}
                  </span>
                </h2>
                <Link
                  href={`/${g.slug}/`}
                  className="text-sm font-medium text-indigo-600 hover:underline dark:text-indigo-400"
                >
                  {g.name} guide &amp; FAQs →
                </Link>
              </div>
              <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {tools.map((t) => (
                  <ToolCard key={t.slug} tool={t} compact />
                ))}
              </div>
            </section>
          </Reveal>
        );
      })}

      {/* Guides strip */}
      <Reveal>
        <section className="py-8">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold">📚 Guides</h2>
            <Link
              href="/guides/"
              className="text-sm font-medium text-indigo-600 hover:underline dark:text-indigo-400"
            >
              All guides →
            </Link>
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            {GUIDES.slice(0, 3).map((g) => (
              <Link
                key={g.slug}
                href={`/guides/${g.slug}/`}
                className="press group rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition-all hover:-translate-y-0.5 hover:border-indigo-300 hover:shadow-md dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-700"
              >
                <div className="text-2xl">{g.icon}</div>
                <div className="mt-2 font-semibold text-slate-900 group-hover:text-indigo-600 dark:text-white dark:group-hover:text-indigo-400">
                  {g.title}
                </div>
                <div className="mt-1 text-xs text-slate-400">{g.minutes} min read</div>
              </Link>
            ))}
          </div>
        </section>
      </Reveal>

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
