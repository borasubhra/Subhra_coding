import { AFFILIATE_DISCLOSURE, AFFILIATE_PLACEMENTS } from "@/lib/affiliates";

/** Server-rendered partner-offers box; renders nothing when the page has no placement. */
export function AffiliateBox({ pageKey }: { pageKey: string }) {
  const p = AFFILIATE_PLACEMENTS[pageKey];
  if (!p || p.offers.length === 0) return null;
  const anySponsored = p.offers.some((o) => o.sponsored);
  return (
    <aside className="mt-8 rounded-2xl border border-emerald-200 bg-emerald-50/60 p-5 dark:border-emerald-900 dark:bg-emerald-950/40">
      <h2 className="text-base font-bold text-slate-900 dark:text-white">💰 {p.heading}</h2>
      <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{p.note}</p>
      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {p.offers.map((o) => (
          <a
            key={o.title}
            href={o.href}
            target="_blank"
            rel={o.sponsored ? "sponsored nofollow noopener" : "nofollow noopener"}
            className="group rounded-xl border border-emerald-200 bg-white p-4 transition hover:border-emerald-400 hover:shadow-sm dark:border-emerald-900 dark:bg-slate-900"
          >
            <div className="text-sm font-semibold text-slate-900 group-hover:text-emerald-700 dark:text-white dark:group-hover:text-emerald-400">
              {o.title}
              {o.sponsored && (
                <span className="ml-2 rounded bg-emerald-100 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-emerald-700 dark:bg-emerald-900 dark:text-emerald-300">
                  Sponsored
                </span>
              )}
            </div>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{o.blurb}</p>
            <span className="mt-2 inline-block text-sm font-semibold text-emerald-700 group-hover:underline dark:text-emerald-400">
              {o.cta} →
            </span>
          </a>
        ))}
      </div>
      <p className="mt-3 text-[11px] leading-snug text-slate-400">
        {anySponsored ? AFFILIATE_DISCLOSURE : "Links open external comparison sites. " + AFFILIATE_DISCLOSURE}{" "}
        Rates shown there are the lenders&apos; own.
      </p>
    </aside>
  );
}
