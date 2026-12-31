"use client";

import { useState } from "react";
import { Button, CopyButton, Textarea } from "@/components/ui";
import { smartTitleCase } from "@/lib/smart";

const splitWords = (s: string) =>
  s
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/[_\-]+/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean);

const CASES: { name: string; fn: (s: string) => string }[] = [
  { name: "UPPERCASE", fn: (s) => s.toUpperCase() },
  { name: "lowercase", fn: (s) => s.toLowerCase() },
  {
    name: "Title Case",
    fn: (s) =>
      s.toLowerCase().replace(/(^|\s)\S/g, (c) => c.toUpperCase()),
  },
  { name: "✨ Smart Title Case", fn: smartTitleCase },
  {
    name: "Sentence case",
    fn: (s) =>
      s.toLowerCase().replace(/(^\s*|[.!?]\s+)([a-z])/g, (_, p, c) => p + c.toUpperCase()),
  },
  {
    name: "camelCase",
    fn: (s) =>
      splitWords(s)
        .map((w, i) =>
          i === 0 ? w.toLowerCase() : w[0].toUpperCase() + w.slice(1).toLowerCase()
        )
        .join(""),
  },
  {
    name: "PascalCase",
    fn: (s) =>
      splitWords(s)
        .map((w) => w[0].toUpperCase() + w.slice(1).toLowerCase())
        .join(""),
  },
  { name: "snake_case", fn: (s) => splitWords(s).map((w) => w.toLowerCase()).join("_") },
  { name: "kebab-case", fn: (s) => splitWords(s).map((w) => w.toLowerCase()).join("-") },
  { name: "CONSTANT_CASE", fn: (s) => splitWords(s).map((w) => w.toUpperCase()).join("_") },
];

export default function CaseConverter() {
  const [text, setText] = useState("");
  const [output, setOutput] = useState("");

  return (
    <div className="space-y-4">
      <Textarea
        rows={5}
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Type or paste your text…"
        className="!font-sans"
      />
      <div className="flex flex-wrap gap-2">
        {CASES.map((c) => (
          <Button key={c.name} variant="secondary" onClick={() => setOutput(c.fn(text))} disabled={!text}>
            {c.name}
          </Button>
        ))}
      </div>
      {output && (
        <div className="space-y-2">
          <Textarea rows={5} readOnly value={output} className="!font-sans" />
          <CopyButton text={output} />
        </div>
      )}
    </div>
  );
}
