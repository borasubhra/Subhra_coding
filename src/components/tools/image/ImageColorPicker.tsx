"use client";

import { useRef, useState } from "react";
import { CopyButton, FileDrop } from "@/components/ui";
import { loadImage } from "./shared";

interface Picked {
  hex: string;
  rgb: string;
  hsl: string;
}

function toHsl(r: number, g: number, b: number): string {
  const rn = r / 255,
    gn = g / 255,
    bn = b / 255;
  const max = Math.max(rn, gn, bn),
    min = Math.min(rn, gn, bn);
  let h = 0,
    s = 0;
  const l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case rn:
        h = (gn - bn) / d + (gn < bn ? 6 : 0);
        break;
      case gn:
        h = (bn - rn) / d + 2;
        break;
      default:
        h = (rn - gn) / d + 4;
    }
    h /= 6;
  }
  return `hsl(${Math.round(h * 360)}, ${Math.round(s * 100)}%, ${Math.round(l * 100)}%)`;
}

export default function ImageColorPicker() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [loaded, setLoaded] = useState(false);
  const [current, setCurrent] = useState<Picked | null>(null);
  const [history, setHistory] = useState<Picked[]>([]);

  const onFiles = async (files: File[]) => {
    const f = files[0];
    if (!f?.type.startsWith("image/")) return;
    const bmp = await loadImage(f);
    const canvas = canvasRef.current!;
    const maxW = 900;
    const scale = Math.min(1, maxW / bmp.width);
    canvas.width = Math.round(bmp.width * scale);
    canvas.height = Math.round(bmp.height * scale);
    canvas.getContext("2d", { willReadFrequently: true })!.drawImage(
      bmp, 0, 0, canvas.width, canvas.height
    );
    setLoaded(true);
    setCurrent(null);
    setHistory([]);
  };

  const pick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    const x = Math.round(((e.clientX - rect.left) / rect.width) * canvas.width);
    const y = Math.round(((e.clientY - rect.top) / rect.height) * canvas.height);
    const [r, g, b] = canvas
      .getContext("2d", { willReadFrequently: true })!
      .getImageData(x, y, 1, 1).data;
    const picked: Picked = {
      hex: `#${[r, g, b].map((v) => v.toString(16).padStart(2, "0")).join("")}`,
      rgb: `rgb(${r}, ${g}, ${b})`,
      hsl: toHsl(r, g, b),
    };
    setCurrent(picked);
    setHistory((prev) => [picked, ...prev.filter((p) => p.hex !== picked.hex)].slice(0, 8));
  };

  return (
    <div className="space-y-4">
      <FileDrop accept="image/*" onFiles={onFiles} />
      {loaded && (
        <div className="overflow-auto rounded-xl border border-slate-200 dark:border-slate-700">
          <canvas
            ref={canvasRef}
            onClick={pick}
            className="max-w-full cursor-crosshair"
            title="Click to pick a color"
          />
        </div>
      )}
      {current && (
        <div className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 p-4 dark:border-slate-700">
          <div
            className="h-12 w-12 rounded-lg border border-slate-300"
            style={{ backgroundColor: current.hex }}
          />
          {([current.hex, current.rgb, current.hsl] as string[]).map((v) => (
            <span key={v} className="flex items-center gap-1 font-mono text-sm">
              {v} <CopyButton text={v} label="⧉" />
            </span>
          ))}
        </div>
      )}
      {history.length > 1 && (
        <div className="flex flex-wrap gap-2">
          {history.map((p) => (
            <button
              key={p.hex}
              onClick={() => setCurrent(p)}
              className="h-8 w-8 cursor-pointer rounded-md border border-slate-300"
              style={{ backgroundColor: p.hex }}
              title={p.hex}
            />
          ))}
        </div>
      )}
    </div>
  );
}
