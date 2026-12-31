import Link from "next/link";
import { CATEGORIES, toolsByCategory } from "@/lib/registry";
import { SITE_NAME } from "@/lib/site";

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-950">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div className="lg:col-span-1">
          <div className="font-bold text-slate-900 dark:text-white">🧰 {SITE_NAME}</div>
          <p className="mt-2 text-sm text-slate-500">
            Free browser tools that run 100% on your device. No uploads, no
            sign-up, no ads, no tracking.
          </p>
        </div>
        {CATEGORIES.slice(0, 3).map((c) => (
          <div key={c.id}>
            <div className="text-sm font-semibold text-slate-900 dark:text-white">
              {c.name}
            </div>
            <ul className="mt-2 space-y-1">
              {toolsByCategory(c.id)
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
      <div className="border-t border-slate-200 py-4 text-center text-xs text-slate-400 dark:border-slate-800">
        © {new Date().getFullYear()} {SITE_NAME}. Your files never leave your device.
      </div>
    </footer>
  );
}
