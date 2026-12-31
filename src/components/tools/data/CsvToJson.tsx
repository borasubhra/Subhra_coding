"use client";

import { useState } from "react";
import { Button, CopyButton, ErrorBox, FileDrop, Textarea } from "@/components/ui";
import { downloadBlob } from "@/lib/download";
import { detectDelimiter, parseCsv } from "@/lib/csv";

export default function CsvToJson() {
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [headers, setHeaders] = useState(true);
  const [error, setError] = useState("");

  const convert = (text: string) => {
    setError("");
    setOutput("");
    const src = text.trim();
    if (!src) return;
    try {
      const delimiter = detectDelimiter(src);
      const rows = parseCsv(src, delimiter);
      if (rows.length === 0) throw new Error("No rows found.");
      let result: unknown;
      if (headers) {
        const head = rows[0];
        result = rows.slice(1).map((r) =>
          Object.fromEntries(head.map((h, i) => [h || `col${i + 1}`, r[i] ?? ""]))
        );
      } else {
        result = rows;
      }
      setOutput(JSON.stringify(result, null, 2));
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  };

  return (
    <div className="space-y-4">
      <Textarea
        rows={8}
        value={input}
        onChange={(e) => setInput(e.target.value)}
        placeholder={"name,age\nAda,36\nAlan,41"}
      />
      <div className="text-sm text-slate-500">Or drop a .csv file:</div>
      <FileDrop
        accept=".csv,text/csv"
        onFiles={async (files) => {
          const text = await files[0].text();
          setInput(text);
          convert(text);
        }}
      />
      <div className="flex flex-wrap items-center gap-4">
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={headers}
            onChange={(e) => setHeaders(e.target.checked)}
          />
          First row is headers
        </label>
        <Button onClick={() => convert(input)} disabled={!input.trim()}>
          Convert to JSON
        </Button>
      </div>
      <ErrorBox>{error}</ErrorBox>
      {output && (
        <div className="space-y-2">
          <Textarea rows={10} readOnly value={output} />
          <div className="flex gap-2">
            <CopyButton text={output} />
            <Button
              variant="secondary"
              onClick={() => downloadBlob(output, "data.json", "application/json")}
            >
              Download JSON
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
