"use client";

import { useState } from "react";
import { PDFDocument } from "pdf-lib";
import { Button, ErrorBox, FileDrop } from "@/components/ui";
import { downloadBlob, formatBytes } from "@/lib/download";

interface Item {
  file: File;
}

export default function MergePdf() {
  const [items, setItems] = useState<Item[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const move = (i: number, dir: -1 | 1) => {
    setItems((prev) => {
      const next = [...prev];
      const j = i + dir;
      if (j < 0 || j >= next.length) return prev;
      [next[i], next[j]] = [next[j], next[i]];
      return next;
    });
  };

  const merge = async () => {
    setBusy(true);
    setError("");
    try {
      const out = await PDFDocument.create();
      for (const { file } of items) {
        const src = await PDFDocument.load(await file.arrayBuffer(), {
          ignoreEncryption: true,
        });
        const pages = await out.copyPages(src, src.getPageIndices());
        pages.forEach((p) => out.addPage(p));
      }
      downloadBlob(await out.save(), "merged.pdf", "application/pdf");
    } catch (e) {
      setError(`Could not merge: ${e instanceof Error ? e.message : String(e)}`);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      <FileDrop
        accept="application/pdf"
        multiple
        onFiles={(files) =>
          setItems((prev) => [
            ...prev,
            ...files
              .filter((f) => f.type === "application/pdf" || f.name.endsWith(".pdf"))
              .map((file) => ({ file })),
          ])
        }
      />
      {items.length > 0 && (
        <ul className="space-y-2">
          {items.map((it, i) => (
            <li
              key={i}
              className="flex items-center justify-between rounded-lg border border-slate-200 px-3 py-2 text-sm dark:border-slate-700"
            >
              <span className="truncate">
                {i + 1}. {it.file.name}{" "}
                <span className="text-slate-400">({formatBytes(it.file.size)})</span>
              </span>
              <span className="flex shrink-0 gap-1">
                <Button variant="ghost" onClick={() => move(i, -1)} aria-label="Move up">↑</Button>
                <Button variant="ghost" onClick={() => move(i, 1)} aria-label="Move down">↓</Button>
                <Button
                  variant="ghost"
                  onClick={() => setItems((p) => p.filter((_, j) => j !== i))}
                  aria-label="Remove"
                >
                  ✕
                </Button>
              </span>
            </li>
          ))}
        </ul>
      )}
      <ErrorBox>{error}</ErrorBox>
      <Button onClick={merge} disabled={items.length < 2 || busy}>
        {busy ? "Merging…" : `Merge ${items.length || ""} PDFs`}
      </Button>
    </div>
  );
}
