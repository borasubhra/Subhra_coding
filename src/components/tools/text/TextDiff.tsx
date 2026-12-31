"use client";

import { useMemo, useState } from "react";
import { Textarea } from "@/components/ui";

type Op = { type: "same" | "add" | "del"; line: string };

/** Simple LCS-based line diff. */
function diffLines(a: string[], b: string[]): Op[] {
  const n = a.length,
    m = b.length;
  // Cap table size for very large inputs
  if (n * m > 4_000_000) {
    return [
      ...a.map((line) => ({ type: "del" as const, line })),
      ...b.map((line) => ({ type: "add" as const, line })),
    ];
  }
  const dp: Uint32Array[] = Array.from({ length: n + 1 }, () => new Uint32Array(m + 1));
  for (let i = n - 1; i >= 0; i--) {
    for (let j = m - 1; j >= 0; j--) {
      dp[i][j] = a[i] === b[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
    }
  }
  const ops: Op[] = [];
  let i = 0,
    j = 0;
  while (i < n && j < m) {
    if (a[i] === b[j]) {
      ops.push({ type: "same", line: a[i] });
      i++;
      j++;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      ops.push({ type: "del", line: a[i++] });
    } else {
      ops.push({ type: "add", line: b[j++] });
    }
  }
  while (i < n) ops.push({ type: "del", line: a[i++] });
  while (j < m) ops.push({ type: "add", line: b[j++] });
  return ops;
}

export default function TextDiff() {
  const [left, setLeft] = useState("");
  const [right, setRight] = useState("");

  const ops = useMemo(() => {
    if (!left && !right) return [];
    return diffLines(left.split("\n"), right.split("\n"));
  }, [left, right]);

  const added = ops.filter((o) => o.type === "add").length;
  const removed = ops.filter((o) => o.type === "del").length;

  return (
    <div className="space-y-4">
      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <h3 className="mb-1 text-sm font-semibold">Original</h3>
          <Textarea rows={8} value={left} onChange={(e) => setLeft(e.target.value)} />
        </div>
        <div>
          <h3 className="mb-1 text-sm font-semibold">Changed</h3>
          <Textarea rows={8} value={right} onChange={(e) => setRight(e.target.value)} />
        </div>
      </div>
      {ops.length > 0 && (left || right) && (
        <div className="space-y-2">
          <p className="text-sm">
            <span className="font-medium text-emerald-600">+{added} added</span>{" "}
            <span className="font-medium text-red-600">−{removed} removed</span>
          </p>
          <pre className="max-h-96 overflow-auto rounded-lg border border-slate-200 text-sm dark:border-slate-700">
            {ops.map((op, i) => (
              <div
                key={i}
                className={
                  op.type === "add"
                    ? "bg-emerald-50 px-3 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300"
                    : op.type === "del"
                      ? "bg-red-50 px-3 text-red-800 dark:bg-red-950 dark:text-red-300"
                      : "px-3 text-slate-600 dark:text-slate-400"
                }
              >
                {op.type === "add" ? "+ " : op.type === "del" ? "− " : "  "}
                {op.line || " "}
              </div>
            ))}
          </pre>
        </div>
      )}
    </div>
  );
}
