"use client";

import { useEffect, useRef, useState } from "react";
import { Button, ErrorBox, FileDrop, Label } from "@/components/ui";
import { downloadBlob } from "@/lib/download";

const MM_TO_PT = 72 / 25.4;

export default function CropPdf() {
  const [file, setFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState(0);
  const [top, setTop] = useState(10);
  const [bottom, setBottom] = useState(10);
  const [left, setLeft] = useState(10);
  const [right, setRight] = useState(10);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [pageDims, setPageDims] = useState<{ w: number; h: number } | null>(null);

  const onFiles = async (files: File[]) => {
    const f = files[0];
    setFile(f);
    setError("");
    try {
      const pdfjs = await import("pdfjs-dist");
      pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
      const doc = await pdfjs.getDocument({ data: await f.arrayBuffer() }).promise;
      setPageCount(doc.numPages);
      const page = await doc.getPage(1);
      const vp = page.getViewport({ scale: 1 });
      setPageDims({ w: vp.width, h: vp.height });
      const canvas = canvasRef.current;
      if (canvas) {
        const scale = Math.min(380 / vp.width, 500 / vp.height);
        const v2 = page.getViewport({ scale });
        canvas.width = v2.width;
        canvas.height = v2.height;
        const ctx = canvas.getContext("2d")!;
        await page.render({ canvas, canvasContext: ctx, viewport: v2 }).promise;
      }
    } catch {
      setError("Could not read this PDF.");
      setFile(null);
    }
  };

  // crop overlay as percentages
  const pct = pageDims
    ? {
        l: ((left * MM_TO_PT) / pageDims.w) * 100,
        r: ((right * MM_TO_PT) / pageDims.w) * 100,
        t: ((top * MM_TO_PT) / pageDims.h) * 100,
        b: ((bottom * MM_TO_PT) / pageDims.h) * 100,
      }
    : null;
  const tooMuch = pct ? pct.l + pct.r >= 95 || pct.t + pct.b >= 95 : false;

  const crop = async () => {
    if (!file) return;
    setBusy(true);
    setError("");
    try {
      const { PDFDocument } = await import("pdf-lib");
      const doc = await PDFDocument.load(await file.arrayBuffer(), { ignoreEncryption: true });
      for (const page of doc.getPages()) {
        const { width, height } = page.getMediaBox();
        const x = left * MM_TO_PT;
        const y = bottom * MM_TO_PT;
        const w = width - (left + right) * MM_TO_PT;
        const h = height - (top + bottom) * MM_TO_PT;
        if (w <= 20 || h <= 20) throw new Error("Margins are larger than the page — reduce them.");
        page.setCropBox(x, y, w, h);
      }
      downloadBlob(await doc.save(), file.name.replace(/\.pdf$/i, "") + "-cropped.pdf", "application/pdf");
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  };

  const reset = () => {
    setFile(null);
    setPageCount(0);
    setPageDims(null);
  };

  const num = (label: string, v: number, set: (n: number) => void) => (
    <div className="space-y-1">
      <Label>{label} (mm)</Label>
      <input
        type="number"
        min={0}
        max={200}
        value={v}
        onChange={(e) => set(Math.max(0, Number(e.target.value) || 0))}
        className="w-24 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm shadow-sm dark:border-slate-700 dark:bg-slate-900"
        aria-label={`${label} margin in millimetres`}
      />
    </div>
  );

  return (
    <div className="space-y-5">
      {!file && <FileDrop accept=".pdf" onFiles={onFiles} hint="Drop a PDF to crop its margins" />}
      {error && <ErrorBox>{error}</ErrorBox>}
      {file && (
        <div className="flex flex-wrap gap-8">
          <div className="space-y-4">
            <p className="text-sm text-slate-500">
              {file.name} — {pageCount} page{pageCount === 1 ? "" : "s"}. The crop applies to every page.
            </p>
            <div className="flex flex-wrap gap-4">
              {num("Top", top, setTop)}
              {num("Bottom", bottom, setBottom)}
              {num("Left", left, setLeft)}
              {num("Right", right, setRight)}
            </div>
            {tooMuch && <ErrorBox>These margins would remove almost the whole page.</ErrorBox>}
            <div className="flex gap-2">
              <Button onClick={crop} disabled={busy || tooMuch}>
                {busy ? "Cropping…" : "✂️ Crop & download"}
              </Button>
              <Button variant="ghost" onClick={reset}>Another file</Button>
            </div>
            <p className="text-xs text-slate-400">
              Cropping hides the margin area in viewers and when printing; the underlying page data
              stays in the file. Processing happens entirely on your device.
            </p>
          </div>
          <div className="relative inline-block self-start rounded-lg border border-slate-200 shadow-sm dark:border-slate-700">
            <canvas ref={canvasRef} className="block max-w-full rounded-lg" />
            {pct && (
              <div
                className="pointer-events-none absolute border-2 border-dashed border-indigo-500 bg-indigo-500/10"
                style={{ left: `${pct.l}%`, right: `${pct.r}%`, top: `${pct.t}%`, bottom: `${pct.b}%` }}
                aria-hidden
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
}
