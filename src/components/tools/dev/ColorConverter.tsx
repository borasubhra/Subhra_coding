"use client";

import { useState } from "react";
import { CopyButton, ErrorBox, Label, TextInput } from "@/components/ui";

interface Rgb {
  r: number;
  g: number;
  b: number;
}

function parseColor(input: string): Rgb | null {
  const s = input.trim().toLowerCase();
  let m = s.match(/^#?([0-9a-f]{3})$/);
  if (m) {
    const [r, g, b] = m[1].split("").map((c) => parseInt(c + c, 16));
    return { r, g, b };
  }
  m = s.match(/^#?([0-9a-f]{6})$/);
  if (m) {
    return {
      r: parseInt(m[1].slice(0, 2), 16),
      g: parseInt(m[1].slice(2, 4), 16),
      b: parseInt(m[1].slice(4, 6), 16),
    };
  }
  m = s.match(/^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/);
  if (m) {
    const [r, g, b] = [Number(m[1]), Number(m[2]), Number(m[3])];
    if ([r, g, b].every((v) => v <= 255)) return { r, g, b };
  }
  m = s.match(/^hsla?\(\s*(\d+(?:\.\d+)?)\s*,\s*(\d+(?:\.\d+)?)%\s*,\s*(\d+(?:\.\d+)?)%/);
  if (m) {
    return hslToRgb(Number(m[1]), Number(m[2]) / 100, Number(m[3]) / 100);
  }
  return null;
}

function hslToRgb(h: number, s: number, l: number): Rgb {
  h = ((h % 360) + 360) % 360;
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = l - c / 2;
  let [r, g, b] = [0, 0, 0];
  if (h < 60) [r, g, b] = [c, x, 0];
  else if (h < 120) [r, g, b] = [x, c, 0];
  else if (h < 180) [r, g, b] = [0, c, x];
  else if (h < 240) [r, g, b] = [0, x, c];
  else if (h < 300) [r, g, b] = [x, 0, c];
  else [r, g, b] = [c, 0, x];
  return {
    r: Math.round((r + m) * 255),
    g: Math.round((g + m) * 255),
    b: Math.round((b + m) * 255),
  };
}

function rgbToHsl({ r, g, b }: Rgb): string {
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

export default function ColorConverter() {
  const [input, setInput] = useState("#6366f1");

  const rgb = parseColor(input);
  const hex = rgb
    ? `#${[rgb.r, rgb.g, rgb.b].map((v) => v.toString(16).padStart(2, "0")).join("")}`
    : "";
  const rgbStr = rgb ? `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})` : "";
  const hslStr = rgb ? rgbToHsl(rgb) : "";

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end gap-4">
        <div className="flex-1 space-y-1">
          <Label>Color (HEX, RGB or HSL)</Label>
          <TextInput
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="#6366f1 · rgb(99, 102, 241) · hsl(239, 84%, 67%)"
            className="w-full font-mono"
          />
        </div>
        <input
          type="color"
          value={/^#[0-9a-f]{6}$/i.test(hex) ? hex : "#000000"}
          onChange={(e) => setInput(e.target.value)}
          className="h-11 w-16 cursor-pointer rounded-lg border border-slate-300 dark:border-slate-700"
          aria-label="Color picker"
        />
      </div>
      {rgb ? (
        <div className="flex flex-wrap items-center gap-4">
          <div
            className="h-16 w-16 rounded-xl border border-slate-300 shadow-inner"
            style={{ backgroundColor: hex }}
          />
          <div className="space-y-2">
            {[hex, rgbStr, hslStr].map((v) => (
              <div key={v} className="flex items-center gap-2 font-mono text-sm">
                <span className="w-52">{v}</span>
                <CopyButton text={v} label="⧉" />
              </div>
            ))}
          </div>
        </div>
      ) : (
        input.trim() !== "" && <ErrorBox>Could not parse that color.</ErrorBox>
      )}
    </div>
  );
}
