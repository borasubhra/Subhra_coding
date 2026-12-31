"use client";

import { useState } from "react";
import { PDFDocument } from "pdf-lib";
import { Button, ErrorBox, FileDrop, Label, TextInput } from "@/components/ui";
import { downloadBlob, parsePageRanges } from "@/lib/download";

export default function ExtractPages() {
  const [file, setFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState(0);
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

  const extract = async () => {
    if (!file) return;
    setBusy(true);
    setError("");
    try {
      const src = await PDFDocument.load(await file.arrayBuffer(), { ignoreEncryption: true });
      const parts = parsePageRanges(ranges, src.getPageCount());
      if (parts.length === 0) throw new Error("Enter pages like: 2, 4-6, 9");
      const indices: number[] = [];
      for (const [a, b] of parts) for (let p = a; p <= b; p++) indices.push(p - 1);
      const out = await PDFDocument.create();
      const pages = await out.copyPages(src, indices);
      pages.forEach((p) => out.addPage(p));
      downloadBlob(
        await out.save(),
        file.name.replace(/\.pdf$/i, "") + "-extracted.pdf",
        "application/pdf"
      );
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
          <div className="space-y-1">
            <Label>Pages to extract (e.g. 2, 4-6, 9)</Label>
            <TextInput
              value={ranges}
              onChange={(e) => setRanges(e.target.value)}
              placeholder="2, 4-6, 9"
              className="w-full"
            />
          </div>
          <ErrorBox>{error}</ErrorBox>
          <Button onClick={extract} disabled={busy || !ranges.trim()}>
            {busy ? "Extracting…" : "Extract pages"}
          </Button>
        </>
      )}
    </div>
  );
}
