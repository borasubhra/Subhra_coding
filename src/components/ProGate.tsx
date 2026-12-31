"use client";

import { useState } from "react";
import { Button, TextInput } from "@/components/ui";

const EMAIL = "akbtechnology05@gmail.com";

export function ProBadge() {
  return (
    <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-amber-700 dark:bg-amber-900 dark:text-amber-300">
      Pro
    </span>
  );
}

/** Unlock panel shown in place of a Pro feature for free users. */
export function UnlockPanel({
  feature,
  bullets,
  activate,
  checking,
}: {
  feature: string;
  bullets: string[];
  activate: (key: string) => Promise<{ ok: boolean; message: string }>;
  checking: boolean;
}) {
  const [key, setKey] = useState("");
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  return (
    <div className="rounded-2xl border border-amber-300 bg-amber-50/70 p-5 dark:border-amber-800 dark:bg-amber-950/40">
      <div className="flex items-center gap-2">
        <span className="text-xl">🔐</span>
        <h3 className="font-bold text-slate-900 dark:text-white">
          {feature} — a FatafatTools Pro feature
        </h3>
      </div>
      <ul className="mt-3 space-y-1 text-sm text-slate-700 dark:text-slate-200">
        {bullets.map((b) => (
          <li key={b}>✓ {b}</li>
        ))}
      </ul>
      <form
        className="mt-4 flex flex-wrap items-center gap-2"
        onSubmit={async (e) => {
          e.preventDefault();
          const r = await activate(key);
          setMsg({ ok: r.ok, text: r.message });
        }}
      >
        <TextInput
          value={key}
          onChange={(e) => setKey(e.target.value)}
          placeholder="FT-XXXX-XXXX-XXXX"
          className="w-52 !font-mono uppercase"
          aria-label="License key"
        />
        <Button type="submit" disabled={checking || !key.trim()}>
          {checking ? "Checking…" : "Unlock"}
        </Button>
      </form>
      {msg && (
        <p className={`mt-2 text-sm ${msg.ok ? "text-emerald-700 dark:text-emerald-400" : "text-rose-600"}`}>
          {msg.text}
        </p>
      )}
      <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
        Don&apos;t have a key? <strong className="text-slate-700 dark:text-slate-200">₹199 one-time</strong> — online payment is coming soon; until then, email{" "}
        <a className="font-semibold underline" href={`mailto:${EMAIL}?subject=FatafatTools%20Pro%20key%20(%E2%82%B9199)`}>
          {EMAIL}
        </a>{" "}
        and we&apos;ll set you up the same day. One key unlocks this browser; your files still never
        leave your device.
      </p>
    </div>
  );
}
