"use client";

import { useState } from "react";
import { Button, CopyButton, Label, Textarea } from "@/components/ui";

function uuid(): string {
  if (typeof crypto.randomUUID === "function") return crypto.randomUUID();
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

export default function UuidGenerator() {
  const [count, setCount] = useState(1);
  const [upper, setUpper] = useState(false);
  const [noDash, setNoDash] = useState(false);
  const [out, setOut] = useState<string[]>([uuid()]);

  const generate = () => {
    const list = Array.from({ length: Math.min(Math.max(count, 1), 1000) }, () => {
      let u = uuid();
      if (noDash) u = u.replaceAll("-", "");
      if (upper) u = u.toUpperCase();
      return u;
    });
    setOut(list);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end gap-4">
        <div className="space-y-1">
          <Label>How many (1–1000)</Label>
          <input
            type="number"
            min={1}
            max={1000}
            value={count}
            onChange={(e) => setCount(Number(e.target.value))}
            className="w-28 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
          />
        </div>
        <label className="flex items-center gap-2 pb-2 text-sm">
          <input type="checkbox" checked={upper} onChange={(e) => setUpper(e.target.checked)} />
          UPPERCASE
        </label>
        <label className="flex items-center gap-2 pb-2 text-sm">
          <input type="checkbox" checked={noDash} onChange={(e) => setNoDash(e.target.checked)} />
          No dashes
        </label>
        <Button onClick={generate}>Generate</Button>
      </div>
      <Textarea rows={Math.min(10, out.length + 1)} readOnly value={out.join("\n")} />
      <CopyButton text={out.join("\n")} label={out.length > 1 ? "Copy all" : "Copy"} />
    </div>
  );
}
