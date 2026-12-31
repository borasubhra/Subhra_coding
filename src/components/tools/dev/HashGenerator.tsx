"use client";

import { useState } from "react";
import { CopyButton, ErrorBox, FileDrop, Textarea } from "@/components/ui";
import { md5Hex } from "@/lib/md5";

type Hashes = Record<string, string>;

async function computeHashes(bytes: Uint8Array): Promise<Hashes> {
  const buf = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer;
  const algos = ["SHA-1", "SHA-256", "SHA-512"] as const;
  const out: Hashes = { MD5: md5Hex(bytes) };
  for (const algo of algos) {
    const digest = await crypto.subtle.digest(algo, buf);
    out[algo] = Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
  }
  return out;
}

export default function HashGenerator() {
  const [text, setText] = useState("");
  const [source, setSource] = useState("");
  const [hashes, setHashes] = useState<Hashes | null>(null);
  const [error, setError] = useState("");

  const fromText = async (val: string) => {
    setText(val);
    if (!val) {
      setHashes(null);
      return;
    }
    setSource("text input");
    setHashes(await computeHashes(new TextEncoder().encode(val)));
  };

  const fromFile = async (files: File[]) => {
    try {
      setError("");
      const f = files[0];
      setSource(f.name);
      setHashes(await computeHashes(new Uint8Array(await f.arrayBuffer())));
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  };

  return (
    <div className="space-y-4">
      <Textarea
        rows={4}
        value={text}
        onChange={(e) => fromText(e.target.value)}
        placeholder="Type or paste text to hash…"
      />
      <div className="text-sm text-slate-500">Or hash a file:</div>
      <FileDrop onFiles={fromFile} />
      <ErrorBox>{error}</ErrorBox>
      {hashes && (
        <div className="space-y-2">
          <p className="text-sm text-slate-500">
            Hashes of <strong>{source}</strong>:
          </p>
          {Object.entries(hashes).map(([algo, hex]) => (
            <div
              key={algo}
              className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 px-3 py-2 dark:border-slate-700"
            >
              <span className="w-20 shrink-0 text-sm font-semibold">{algo}</span>
              <code className="flex-1 overflow-x-auto font-mono text-xs">{hex}</code>
              <CopyButton text={hex} label="⧉" />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
