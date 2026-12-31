"use client";

import { useState } from "react";
import { Button, CopyButton, ErrorBox, Textarea } from "@/components/ui";
import { downloadBlob } from "@/lib/download";

export default function JsonFormatter() {
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");
  const [indent, setIndent] = useState(2);

  const run = (minify: boolean) => {
    setError("");
    setOutput("");
    try {
      const parsed = JSON.parse(input);
      setOutput(JSON.stringify(parsed, null, minify ? 0 : indent));
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      const m = msg.match(/position (\d+)/);
      if (m) {
        const pos = Number(m[1]);
        const line = input.slice(0, pos).split("\n").length;
        setError(`Invalid JSON (line ${line}): ${msg}`);
      } else {
        setError(`Invalid JSON: ${msg}`);
      }
    }
  };

  return (
    <div className="space-y-4">
      <Textarea
        rows={10}
        value={input}
        onChange={(e) => setInput(e.target.value)}
        placeholder='Paste JSON here, e.g. {"hello": "world"}'
      />
      <div className="flex flex-wrap items-center gap-2">
        <Button onClick={() => run(false)} disabled={!input.trim()}>
          Format
        </Button>
        <Button variant="secondary" onClick={() => run(true)} disabled={!input.trim()}>
          Minify
        </Button>
        <label className="ml-2 flex items-center gap-2 text-sm">
          Indent
          <select
            value={indent}
            onChange={(e) => setIndent(Number(e.target.value))}
            className="rounded-lg border border-slate-300 bg-white px-2 py-1 dark:border-slate-700 dark:bg-slate-900"
          >
            <option value={2}>2 spaces</option>
            <option value={4}>4 spaces</option>
          </select>
        </label>
      </div>
      <ErrorBox>{error}</ErrorBox>
      {output && (
        <div className="space-y-2">
          <Textarea rows={10} readOnly value={output} />
          <div className="flex gap-2">
            <CopyButton text={output} />
            <Button
              variant="secondary"
              onClick={() => downloadBlob(output, "formatted.json", "application/json")}
            >
              Download
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
