"use client";

import { useState } from "react";
import { Button, ErrorBox, FileDrop, Label } from "@/components/ui";
import { downloadBlob, formatBytes } from "@/lib/download";
import { canvasToBlob, drawToCanvas, loadImage, renameExt } from "./shared";

type Target = "image/png" | "image/jpeg" | "image/webp";

export default function ConvertImage() {
  const [target, setTarget] = useState<Target>("image/png");
  const [results, setResults] = useState<{ name: string; blob: Blob }[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const convert = async (files: File[]) => {
    setBusy(true);
    setError("");
    try {
      const out: { name: string; blob: Blob }[] = [];
      for (const file of files.filter((f) => f.type.startsWith("image/"))) {
        const bmp = await loadImage(file);
        const canvas = drawToCanvas(bmp);
        if (target === "image/jpeg") {
          // JPG has no alpha — fill white background
          const ctx = canvas.getContext("2d")!;
          ctx.globalCompositeOperation = "destination-over";
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(0, 0, canvas.width, canvas.height);
        }
        const blob = await canvasToBlob(canvas, target, target === "image/png" ? undefined : 0.92);
        out.push({ name: renameExt(file.name, target), blob });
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
      <div className="space-y-1">
        <Label>Convert to</Label>
        <div className="flex gap-2">
          {(
            [
              ["image/png", "PNG"],
              ["image/jpeg", "JPG"],
              ["image/webp", "WebP"],
            ] as [Target, string][]
          ).map(([val, label]) => (
            <Button
              key={val}
              variant={target === val ? "primary" : "secondary"}
              onClick={() => setTarget(val)}
            >
              {label}
            </Button>
          ))}
        </div>
      </div>
      <FileDrop accept="image/*" multiple onFiles={convert} />
      {busy && <p className="text-sm text-slate-500">Converting…</p>}
      <ErrorBox>{error}</ErrorBox>
      {results.length > 0 && (
        <ul className="space-y-2">
          {results.map((r, i) => (
            <li
              key={i}
              className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 px-3 py-2 text-sm dark:border-slate-700"
            >
              <span className="truncate">
                {r.name} <span className="text-slate-400">({formatBytes(r.blob.size)})</span>
              </span>
              <Button variant="secondary" onClick={() => downloadBlob(r.blob, r.name)}>
                Download
              </Button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
