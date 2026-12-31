"use client";

import { useState } from "react";
import JSZip from "jszip";
import { Button, ErrorBox, FileDrop } from "@/components/ui";
import { downloadBlob } from "@/lib/download";
import { canvasToBlob, loadImage } from "./shared";

const PNG_SIZES = [16, 32, 48, 180, 192, 512];
const ICO_SIZES = [16, 32, 48];

/** Build a .ico file from PNG byte arrays (modern PNG-in-ICO format). */
function buildIco(entries: { size: number; bytes: Uint8Array }[]): Uint8Array {
  const headerSize = 6 + entries.length * 16;
  const total = headerSize + entries.reduce((s, e) => s + e.bytes.length, 0);
  const out = new Uint8Array(total);
  const view = new DataView(out.buffer);
  view.setUint16(0, 0, true); // reserved
  view.setUint16(2, 1, true); // type: icon
  view.setUint16(4, entries.length, true);
  let offset = headerSize;
  entries.forEach((e, i) => {
    const base = 6 + i * 16;
    out[base] = e.size === 256 ? 0 : e.size; // width
    out[base + 1] = e.size === 256 ? 0 : e.size; // height
    out[base + 2] = 0; // palette
    out[base + 3] = 0; // reserved
    view.setUint16(base + 4, 1, true); // planes
    view.setUint16(base + 6, 32, true); // bpp
    view.setUint32(base + 8, e.bytes.length, true);
    view.setUint32(base + 12, offset, true);
    out.set(e.bytes, offset);
    offset += e.bytes.length;
  });
  return out;
}

const SNIPPET = `<link rel="icon" href="/favicon.ico" sizes="48x48">
<link rel="icon" href="/favicon-32.png" type="image/png" sizes="32x32">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="icon" href="/icon-192.png" type="image/png" sizes="192x192">`;

export default function FaviconGenerator() {
  const [previews, setPreviews] = useState<{ size: number; url: string }[]>([]);
  const [zipBlob, setZipBlob] = useState<Blob | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const generate = async (files: File[]) => {
    const file = files[0];
    if (!file?.type.startsWith("image/")) return;
    setBusy(true);
    setError("");
    setPreviews([]);
    setZipBlob(null);
    try {
      const bmp = await loadImage(file);
      const side = Math.min(bmp.width, bmp.height);
      const sx = (bmp.width - side) / 2;
      const sy = (bmp.height - side) / 2;

      const pngs = new Map<number, Blob>();
      for (const size of PNG_SIZES) {
        const canvas = document.createElement("canvas");
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext("2d")!;
        ctx.imageSmoothingQuality = "high";
        ctx.drawImage(bmp, sx, sy, side, side, 0, 0, size, size);
        pngs.set(size, await canvasToBlob(canvas, "image/png"));
      }

      const icoEntries = await Promise.all(
        ICO_SIZES.map(async (size) => ({
          size,
          bytes: new Uint8Array(await pngs.get(size)!.arrayBuffer()),
        }))
      );
      const ico = buildIco(icoEntries);

      const zip = new JSZip();
      zip.file("favicon.ico", ico);
      zip.file("favicon-16.png", pngs.get(16)!);
      zip.file("favicon-32.png", pngs.get(32)!);
      zip.file("favicon-48.png", pngs.get(48)!);
      zip.file("apple-touch-icon.png", pngs.get(180)!);
      zip.file("icon-192.png", pngs.get(192)!);
      zip.file("icon-512.png", pngs.get(512)!);
      zip.file("snippet.html", SNIPPET);
      setZipBlob(await zip.generateAsync({ type: "blob" }));

      setPreviews(
        [16, 32, 48, 180].map((size) => ({
          size,
          url: URL.createObjectURL(pngs.get(size)!),
        }))
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      <FileDrop accept="image/*" onFiles={generate} hint="Best results with a square image, 512×512 or larger" />
      {busy && <p className="text-sm text-slate-500">Generating…</p>}
      <ErrorBox>{error}</ErrorBox>
      {previews.length > 0 && (
        <div className="flex flex-wrap items-end gap-6 rounded-xl border border-slate-200 p-4 dark:border-slate-700">
          {previews.map((p) => (
            <figure key={p.size} className="text-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p.url} alt={`${p.size}px favicon`} width={p.size} height={p.size} className="mx-auto" />
              <figcaption className="mt-1 text-xs text-slate-400">{p.size}px</figcaption>
            </figure>
          ))}
        </div>
      )}
      {zipBlob && (
        <Button onClick={() => downloadBlob(zipBlob, "favicons.zip")}>
          Download favicon set (ZIP)
        </Button>
      )}
    </div>
  );
}
