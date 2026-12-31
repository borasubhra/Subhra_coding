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

export default function OcrImage() {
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
    if (!file.type.startsWith("image/")) return;
    lastFile.current = file;
    setBusy(true);
    setError("");
    setText("");
    setFileName(file.name);
    setStatus("Loading OCR engine (downloads once, then cached)…");
    setProgress(null);
    try {
      const langs =
        langCode !== "eng" && alsoEnglish ? `${langCode}+eng` : langCode;
      const { createWorker } = await import("tesseract.js");
      const worker = await createWorker(langs, 1, {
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
        accept="image/*"
        onFiles={(files) => run(files[0], lang, withEnglish)}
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
