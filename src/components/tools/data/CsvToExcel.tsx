"use client";

import { useState } from "react";
import { Button, ErrorBox, FileDrop, Label, Textarea } from "@/components/ui";
import { downloadBlob } from "@/lib/download";

const SAMPLE = `name,city,score
Asha,Guwahati,91
Rahul,Pune,84
Meera,Delhi,78`;

export default function CsvToExcel() {
  const [text, setText] = useState(SAMPLE);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const onFile = async (files: File[]) => {
    const file = files[0];
    if (file) setText(await file.text());
  };

  const convert = async () => {
    setError("");
    setBusy(true);
    try {
      const XLSX = await import("xlsx");
      const wb = XLSX.read(text, { type: "string" });
      const buf = XLSX.write(wb, { type: "array", bookType: "xlsx" }) as ArrayBuffer;
      downloadBlob(
        new Uint8Array(buf),
        "data.xlsx",
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      <FileDrop
        accept=".csv,.tsv,.txt"
        onFiles={onFile}
        hint="Drop a CSV file here — or click to choose (or just paste below)"
      />
      <div className="space-y-1">
        <Label>CSV data</Label>
        <Textarea rows={10} value={text} onChange={(e) => setText(e.target.value)} />
      </div>
      <ErrorBox>{error}</ErrorBox>
      <Button onClick={convert} disabled={busy || !text.trim()}>
        {busy ? "Converting…" : "Download Excel (.xlsx)"}
      </Button>
    </div>
  );
}
