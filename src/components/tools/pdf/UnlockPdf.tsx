"use client";

import { useState } from "react";
import { Button, ErrorBox, FileDrop, Label, Progress, TextInput } from "@/components/ui";
import { downloadBlob } from "@/lib/download";

async function getPdfjs() {
  const pdfjs = await import("pdfjs-dist");
  pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
  return pdfjs;
}

export default function UnlockPdf() {
  const [file, setFile] = useState<File | null>(null);
  const [password, setPassword] = useState("");
  const [needsPassword, setNeedsPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState<number | null>(null);
  const [error, setError] = useState("");

  const unlock = async () => {
    if (!file) return;
    setBusy(true);
    setError("");
    setProgress(0);
    try {
      const pdfjs = await getPdfjs();
      const { PDFDocument } = await import("pdf-lib");
      let src;
      try {
        src = await pdfjs.getDocument({
          data: await file.arrayBuffer(),
          password: password || undefined,
        }).promise;
        setNeedsPassword(false);
      } catch (e) {
        const name = (e as { name?: string }).name;
        if (name === "PasswordException") {
          setNeedsPassword(true);
          setError(
            password
              ? "Wrong password — please check it and try again."
              : "This PDF requires its password to open. Enter it below (it is only used on your device)."
          );
          return;
        }
        throw e;
      }

      const out = await PDFDocument.create();
      for (let i = 1; i <= src.numPages; i++) {
        const page = await src.getPage(i);
        const viewport = page.getViewport({ scale: 2 });
        const canvas = document.createElement("canvas");
        canvas.width = Math.ceil(viewport.width);
        canvas.height = Math.ceil(viewport.height);
        const ctx = canvas.getContext("2d")!;
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        await page.render({ canvasContext: ctx, viewport, canvas }).promise;
        const blob: Blob = await new Promise((res, rej) =>
          canvas.toBlob((b) => (b ? res(b) : rej(new Error("encode failed"))), "image/jpeg", 0.9)
        );
        const img = await out.embedJpg(await blob.arrayBuffer());
        const { width: pw, height: ph } = page.getViewport({ scale: 1 });
        const outPage = out.addPage([pw, ph]);
        outPage.drawImage(img, { x: 0, y: 0, width: pw, height: ph });
        setProgress(i / src.numPages);
        canvas.width = 0;
      }
      const bytes = await out.save();
      downloadBlob(bytes, file.name.replace(/\.pdf$/i, "") + "-unlocked.pdf", "application/pdf");
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
      setProgress(null);
    }
  };

  return (
    <div className="space-y-4">
      <FileDrop
        accept="application/pdf"
        onFiles={(f) => {
          setFile(f[0]);
          setError("");
          setNeedsPassword(false);
        }}
        hint="Only unlock PDFs you own or are authorized to use"
      />
      {file && (
        <>
          <p className="text-sm text-slate-500">
            <strong>{file.name}</strong>
          </p>
          {(needsPassword || password) && (
            <div className="space-y-1">
              <Label>PDF password</Label>
              <TextInput
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter the PDF's password"
                className="w-72"
              />
            </div>
          )}
          <Progress value={progress} />
          <ErrorBox>{error}</ErrorBox>
          <Button onClick={unlock} disabled={busy}>
            {busy ? "Unlocking…" : "Unlock & download"}
          </Button>
          <p className="text-xs text-slate-400">
            The password and PDF are processed only on your device. The unlocked copy contains
            high-quality page images without any restrictions; if you need selectable text again,
            run it through our PDF OCR tool.
          </p>
        </>
      )}
    </div>
  );
}
