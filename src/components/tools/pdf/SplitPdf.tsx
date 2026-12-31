"use client";

import { useState } from "react";
import { PDFDocument } from "pdf-lib";
import JSZip from "jszip";
import { Button, ErrorBox, FileDrop, Label, TextInput } from "@/components/ui";
import { downloadBlob, parsePageRanges } from "@/lib/download";

export default function SplitPdf() {
  const [file, setFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState(0);
  const [mode, setMode] = useState<"every" | "ranges">("every");
  const [ranges, setRanges] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const onFiles = async (files: File[]) => {
    const f = files[0];
    setFile(f);
    setError("");
    try {
      const doc = await PDFDocument.load(await f.arrayBuffer(), { ignoreEncryption: true });
      setPageCount(doc.getPageCount());
    } catch {
      setError("Could not read this PDF.");
      setFile(null);
    }
  };

  const split = async () => {
    if (!file) return;
    setBusy(true);
    setError("");
    try {
      const src = await PDFDocument.load(await file.arrayBuffer(), { ignoreEncryption: true });
      const base = file.name.replace(/\.pdf$/i, "");
      const zip = new JSZip();
      const parts: [number, number][] =
        mode === "every"
          ? src.getPageIndices().map((i) => [i + 1, i + 1])
          : parsePageRanges(ranges, src.getPageCount());
      if (parts.length === 0) throw new Error("No valid pages or ranges.");
      for (const [a, b] of parts) {
        const out = await PDFDocument.create();
        const idx = Array.from({ length: b - a + 1 }, (_, k) => a - 1 + k);
        const pages = await out.copyPages(src, idx);
        pages.forEach((p) => out.addPage(p));
        const name = a === b ? `${base}-page-${a}.pdf` : `${base}-pages-${a}-${b}.pdf`;
        zip.file(name, await out.save());
      }
      downloadBlob(await zip.generateAsync({ type: "blob" }), `${base}-split.zip`);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      <FileDrop accept="application/pdf" onFiles={onFiles} />
      {file && (
        <>
          <p className="text-sm text-slate-500">
            <strong>{file.name}</strong> — {pageCount} pages
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <label className="flex items-center gap-2 text-sm">
              <input type="radio" checked={mode === "every"} onChange={() => setMode("every")} />
              Split every page
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input type="radio" checked={mode === "ranges"} onChange={() => setMode("ranges")} />
              Custom ranges
            </label>
          </div>
          {mode === "ranges" && (
            <div className="space-y-1">
              <Label>Ranges (e.g. 1-3, 5, 8-10)</Label>
              <TextInput
                value={ranges}
                onChange={(e) => setRanges(e.target.value)}
                placeholder="1-3, 5, 8-10"
                className="w-full"
              />
            </div>
          )}
          <ErrorBox>{error}</ErrorBox>
          <Button onClick={split} disabled={busy}>
            {busy ? "Splitting…" : "Split & download ZIP"}
          </Button>
        </>
      )}
    </div>
  );
}
