"use client";

import { useMemo, useState } from "react";
import { Textarea } from "@/components/ui";
import { textInsights } from "@/lib/smart";

export default function WordCounter() {
  const [text, setText] = useState("");

  const stats = useMemo(() => {
    const words = text.trim() ? text.trim().split(/\s+/).length : 0;
    const chars = text.length;
    const charsNoSpaces = text.replace(/\s/g, "").length;
    const sentences = (text.match(/[.!?]+(?=\s|$)/g) ?? []).length;
    const paragraphs = text.trim() ? text.trim().split(/\n\s*\n/).length : 0;
    const readingMin = words / 225;
    const reading =
      readingMin < 1 ? `${Math.max(1, Math.ceil(readingMin * 60))} sec` : `${Math.ceil(readingMin)} min`;
    return { words, chars, charsNoSpaces, sentences, paragraphs, reading };
  }, [text]);

  const insights = useMemo(() => textInsights(text), [text]);

  const Tile = ({ label, value }: { label: string; value: string | number }) => (
    <div className="rounded-xl border border-slate-200 p-4 text-center dark:border-slate-700">
      <div className="text-2xl font-bold">{value}</div>
      <div className="text-xs text-slate-500">{label}</div>
    </div>
  );

  return (
    <div className="space-y-4">
      <Textarea
        rows={10}
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Type or paste your text here…"
        className="!font-sans"
      />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        <Tile label="Words" value={stats.words} />
        <Tile label="Characters" value={stats.chars} />
        <Tile label="No spaces" value={stats.charsNoSpaces} />
        <Tile label="Sentences" value={stats.sentences} />
        <Tile label="Paragraphs" value={stats.paragraphs} />
        <Tile label="Reading time" value={stats.words ? stats.reading : "—"} />
      </div>
      {insights && (
        <div className="space-y-3 rounded-xl border border-indigo-200 bg-indigo-50/50 p-4 text-sm dark:border-indigo-900 dark:bg-indigo-950/40">
          <div className="font-semibold">🧠 Smart insights <span className="font-normal text-xs text-slate-400">(computed on your device)</span></div>
          <p>
            <strong>Readability:</strong> {insights.ease}/100 — {insights.grade}. Average sentence:{" "}
            {insights.avgSentenceWords} words.
          </p>
          {insights.topKeywords.length > 0 && (
            <p className="flex flex-wrap items-center gap-1.5">
              <strong>Key topics:</strong>
              {insights.topKeywords.map((k) => (
                <span key={k.word} className="rounded-full bg-white px-2.5 py-0.5 text-xs shadow-sm dark:bg-slate-800">
                  {k.word} ×{k.count}
                </span>
              ))}
            </p>
          )}
          {insights.summary.length > 0 && (
            <div>
              <strong>Key sentences:</strong>
              <ul className="mt-1 list-disc space-y-1 pl-5 text-slate-600 dark:text-slate-300">
                {insights.summary.map((x, i) => (
                  <li key={i}>{x}</li>
                ))}
              </ul>
            </div>
          )}
          <ul className="space-y-1">
            {insights.tips.map((t, i) => (
              <li key={i} className="text-xs text-slate-500">💡 {t}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
