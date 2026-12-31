"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { GUIDES } from "@/lib/guides";
import { TOOLS } from "@/lib/registry";

const EMAIL = "akbtechnology05@gmail.com";

interface Msg {
  from: "u" | "b";
  text: string;
  links?: { label: string; href: string }[];
}

const tokenize = (q: string) =>
  q
    .toLowerCase()
    .replace(/[^a-z0-9\s\u0900-\u09FF]/g, " ")
    .split(/\s+/)
    .filter((t) => t.length >= 2 && !["the", "and", "for", "how", "can", "you", "what", "with", "into", "from", "are", "is", "to", "do", "my", "in"].includes(t));

const scoreText = (hay: string, tokens: string[]) =>
  tokens.reduce((s, t) => s + (hay.includes(t) ? (t.length > 3 ? 2 : 1) : 0), 0);

/** Deterministic, fully on-device answer engine over the site's own knowledge. */
function answer(q: string): Msg {
  const query = q.toLowerCase();
  const tokens = tokenize(q);

  // canned intents first
  if (/^(hi|hello|hey|namaste|hola)\b/.test(query) || query.trim().length < 3)
    return {
      from: "b",
      text: "Hello! Ask me anything about the tools — e.g. \"compress a PDF to 100KB\", \"is my file uploaded?\", or \"GST invoice\".",
    };
  if (/(free|cost|price|charge|paid|subscription|premium)/.test(query))
    return {
      from: "b",
      text: "Everything on FatafatTools is completely free — no accounts, no watermarks, no limits on core tools. Processing happens on your own device, so running the site costs almost nothing, and that's why it can stay free.",
    };
  if (/(upload|privacy|private|safe|secure|data.*(go|sent|leave)|server|store|stolen|hack)/.test(query))
    return {
      from: "b",
      text: "Your files never leave your device. Every tool runs inside your browser using JavaScript and WebAssembly — there is no upload and no server processing. You can verify it: open DevTools (F12) → Network tab while using a tool, or even go offline after the page loads.",
      links: [{ label: "About & privacy", href: "/about/" }],
    };
  if (/(complain|complaint|contact|email|support|feedback|grievance|bug|problem|issue|report|wrong|error)/.test(query))
    return {
      from: "b",
      text: `For complaints, bugs or any feedback, email us at ${EMAIL} — we read everything. Since your files never reach us, please describe the problem or attach a screenshot.`,
      links: [{ label: `✉️ ${EMAIL}`, href: `mailto:${EMAIL}` }],
    };
  if (/(dpdp|compliance|aadhaar|pan card|sanitiz|redact|personal data)/.test(query))
    return {
      from: "b",
      text: "The DPDP Compliance Checker scans your files for Aadhaar, PAN, GSTIN, phone and bank numbers — then redacts, masks or pseudonymizes them with an audit report. All on your device.",
      links: [
        { label: "DPDP Compliance Checker", href: "/tools/dpdp-sanitizer/" },
        { label: "Guide: DPDP checklist", href: "/guides/dpdp-compliance-checklist/" },
      ],
    };

  // search tools
  const toolHits = TOOLS.map((t) => ({
    t,
    s: scoreText(`${t.name} ${t.short} ${t.keywords.join(" ")}`.toLowerCase(), tokens),
  }))
    .filter((x) => x.s >= 2)
    .sort((a, b) => b.s - a.s)
    .slice(0, 3);

  // search FAQ answers across all tools
  let bestFaq: { q: string; a: string; slug: string; name: string; s: number } | null = null;
  for (const t of TOOLS)
    for (const f of t.faq ?? []) {
      const s = scoreText(f.q.toLowerCase(), tokens);
      if (s >= 4 && (!bestFaq || s > bestFaq.s)) bestFaq = { ...f, slug: t.slug, name: t.name, s };
    }

  // search guides
  const guideHits = GUIDES.map((g) => ({
    g,
    s: scoreText(`${g.title} ${g.description}`.toLowerCase(), tokens),
  }))
    .filter((x) => x.s >= 3)
    .sort((a, b) => b.s - a.s)
    .slice(0, 2);

  const links: Msg["links"] = [
    ...toolHits.map((x) => ({ label: `🔧 ${x.t.name}`, href: `/tools/${x.t.slug}/` })),
    ...guideHits.map((x) => ({ label: `📖 ${x.g.title}`, href: `/guides/${x.g.slug}/` })),
  ];

  if (bestFaq && (!toolHits.length || bestFaq.s >= toolHits[0].s))
    return {
      from: "b",
      text: bestFaq.a,
      links: [{ label: `🔧 ${bestFaq.name}`, href: `/tools/${bestFaq.slug}/` }, ...links.filter((l) => !l.href.includes(bestFaq.slug))].slice(0, 4),
    };

  if (links.length)
    return {
      from: "b",
      text: toolHits.length
        ? `This should do it — ${toolHits[0].t.short}`
        : "This guide covers exactly that:",
      links,
    };

  return {
    from: "b",
    text: `I couldn't match that to a tool. Try the search (press /), browse all 75 tools, or email us at ${EMAIL} and we'll help.`,
    links: [
      { label: "🔎 All tools", href: "/all-tools/" },
      { label: `✉️ ${EMAIL}`, href: `mailto:${EMAIL}` },
    ],
  };
}

const SUGGESTIONS = ["Is my file uploaded?", "Compress PDF to 100KB", "Meeting minutes", "Is it free?", "Complain / contact"];

export default function HelpBotPanel() {
  const [msgs, setMsgs] = useState<Msg[]>([
    {
      from: "b",
      text: "Hi! I'm the FatafatTools helper — I answer right here on your device, nothing is sent anywhere. What do you need to get done?",
    },
  ]);
  const [input, setInput] = useState("");
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "nearest" });
  }, [msgs]);

  const ask = (q: string) => {
    const question = q.trim();
    if (!question) return;
    setMsgs((m) => [...m, { from: "u", text: question }, answer(question)]);
    setInput("");
  };

  return (
    <div className="fixed bottom-20 right-4 z-50 flex max-h-[70vh] w-[22rem] max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-slate-900">
      <div className="flex items-center gap-2 border-b border-slate-200 bg-indigo-600 px-4 py-3 text-white dark:border-slate-700">
        <span className="text-lg">💬</span>
        <div>
          <div className="text-sm font-bold">FatafatTools Helper</div>
          <div className="text-[11px] opacity-80">Answers on your device — nothing sent anywhere</div>
        </div>
      </div>
      <div className="flex-1 space-y-3 overflow-y-auto p-3">
        {msgs.map((m, i) => (
          <div key={i} className={m.from === "u" ? "flex justify-end" : "flex justify-start"}>
            <div
              className={
                m.from === "u"
                  ? "max-w-[85%] rounded-2xl rounded-br-sm bg-indigo-600 px-3 py-2 text-sm text-white"
                  : "max-w-[90%] rounded-2xl rounded-bl-sm bg-slate-100 px-3 py-2 text-sm text-slate-800 dark:bg-slate-800 dark:text-slate-100"
              }
            >
              <p>{m.text}</p>
              {m.links && (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {m.links.map((l, j) =>
                    l.href.startsWith("mailto:") ? (
                      <a key={j} href={l.href} className="rounded-full border border-indigo-300 bg-white px-2.5 py-1 text-xs font-medium text-indigo-700 hover:bg-indigo-50 dark:border-indigo-700 dark:bg-slate-900 dark:text-indigo-300">
                        {l.label}
                      </a>
                    ) : (
                      <Link key={j} href={l.href} className="rounded-full border border-indigo-300 bg-white px-2.5 py-1 text-xs font-medium text-indigo-700 hover:bg-indigo-50 dark:border-indigo-700 dark:bg-slate-900 dark:text-indigo-300">
                        {l.label}
                      </Link>
                    ),
                  )}
                </div>
              )}
            </div>
          </div>
        ))}
        {msgs.length === 1 && (
          <div className="flex flex-wrap gap-1.5">
            {SUGGESTIONS.map((s) => (
              <button key={s} onClick={() => ask(s)} className="rounded-full border border-slate-300 px-2.5 py-1 text-xs text-slate-600 hover:border-indigo-400 hover:text-indigo-600 dark:border-slate-600 dark:text-slate-300">
                {s}
              </button>
            ))}
          </div>
        )}
        <div ref={endRef} />
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          ask(input);
        }}
        className="flex gap-2 border-t border-slate-200 p-2 dark:border-slate-700"
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Type a question…"
          aria-label="Ask the helper"
          className="min-w-0 flex-1 rounded-full border border-slate-300 bg-white px-3 py-1.5 text-sm focus:border-indigo-500 focus:outline-none dark:border-slate-600 dark:bg-slate-800"
        />
        <button type="submit" className="rounded-full bg-indigo-600 px-3.5 py-1.5 text-sm font-medium text-white hover:bg-indigo-700">
          Ask
        </button>
      </form>
    </div>
  );
}
