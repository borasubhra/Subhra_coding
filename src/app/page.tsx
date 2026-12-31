import Link from "next/link";
import { TOOLS, getTool } from "@/lib/registry";
import { NAV_GROUPS, POPULAR, toolsForGroup, accentForGroup } from "@/lib/nav";
import { GUIDES } from "@/lib/guides";
import { RecentTools } from "@/components/RecentTools";
import { NewToolTicker } from "@/components/NewToolTicker";
import { Reveal, StaggerGrid, StaggerItem } from "@/components/Motion";
import { ToolCard } from "@/components/ToolCard";

export default function Home() {
  const popularTools = POPULAR.map((s) => getTool(s)!).filter(Boolean);

  return (
    <div className="mx-auto max-w-6xl px-4">
      <NewToolTicker />
      {/* Hero */}
      <section className="relative py-12 text-center sm:py-16">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 -top-16 -z-10 h-[480px] bg-[radial-gradient(60%_60%_at_50%_30%,rgba(79,70,229,0.10),transparent_70%)] dark:bg-[radial-gradient(60%_60%_at_50%_30%,rgba(99,102,241,0.14),transparent_70%)]"
        />
        <Link
          href="/all-tools/"
          className="press mx-auto inline-flex items-center overflow-hidden rounded-full border border-slate-200 bg-white text-sm shadow-sm dark:border-slate-700 dark:bg-slate-900"
        >
          <span className="flex items-center gap-1.5 px-4 py-2 font-medium text-slate-800 dark:text-slate-100">
            ✨ Fatafat = done in a flash
          </span>
          <span className="flex items-center gap-1 border-l border-slate-200 px-4 py-2 text-slate-500 dark:border-slate-700">
            See all tools →
          </span>
        </Link>
        <h1 className="mx-auto mt-6 max-w-4xl text-4xl font-extrabold leading-[1.08] tracking-tight sm:text-6xl">
          Heavy file work,
          <span className="block">
            finished{" "}
            <span className="relative inline-block whitespace-nowrap text-indigo-600 dark:text-indigo-400">
              fatafat
              <svg
                aria-hidden
                viewBox="0 0 220 14"
                className="absolute -bottom-2.5 left-0 w-full"
                preserveAspectRatio="none"
              >
                <path
                  d="M4 10 C 60 3, 150 2, 216 7"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="6"
                  strokeLinecap="round"
                />
              </svg>
            </span>
          </span>
        </h1>
        <p className="mx-auto mt-6 max-w-2xl text-lg text-slate-500">
          PDFs, images, video, OCR and more — {TOOLS.length} free tools that
          run right in your browser, so your files never leave your hands.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <a
            href="#find-tools"
            className="press inline-flex items-center gap-2 rounded-xl bg-slate-900 px-6 py-3 font-semibold text-white shadow-sm hover:bg-slate-800 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-200"
          >
            Start with a tool →
          </a>
          <Link
            href="/guides/"
            className="press inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-6 py-3 font-semibold text-slate-800 shadow-sm hover:border-slate-300 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          >
            How-to Guides
          </Link>
        </div>
        {/* Feature row */}
        <div className="mx-auto mt-12 grid max-w-4xl grid-cols-2 gap-6 text-left sm:grid-cols-4">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-amber-100 text-xl dark:bg-amber-950">
              ⚡
            </span>
            <span>
              <span className="block text-sm font-semibold">Done in seconds</span>
              <span className="block text-xs text-slate-500">No queues, no waiting</span>
            </span>
          </div>
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-xl dark:bg-emerald-950">
              🛡️
            </span>
            <span>
              <span className="block text-sm font-semibold">Nothing uploaded</span>
              <span className="block text-xs text-slate-500">Work stays on your device</span>
            </span>
          </div>
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-xl dark:bg-indigo-950">
              🧰
            </span>
            <span>
              <span className="block text-sm font-semibold">{TOOLS.length} tools, one tab</span>
              <span className="block text-xs text-slate-500">PDF to AI, all covered</span>
            </span>
          </div>
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-violet-100 text-xl dark:bg-violet-950">
              ✨
            </span>
            <span>
              <span className="block text-sm font-semibold">Zero friction</span>
              <span className="block text-xs text-slate-500">No sign-up, no watermarks</span>
            </span>
          </div>
        </div>
      </section>

      {/* Find your tools in seconds */}
      <section id="find-tools" className="scroll-mt-20 py-12 text-center">
        <Reveal>
          <h2 className="text-3xl font-extrabold tracking-tight sm:text-5xl">
            The right tool,{" "}
            <span className="text-indigo-600 dark:text-indigo-400">two clicks away</span>
          </h2>
          <p className="mt-3 text-slate-500">
            Pick a category below — or just press{" "}
            <kbd className="rounded border border-slate-300 px-1.5 dark:border-slate-700">/</kbd>{" "}
            and type what you need.
          </p>
        </Reveal>
        <StaggerGrid className="mt-10 grid gap-5 text-left sm:grid-cols-2 lg:grid-cols-3">
          {NAV_GROUPS.map((g) => {
            const count = toolsForGroup(g).length;
            return (
              <StaggerItem key={g.slug}>
                <div className="flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-shadow hover:shadow-md dark:border-slate-800 dark:bg-slate-900">
                  <h3 className="text-xl font-bold">{g.name} Tools</h3>
                  <p className="mt-2 text-sm text-slate-500">{g.blurb}</p>
                  <div className="mt-5">
                    <Link
                      href={`/${g.slug}/`}
                      className="press inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-800 shadow-sm hover:border-indigo-300 hover:text-indigo-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:border-indigo-700 dark:hover:text-indigo-400"
                    >
                      Open {g.name} Tools ({count}) →
                    </Link>
                  </div>
                </div>
              </StaggerItem>
            );
          })}
        </StaggerGrid>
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
