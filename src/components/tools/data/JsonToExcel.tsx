"use client";

import { useState } from "react";
import { Button, ErrorBox, Label, Textarea } from "@/components/ui";
import { downloadBlob } from "@/lib/download";

const SAMPLE = `[
  { "name": "Asha", "city": "Guwahati", "score": 91 },
  { "name": "Rahul", "city": "Pune", "score": 84 },
  { "name": "Meera", "city": "Delhi", "score": 78 }
]`;

export default function JsonToExcel() {
  const [text, setText] = useState(SAMPLE);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const convert = async () => {
    setError("");
    setBusy(true);
    try {
      const data = JSON.parse(text);
      const rows = Array.isArray(data) ? data : [data];
      if (!rows.length) throw new Error("The JSON array is empty.");
      const XLSX = await import("xlsx");
      const ws = Array.isArray(rows[0])
        ? XLSX.utils.aoa_to_sheet(rows as unknown[][])
        : XLSX.utils.json_to_sheet(rows);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, "Sheet1");
      const buf = XLSX.write(wb, { type: "array", bookType: "xlsx" }) as ArrayBuffer;
      downloadBlob(
        new Uint8Array(buf),
        "data.xlsx",
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
      );
    } catch (e) {
      setError(
        e instanceof SyntaxError
          ? `Invalid JSON: ${e.message}`
          : e instanceof Error
            ? e.message
            : String(e)
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="space-y-1">
        <Label>JSON (an array of objects, or an array of arrays for raw rows)</Label>
        <Textarea rows={12} value={text} onChange={(e) => setText(e.target.value)} />
      </div>
      <ErrorBox>{error}</ErrorBox>
      <Button onClick={convert} disabled={busy || !text.trim()}>
        {busy ? "Converting…" : "Download Excel (.xlsx)"}
      </Button>
    </div>
  );
}
