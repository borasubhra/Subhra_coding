import Link from "next/link";
import { SITE_NAME } from "@/lib/site";
import { NAV_GROUPS, toolsForGroup } from "@/lib/nav";

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-950">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div className="lg:col-span-1">
          <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-white">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo.png" alt="" className="h-7 w-7" />
            <span className="flex flex-col leading-none">
              <span>{SITE_NAME}</span>
              <span className="mt-1 text-[11px] font-extrabold uppercase tracking-[0.18em] text-amber-600 dark:text-amber-400">
                Smart Work
              </span>
            </span>
          </div>
          <p className="mt-2 text-sm text-slate-500">
            Every job done fatafat. Free browser tools that run 100% on your
            device. No uploads, no sign-up, no ads, no tracking.
          </p>
          <ul className="mt-4 space-y-1">
            <li>
              <Link
                href="/all-tools/"
                className="text-sm text-slate-500 hover:text-indigo-600 dark:hover:text-indigo-400"
              >
                All tools
              </Link>
            </li>
            <li>
              <Link
                href="/guides/"
                className="text-sm text-slate-500 hover:text-indigo-600 dark:hover:text-indigo-400"
              >
                Guides
              </Link>
            </li>
            <li>
              <Link
                href="/about/"
                className="text-sm text-slate-500 hover:text-indigo-600 dark:hover:text-indigo-400"
              >
                About & privacy
              </Link>
            </li>
            <li>
              <a
                href="mailto:akbtechnology05@gmail.com"
                className="text-sm text-slate-500 hover:text-indigo-600 dark:hover:text-indigo-400"
              >
                Complaints & support: akbtechnology05@gmail.com
              </a>
            </li>
          </ul>
        </div>
        {NAV_GROUPS.slice(0, 3).map((g) => (
          <div key={g.slug}>
            <Link
              href={`/${g.slug}/`}
              className="text-sm font-semibold text-slate-900 hover:text-indigo-600 dark:text-white dark:hover:text-indigo-400"
            >
              {g.name} Tools →
            </Link>
            <ul className="mt-2 space-y-1">
              {toolsForGroup(g)
                .slice(0, 6)
                .map((t) => (
                  <li key={t.slug}>
                    <Link
                      href={`/tools/${t.slug}/`}
                      className="text-sm text-slate-500 hover:text-indigo-600 dark:hover:text-indigo-400"
                    >
                      {t.name}
                    </Link>
                  </li>
                ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="mx-auto max-w-6xl border-t border-slate-200 px-4 py-4 dark:border-slate-800">
        <div className="flex flex-wrap gap-x-4 gap-y-1">
          {NAV_GROUPS.map((g) => (
            <Link
              key={g.slug}
              href={`/${g.slug}/`}
              className="text-xs text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400"
            >
              {g.name} Tools
            </Link>
          ))}
        </div>
        <p className="mt-3 text-center text-xs text-slate-400">
          © {new Date().getFullYear()} {SITE_NAME} · An AKB Digital Investments product · Your
          files never leave your device.
        </p>
      </div>
    </footer>
  );
}
