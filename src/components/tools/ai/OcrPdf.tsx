"use client";

import { useRef, useState } from "react";
import { Button, CopyButton, ErrorBox, FileDrop, Label, Progress, Textarea } from "@/components/ui";
import { downloadBlob } from "@/lib/download";

const LANGUAGES = [
  { code: "eng", label: "English" },
  { code: "hin", label: "Hindi — हिन्दी" },
  { code: "ben", label: "Bengali — বাংলা" },
  { code: "asm", label: "Assamese — অসমীয়া" },
] as const;

async function getPdfjs() {
  const pdfjs = await import("pdfjs-dist");
  pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
  return pdfjs;
}

export default function OcrPdf() {
  const [lang, setLang] = useState<string>("eng");
  const [withEnglish, setWithEnglish] = useState(true);
  const [fileName, setFileName] = useState("");
  const [text, setText] = useState("");
  const [status, setStatus] = useState("");
  const [progress, setProgress] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const lastFile = useRef<File | null>(null);

  const run = async (file: File, langCode: string, alsoEnglish: boolean) => {
    lastFile.current = file;
    setBusy(true);
    setError("");
    setText("");
    setFileName(file.name);
    setStatus("Loading PDF…");
    setProgress(0);
    try {
      const pdfjs = await getPdfjs();
      const doc = await pdfjs.getDocument({ data: await file.arrayBuffer() }).promise;
      const pages = doc.numPages;

      setStatus("Loading OCR engine (downloads once, then cached)…");
      const langs = langCode !== "eng" && alsoEnglish ? `${langCode}+eng` : langCode;
      const { createWorker } = await import("tesseract.js");
      const worker = await createWorker(langs, 1, {
        workerPath: "/tesseract/worker.min.js",
        corePath: "/tesseract/",
        langPath: "/tessdata",
      });

      const parts: string[] = [];
      for (let i = 1; i <= pages; i++) {
        setStatus(`Reading page ${i} of ${pages}…`);
        const page = await doc.getPage(i);
        const viewport = page.getViewport({ scale: 2 });
        const canvas = document.createElement("canvas");
        canvas.width = Math.ceil(viewport.width);
        canvas.height = Math.ceil(viewport.height);
        const ctx = canvas.getContext("2d")!;
        await page.render({ canvasContext: ctx, viewport, canvas }).promise;
        const { data } = await worker.recognize(canvas);
        const pageText = data.text.trim();
        parts.push(pages > 1 ? `--- Page ${i} ---\n${pageText}` : pageText);
        setProgress(i / pages);
        canvas.width = 0; // free memory
      }
      await worker.terminate();

      const result = parts.join("\n\n").trim();
      setText(result);
      setStatus("");
      if (!result.replace(/--- Page \d+ ---/g, "").trim()) {
        setError("No text was detected in this PDF.");
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
      setStatus("");
    } finally {
      setBusy(false);
      setProgress(null);
    }
  };

  const changeLang = (code: string) => {
    setLang(code);
    if (lastFile.current && !busy) run(lastFile.current, code, withEnglish);
  };

  const changeWithEnglish = (checked: boolean) => {
    setWithEnglish(checked);
    if (lastFile.current && !busy && lang !== "eng") run(lastFile.current, lang, checked);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end gap-4">
        <div className="space-y-1">
          <Label>Document language</Label>
          <select
            value={lang}
            onChange={(e) => changeLang(e.target.value)}
            disabled={busy}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
          >
            {LANGUAGES.map((l) => (
              <option key={l.code} value={l.code}>
                {l.label}
              </option>
            ))}
          </select>
        </div>
        {lang !== "eng" && (
          <label className="flex items-center gap-2 pb-2 text-sm">
            <input
              type="checkbox"
              checked={withEnglish}
              onChange={(e) => changeWithEnglish(e.target.checked)}
              disabled={busy}
            />
            Document also contains English
          </label>
        )}
      </div>
      <FileDrop
        accept="application/pdf"
        onFiles={(files) => files[0] && run(files[0], lang, withEnglish)}
        hint="Scanned or photographed PDFs — read by AI on your device, never uploaded"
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
          <Textarea rows={14} readOnly value={text} className="!font-sans" />
          <div className="flex gap-2">
            <CopyButton text={text} label="Copy text" />
            <Button
              variant="secondary"
              onClick={() =>
                downloadBlob(text, fileName.replace(/\.pdf$/i, "") + ".txt", "text/plain")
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
