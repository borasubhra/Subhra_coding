"use client";

import { useState } from "react";
import { Button, ErrorBox, FileDrop, Progress } from "@/components/ui";
import { downloadBlob } from "@/lib/download";

interface Run {
  text: string;
  bold: boolean;
  italic: boolean;
}
interface Block {
  kind: "text" | "image";
  runs?: Run[];
  size?: number;
  bullet?: boolean;
  dataUrl?: string;
}

const BLOCK_SIZE: Record<string, number> = { H1: 22, H2: 18, H3: 15, H4: 13 };

function collectRuns(node: Node, bold: boolean, italic: boolean, out: Run[]) {
  if (node.nodeType === Node.TEXT_NODE) {
    const t = node.textContent ?? "";
    if (t) out.push({ text: t, bold, italic });
    return;
  }
  if (node.nodeType !== Node.ELEMENT_NODE) return;
  const el = node as Element;
  const tag = el.tagName;
  const b = bold || tag === "B" || tag === "STRONG";
  const i = italic || tag === "I" || tag === "EM";
  if (tag === "BR") {
    out.push({ text: "\n", bold: b, italic: i });
    return;
  }
  el.childNodes.forEach((c) => collectRuns(c, b, i, out));
}

function htmlToBlocks(html: string): Block[] {
  const doc = new DOMParser().parseFromString(html, "text/html");
  const blocks: Block[] = [];
  const walk = (el: Element) => {
    for (const child of Array.from(el.children)) {
      const tag = child.tagName;
      if (tag === "IMG") {
        const src = child.getAttribute("src") ?? "";
        if (src.startsWith("data:image/")) blocks.push({ kind: "image", dataUrl: src });
      } else if (/^H[1-4]$/.test(tag) || tag === "P") {
        const runs: Run[] = [];
        collectRuns(child, /^H[1-4]$/.test(tag), false, runs);
        // pull out images nested inside the paragraph
        child.querySelectorAll("img").forEach((img) => {
          const src = img.getAttribute("src") ?? "";
          if (src.startsWith("data:image/")) blocks.push({ kind: "image", dataUrl: src });
        });
        if (runs.some((r) => r.text.trim()))
          blocks.push({ kind: "text", runs, size: BLOCK_SIZE[tag] ?? 11 });
      } else if (tag === "UL" || tag === "OL") {
        let n = 1;
        for (const li of Array.from(child.querySelectorAll(":scope > li"))) {
          const runs: Run[] = [{ text: tag === "OL" ? `${n++}. ` : "• ", bold: false, italic: false }];
          collectRuns(li, false, false, runs);
          blocks.push({ kind: "text", runs, size: 11, bullet: true });
        }
      } else if (tag === "TABLE") {
        for (const tr of Array.from(child.querySelectorAll("tr"))) {
          const cells = Array.from(tr.querySelectorAll("td,th")).map((c) => c.textContent?.trim() ?? "");
          if (cells.some(Boolean))
            blocks.push({ kind: "text", runs: [{ text: cells.join("   |   "), bold: tr.querySelector("th") !== null, italic: false }], size: 10 });
        }
      } else {
        walk(child); // div/section wrappers
      }
    }
  };
  walk(doc.body);
  return blocks;
}

export default function WordToPdf() {
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  const convert = async (f: File) => {
    setBusy(true);
    setError("");
    setDone(false);
    try {
      setStatus("Reading Word document…");
      const mammoth = await import("mammoth/mammoth.browser");
      const { value: html } = await mammoth.convertToHtml({ arrayBuffer: await f.arrayBuffer() });
      const blocks = htmlToBlocks(html);
      if (blocks.length === 0) throw new Error("No readable content found in this document.");

      setStatus("Laying out PDF…");
      const { PDFDocument, StandardFonts } = await import("pdf-lib");
      const pdf = await PDFDocument.create();
      const fonts = {
        regular: await pdf.embedFont(StandardFonts.Helvetica),
        bold: await pdf.embedFont(StandardFonts.HelveticaBold),
        italic: await pdf.embedFont(StandardFonts.HelveticaOblique),
        boldItalic: await pdf.embedFont(StandardFonts.HelveticaBoldOblique),
      };
      const pickFont = (b: boolean, i: boolean) =>
        b && i ? fonts.boldItalic : b ? fonts.bold : i ? fonts.italic : fonts.regular;
      const sanitize = (s: string) => s.replace(/[^\x20-\x7E\u00A0-\u00FF]/g, "?");

      const pageW = 595.28, pageH = 841.89, margin = 56;
      const contentW = pageW - margin * 2;
      let page = pdf.addPage([pageW, pageH]);
      let y = pageH - margin;
      const ensure = (need: number) => {
        if (y - need < margin) {
          page = pdf.addPage([pageW, pageH]);
          y = pageH - margin;
        }
      };

      for (const block of blocks) {
        if (block.kind === "image" && block.dataUrl) {
          try {
            const isPng = block.dataUrl.startsWith("data:image/png");
            const img = isPng ? await pdf.embedPng(block.dataUrl) : await pdf.embedJpg(block.dataUrl);
            const w = Math.min(contentW, img.width * 0.75);
            const h = (w / img.width) * img.height;
            ensure(h + 8);
            page.drawImage(img, { x: margin, y: y - h, width: w, height: h });
            y -= h + 10;
          } catch {
            /* unsupported image format — skip */
          }
          continue;
        }
        const size = block.size ?? 11;
        const lineH = size * 1.45;
        // word-wrap runs into lines
        type Word = { text: string; bold: boolean; italic: boolean };
        const wordsArr: Word[] = [];
        for (const r of block.runs ?? []) {
          for (const piece of sanitize(r.text).split(/(\n)/)) {
            if (piece === "\n") wordsArr.push({ text: "\n", bold: r.bold, italic: r.italic });
            else
              for (const w of piece.split(/\s+/)) {
                if (w) wordsArr.push({ text: w, bold: r.bold, italic: r.italic });
              }
          }
        }
        let line: Word[] = [];
        let lineW = 0;
        const space = fonts.regular.widthOfTextAtSize(" ", size);
        const flush = () => {
          if (line.length === 0) return;
          ensure(lineH);
          let x = margin;
          for (const w of line) {
            const font = pickFont(w.bold, w.italic);
            page.drawText(w.text, { x, y: y - size, size, font });
            x += font.widthOfTextAtSize(w.text, size) + space;
          }
          y -= lineH;
          line = [];
          lineW = 0;
        };
        for (const w of wordsArr) {
          if (w.text === "\n") {
            flush();
            continue;
          }
          const wW = pickFont(w.bold, w.italic).widthOfTextAtSize(w.text, size);
          if (lineW + wW > contentW && line.length > 0) flush();
          line.push(w);
          lineW += wW + space;
        }
        flush();
        y -= size * 0.5; // paragraph gap
      }

      downloadBlob(await pdf.save(), f.name.replace(/\.(docx|doc)$/i, "") + ".pdf", "application/pdf");
      setDone(true);
      setStatus("");
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
      setStatus("");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      <FileDrop
        accept=".docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
        onFiles={(fl) => {
          const f = fl[0] ?? null;
          setFile(f);
          setDone(false);
          if (f) void convert(f);
        }}
        hint="Converted on your device — the document is never uploaded"
      />
      {busy && (
        <div className="space-y-2">
          <p className="text-sm text-slate-500">{status}</p>
          <Progress value={null} />
        </div>
      )}
      <ErrorBox>{error}</ErrorBox>
      {done && file && (
        <div className="flex flex-wrap items-center gap-3 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm dark:border-emerald-900 dark:bg-emerald-950">
          <span>✅ Downloaded <strong>{file.name.replace(/\.(docx|doc)$/i, "")}.pdf</strong></span>
          <Button variant="secondary" onClick={() => void convert(file)}>Convert again</Button>
        </div>
      )}
      <p className="text-xs text-slate-400">
        Headings, bold/italic, lists, tables and embedded images are carried over with clean,
        consistent typography. Takes .docx files (Word 2007+); the layout is simplified rather than
        pixel-identical.
      </p>
    </div>
  );
}
