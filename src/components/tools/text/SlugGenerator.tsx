"use client";

import { useState } from "react";
import { CopyButton, Label, TextInput } from "@/components/ui";

function slugify(input: string): string {
  return input
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "") // strip accents
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/[\s-]+/g, "-");
}

export default function SlugGenerator() {
  const [input, setInput] = useState("");
  const slug = slugify(input);

  return (
    <div className="space-y-4">
      <div className="space-y-1">
        <Label>Title</Label>
        <TextInput
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="e.g. 10 Tips & Tricks for Faster Builds!"
          className="w-full"
        />
      </div>
      {slug && (
        <div className="flex flex-wrap items-center gap-3 rounded-lg border border-slate-200 p-3 dark:border-slate-700">
          <code className="flex-1 overflow-x-auto font-mono text-sm text-indigo-600 dark:text-indigo-400">
            {slug}
          </code>
          <CopyButton text={slug} />
        </div>
      )}
    </div>
  );
}
