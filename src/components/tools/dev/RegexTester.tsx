"use client";

import { useMemo, useState } from "react";
import { ErrorBox, Label, Textarea, TextInput } from "@/components/ui";

const FLAGS = ["g", "i", "m", "s", "u"] as const;

export default function RegexTester() {
  const [pattern, setPattern] = useState("");
  const [flags, setFlags] = useState<string[]>(["g"]);
  const [text, setText] = useState("");

  const { error, matches, highlighted } = useMemo(() => {
    if (!pattern || !text) return { error: "", matches: [], highlighted: null };
    let re: RegExp;
    try {
      re = new RegExp(pattern, flags.join(""));
    } catch (e) {
      return { error: e instanceof Error ? e.message : String(e), matches: [], highlighted: null };
    }
    const matches: { match: string; index: number; groups: string[] }[] = [];
    const parts: React.ReactNode[] = [];
    let last = 0;
    let m: RegExpExecArray | null;
    let guard = 0;
    const global = flags.includes("g");
    while ((m = re.exec(text)) && guard++ < 5000) {
      matches.push({ match: m[0], index: m.index, groups: m.slice(1) });
      parts.push(text.slice(last, m.index));
      parts.push(
        <mark key={guard} className="rounded bg-amber-200 px-0.5 dark:bg-amber-700">
          {m[0] || "∅"}
        </mark>
      );
      last = m.index + m[0].length;
      if (!global) break;
      if (m[0] === "") re.lastIndex++;
    }
    parts.push(text.slice(last));
    return { error: "", matches, highlighted: parts };
  }, [pattern, flags, text]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end gap-4">
        <div className="flex-1 space-y-1">
          <Label>Pattern</Label>
          <div className="flex items-center gap-1">
            <span className="font-mono text-slate-400">/</span>
            <TextInput
              value={pattern}
              onChange={(e) => setPattern(e.target.value)}
              placeholder="\\b\\w+@\\w+\\.\\w+\\b"
              className="w-full font-mono"
            />
            <span className="font-mono text-slate-400">/{flags.join("")}</span>
          </div>
        </div>
        <div className="flex gap-2 pb-1">
          {FLAGS.map((f) => (
            <label key={f} className="flex items-center gap-1 font-mono text-sm">
              <input
                type="checkbox"
                checked={flags.includes(f)}
                onChange={(e) =>
                  setFlags((prev) => (e.target.checked ? [...prev, f] : prev.filter((x) => x !== f)))
                }
              />
              {f}
            </label>
          ))}
        </div>
      </div>
      <div className="space-y-1">
        <Label>Test text</Label>
        <Textarea rows={6} value={text} onChange={(e) => setText(e.target.value)} />
      </div>
      <ErrorBox>{error}</ErrorBox>
      {highlighted && (
        <div className="space-y-2">
          <h3 className="font-semibold">
            {matches.length} match{matches.length === 1 ? "" : "es"}
          </h3>
          <pre className="max-h-64 overflow-auto whitespace-pre-wrap rounded-lg border border-slate-200 p-3 font-mono text-sm dark:border-slate-700">
            {highlighted}
          </pre>
          {matches.length > 0 && (
            <ul className="max-h-48 space-y-1 overflow-auto text-sm">
              {matches.slice(0, 100).map((m, i) => (
                <li key={i} className="font-mono">
                  <span className="text-slate-400">@{m.index}</span> {m.match}
                  {m.groups.length > 0 && (
                    <span className="text-indigo-500"> groups: [{m.groups.join(", ")}]</span>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
