"use client";

import { useState } from "react";
import { PDFDocument, degrees } from "pdf-lib";
import { Button, ErrorBox, FileDrop, Label, TextInput } from "@/components/ui";
import { downloadBlob, parsePageRanges } from "@/lib/download";

export default function RotatePdf() {
  const [file, setFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState(0);
  const [angle, setAngle] = useState(90);
  const [scope, setScope] = useState<"all" | "ranges">("all");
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

  const rotate = async () => {
    if (!file) return;
    setBusy(true);
    setError("");
    try {
      const doc = await PDFDocument.load(await file.arrayBuffer(), { ignoreEncryption: true });
      const pages = doc.getPages();
      let targets = pages.map((_, i) => i);
      if (scope === "ranges") {
        const parts = parsePageRanges(ranges, pages.length);
        if (parts.length === 0) throw new Error("Enter pages like: 1-3, 5");
        targets = [];
        for (const [a, b] of parts) for (let p = a; p <= b; p++) targets.push(p - 1);
      }
      for (const i of targets) {
        const page = pages[i];
        page.setRotation(degrees(((page.getRotation().angle + angle) % 360 + 360) % 360));
      }
      downloadBlob(
        await doc.save(),
        file.name.replace(/\.pdf$/i, "") + "-rotated.pdf",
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
          <div className="flex flex-wrap gap-2">
            {[90, 180, 270].map((a) => (
              <Button
                key={a}
                variant={angle === a ? "primary" : "secondary"}
                onClick={() => setAngle(a)}
              >
                {a}° {a === 90 ? "↻" : a === 270 ? "↺" : "↕"}
              </Button>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <label className="flex items-center gap-2 text-sm">
              <input type="radio" checked={scope === "all"} onChange={() => setScope("all")} />
              All pages
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input type="radio" checked={scope === "ranges"} onChange={() => setScope("ranges")} />
              Specific pages
            </label>
          </div>
          {scope === "ranges" && (
            <div className="space-y-1">
              <Label>Pages (e.g. 1-3, 5)</Label>
              <TextInput
                value={ranges}
                onChange={(e) => setRanges(e.target.value)}
                placeholder="1-3, 5"
                className="w-full"
              />
            </div>
          )}
          <ErrorBox>{error}</ErrorBox>
          <Button onClick={rotate} disabled={busy}>
            {busy ? "Rotating…" : `Rotate ${angle}° & download`}
          </Button>
        </>
      )}
    </div>
  );
}
