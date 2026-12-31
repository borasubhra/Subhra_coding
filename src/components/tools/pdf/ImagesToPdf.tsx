"use client";

import { useState } from "react";
import { PDFDocument } from "pdf-lib";
import { Button, ErrorBox, FileDrop } from "@/components/ui";
import { downloadBlob, formatBytes } from "@/lib/download";

type PageSize = "fit" | "a4" | "letter";
const A4: [number, number] = [595.28, 841.89];
const LETTER: [number, number] = [612, 792];

/** Convert any browser-decodable image to PNG bytes via canvas. */
async function toPngBytes(file: File): Promise<Uint8Array> {
  const bmp = await createImageBitmap(file);
  const canvas = document.createElement("canvas");
  canvas.width = bmp.width;
  canvas.height = bmp.height;
  canvas.getContext("2d")!.drawImage(bmp, 0, 0);
  const blob: Blob = await new Promise((res, rej) =>
    canvas.toBlob((b) => (b ? res(b) : rej(new Error("encode failed"))), "image/png")
  );
  return new Uint8Array(await blob.arrayBuffer());
}

export default function ImagesToPdf() {
  const [files, setFiles] = useState<File[]>([]);
  const [size, setSize] = useState<PageSize>("fit");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const move = (i: number, dir: -1 | 1) =>
    setFiles((prev) => {
      const next = [...prev];
      const j = i + dir;
      if (j < 0 || j >= next.length) return prev;
      [next[i], next[j]] = [next[j], next[i]];
      return next;
    });

  const convert = async () => {
    setBusy(true);
    setError("");
    try {
      const doc = await PDFDocument.create();
      for (const file of files) {
        let img;
        if (file.type === "image/jpeg") {
          img = await doc.embedJpg(await file.arrayBuffer());
        } else if (file.type === "image/png") {
          img = await doc.embedPng(await file.arrayBuffer());
        } else {
          img = await doc.embedPng((await toPngBytes(file)) as unknown as ArrayBuffer);
        }
        if (size === "fit") {
          const page = doc.addPage([img.width, img.height]);
          page.drawImage(img, { x: 0, y: 0, width: img.width, height: img.height });
        } else {
          const [w, h] = size === "a4" ? A4 : LETTER;
          const page = doc.addPage([w, h]);
          const margin = 24;
          const scale = Math.min((w - margin * 2) / img.width, (h - margin * 2) / img.height);
          const dw = img.width * scale;
          const dh = img.height * scale;
          page.drawImage(img, { x: (w - dw) / 2, y: (h - dh) / 2, width: dw, height: dh });
        }
      }
      downloadBlob(await doc.save(), "images.pdf", "application/pdf");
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
        multiple
        onFiles={(f) => setFiles((prev) => [...prev, ...f.filter((x) => x.type.startsWith("image/"))])}
      />
      {files.length > 0 && (
        <>
          <ul className="space-y-2">
            {files.map((f, i) => (
              <li
                key={i}
                className="flex items-center justify-between rounded-lg border border-slate-200 px-3 py-2 text-sm dark:border-slate-700"
              >
                <span className="truncate">
                  {i + 1}. {f.name} <span className="text-slate-400">({formatBytes(f.size)})</span>
                </span>
                <span className="flex shrink-0 gap-1">
                  <Button variant="ghost" onClick={() => move(i, -1)}>↑</Button>
                  <Button variant="ghost" onClick={() => move(i, 1)}>↓</Button>
                  <Button variant="ghost" onClick={() => setFiles((p) => p.filter((_, j) => j !== i))}>✕</Button>
                </span>
              </li>
            ))}
          </ul>
          <div className="flex flex-wrap gap-2">
            {(
              [
                ["fit", "Fit to image"],
                ["a4", "A4"],
                ["letter", "Letter"],
              ] as [PageSize, string][]
            ).map(([val, label]) => (
              <Button
                key={val}
                variant={size === val ? "primary" : "secondary"}
                onClick={() => setSize(val)}
              >
                {label}
              </Button>
            ))}
          </div>
          <ErrorBox>{error}</ErrorBox>
          <Button onClick={convert} disabled={busy}>
            {busy ? "Converting…" : `Convert ${files.length} image${files.length > 1 ? "s" : ""} to PDF`}
          </Button>
        </>
      )}
    </div>
  );
}
