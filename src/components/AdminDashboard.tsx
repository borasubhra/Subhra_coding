"use client";

import { useCallback, useEffect, useState } from "react";
import { Button, Label, TextInput } from "@/components/ui";
import { TOOLS } from "@/lib/registry";

interface Group {
  count: number;
  sum?: { visits: number };
  dimensions?: Record<string, string>;
}
interface InfraDay {
  dimensions: { date: string };
  sum: { requests: number; cachedRequests: number; pageViews: number; threats: number };
  uniq: { uniques: number };
}
interface Stats {
  since: string;
  days: number;
  infra?: InfraDay[];
  total: Group[];
  daily: Group[];
  paths: Group[];
  countries: Group[];
  referers: Group[];
  browsers: Group[];
  devices: Group[];
}

const COUNTRY_NAMES: Record<string, string> = {
  IN: "India", US: "United States", GB: "United Kingdom", AE: "UAE", SG: "Singapore",
  BD: "Bangladesh", NP: "Nepal", PK: "Pakistan", CA: "Canada", AU: "Australia", DE: "Germany",
};

const TOOL_NAMES: Record<string, string> = Object.fromEntries(TOOLS.map((t) => [t.slug, t.name]));

function InfraSection({ infra }: { infra: InfraDay[] }) {
  if (infra.length === 0) return null;
  const tot = infra.reduce(
    (s, d) => ({
      requests: s.requests + d.sum.requests,
      pageViews: s.pageViews + d.sum.pageViews,
      threats: s.threats + d.sum.threats,
      cached: s.cached + d.sum.cachedRequests,
    }),
    { requests: 0, pageViews: 0, threats: 0, cached: 0 },
  );
  const last = infra[infra.length - 1];
  const maxReq = Math.max(1, ...infra.map((d) => d.sum.requests));
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-900">
      <h3 className="text-sm font-bold text-slate-900 dark:text-white">🌐 Server traffic — includes bots &amp; crawlers</h3>
      <p className="mt-1 text-xs text-slate-500">
        Raw Cloudflare edge numbers (what the Cloudflare dashboard shows). Much higher than human
        visits: every page needs many requests, and Google&apos;s crawler is in here too.
      </p>
      <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          ["Requests", tot.requests.toLocaleString()],
          ["HTML pages served", tot.pageViews.toLocaleString()],
          ["Unique IPs (latest day)", last.uniq.uniques.toLocaleString()],
          ["Threats blocked", tot.threats.toLocaleString()],
        ].map(([l, v]) => (
          <div key={l} className="rounded-lg bg-slate-50 p-3 dark:bg-slate-800">
            <div className="text-[11px] text-slate-500">{l}</div>
            <div className="mt-0.5 text-lg font-bold text-slate-900 dark:text-white">{v}</div>
          </div>
        ))}
      </div>
      <div className="mt-3 flex h-20 items-end gap-[2px]">
        {infra.map((d, i) => (
          <div key={i} title={`${d.dimensions.date}: ${d.sum.requests.toLocaleString()} requests, ${d.uniq.uniques} unique IPs`}
            className="min-w-[3px] flex-1 rounded-t bg-slate-400 hover:bg-slate-500 dark:bg-slate-600"
            style={{ height: `${Math.max(4, (d.sum.requests / maxReq) * 100)}%` }} />
        ))}
      </div>
    </div>
  );
}

function KeyMinter({ adminKey }: { adminKey: string }) {
  const [keys, setKeys] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const mint = async (count: number) => {
    setBusy(true); setErr("");
    try {
      const res = await fetch("/api/license", {
        method: "POST",
        headers: { "x-admin-key": adminKey, "content-type": "application/json" },
        body: JSON.stringify({ count }),
      });
      const d = await res.json();
      if (!res.ok) { setErr(d.error || "failed"); return; }
      setKeys((p) => [...d.keys, ...p]);
    } catch { setErr("network error"); } finally { setBusy(false); }
  };
  return (
    <div className="mt-3">
      <div className="flex gap-2">
        <button onClick={() => mint(1)} disabled={busy} className="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-500 disabled:opacity-50">
          {busy ? "Minting…" : "Mint 1 key"}
        </button>
        <button onClick={() => mint(5)} disabled={busy} className="rounded-lg bg-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-300 disabled:opacity-50 dark:bg-slate-800 dark:text-slate-200">
          Mint 5
        </button>
      </div>
      {err && <p className="mt-2 text-xs text-rose-600">{err}</p>}
      {keys.length > 0 && (
        <ul className="mt-3 space-y-1 font-mono text-sm">
          {keys.map((k) => (
            <li key={k} className="flex items-center gap-2">
              <span className="select-all rounded bg-slate-100 px-2 py-0.5 dark:bg-slate-800">{k}</span>
              <button onClick={() => navigator.clipboard.writeText(k)} className="text-xs text-indigo-600 underline">copy</button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function NoTrackToggle() {
  const [off, setOff] = useState(false);
  useEffect(() => {
    try { setOff(!!localStorage.getItem("ft-notrack")); } catch {}
  }, []);
  const flip = () => {
    try {
      if (off) localStorage.removeItem("ft-notrack");
      else localStorage.setItem("ft-notrack", "1");
      setOff(!off);
    } catch {}
  };
  return (
    <div className={`rounded-xl border p-4 ${off ? "border-emerald-300 bg-emerald-50 dark:border-emerald-800 dark:bg-emerald-950" : "border-amber-300 bg-amber-50 dark:border-amber-800 dark:bg-amber-950"}`}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="text-sm">
          <strong>{off ? "✅ This device is NOT counted" : "⚠️ This device IS being counted"}</strong>
          <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">
            Open /admin once on each of your devices (laptop, phone) and switch counting off there.
            The setting lives only in that browser.
          </p>
        </div>
        <button onClick={flip} className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-700 dark:bg-white dark:text-slate-900">
          {off ? "Count me again" : "Don\u2019t count this device"}
        </button>
      </div>
    </div>
  );
}

function RankTable({ title, rows, label }: { title: string; rows: Group[]; label: (d: Record<string, string>) => string }) {
  const max = Math.max(1, ...rows.map((r) => r.count));
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-900">
      <h3 className="mb-3 text-sm font-bold text-slate-900 dark:text-white">{title}</h3>
      {rows.length === 0 && <p className="text-xs text-slate-400">No data yet.</p>}
      <ul className="space-y-1.5">
        {rows.map((r, i) => (
          <li key={i} className="text-xs">
            <div className="flex justify-between gap-2">
              <span className="truncate text-slate-700 dark:text-slate-200">{label(r.dimensions || {}) || "—"}</span>
              <span className="shrink-0 font-semibold text-slate-900 dark:text-white">{r.count.toLocaleString()}</span>
            </div>
            <div className="mt-0.5 h-1.5 rounded-full bg-slate-100 dark:bg-slate-800">
              <div className="h-1.5 rounded-full bg-indigo-500" style={{ width: `${(r.count / max) * 100}%` }} />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function AdminDashboard() {
  const [key, setKey] = useState("");
  const [authed, setAuthed] = useState(false);
  const [days, setDays] = useState(30);
  const [stats, setStats] = useState<Stats | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(async (k: string, d: number) => {
    setBusy(true);
    setError("");
    try {
      const res = await fetch(`/api/stats?days=${d}`, { headers: { "x-admin-key": k } });
      const data = await res.json();
      if (!res.ok) {
        if (data.error === "unauthorized") setError("Wrong password.");
        else if (data.error === "not_configured") setError("Backend not configured yet — ADMIN_PASSWORD / CF_ANALYTICS_TOKEN missing on the Pages project.");
        else setError(`Analytics API error: ${data.detail || res.status}`);
        setAuthed(false);
        setStats(null);
        return;
      }
      sessionStorage.setItem("ft-admin-key", k);
      setAuthed(true);
      setStats(data as Stats);
    } catch {
      setError("Could not reach /api/stats — are you on the live site? (The API only exists on fatafattools.com, not in local static preview.)");
    } finally {
      setBusy(false);
    }
  }, []);

  useEffect(() => {
    const saved = sessionStorage.getItem("ft-admin-key");
    if (saved) {
      setKey(saved);
      load(saved, 30);
    }
  }, [load]);

  if (!authed) {
    return (
      <form
        className="mt-8 max-w-sm space-y-3"
        onSubmit={(e) => {
          e.preventDefault();
          if (key.trim()) load(key.trim(), days);
        }}
      >
        <Label>Admin password</Label>
        <TextInput
          type="password"
          value={key}
          onChange={(e) => setKey(e.target.value)}
          placeholder="••••••••••••"
          className="w-full"
          aria-label="Admin password"
        />
        <Button type="submit" disabled={busy || !key.trim()}>{busy ? "Checking…" : "View analytics"}</Button>
        {error && <p className="text-sm text-rose-600">{error}</p>}
        <p className="text-xs text-slate-400">
          This page is not linked anywhere and is excluded from search engines. The password is
          checked by a server function; analytics data never ships with the site.
        </p>
      </form>
    );
  }

  const total = stats?.total?.[0];
  const pageviews = total?.count ?? 0;
  const visits = total?.sum?.visits ?? 0;
  const daily = stats?.daily ?? [];
  const maxDay = Math.max(1, ...daily.map((d) => d.count));
  const bestDay = daily.reduce<Group | null>((a, b) => (!a || b.count > a.count ? b : a), null);

  const toolRows = (stats?.paths ?? [])
    .filter((r) => (r.dimensions?.requestPath || "").startsWith("/tools/"))
    .map((r) => ({ ...r, dimensions: { label: TOOL_NAMES[(r.dimensions!.requestPath || "").split("/")[2]] || r.dimensions!.requestPath || "" } }));

  return (
    <div className="mt-6 space-y-6">
      <NoTrackToggle />
      <div className="flex flex-wrap items-center gap-2">
        {[7, 30, 90].map((d) => (
          <button
            key={d}
            onClick={() => { setDays(d); load(key, d); }}
            className={`rounded-full px-4 py-1.5 text-sm font-semibold ${days === d ? "bg-indigo-600 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300"}`}
          >
            {d} days
          </button>
        ))}
        {busy && <span className="text-xs text-slate-400">refreshing…</span>}
        <button
          onClick={() => { sessionStorage.removeItem("ft-admin-key"); setAuthed(false); setStats(null); setKey(""); }}
          className="ml-auto text-xs text-slate-400 underline hover:text-slate-600"
        >
          Lock
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          ["Page views", pageviews.toLocaleString()],
          ["Visits", visits.toLocaleString()],
          ["Avg views / day", daily.length ? Math.round(pageviews / daily.length).toLocaleString() : "0"],
          ["Best day", bestDay?.dimensions?.date ? `${bestDay.count} on ${bestDay.dimensions.date.slice(5)}` : "—"],
        ].map(([l, v]) => (
          <div key={l} className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-900">
            <div className="text-xs text-slate-500">{l}</div>
            <div className="mt-1 text-xl font-bold text-slate-900 dark:text-white">{v}</div>
          </div>
        ))}
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-900">
        <h3 className="mb-3 text-sm font-bold text-slate-900 dark:text-white">Daily page views (since {stats?.since})</h3>
        {daily.length === 0 ? (
          <p className="text-xs text-slate-400">No data in this range yet.</p>
        ) : (
          <div className="flex h-36 items-end gap-[2px]">
            {daily.map((d, i) => (
              <div
                key={i}
                title={`${d.dimensions?.date}: ${d.count} views, ${d.sum?.visits ?? 0} visits`}
                className="min-w-[3px] flex-1 rounded-t bg-indigo-500 hover:bg-indigo-400"
                style={{ height: `${Math.max(3, (d.count / maxDay) * 100)}%` }}
              />
            ))}
          </div>
        )}
      </div>

      <InfraSection infra={stats?.infra ?? []} />

      <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-900">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white">🔑 Pro license keys</h3>
        <p className="mt-1 text-xs text-slate-500">
          Mint keys here and send one to each paying customer (email/WhatsApp). A key unlocks Pro in
          the buyer&apos;s browser.
        </p>
        <KeyMinter adminKey={key} />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <RankTable title="Tool usage (page opens)" rows={toolRows} label={(d) => d.label || ""} />
        <RankTable title="Top pages" rows={stats?.paths ?? []} label={(d) => d.requestPath || ""} />
        <RankTable title="Countries" rows={stats?.countries ?? []} label={(d) => COUNTRY_NAMES[d.countryName || ""] || d.countryName || ""} />
        <RankTable title="Referrers" rows={(stats?.referers ?? []).filter((r) => r.dimensions?.refererHost)} label={(d) => d.refererHost || ""} />
        <div className="space-y-4">
          <RankTable title="Devices" rows={stats?.devices ?? []} label={(d) => d.deviceType || ""} />
          <RankTable title="Browsers" rows={stats?.browsers ?? []} label={(d) => d.userAgentBrowser || ""} />
        </div>
      </div>
    </div>
  );
}
