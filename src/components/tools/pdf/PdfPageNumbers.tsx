"use client";

import { useState } from "react";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import { Button, ErrorBox, FileDrop, Label, TextInput } from "@/components/ui";
import { downloadBlob } from "@/lib/download";

type Position = "bottom-center" | "bottom-right" | "bottom-left" | "top-right";

export default function PdfPageNumbers() {
  const [file, setFile] = useState<File | null>(null);
  const [position, setPosition] = useState<Position>("bottom-center");
  const [start, setStart] = useState(1);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const apply = async () => {
    if (!file) return;
    setBusy(true);
    setError("");
    try {
      const doc = await PDFDocument.load(await file.arrayBuffer(), { ignoreEncryption: true });
      const font = await doc.embedFont(StandardFonts.Helvetica);
      const size = 11;
      const margin = 28;
      doc.getPages().forEach((page, i) => {
        const { width, height } = page.getSize();
        const label = String(start + i);
        const tw = font.widthOfTextAtSize(label, size);
        let x = width / 2 - tw / 2;
        let y = margin;
        if (position === "bottom-right") x = width - margin - tw;
        if (position === "bottom-left") x = margin;
        if (position === "top-right") {
          x = width - margin - tw;
          y = height - margin;
        }
        page.drawText(label, { x, y, size, font, color: rgb(0.3, 0.3, 0.3) });
      });
      downloadBlob(
        await doc.save(),
        file.name.replace(/\.pdf$/i, "") + "-numbered.pdf",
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
      <FileDrop accept="application/pdf" onFiles={(f) => setFile(f[0])} />
      {file && (
        <>
          <p className="text-sm text-slate-500">
            <strong>{file.name}</strong>
          </p>
          <div className="flex flex-wrap items-end gap-4">
            <div className="space-y-1">
              <Label>Position</Label>
              <select
                value={position}
                onChange={(e) => setPosition(e.target.value as Position)}
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
              >
                <option value="bottom-center">Bottom center</option>
                <option value="bottom-right">Bottom right</option>
                <option value="bottom-left">Bottom left</option>
                <option value="top-right">Top right</option>
              </select>
            </div>
            <div className="space-y-1">
              <Label>Start at</Label>
              <TextInput
                type="number"
                min={0}
                value={start}
                onChange={(e) => setStart(Number(e.target.value) || 1)}
                className="w-24"
              />
            </div>
          </div>
          <ErrorBox>{error}</ErrorBox>
          <Button onClick={apply} disabled={busy}>
            {busy ? "Numbering…" : "Add page numbers & download"}
          </Button>
        </>
      )}
    </div>
  );
}
