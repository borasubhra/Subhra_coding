"use client";

import { useEffect, useState } from "react";
import { CopyButton, ErrorBox, Label, TextInput } from "@/components/ui";

export default function TimestampConverter() {
  const [now, setNow] = useState(Math.floor(Date.now() / 1000));
  const [tsInput, setTsInput] = useState("");
  const [dateInput, setDateInput] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const id = setInterval(() => setNow(Math.floor(Date.now() / 1000)), 1000);
    return () => clearInterval(id);
  }, []);

  let parsed: Date | null = null;
  if (tsInput.trim()) {
    const n = Number(tsInput.trim());
    if (!Number.isNaN(n)) {
      // Heuristic: 13-digit values are milliseconds
      parsed = new Date(Math.abs(n) > 1e12 ? n : n * 1000);
    }
  }

  let fromDate: number | null = null;
  if (dateInput) {
    const d = new Date(dateInput);
    if (!Number.isNaN(d.getTime())) fromDate = Math.floor(d.getTime() / 1000);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-3 rounded-xl bg-slate-50 p-4 dark:bg-slate-900">
        <span className="text-sm text-slate-500">Current Unix time:</span>
        <code className="font-mono text-lg font-bold">{now}</code>
        <CopyButton text={String(now)} />
      </div>

      <div className="space-y-2">
        <Label>Timestamp → Date (seconds or milliseconds)</Label>
        <TextInput
          value={tsInput}
          onChange={(e) => {
            setTsInput(e.target.value);
            setError("");
          }}
          placeholder="e.g. 1735689600"
          className="w-full font-mono"
        />
        {parsed && !Number.isNaN(parsed.getTime()) && (
          <div className="space-y-1 rounded-lg border border-slate-200 p-3 text-sm dark:border-slate-700">
            <p>
              <strong>Local:</strong> {parsed.toLocaleString()}
            </p>
            <p>
              <strong>UTC:</strong> {parsed.toUTCString()}
            </p>
            <p>
              <strong>ISO 8601:</strong> <code>{parsed.toISOString()}</code>
            </p>
            <p>
              <strong>Relative:</strong>{" "}
              {(() => {
                const diff = parsed.getTime() - Date.now();
                const abs = Math.abs(diff);
                const units: [number, string][] = [
                  [86400000 * 365, "year"],
                  [86400000 * 30, "month"],
                  [86400000, "day"],
                  [3600000, "hour"],
                  [60000, "minute"],
                  [1000, "second"],
                ];
                for (const [ms, name] of units) {
                  if (abs >= ms) {
                    const v = Math.round(abs / ms);
                    return `${v} ${name}${v > 1 ? "s" : ""} ${diff < 0 ? "ago" : "from now"}`;
                  }
                }
                return "now";
              })()}
            </p>
          </div>
        )}
      </div>

      <div className="space-y-2">
        <Label>Date → Timestamp</Label>
        <TextInput
          type="datetime-local"
          value={dateInput}
          onChange={(e) => setDateInput(e.target.value)}
          className="w-full"
        />
        {fromDate !== null && (
          <div className="flex items-center gap-3 rounded-lg border border-slate-200 p-3 text-sm dark:border-slate-700">
            <span>
              Unix seconds: <code className="font-bold">{fromDate}</code>
            </span>
            <CopyButton text={String(fromDate)} />
            <span>
              ms: <code>{fromDate * 1000}</code>
            </span>
            <CopyButton text={String(fromDate * 1000)} />
          </div>
        )}
      </div>
      <ErrorBox>{error}</ErrorBox>
    </div>
  );
}
