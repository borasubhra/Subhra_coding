"use client";

import { useState } from "react";
import { Button, ErrorBox, FileDrop, Label, Progress } from "@/components/ui";
import { downloadBlob, formatBytes } from "@/lib/download";

async function getPdfjs() {
  const pdfjs = await import("pdfjs-dist");
  pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
  return pdfjs;
}

const PRESETS = [
  { id: "high", label: "High quality", scale: 2, quality: 0.85 },
  { id: "balanced", label: "Balanced", scale: 1.5, quality: 0.72 },
  { id: "small", label: "Smallest", scale: 1.2, quality: 0.55 },
] as const;

export default function CompressPdf() {
  const [file, setFile] = useState<File | null>(null);
  const [preset, setPreset] = useState<(typeof PRESETS)[number]>(PRESETS[1]);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState<number | null>(null);
  const [result, setResult] = useState<{ blob: Blob; before: number } | null>(null);
  const [error, setError] = useState("");

  const compress = async () => {
    if (!file) return;
    setBusy(true);
    setError("");
    setResult(null);
    setProgress(0);
    try {
      const pdfjs = await getPdfjs();
      const { PDFDocument } = await import("pdf-lib");
      const src = await pdfjs.getDocument({ data: await file.arrayBuffer() }).promise;
      const out = await PDFDocument.create();
      for (let i = 1; i <= src.numPages; i++) {
        const page = await src.getPage(i);
        const viewport = page.getViewport({ scale: preset.scale });
        const canvas = document.createElement("canvas");
        canvas.width = Math.ceil(viewport.width);
        canvas.height = Math.ceil(viewport.height);
        const ctx = canvas.getContext("2d")!;
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        await page.render({ canvasContext: ctx, viewport, canvas }).promise;
        const blob: Blob = await new Promise((res, rej) =>
          canvas.toBlob((b) => (b ? res(b) : rej(new Error("encode failed"))), "image/jpeg", preset.quality)
        );
        const img = await out.embedJpg(await blob.arrayBuffer());
        // Keep the original page size in PDF points
        const { width: pw, height: ph } = page.getViewport({ scale: 1 });
        const outPage = out.addPage([pw, ph]);
        outPage.drawImage(img, { x: 0, y: 0, width: pw, height: ph });
        setProgress(i / src.numPages);
        canvas.width = 0;
      }
      const bytes = await out.save();
      setResult({ blob: new Blob([new Uint8Array(bytes).buffer as ArrayBuffer], { type: "application/pdf" }), before: file.size });
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
      setProgress(null);
    }
  };

  return (
    <div className="space-y-4">
      <FileDrop accept="application/pdf" onFiles={(f) => { setFile(f[0]); setResult(null); }} />
      {file && (
        <>
          <p className="text-sm text-slate-500">
            <strong>{file.name}</strong> — {formatBytes(file.size)}
          </p>
          <div className="space-y-1">
            <Label>Compression level</Label>
            <div className="flex flex-wrap gap-2">
              {PRESETS.map((p) => (
                <Button
                  key={p.id}
                  variant={preset.id === p.id ? "primary" : "secondary"}
                  onClick={() => setPreset(p)}
                >
                  {p.label}
                </Button>
              ))}
            </div>
          </div>
          <Progress value={progress} />
          <ErrorBox>{error}</ErrorBox>
          <Button onClick={compress} disabled={busy}>
            {busy ? "Compressing…" : "Compress PDF"}
          </Button>
          {result && (
            <div className="flex flex-wrap items-center gap-3 rounded-lg border border-slate-200 p-3 text-sm dark:border-slate-700">
              <span>
                {formatBytes(result.before)} →{" "}
                <strong className={result.blob.size < result.before ? "text-emerald-600" : "text-amber-600"}>
                  {formatBytes(result.blob.size)}
                </strong>{" "}
                ({result.blob.size < result.before ? "−" : "+"}
                {Math.abs(Math.round((1 - result.blob.size / result.before) * 100))}%)
              </span>
              <Button
                onClick={() =>
                  downloadBlob(result.blob, file.name.replace(/\.pdf$/i, "") + "-compressed.pdf")
                }
              >
                Download
              </Button>
              {result.blob.size >= result.before && (
                <span className="text-xs text-amber-600">
                  This PDF is already highly optimized — the compressed version isn&apos;t smaller.
                </span>
              )}
            </div>
          )}
          <p className="text-xs text-slate-400">
            Pages are re-encoded as optimized images, which gives big savings on scanned and
            image-heavy PDFs. Selectable text is not preserved — run the result through our PDF OCR
            tool if you need it searchable again.
          </p>
        </>
      )}
    </div>
  );
}
