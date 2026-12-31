"use client";

import { useState } from "react";
import { Button, ErrorBox, FileDrop, Label } from "@/components/ui";
import { downloadBlob, formatBytes } from "@/lib/download";

type Target = "image/jpeg" | "image/png";

export default function HeicToJpg() {
  const [target, setTarget] = useState<Target>("image/jpeg");
  const [quality, setQuality] = useState(0.9);
  const [results, setResults] = useState<{ name: string; blob: Blob }[]>([]);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");

  const convert = async (files: File[]) => {
    const heics = files.filter((f) => /\.(heic|heif)$/i.test(f.name) || f.type.includes("hei"));
    if (heics.length === 0) {
      setError("Please drop .heic or .heif files (iPhone photos).");
      return;
    }
    setBusy(true);
    setError("");
    setResults([]);
    try {
      setStatus("Loading HEIC decoder (downloads once, then cached)…");
      const heic2any = (await import("heic2any")).default;
      const out: { name: string; blob: Blob }[] = [];
      for (let i = 0; i < heics.length; i++) {
        setStatus(`Converting ${i + 1} of ${heics.length}…`);
        const file = heics[i];
        const converted = await heic2any({
          blob: file,
          toType: target,
          quality: target === "image/jpeg" ? quality : undefined,
        });
        const blob = Array.isArray(converted) ? converted[0] : converted;
        const ext = target === "image/jpeg" ? "jpg" : "png";
        out.push({ name: file.name.replace(/\.(heic|heif)$/i, "") + "." + ext, blob });
      }
      setResults(out);
      setStatus("");
    } catch (e) {
      setError(
        e instanceof Error && e.message
          ? e.message
          : "Could not decode this file — is it a valid HEIC image?"
      );
      setStatus("");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end gap-6">
        <div className="space-y-1">
          <Label>Convert to</Label>
          <div className="flex gap-2">
            {(
              [
                ["image/jpeg", "JPG"],
                ["image/png", "PNG"],
              ] as [Target, string][]
            ).map(([val, label]) => (
              <Button
                key={val}
                variant={target === val ? "primary" : "secondary"}
                onClick={() => setTarget(val)}
              >
                {label}
              </Button>
            ))}
          </div>
        </div>
        {target === "image/jpeg" && (
          <div className="space-y-1">
            <Label>Quality: {Math.round(quality * 100)}%</Label>
            <input
              type="range"
              min={50}
              max={100}
              value={quality * 100}
              onChange={(e) => setQuality(Number(e.target.value) / 100)}
            />
          </div>
        )}
      </div>
      <FileDrop accept=".heic,.heif,image/heic,image/heif" multiple onFiles={convert} />
      {busy && <p className="text-sm text-slate-500">{status}</p>}
      <ErrorBox>{error}</ErrorBox>
      {results.length > 0 && (
        <ul className="space-y-2">
          {results.map((r, i) => (
            <li
              key={i}
              className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 px-3 py-2 text-sm dark:border-slate-700"
            >
              <span className="truncate">
                {r.name} <span className="text-slate-400">({formatBytes(r.blob.size)})</span>
              </span>
              <Button variant="secondary" onClick={() => downloadBlob(r.blob, r.name)}>
                Download
              </Button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
