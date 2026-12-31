"use client";

import { useState } from "react";
import { Button, ErrorBox, FileDrop, Label } from "@/components/ui";
import { downloadBlob, formatBytes } from "@/lib/download";
import { canvasToBlob, drawToCanvas, loadImage, renameExt } from "./shared";

interface Result {
  name: string;
  before: number;
  after: number;
  blob: Blob;
}

export default function CompressImage() {
  const [quality, setQuality] = useState(0.75);
  const [format, setFormat] = useState<"image/webp" | "image/jpeg">("image/webp");
  const [results, setResults] = useState<Result[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const compress = async (files: File[]) => {
    setBusy(true);
    setError("");
    try {
      const out: Result[] = [];
      for (const file of files.filter((f) => f.type.startsWith("image/"))) {
        const bmp = await loadImage(file);
        const canvas = drawToCanvas(bmp);
        const blob = await canvasToBlob(canvas, format, quality);
        out.push({
          name: renameExt(file.name, format),
          before: file.size,
          after: blob.size,
          blob,
        });
      }
      setResults(out);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1">
          <Label>Quality: {Math.round(quality * 100)}%</Label>
          <input
            type="range"
            min={10}
            max={100}
            value={quality * 100}
            onChange={(e) => setQuality(Number(e.target.value) / 100)}
            className="w-full"
          />
        </div>
        <div className="space-y-1">
          <Label>Output format</Label>
          <div className="flex gap-2">
            {(
              [
                ["image/webp", "WebP (smallest)"],
                ["image/jpeg", "JPG"],
              ] as const
            ).map(([val, label]) => (
              <Button
                key={val}
                variant={format === val ? "primary" : "secondary"}
                onClick={() => setFormat(val)}
              >
                {label}
              </Button>
            ))}
          </div>
        </div>
      </div>
      <FileDrop accept="image/*" multiple onFiles={compress} />
      {busy && <p className="text-sm text-slate-500">Compressing…</p>}
      <ErrorBox>{error}</ErrorBox>
      {results.length > 0 && (
        <ul className="space-y-2">
          {results.map((r, i) => (
            <li
              key={i}
              className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 px-3 py-2 text-sm dark:border-slate-700"
            >
              <span className="truncate">{r.name}</span>
              <span className="flex shrink-0 items-center gap-3">
                <span className="text-slate-400">
                  {formatBytes(r.before)} →{" "}
                  <strong className="text-emerald-600">{formatBytes(r.after)}</strong>{" "}
                  ({r.after < r.before ? "−" : "+"}
                  {Math.abs(Math.round((1 - r.after / r.before) * 100))}%)
                </span>
                <Button variant="secondary" onClick={() => downloadBlob(r.blob, r.name)}>
                  Download
                </Button>
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
