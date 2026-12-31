"use client";

import { useState } from "react";
import { Button, ErrorBox, FileDrop, Label, TextInput } from "@/components/ui";
import { downloadBlob, formatBytes } from "@/lib/download";
import { canvasToBlob, drawToCanvas, loadImage } from "./shared";

const PRESETS = [20, 50, 100, 200, 500];

/** Encode to JPEG at or under targetKB by binary-searching quality, downscaling if needed. */
async function compressToTarget(file: File, targetKB: number): Promise<{ blob: Blob; w: number; h: number }> {
  const target = targetKB * 1024;
  const bmp = await loadImage(file);
  let scale = 1;

  for (let step = 0; step < 10; step++) {
    const w = Math.max(50, Math.round(bmp.width * scale));
    const h = Math.max(50, Math.round(bmp.height * scale));
    const canvas = drawToCanvas(bmp, w, h);

    // binary search quality
    let lo = 0.02, hi = 0.95;
    let best: Blob | null = null;
    for (let i = 0; i < 9; i++) {
      const q = (lo + hi) / 2;
      const blob = await canvasToBlob(canvas, "image/jpeg", q);
      if (blob.size <= target) {
        best = blob;
        lo = q;
      } else {
        hi = q;
      }
    }
    if (best) return { blob: best, w, h };
    // even lowest quality too big → shrink dimensions and retry
    scale *= 0.75;
  }
  throw new Error("Could not reach the target size — try a larger target.");
}

export default function CompressToKb() {
  const [file, setFile] = useState<File | null>(null);
  const [targetKB, setTargetKB] = useState(50);
  const [custom, setCustom] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<{ blob: Blob; w: number; h: number } | null>(null);

  const effectiveKB = custom.trim() ? Math.max(5, Number(custom) || 0) : targetKB;

  const run = async () => {
    if (!file || !effectiveKB) return;
    setBusy(true);
    setError("");
    setResult(null);
    try {
      setResult(await compressToTarget(file, effectiveKB));
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      <FileDrop
        accept="image/*"
        onFiles={(f) => {
          setFile(f[0] ?? null);
          setResult(null);
        }}
        hint="JPG, PNG, WebP… compressed on your device — never uploaded"
      />
      {file && (
        <>
          <p className="text-sm text-slate-500">
            <strong>{file.name}</strong> — currently {formatBytes(file.size)}
          </p>
          <div className="space-y-1">
            <Label>Target size</Label>
            <div className="flex flex-wrap items-center gap-2">
              {PRESETS.map((kb) => (
                <Button
                  key={kb}
                  variant={!custom && targetKB === kb ? "primary" : "secondary"}
                  onClick={() => {
                    setTargetKB(kb);
                    setCustom("");
                  }}
                >
                  ≤ {kb} KB
                </Button>
              ))}
              <TextInput
                type="number"
                min={5}
                placeholder="Custom KB"
                value={custom}
                onChange={(e) => setCustom(e.target.value)}
                className="w-28"
              />
            </div>
          </div>
          <ErrorBox>{error}</ErrorBox>
          <Button onClick={run} disabled={busy || !effectiveKB}>
            {busy ? "Compressing…" : `Compress to ≤ ${effectiveKB} KB`}
          </Button>
          {result && (
            <div className="flex flex-wrap items-center gap-3 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm dark:border-emerald-900 dark:bg-emerald-950">
              <span>
                ✅ <strong>{formatBytes(result.blob.size)}</strong>{" "}
                <span className="text-slate-500">
                  ({result.w}×{result.h}, JPG, was {formatBytes(file.size)})
                </span>
              </span>
              <Button
                onClick={() =>
                  downloadBlob(
                    result.blob,
                    file.name.replace(/\.[^.]+$/, "") + `-${effectiveKB}kb.jpg`
                  )
                }
              >
                Download
              </Button>
            </div>
          )}
          <p className="text-xs text-slate-400">
            The tool finds the best JPG quality that fits your limit, shrinking dimensions only when
            quality alone isn't enough — ideal for government forms, exam portals and job
            applications with strict KB limits.
          </p>
        </>
      )}
    </div>
  );
}
