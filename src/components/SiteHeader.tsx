import Link from "next/link";
import { SITE_NAME } from "@/lib/site";
import { NAV_GROUPS } from "@/lib/nav";
import { TOOLS } from "@/lib/registry";
import { SearchCommand } from "@/components/SearchCommand";

export function SiteHeader() {
  const link =
    "rounded-lg px-2.5 py-2 font-semibold text-slate-800 hover:bg-indigo-50 hover:text-indigo-700 dark:text-slate-100 dark:hover:bg-slate-800 dark:hover:text-indigo-300 whitespace-nowrap";
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/80 backdrop-blur dark:border-slate-800 dark:bg-slate-950/80">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-2 px-4">
        <Link
          href="/"
          className="flex shrink-0 items-center gap-2 font-bold text-slate-900 dark:text-white"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo.png" alt="" className="h-8 w-8" />
          <span className="flex flex-col leading-none">
            <span>{SITE_NAME}</span>
            <span className="mt-1 text-[12px] font-extrabold uppercase tracking-[0.18em] text-amber-600 dark:text-amber-400">
              Smart Work
            </span>
          </span>
        </Link>

        {/* Desktop nav: the 6 groups */}
        <nav className="hidden items-center gap-0.5 text-sm xl:flex">
          {NAV_GROUPS.map((g) => (
            <Link key={g.slug} href={`/${g.slug}/`} className={link}>
              {g.name}
            </Link>
          ))}
          <Link href="/all-tools/" className={link}>
            All Tools
          </Link>
          <Link href="/guides/" className={link}>
            Guides
          </Link>
          <span className="ml-2 rounded-full bg-emerald-100 px-3 py-1 text-xs font-medium text-emerald-700 dark:bg-emerald-900 dark:text-emerald-300">
            🔒 No uploads
          </span>
        </nav>

        {/* Right cluster: search (all sizes) + mobile dropdown */}
        <div className="flex items-center gap-2">
          <SearchCommand />
          <details className="relative xl:hidden">
          <summary className="flex cursor-pointer list-none items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-700 dark:border-slate-700 dark:text-slate-200 [&::-webkit-details-marker]:hidden">
            ☰ Tools
          </summary>
          <nav className="absolute right-0 top-full z-50 mt-2 w-56 rounded-xl border border-slate-200 bg-white p-2 shadow-lg dark:border-slate-700 dark:bg-slate-900">
            {NAV_GROUPS.map((g) => (
              <Link
                key={g.slug}
                href={`/${g.slug}/`}
                className="block rounded-lg px-3 py-2 text-sm text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                {g.icon} {g.name} Tools
              </Link>
            ))}
            <Link
              href="/guides/"
              className="block rounded-lg px-3 py-2 text-sm text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              📚 Guides
            </Link>
            <Link
              href="/all-tools/"
              className="mt-1 block rounded-lg border-t border-slate-100 px-3 py-2 text-sm font-medium text-indigo-600 hover:bg-slate-100 dark:border-slate-800 dark:text-indigo-400 dark:hover:bg-slate-800"
            >
              All {TOOLS.length} tools →
            </Link>
          </nav>
          </details>
        </div>
      </div>
    </header>
  );
}
