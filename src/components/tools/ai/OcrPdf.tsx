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

interface OcrWord {
  text: string;
  bbox: { x0: number; y0: number; x1: number; y1: number };
}

interface PageResult {
  words: OcrWord[];
  canvasWidth: number;
  canvasHeight: number;
}

async function getPdfjs() {
  const pdfjs = await import("pdfjs-dist");
  pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
  return pdfjs;
}

/** Walk tesseract's blocks tree (blocks→paragraphs→lines→words) collecting words. */
function collectWords(blocks: unknown): OcrWord[] {
  const out: OcrWord[] = [];
  const visit = (node: unknown) => {
    if (Array.isArray(node)) {
      node.forEach(visit);
      return;
    }
    if (node && typeof node === "object") {
      const n = node as Record<string, unknown>;
      if (Array.isArray(n.words)) {
        for (const w of n.words as Array<Record<string, unknown>>) {
          const bbox = w.bbox as OcrWord["bbox"] | undefined;
          const text = typeof w.text === "string" ? w.text.trim() : "";
          if (text && bbox) out.push({ text, bbox });
        }
      } else {
        for (const key of ["paragraphs", "lines", "blocks"]) {
          if (Array.isArray(n[key])) visit(n[key]);
        }
      }
    }
  };
  visit(blocks);
  return out;
}

/** Keep only characters Helvetica (WinAnsi) can encode, for the invisible layer. */
function winAnsiSafe(s: string): string {
  // eslint-disable-next-line no-control-regex
  return s.replace(/[^\x20-\x7E\u00A0-\u00FF]/g, "");
}

export default function OcrPdf() {
  const [lang, setLang] = useState<string>("eng");
  const [withEnglish, setWithEnglish] = useState(true);
  const [fileName, setFileName] = useState("");
  const [text, setText] = useState("");
  const [status, setStatus] = useState("");
  const [progress, setProgress] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [building, setBuilding] = useState(false);
  const [error, setError] = useState("");
  const lastFile = useRef<File | null>(null);
  const pageResults = useRef<PageResult[]>([]);

  const run = async (file: File, langCode: string, alsoEnglish: boolean) => {
    lastFile.current = file;
    pageResults.current = [];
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
        const { data } = await worker.recognize(canvas, {}, { text: true, blocks: true });
        const pageText = data.text.trim();
        parts.push(pages > 1 ? `--- Page ${i} ---\n${pageText}` : pageText);
        pageResults.current.push({
          words: collectWords(data.blocks),
          canvasWidth: canvas.width,
          canvasHeight: canvas.height,
        });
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

  /** Rebuild the original PDF with an invisible, selectable text layer. */
  const downloadSearchable = async () => {
    const file = lastFile.current;
    if (!file || pageResults.current.length === 0) return;
    setBuilding(true);
    setError("");
    try {
      const { PDFDocument, StandardFonts } = await import("pdf-lib");
      const doc = await PDFDocument.load(await file.arrayBuffer(), { ignoreEncryption: true });
      const font = await doc.embedFont(StandardFonts.Helvetica);
      const pages = doc.getPages();
      let embedded = 0;
      let skipped = 0;

      pages.forEach((page, idx) => {
        const res = pageResults.current[idx];
        if (!res) return;
        const { width: pw, height: ph } = page.getSize();
        const sx = pw / res.canvasWidth;
        const sy = ph / res.canvasHeight;
        for (const word of res.words) {
          const safe = winAnsiSafe(word.text);
          if (!safe.trim()) {
            skipped++;
            continue;
          }
          const { x0, y0, x1, y1 } = word.bbox;
          const hPts = Math.max((y1 - y0) * sy, 2);
          const size = hPts * 0.9;
          try {
            page.drawText(safe, {
              x: x0 * sx,
              y: ph - y1 * sy + hPts * 0.18, // approximate baseline
              size,
              font,
              opacity: 0, // invisible but selectable/searchable
            });
            embedded++;
          } catch {
            skipped++;
          }
        }
      });

      const bytes = await doc.save();
      downloadBlob(bytes, file.name.replace(/\.pdf$/i, "") + "-searchable.pdf", "application/pdf");
      if (embedded === 0) {
        setError(
          "No embeddable words found — the invisible text layer currently supports Latin (English) text. Use the .txt download for other scripts."
        );
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBuilding(false);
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
          <div className="flex flex-wrap gap-2">
            <Button onClick={downloadSearchable} disabled={building}>
              {building ? "Building…" : "Download searchable PDF"}
            </Button>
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
          <p className="text-xs text-slate-400">
            The searchable PDF keeps your scan pixel-for-pixel and adds an invisible text layer, so
            you can select, copy and Ctrl+F. The invisible layer currently covers Latin (English)
            text; for Hindi, Bengali and Assamese use the .txt download.
          </p>
        </div>
      )}
    </div>
  );
}
