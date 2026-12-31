"use client";

import { useState } from "react";
import Link from "next/link";
import { Button, ErrorBox, FileDrop, Progress } from "@/components/ui";
import { downloadBlob } from "@/lib/download";

interface Line {
  y: number;
  runs: { text: string; bold: boolean; italic: boolean; size: number; x: number }[];
}

export default function PdfToWord() {
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  const [progress, setProgress] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [warning, setWarning] = useState("");
  const [done, setDone] = useState(false);

  const convert = async (f: File) => {
    setBusy(true);
    setError("");
    setWarning("");
    setDone(false);
    try {
      setStatus("Reading PDF…");
      const pdfjs = await import("pdfjs-dist");
      pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
      const doc = await pdfjs.getDocument({ data: await f.arrayBuffer() }).promise;

      const { Document, Packer, Paragraph, TextRun, PageBreak } = await import("docx");
      const children: InstanceType<typeof Paragraph>[] = [];
      let totalChars = 0;
      const fontFlags = new Map<string, { bold: boolean; italic: boolean }>();

      for (let p = 1; p <= doc.numPages; p++) {
        setStatus(`Converting page ${p} of ${doc.numPages}…`);
        setProgress(p / doc.numPages);
        const page = await doc.getPage(p);
        const content = await page.getTextContent();
        // loads the page's fonts into commonObjs so we can read real bold/italic flags
        await page.getOperatorList();
        const flagsFor = (fn: string) => {
          let f = fontFlags.get(fn);
          if (!f) {
            try {
              const obj = page.commonObjs.get(fn) as { bold?: boolean; italic?: boolean } | null;
              f = { bold: !!obj?.bold, italic: !!obj?.italic };
            } catch {
              f = { bold: /bold|black|heavy/i.test(fn), italic: /italic|oblique/i.test(fn) };
            }
            fontFlags.set(fn, f);
          }
          return f;
        };

        // group items into lines by baseline y
        const lines = new Map<number, Line>();
        for (const item of content.items) {
          if (!("str" in item) || !item.str) continue;
          const tr = item.transform as number[];
          const y = Math.round(tr[5] / 3) * 3; // 3pt tolerance
          const size = Math.round(Math.hypot(tr[0], tr[1])) || 11;
          const { bold, italic } = flagsFor(item.fontName as string);
          let line = lines.get(y);
          if (!line) {
            line = { y, runs: [] };
            lines.set(y, line);
          }
          line.runs.push({ text: item.str, bold, italic, size, x: tr[4] });
          totalChars += item.str.length;
        }

        const sorted = [...lines.values()].sort((a, b) => b.y - a.y);
        let prevY: number | null = null;
        let prevSize = 11;
        for (const line of sorted) {
          line.runs.sort((a, b) => a.x - b.x);
          // merge consecutive runs with same style
          const merged: { text: string; bold: boolean; italic: boolean; size: number }[] = [];
          for (const r of line.runs) {
            const last = merged[merged.length - 1];
            if (last && last.bold === r.bold && last.italic === r.italic && last.size === r.size)
              last.text += r.text;
            else merged.push({ text: r.text, bold: r.bold, italic: r.italic, size: r.size });
          }
          // blank-line spacing when the vertical gap is large
          if (prevY !== null && prevY - line.y > prevSize * 2.2) {
            children.push(new Paragraph({}));
          }
          children.push(
            new Paragraph({
              children: merged.map(
                (r) =>
                  new TextRun({
                    text: r.text,
                    bold: r.bold || undefined,
                    italics: r.italic || undefined,
                    size: Math.min(72, Math.max(12, r.size * 2)), // half-points
                  })
              ),
            })
          );
          prevY = line.y;
          prevSize = merged[0]?.size ?? 11;
        }
        if (p < doc.numPages) {
          children.push(new Paragraph({ children: [new PageBreak()] }));
        }
      }

      if (totalChars < 20 * doc.numPages) {
        setWarning(
          "This PDF has almost no selectable text — it's probably a scan. Run it through our PDF OCR tool first, download the searchable PDF, then convert that to Word."
        );
      }

      setStatus("Building Word document…");
      const docx = new Document({ sections: [{ children }] });
      const blob = await Packer.toBlob(docx);
      downloadBlob(blob, f.name.replace(/\.pdf$/i, "") + ".docx");
      setDone(true);
      setStatus("");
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
        accept="application/pdf,.pdf"
        onFiles={(fl) => {
          const f = fl[0] ?? null;
          setFile(f);
          setDone(false);
          if (f) void convert(f);
        }}
        hint="Converted on your device — the PDF is never uploaded"
      />
      {busy && (
        <div className="space-y-2">
          <p className="text-sm text-slate-500">{status}</p>
          <Progress value={progress} />
        </div>
      )}
      <ErrorBox>{error}</ErrorBox>
      {warning && (
        <p className="rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-800 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-200">
          ⚠️ {warning}{" "}
          <Link href="/tools/pdf-ocr/" className="font-medium underline">
            Open PDF OCR →
          </Link>
        </p>
      )}
      {done && file && (
        <div className="flex flex-wrap items-center gap-3 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm dark:border-emerald-900 dark:bg-emerald-950">
          <span>✅ Downloaded <strong>{file.name.replace(/\.pdf$/i, "")}.docx</strong></span>
          <Button variant="secondary" onClick={() => void convert(file)}>Convert again</Button>
        </div>
      )}
      <p className="text-xs text-slate-400">
        Text, sizes and bold formatting are preserved and the result is fully editable in Word,
        Google Docs or LibreOffice. Complex layouts (multi-column magazines, forms) come out
        simplified — the text is all there, but you may need to tidy the layout.
      </p>
    </div>
  );
}
