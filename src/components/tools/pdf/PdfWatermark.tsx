"use client";

import { useState } from "react";
import { PDFDocument, StandardFonts, degrees, rgb } from "pdf-lib";
import { Button, ErrorBox, FileDrop, Label, TextInput } from "@/components/ui";
import { downloadBlob } from "@/lib/download";

export default function PdfWatermark() {
  const [file, setFile] = useState<File | null>(null);
  const [text, setText] = useState("CONFIDENTIAL");
  const [opacity, setOpacity] = useState(0.2);
  const [fontSize, setFontSize] = useState(60);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const apply = async () => {
    if (!file || !text.trim()) return;
    setBusy(true);
    setError("");
    try {
      const doc = await PDFDocument.load(await file.arrayBuffer(), { ignoreEncryption: true });
      const font = await doc.embedFont(StandardFonts.HelveticaBold);
      for (const page of doc.getPages()) {
        const { width, height } = page.getSize();
        const textWidth = font.widthOfTextAtSize(text, fontSize);
        page.drawText(text, {
          x: width / 2 - textWidth / 2.8,
          y: height / 2 - fontSize / 2,
          size: fontSize,
          font,
          color: rgb(0.6, 0.1, 0.1),
          opacity,
          rotate: degrees(35),
        });
      }
      downloadBlob(
        await doc.save(),
        file.name.replace(/\.pdf$/i, "") + "-watermarked.pdf",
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
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-1 sm:col-span-3">
              <Label>Watermark text</Label>
              <TextInput value={text} onChange={(e) => setText(e.target.value)} className="w-full" />
            </div>
            <div className="space-y-1">
              <Label>Opacity: {Math.round(opacity * 100)}%</Label>
              <input
                type="range"
                min={5}
                max={80}
                value={opacity * 100}
                onChange={(e) => setOpacity(Number(e.target.value) / 100)}
                className="w-full"
              />
            </div>
            <div className="space-y-1">
              <Label>Font size: {fontSize}pt</Label>
              <input
                type="range"
                min={20}
                max={120}
                value={fontSize}
                onChange={(e) => setFontSize(Number(e.target.value))}
                className="w-full"
              />
            </div>
          </div>
          <ErrorBox>{error}</ErrorBox>
          <Button onClick={apply} disabled={busy || !text.trim()}>
            {busy ? "Applying…" : "Add watermark & download"}
          </Button>
        </>
      )}
    </div>
  );
}
