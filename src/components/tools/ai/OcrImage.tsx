"use client";

import { useState } from "react";
import { Button, CopyButton, ErrorBox, FileDrop, Progress, Textarea } from "@/components/ui";
import { downloadBlob } from "@/lib/download";

export default function OcrImage() {
  const [fileName, setFileName] = useState("");
  const [text, setText] = useState("");
  const [status, setStatus] = useState("");
  const [progress, setProgress] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const run = async (files: File[]) => {
    const file = files[0];
    if (!file?.type.startsWith("image/")) return;
    setBusy(true);
    setError("");
    setText("");
    setFileName(file.name);
    setStatus("Loading OCR engine (first run downloads ~6 MB, then cached)…");
    setProgress(null);
    try {
      const { createWorker } = await import("tesseract.js");
      const worker = await createWorker("eng", 1, {
        workerPath: "/tesseract/worker.min.js",
        corePath: "/tesseract/",
        langPath: "/tessdata",
        logger: (m: { status: string; progress: number }) => {
          if (m.status === "recognizing text") {
            setStatus("Reading text…");
            setProgress(m.progress);
          }
        },
      });
      const { data } = await worker.recognize(file);
      await worker.terminate();
      setText(data.text.trim());
      setStatus("");
      if (!data.text.trim()) setError("No text was detected in this image.");
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
      setStatus("");
    } finally {
      setBusy(false);
      setProgress(null);
    }
  };

  return (
    <div className="space-y-4">
      <FileDrop
        accept="image/*"
        onFiles={run}
        hint="PNG, JPG or WebP — processed by AI on your device, never uploaded"
      />
      {busy && (
        <div className="space-y-2">
          <p className="text-sm text-slate-500">{status}</p>
          <Progress value={progress} />
        </div>
      )}
      <ErrorBox>{error}</ErrorBox>
      {text && (
        <div className="space-y-2">
          <h3 className="font-semibold">
            Extracted text{fileName ? ` — ${fileName}` : ""}
          </h3>
          <Textarea rows={12} readOnly value={text} className="!font-sans" />
          <div className="flex gap-2">
            <CopyButton text={text} label="Copy text" />
            <Button
              variant="secondary"
              onClick={() =>
                downloadBlob(text, fileName.replace(/\.[^.]+$/, "") + ".txt", "text/plain")
              }
            >
              Download .txt
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
