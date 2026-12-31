"use client";

import { useState } from "react";
import { Button, CopyButton, ErrorBox, Textarea } from "@/components/ui";
import { downloadBlob } from "@/lib/download";
import { csvEscape } from "@/lib/csv";

export default function JsonToCsv() {
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");

  const convert = () => {
    setError("");
    setOutput("");
    try {
      const data = JSON.parse(input);
      if (!Array.isArray(data) || data.length === 0) {
        throw new Error("Expected a non-empty JSON array of objects.");
      }
      const columns: string[] = [];
      for (const row of data) {
        if (typeof row !== "object" || row === null) {
          throw new Error("Every array item must be an object.");
        }
        for (const key of Object.keys(row)) {
          if (!columns.includes(key)) columns.push(key);
        }
      }
      const lines = [columns.map((c) => csvEscape(c)).join(",")];
      for (const row of data) {
        lines.push(
          columns
            .map((c) => {
              const v = (row as Record<string, unknown>)[c];
              if (v === null || v === undefined) return "";
              return csvEscape(typeof v === "object" ? JSON.stringify(v) : String(v));
            })
            .join(",")
        );
      }
      setOutput(lines.join("\n"));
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
        placeholder='[{"name":"Ada","age":36},{"name":"Alan","age":41}]'
      />
      <Button onClick={convert} disabled={!input.trim()}>
        Convert to CSV
      </Button>
      <ErrorBox>{error}</ErrorBox>
      {output && (
        <div className="space-y-2">
          <Textarea rows={8} readOnly value={output} />
          <div className="flex gap-2">
            <CopyButton text={output} />
            <Button variant="secondary" onClick={() => downloadBlob(output, "data.csv", "text/csv")}>
              Download CSV
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
