"use client";

import { useState } from "react";
import { Button, ErrorBox, FileDrop } from "@/components/ui";

type Op = { kind: "same" | "added" | "removed"; text: string };
type PageDiff = { page: number; ops: Op[]; changed: boolean };

async function extractPages(file: File): Promise<string[]> {
  const pdfjs = await import("pdfjs-dist");
  pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
  const doc = await pdfjs.getDocument({ data: await file.arrayBuffer() }).promise;
  const pages: string[] = [];
  for (let i = 1; i <= doc.numPages; i++) {
    const page = await doc.getPage(i);
    const content = await page.getTextContent();
    const lines: string[] = [];
    let lastY: number | null = null;
    let line = "";
    for (const item of content.items) {
      if (!("str" in item)) continue;
      const y = (item.transform as number[])[5];
      if (lastY !== null && Math.abs(y - lastY) > 2) {
        if (line.trim()) lines.push(line.trim());
        line = "";
      }
      line += item.str + (item.hasEOL ? "\n" : " ");
      lastY = y;
    }
    if (line.trim()) lines.push(line.trim());
    pages.push(lines.join("\n"));
  }
  return pages;
}

/** Word-level LCS diff, capped for very large pages. */
function diffWords(a: string, b: string): Op[] {
  const A = a.split(/\s+/).filter(Boolean).slice(0, 2500);
  const B = b.split(/\s+/).filter(Boolean).slice(0, 2500);
  const n = A.length, m = B.length;
  // LCS table (rolling rows to keep memory modest)
  const dp: Uint16Array[] = [];
  for (let i = 0; i <= n; i++) dp.push(new Uint16Array(m + 1));
  for (let i = 1; i <= n; i++)
    for (let j = 1; j <= m; j++)
      dp[i][j] = A[i - 1] === B[j - 1] ? dp[i - 1][j - 1] + 1 : Math.max(dp[i - 1][j], dp[i][j - 1]);
  const ops: Op[] = [];
  let i = n, j = m;
  const push = (kind: Op["kind"], word: string) => {
    const last = ops[ops.length - 1];
    if (last && last.kind === kind) last.text = word + " " + last.text;
    else ops.push({ kind, text: word });
  };
  while (i > 0 && j > 0) {
    if (A[i - 1] === B[j - 1]) { push("same", A[i - 1]); i--; j--; }
    else if (dp[i - 1][j] >= dp[i][j - 1]) { push("removed", A[i - 1]); i--; }
    else { push("added", B[j - 1]); j--; }
  }
  while (i > 0) { push("removed", A[i - 1]); i--; }
  while (j > 0) { push("added", B[j - 1]); j--; }
  return ops.reverse();
}

export default function ComparePdf() {
  const [fileA, setFileA] = useState<File | null>(null);
  const [fileB, setFileB] = useState<File | null>(null);
  const [diffs, setDiffs] = useState<PageDiff[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const compare = async () => {
    if (!fileA || !fileB) return;
    setBusy(true);
    setError("");
    setDiffs(null);
    try {
      const [pagesA, pagesB] = await Promise.all([extractPages(fileA), extractPages(fileB)]);
      const count = Math.max(pagesA.length, pagesB.length);
      const out: PageDiff[] = [];
      for (let p = 0; p < count; p++) {
        const ops = diffWords(pagesA[p] ?? "", pagesB[p] ?? "");
        out.push({ page: p + 1, ops, changed: ops.some((o) => o.kind !== "same") });
      }
      setDiffs(out);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  };

  const changedPages = diffs?.filter((d) => d.changed) ?? [];
  const added = diffs?.reduce((s, d) => s + d.ops.filter((o) => o.kind === "added").length, 0) ?? 0;
  const removed = diffs?.reduce((s, d) => s + d.ops.filter((o) => o.kind === "removed").length, 0) ?? 0;

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <p className="mb-1 text-sm font-semibold text-slate-700 dark:text-slate-200">Original PDF</p>
          {fileA ? (
            <div className="flex items-center justify-between rounded-lg border border-slate-200 px-3 py-2 text-sm dark:border-slate-700">
              <span className="truncate">{fileA.name}</span>
              <button className="text-xs text-indigo-600" onClick={() => { setFileA(null); setDiffs(null); }}>change</button>
            </div>
          ) : (
            <FileDrop accept=".pdf" onFiles={(f) => setFileA(f[0])} hint="Older / original version" />
          )}
        </div>
        <div>
          <p className="mb-1 text-sm font-semibold text-slate-700 dark:text-slate-200">Changed PDF</p>
          {fileB ? (
            <div className="flex items-center justify-between rounded-lg border border-slate-200 px-3 py-2 text-sm dark:border-slate-700">
              <span className="truncate">{fileB.name}</span>
              <button className="text-xs text-indigo-600" onClick={() => { setFileB(null); setDiffs(null); }}>change</button>
            </div>
          ) : (
            <FileDrop accept=".pdf" onFiles={(f) => setFileB(f[0])} hint="Newer / edited version" />
          )}
        </div>
      </div>
      {error && <ErrorBox>{error}</ErrorBox>}
      <Button onClick={compare} disabled={!fileA || !fileB || busy}>
        {busy ? "Comparing…" : "🆚 Compare documents"}
      </Button>

      {diffs && (
        <div className="space-y-4">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm dark:border-slate-700 dark:bg-slate-800/50">
            {changedPages.length === 0 ? (
              <p className="font-semibold text-emerald-700 dark:text-emerald-400">
                ✅ No text differences found across {diffs.length} page{diffs.length === 1 ? "" : "s"}.
              </p>
            ) : (
              <p>
                <span className="font-semibold">{changedPages.length}</span> of {diffs.length} pages differ —{" "}
                <span className="font-semibold text-emerald-700 dark:text-emerald-400">{added} added</span>,{" "}
                <span className="font-semibold text-rose-700 dark:text-rose-400">{removed} removed</span> text segments.
                Comparison is text-based; images and layout changes are not detected.
              </p>
            )}
          </div>
          {changedPages.map((d) => (
            <div key={d.page} className="rounded-xl border border-slate-200 p-4 dark:border-slate-700">
              <p className="mb-2 text-sm font-bold text-slate-900 dark:text-white">Page {d.page}</p>
              <p className="text-sm leading-7">
                {d.ops.map((o, i) =>
                  o.kind === "same" ? (
                    <span key={i} className="text-slate-500">{o.text} </span>
                  ) : o.kind === "added" ? (
                    <mark key={i} className="rounded bg-emerald-100 px-1 text-emerald-900 dark:bg-emerald-900/50 dark:text-emerald-200">{o.text} </mark>
                  ) : (
                    <del key={i} className="rounded bg-rose-100 px-1 text-rose-900 dark:bg-rose-900/50 dark:text-rose-200">{o.text} </del>
                  )
                )}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
