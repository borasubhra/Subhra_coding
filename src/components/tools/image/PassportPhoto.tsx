"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Button, ErrorBox, FileDrop, Label, Progress } from "@/components/ui";
import { downloadBlob } from "@/lib/download";

const SIZES = [
  { id: "in-35x45", label: "35 × 45 mm (India · UK · EU)", w: 413, h: 531, print: "35×45 mm" },
  { id: "us-2x2", label: "2 × 2 in (US)", w: 600, h: 600, print: "2×2 in" },
  { id: "sq-35", label: "35 × 35 mm", w: 413, h: 413, print: "35×35 mm" },
] as const;

const BGS = [
  { id: "original", label: "Original", color: "" },
  { id: "white", label: "White", color: "#ffffff" },
  { id: "blue", label: "Light blue", color: "#cfe4f7" },
  { id: "red", label: "Red", color: "#d73b3b" },
] as const;

const DISPLAY_H = 380;

export default function PassportPhoto() {
  const [file, setFile] = useState<File | null>(null);
  const [size, setSize] = useState<(typeof SIZES)[number]>(SIZES[0]);
  const [bg, setBg] = useState<(typeof BGS)[number]>(BGS[0]);
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  const [progress, setProgress] = useState<number | null>(null);
  const [error, setError] = useState("");

  const originalRef = useRef<ImageBitmap | null>(null);
  const cutoutRef = useRef<ImageBitmap | null>(null); // bg-removed person (transparent)
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const dragRef = useRef<{ x: number; y: number; ox: number; oy: number } | null>(null);

  const displayW = Math.round((size.w / size.h) * DISPLAY_H);

  const onFile = async (files: File[]) => {
    const f = files[0];
    if (!f) return;
    setError("");
    try {
      originalRef.current = await createImageBitmap(f);
      cutoutRef.current = null;
      setFile(f);
      setBg(BGS[0]);
      setZoom(1);
      setOffset({ x: 0, y: 0 });
    } catch {
      setError("Could not read that image.");
    }
  };

  const ensureCutout = async (): Promise<ImageBitmap | null> => {
    if (bg.id === "original") return null;
    if (cutoutRef.current) return cutoutRef.current;
    if (!file) return null;
    setBusy(true);
    setStatus("Removing background on your device (first run downloads the AI model)…");
    try {
      const { removeBackground } = await import("@imgly/background-removal");
      const blob = await removeBackground(file, {
        publicPath: location.origin + "/imgly-data/",
        model: "isnet_quint8",
        device: "cpu",
        progress: (_k: string, cur: number, total: number) => setProgress(total ? cur / total : null),
        output: { format: "image/png" },
      });
      cutoutRef.current = await createImageBitmap(blob);
      return cutoutRef.current;
    } finally {
      setBusy(false);
      setStatus("");
      setProgress(null);
    }
  };

  /** draw the framed photo onto a canvas of outW×outH */
  const paint = useCallback(
    (canvas: HTMLCanvasElement, outW: number, outH: number, cutout: ImageBitmap | null) => {
      const img = bg.id !== "original" && cutout ? cutout : originalRef.current;
      if (!img) return;
      canvas.width = outW;
      canvas.height = outH;
      const ctx = canvas.getContext("2d")!;
      ctx.fillStyle = bg.id === "original" ? "#ffffff" : bg.color;
      ctx.fillRect(0, 0, outW, outH);
      const cover = Math.max(outW / img.width, outH / img.height);
      const s = cover * zoom;
      const f = outW / displayW; // display px → out px
      const dw = img.width * s;
      const dh = img.height * s;
      ctx.drawImage(img, (outW - dw) / 2 + offset.x * f, (outH - dh) / 2 + offset.y * f, dw, dh);
    },
    [bg, zoom, offset, displayW]
  );

  // live preview
  useEffect(() => {
    const c = canvasRef.current;
    if (!c || !originalRef.current) return;
    paint(c, displayW, DISPLAY_H, cutoutRef.current);
  }, [paint, displayW, file, bg]);

  const pickBg = async (b: (typeof BGS)[number]) => {
    setError("");
    setBg(b);
    if (b.id !== "original" && !cutoutRef.current) {
      try {
        await ensureCutout();
      } catch (e) {
        setError(e instanceof Error ? e.message : String(e));
        setBg(BGS[0]);
        return;
      }
    }
    // repaint happens via effect
  };

  const downloadSingle = () => {
    const c = document.createElement("canvas");
    paint(c, size.w, size.h, cutoutRef.current);
    c.toBlob((b) => b && downloadBlob(b, `passport-photo-${size.print.replace(/[^\w]+/g, "")}.jpg`), "image/jpeg", 0.92);
  };

  const downloadSheet = () => {
    // 4×6 inch sheet at 300 DPI, landscape: 1800×1200
    const sheetW = 1800, sheetH = 1200, gap = 24;
    const cols = Math.floor((sheetW - gap) / (size.w + gap));
    const rows = Math.floor((sheetH - gap) / (size.h + gap));
    const photo = document.createElement("canvas");
    paint(photo, size.w, size.h, cutoutRef.current);
    const sheet = document.createElement("canvas");
    sheet.width = sheetW;
    sheet.height = sheetH;
    const ctx = sheet.getContext("2d")!;
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, sheetW, sheetH);
    const totalW = cols * size.w + (cols - 1) * gap;
    const totalH = rows * size.h + (rows - 1) * gap;
    const x0 = (sheetW - totalW) / 2;
    const y0 = (sheetH - totalH) / 2;
    ctx.strokeStyle = "#cccccc";
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const x = x0 + c * (size.w + gap);
        const y = y0 + r * (size.h + gap);
        ctx.drawImage(photo, x, y);
        ctx.strokeRect(x - 0.5, y - 0.5, size.w + 1, size.h + 1);
      }
    }
    sheet.toBlob((b) => b && downloadBlob(b, `passport-sheet-4x6-${cols * rows}photos.jpg`), "image/jpeg", 0.92);
  };

  if (!file) {
    return (
      <div className="space-y-4">
        <FileDrop accept="image/*" onFiles={onFile} hint="Your photo is processed on your device — it never leaves your browser" />
        <ErrorBox>{error}</ErrorBox>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-4">
        <div className="space-y-1">
          <Label>Size</Label>
          <div className="flex flex-wrap gap-1.5">
            {SIZES.map((s) => (
              <Button key={s.id} variant={size.id === s.id ? "primary" : "secondary"} onClick={() => setSize(s)}>
                {s.label}
              </Button>
            ))}
          </div>
        </div>
        <div className="space-y-1">
          <Label>Background</Label>
          <div className="flex flex-wrap gap-1.5">
            {BGS.map((b) => (
              <Button key={b.id} variant={bg.id === b.id ? "primary" : "secondary"} onClick={() => void pickBg(b)} disabled={busy}>
                {b.label}
              </Button>
            ))}
          </div>
        </div>
      </div>

      {busy && (
        <div className="space-y-2">
          <p className="text-sm text-slate-500">{status}</p>
          <Progress value={progress} />
        </div>
      )}
      <ErrorBox>{error}</ErrorBox>

      <div className="flex flex-wrap items-start gap-6">
        <div>
          <canvas
            ref={canvasRef}
            className="cursor-move rounded-lg border-2 border-slate-300 shadow dark:border-slate-600"
            style={{ width: displayW, height: DISPLAY_H, touchAction: "none" }}
            onPointerDown={(e) => {
              dragRef.current = { x: e.clientX, y: e.clientY, ox: offset.x, oy: offset.y };
              (e.target as HTMLElement).setPointerCapture(e.pointerId);
            }}
            onPointerMove={(e) => {
              const d = dragRef.current;
              if (d) setOffset({ x: d.ox + (e.clientX - d.x), y: d.oy + (e.clientY - d.y) });
            }}
            onPointerUp={() => (dragRef.current = null)}
          />
          <p className="mt-1 text-center text-xs text-slate-400">Drag to position</p>
        </div>
        <div className="min-w-56 flex-1 space-y-4">
          <div className="space-y-1">
            <Label>Zoom</Label>
            <input type="range" min={1} max={3} step={0.01} value={zoom} onChange={(e) => setZoom(Number(e.target.value))} className="w-full max-w-64" />
          </div>
          <p className="text-sm text-slate-500">
            Position the face so head and top of shoulders fill the frame. Output is print-ready at
            300 DPI ({size.print}).
          </p>
          <div className="flex flex-wrap gap-2">
            <Button onClick={downloadSingle} disabled={busy}>Download photo</Button>
            <Button variant="secondary" onClick={downloadSheet} disabled={busy}>
              Download 4×6 print sheet
            </Button>
            <Button variant="ghost" onClick={() => { setFile(null); originalRef.current = null; cutoutRef.current = null; }}>
              ← Different photo
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
