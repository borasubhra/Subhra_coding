"use client";

import { useState } from "react";
import { Button, CopyButton, Label, Textarea } from "@/components/ui";

const WORDS =
  "lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua enim ad minim veniam quis nostrud exercitation ullamco laboris nisi aliquip ex ea commodo consequat duis aute irure in reprehenderit voluptate velit esse cillum fugiat nulla pariatur excepteur sint occaecat cupidatat non proident sunt culpa qui officia deserunt mollit anim id est laborum".split(
    " "
  );

const rand = (n: number) => Math.floor(Math.random() * n);

function sentence(): string {
  const len = 6 + rand(10);
  const words = Array.from({ length: len }, () => WORDS[rand(WORDS.length)]);
  return words[0][0].toUpperCase() + words.join(" ").slice(1) + ".";
}

function paragraph(): string {
  return Array.from({ length: 4 + rand(4) }, sentence).join(" ");
}

export default function LoremIpsum() {
  const [unit, setUnit] = useState<"paragraphs" | "sentences" | "words">("paragraphs");
  const [count, setCount] = useState(3);
  const [classic, setClassic] = useState(true);
  const [out, setOut] = useState("");

  const generate = () => {
    const n = Math.min(Math.max(count, 1), 100);
    let result = "";
    if (unit === "paragraphs") result = Array.from({ length: n }, paragraph).join("\n\n");
    else if (unit === "sentences") result = Array.from({ length: n }, sentence).join(" ");
    else result = Array.from({ length: n }, () => WORDS[rand(WORDS.length)]).join(" ");
    if (classic && unit !== "words") {
      result = "Lorem ipsum dolor sit amet, consectetur adipiscing elit. " + result;
    }
    setOut(result);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end gap-4">
        <div className="space-y-1">
          <Label>Amount</Label>
          <input
            type="number"
            min={1}
            max={100}
            value={count}
            onChange={(e) => setCount(Number(e.target.value))}
            className="w-24 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
          />
        </div>
        <div className="space-y-1">
          <Label>Unit</Label>
          <select
            value={unit}
            onChange={(e) => setUnit(e.target.value as typeof unit)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
          >
            <option value="paragraphs">Paragraphs</option>
            <option value="sentences">Sentences</option>
            <option value="words">Words</option>
          </select>
        </div>
        <label className="flex items-center gap-2 pb-2 text-sm">
          <input type="checkbox" checked={classic} onChange={(e) => setClassic(e.target.checked)} />
          Start with “Lorem ipsum…”
        </label>
        <Button onClick={generate}>Generate</Button>
      </div>
      {out && (
        <div className="space-y-2">
          <Textarea rows={10} readOnly value={out} className="!font-sans" />
          <CopyButton text={out} />
        </div>
      )}
    </div>
  );
}
