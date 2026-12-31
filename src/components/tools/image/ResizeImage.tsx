"use client";

import { useState } from "react";
import { Button, ErrorBox, FileDrop, Label, TextInput } from "@/components/ui";
import { downloadBlob } from "@/lib/download";
import { canvasToBlob, drawToCanvas, loadImage } from "./shared";

export default function ResizeImage() {
  const [file, setFile] = useState<File | null>(null);
  const [orig, setOrig] = useState<{ w: number; h: number } | null>(null);
  const [w, setW] = useState(0);
  const [h, setH] = useState(0);
  const [lock, setLock] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const onFiles = async (files: File[]) => {
    const f = files[0];
    if (!f?.type.startsWith("image/")) return;
    setFile(f);
    setError("");
    const bmp = await loadImage(f);
    setOrig({ w: bmp.width, h: bmp.height });
    setW(bmp.width);
    setH(bmp.height);
  };

  const setWidth = (val: number) => {
    setW(val);
    if (lock && orig) setH(Math.round((val / orig.w) * orig.h));
  };
  const setHeight = (val: number) => {
    setH(val);
    if (lock && orig) setW(Math.round((val / orig.h) * orig.w));
  };

  const resize = async () => {
    if (!file || w < 1 || h < 1) return;
    setBusy(true);
    setError("");
    try {
      const bmp = await loadImage(file);
      const canvas = drawToCanvas(bmp, w, h);
      const type = file.type === "image/jpeg" ? "image/jpeg" : "image/png";
      const blob = await canvasToBlob(canvas, type, 0.92);
      const base = file.name.replace(/\.[^.]+$/, "");
      downloadBlob(blob, `${base}-${w}x${h}.${type === "image/jpeg" ? "jpg" : "png"}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      <FileDrop accept="image/*" onFiles={onFiles} />
      {file && orig && (
        <>
          <p className="text-sm text-slate-500">
            <strong>{file.name}</strong> — {orig.w}×{orig.h}px
          </p>
          <div className="flex flex-wrap items-end gap-4">
            <div className="space-y-1">
              <Label>Width (px)</Label>
              <TextInput
                type="number"
                min={1}
                value={w || ""}
                onChange={(e) => setWidth(Number(e.target.value))}
                className="w-28"
              />
            </div>
            <div className="space-y-1">
              <Label>Height (px)</Label>
              <TextInput
                type="number"
                min={1}
                value={h || ""}
                onChange={(e) => setHeight(Number(e.target.value))}
                className="w-28"
              />
            </div>
            <label className="flex items-center gap-2 pb-2 text-sm">
              <input type="checkbox" checked={lock} onChange={(e) => setLock(e.target.checked)} />
              Lock aspect ratio
            </label>
            <div className="flex gap-2 pb-0.5">
              {[25, 50, 75].map((pct) => (
                <Button
                  key={pct}
                  variant="secondary"
                  onClick={() => {
                    setW(Math.round((orig.w * pct) / 100));
                    setH(Math.round((orig.h * pct) / 100));
                  }}
                >
                  {pct}%
                </Button>
              ))}
            </div>
          </div>
          <ErrorBox>{error}</ErrorBox>
          <Button onClick={resize} disabled={busy || w < 1 || h < 1}>
            {busy ? "Resizing…" : `Resize to ${w}×${h} & download`}
          </Button>
        </>
      )}
    </div>
  );
}
