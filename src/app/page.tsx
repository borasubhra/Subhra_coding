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

      {/* Value band: what it is + why it makes you faster, in one glance */}
      <Reveal>
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="grid gap-5 text-center sm:grid-cols-4">
            <div>
              <div className="anim-float text-3xl">🔒</div>
              <h2 className="mt-2 text-sm font-semibold">100% private</h2>
              <p className="mt-1 text-xs text-slate-500">
                Files are processed on your device — never uploaded.
              </p>
            </div>
            <div>
              <div className="anim-float text-3xl" style={{ animationDelay: "0.4s" }}>⚡</div>
              <h2 className="mt-2 text-sm font-semibold">Fatafat fast</h2>
              <p className="mt-1 text-xs text-slate-500">
                No upload queues. Drop a file, get the result in seconds.
              </p>
            </div>
            <div>
              <div className="anim-float text-3xl" style={{ animationDelay: "0.8s" }}>🧰</div>
              <h2 className="mt-2 text-sm font-semibold">One tab, every tool</h2>
              <p className="mt-1 text-xs text-slate-500">
                Press <kbd className="rounded border border-slate-300 px-1 dark:border-slate-700">/</kbd>{" "}
                to search {TOOLS.length} tools; smart next-step suggestions chain them.
              </p>
            </div>
            <div>
              <div className="anim-float text-3xl" style={{ animationDelay: "1.2s" }}>💸</div>
              <h2 className="mt-2 text-sm font-semibold">Free forever</h2>
              <p className="mt-1 text-xs text-slate-500">
                No sign-up, no watermarks, no limits — even the on-device AI.
              </p>
            </div>
          </div>
        </section>
      </Reveal>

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

      {/* Vision */}
      <Reveal>
      <section className="my-12 rounded-2xl bg-slate-50 p-8 text-center dark:bg-slate-900">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/logo.png" alt="FatafatTools" className="mx-auto h-12 w-12 rounded-xl" />
        <h2 className="mt-4 text-2xl font-bold">Our vision</h2>
        <p className="mx-auto mt-3 max-w-2xl text-slate-600 dark:text-slate-300">
          Everyday file work shouldn&apos;t cost money, time or privacy. Whether
          it&apos;s a 50KB form photo, a scanned Hindi document or a confidential
          contract, your own device can do the job — <em>fatafat</em>, for free,
          with your files never leaving your hands. That&apos;s the web we&apos;re
          building, one tool at a time.
        </p>
        <p className="mt-5">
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
