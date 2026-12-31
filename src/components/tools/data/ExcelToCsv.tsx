"use client";

import { useState } from "react";
import { Button, CopyButton, ErrorBox, FileDrop, Label, Textarea } from "@/components/ui";
import { downloadBlob } from "@/lib/download";

export default function ExcelToCsv() {
  const [sheets, setSheets] = useState<{ name: string; csv: string }[]>([]);
  const [active, setActive] = useState(0);
  const [fileName, setFileName] = useState("");
  const [error, setError] = useState("");

  const onFile = async (files: File[]) => {
    const file = files[0];
    if (!file) return;
    setError("");
    try {
      const XLSX = await import("xlsx");
      const wb = XLSX.read(await file.arrayBuffer());
      const out = wb.SheetNames.map((name) => ({
        name,
        csv: XLSX.utils.sheet_to_csv(wb.Sheets[name]),
      }));
      if (!out.length) throw new Error("No sheets found in this file.");
      setSheets(out);
      setActive(0);
      setFileName(file.name.replace(/\.[^.]+$/, ""));
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  };

  const cur = sheets[active];

  return (
    <div className="space-y-4">
      <FileDrop
        accept=".xlsx,.xls,.xlsm,.ods"
        onFiles={onFile}
        hint="Drop an Excel file here (.xlsx, .xls, .ods) — or click to choose"
      />
      <ErrorBox>{error}</ErrorBox>
      {cur && (
        <>
          {sheets.length > 1 && (
            <div className="flex flex-wrap gap-2">
              {sheets.map((s, i) => (
                <button
                  key={s.name}
                  onClick={() => setActive(i)}
                  className={`rounded-full px-3 py-1 text-sm ${
                    i === active
                      ? "bg-indigo-600 text-white"
                      : "border border-slate-300 text-slate-600 dark:border-slate-700 dark:text-slate-300"
                  }`}
                >
                  {s.name}
                </button>
              ))}
            </div>
          )}
          <div className="space-y-1">
            <Label>CSV — sheet “{cur.name}”</Label>
            <Textarea rows={12} readOnly value={cur.csv} />
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              onClick={() =>
                downloadBlob(
                  new TextEncoder().encode(cur.csv),
                  `${fileName}-${cur.name}.csv`,
                  "text/csv"
                )
              }
            >
              Download CSV
            </Button>
            <CopyButton text={cur.csv} label="Copy CSV" />
          </div>
        </>
      )}
    </div>
  );
}
