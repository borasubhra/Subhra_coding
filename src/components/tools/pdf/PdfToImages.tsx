"use client";

import { useState } from "react";
import JSZip from "jszip";
import { Button, ErrorBox, FileDrop, Progress } from "@/components/ui";
import { downloadBlob } from "@/lib/download";

async function getPdfjs() {
  const pdfjs = await import("pdfjs-dist");
  pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
  return pdfjs;
}

export default function PdfToImages() {
  const [file, setFile] = useState<File | null>(null);
  const [format, setFormat] = useState<"png" | "jpeg">("png");
  const [scale, setScale] = useState(2);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState<number | null>(null);
  const [error, setError] = useState("");

  const convert = async () => {
    if (!file) return;
    setBusy(true);
    setError("");
    setProgress(0);
    try {
      const pdfjs = await getPdfjs();
      const doc = await pdfjs.getDocument({ data: await file.arrayBuffer() }).promise;
      const zip = new JSZip();
      const base = file.name.replace(/\.pdf$/i, "");
      for (let i = 1; i <= doc.numPages; i++) {
        const page = await doc.getPage(i);
        const viewport = page.getViewport({ scale });
        const canvas = document.createElement("canvas");
        canvas.width = Math.ceil(viewport.width);
        canvas.height = Math.ceil(viewport.height);
        const ctx = canvas.getContext("2d")!;
        await page.render({ canvasContext: ctx, viewport, canvas }).promise;
        const blob: Blob = await new Promise((res, rej) =>
          canvas.toBlob(
            (b) => (b ? res(b) : rej(new Error("encode failed"))),
            `image/${format}`,
            format === "jpeg" ? 0.92 : undefined
          )
        );
        zip.file(`${base}-page-${String(i).padStart(3, "0")}.${format === "jpeg" ? "jpg" : "png"}`, blob);
        setProgress(i / doc.numPages);
      }
      downloadBlob(await zip.generateAsync({ type: "blob" }), `${base}-images.zip`);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
      setProgress(null);
    }
  };

  return (
    <div className="space-y-4">
      <FileDrop accept="application/pdf" onFiles={(f) => setFile(f[0])} />
      {file && (
        <>
          <p className="text-sm text-slate-500">
            <strong>{file.name}</strong>
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex gap-2">
              {(["png", "jpeg"] as const).map((f) => (
                <Button
                  key={f}
                  variant={format === f ? "primary" : "secondary"}
                  onClick={() => setFormat(f)}
                >
                  {f.toUpperCase()}
                </Button>
              ))}
            </div>
            <label className="flex items-center gap-2 text-sm">
              Resolution
              <select
                value={scale}
                onChange={(e) => setScale(Number(e.target.value))}
                className="rounded-lg border border-slate-300 bg-white px-2 py-1 dark:border-slate-700 dark:bg-slate-900"
              >
                <option value={1}>1× (72 dpi)</option>
                <option value={2}>2× (144 dpi)</option>
                <option value={3}>3× (216 dpi)</option>
              </select>
            </label>
          </div>
          <Progress value={progress} />
          <ErrorBox>{error}</ErrorBox>
          <Button onClick={convert} disabled={busy}>
            {busy ? "Converting…" : "Convert & download ZIP"}
          </Button>
        </>
      )}
    </div>
  );
}
