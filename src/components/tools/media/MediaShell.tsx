"use client";

import { useState } from "react";
import { Button, ErrorBox, FileDrop, Progress } from "@/components/ui";
import { downloadBlob, formatBytes } from "@/lib/download";
import { transcode } from "@/lib/ffmpeg";

export interface MediaJob {
  /** output extension, e.g. "mp4" */
  ext: string;
  /** suffix appended to the original base name, e.g. "-compressed" */
  suffix?: string;
  args: string[];
  outType: string;
}

/**
 * Shared shell for ffmpeg-based tools: drop zone, status/progress, run button,
 * result row. The specific tool supplies options UI and the ffmpeg job.
 */
export function MediaShell({
  accept,
  hint,
  actionLabel,
  buildJob,
  children,
  file,
  setFile,
}: {
  accept: string;
  hint?: string;
  actionLabel: string;
  buildJob: () => MediaJob | string; // string = validation error
  children?: React.ReactNode;
  file: File | null;
  setFile: (f: File | null) => void;
}) {
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  const [progress, setProgress] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [result, setResult] = useState<{ blob: Blob; name: string } | null>(null);

  const run = async () => {
    if (!file) return;
    const job = buildJob();
    if (typeof job === "string") {
      setError(job);
      return;
    }
    setBusy(true);
    setError("");
    setResult(null);
    setProgress(null);
    try {
      const base = file.name.replace(/\.[^.]+$/, "") || "output";
      const blob = await transcode({
        file,
        outName: `out.${job.ext}`,
        args: job.args,
        outType: job.outType,
        onStatus: setStatus,
        onProgress: (r) => setProgress(r),
      });
      setResult({ blob, name: `${base}${job.suffix ?? ""}.${job.ext}` });
      setStatus("");
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
      setStatus("");
    } finally {
      setBusy(false);
      setProgress(null);
    }
  };

  return (
    <div className="space-y-4">
      <FileDrop
        accept={accept}
        onFiles={(f) => {
          setFile(f[0] ?? null);
          setResult(null);
          setError("");
        }}
        hint={hint ?? "Processed by your own device — never uploaded"}
      />
      {file && (
        <>
          <p className="text-sm text-slate-500">
            <strong>{file.name}</strong> — {formatBytes(file.size)}
          </p>
          {children}
          {busy && (
            <div className="space-y-2">
              <p className="text-sm text-slate-500">{status}</p>
              <Progress value={progress} />
            </div>
          )}
          <ErrorBox>{error}</ErrorBox>
          <Button onClick={run} disabled={busy}>
            {busy ? "Working…" : actionLabel}
          </Button>
          {result && (
            <div className="flex flex-wrap items-center gap-3 rounded-lg border border-slate-200 p-3 text-sm dark:border-slate-700">
              <span className="truncate">
                {result.name}{" "}
                <span className="text-slate-400">({formatBytes(result.blob.size)})</span>
              </span>
              <Button onClick={() => downloadBlob(result.blob, result.name)}>Download</Button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
