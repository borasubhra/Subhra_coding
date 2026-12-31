"use client";

import { useState } from "react";
import { Button, CopyButton, ErrorBox, FileDrop, Label, Textarea } from "@/components/ui";
import { downloadBlob } from "@/lib/download";

export default function ExcelToJson() {
  const [sheets, setSheets] = useState<{ name: string; json: string }[]>([]);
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
        json: JSON.stringify(
          XLSX.utils.sheet_to_json(wb.Sheets[name], { defval: null }),
          null,
          2
        ),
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
        accept=".xlsx,.xls,.xlsm,.ods,.csv"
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
            <Label>
              JSON — sheet “{cur.name}” ({(cur.json.length / 1024).toFixed(1)} KB)
            </Label>
            <Textarea rows={14} readOnly value={cur.json} />
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              onClick={() =>
                downloadBlob(
                  new TextEncoder().encode(cur.json),
                  `${fileName}-${cur.name}.json`,
                  "application/json"
                )
              }
            >
              Download JSON
            </Button>
            <CopyButton text={cur.json} label="Copy JSON" />
          </div>
        </>
      )}
    </div>
  );
}
