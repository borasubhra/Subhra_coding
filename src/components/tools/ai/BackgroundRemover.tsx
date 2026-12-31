"use client";

import { useState } from "react";
import { Button, ErrorBox, FileDrop, Progress } from "@/components/ui";
import { downloadBlob } from "@/lib/download";

const CHECKER =
  "linear-gradient(45deg, #e2e8f0 25%, transparent 25%, transparent 75%, #e2e8f0 75%), linear-gradient(45deg, #e2e8f0 25%, transparent 25%, transparent 75%, #e2e8f0 75%)";

export default function BackgroundRemover() {
  const [beforeUrl, setBeforeUrl] = useState("");
  const [afterUrl, setAfterUrl] = useState("");
  const [result, setResult] = useState<Blob | null>(null);
  const [fileName, setFileName] = useState("");
  const [status, setStatus] = useState("");
  const [progress, setProgress] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const run = async (files: File[]) => {
    const file = files[0];
    if (!file?.type.startsWith("image/")) return;
    setBusy(true);
    setError("");
    setResult(null);
    setAfterUrl("");
    setFileName(file.name);
    setBeforeUrl(URL.createObjectURL(file));
    setStatus("Loading AI model (first run downloads ~45 MB, then cached)…");
    setProgress(0);
    try {
      const { removeBackground } = await import("@imgly/background-removal");
      const blob = await removeBackground(file, {
        publicPath: `${location.origin}/imgly-data/`,
        model: "isnet_quint8",
        device: "cpu",
        progress: (key: string, current: number, total: number) => {
          if (key.startsWith("fetch")) {
            setStatus("Loading AI model (first run downloads ~45 MB, then cached)…");
          } else {
            setStatus("Removing background on your device…");
          }
          setProgress(total > 0 ? current / total : null);
        },
        output: { format: "image/png" },
      });
      setResult(blob);
      setAfterUrl(URL.createObjectURL(blob));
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
        accept="image/*"
        onFiles={run}
        hint="The AI runs in your browser — your photo is never uploaded"
      />
      {busy && (
        <div className="space-y-2">
          <p className="text-sm text-slate-500">{status}</p>
          <Progress value={progress} />
        </div>
      )}
      <ErrorBox>{error}</ErrorBox>
      {beforeUrl && (afterUrl || busy) && (
        <div className="grid gap-4 sm:grid-cols-2">
          <figure>
            <figcaption className="mb-1 text-sm font-semibold">Before</figcaption>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={beforeUrl} alt="Original" className="max-h-80 w-full rounded-xl border border-slate-200 object-contain dark:border-slate-700" />
          </figure>
          <figure>
            <figcaption className="mb-1 text-sm font-semibold">After</figcaption>
            <div
              className="rounded-xl border border-slate-200 dark:border-slate-700"
              style={{
                backgroundImage: CHECKER,
                backgroundSize: "20px 20px",
                backgroundPosition: "0 0, 10px 10px",
              }}
            >
              {afterUrl ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img src={afterUrl} alt="Background removed" className="max-h-80 w-full object-contain" />
              ) : (
                <div className="flex h-40 items-center justify-center text-sm text-slate-400">
                  Working…
                </div>
              )}
            </div>
          </figure>
        </div>
      )}
      {result && (
        <Button
          onClick={() =>
            downloadBlob(result, fileName.replace(/\.[^.]+$/, "") + "-no-bg.png")
          }
        >
          Download transparent PNG
        </Button>
      )}
    </div>
  );
}
