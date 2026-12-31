"use client";

import { useMemo, useState } from "react";
import { Textarea } from "@/components/ui";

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
    </div>
  );
}
