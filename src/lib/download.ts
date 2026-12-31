import { celebrate } from "./celebrate";

export function downloadBlob(
  data: Blob | ArrayBuffer | Uint8Array | string,
  filename: string,
  type?: string
) {
  let blob: Blob;
  if (data instanceof Blob) {
    blob = data;
  } else if (data instanceof Uint8Array) {
    // Copy into a fresh ArrayBuffer so TS/Blob accept it regardless of backing buffer type
    const copy = new Uint8Array(data);
    blob = new Blob([copy.buffer], { type });
  } else {
    blob = new Blob([data], { type });
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
  celebrate();
}

export function formatBytes(bytes: number): string {
  if (bytes === 0) return "0 B";
  const k = 1024;
  const units = ["B", "KB", "MB", "GB"];
  const i = Math.min(Math.floor(Math.log(bytes) / Math.log(k)), units.length - 1);
  return `${(bytes / Math.pow(k, i)).toFixed(i === 0 ? 0 : 1)} ${units[i]}`;
}

/** Parse "1-3, 5, 8-10" into an array of ranges (1-based, inclusive). */
export function parsePageRanges(input: string, maxPage: number): [number, number][] {
  const ranges: [number, number][] = [];
  for (const part of input.split(",").map((s) => s.trim()).filter(Boolean)) {
    const m = part.match(/^(\d+)\s*-\s*(\d+)$/);
    if (m) {
      const a = Math.max(1, parseInt(m[1], 10));
      const b = Math.min(maxPage, parseInt(m[2], 10));
      if (a <= b) ranges.push([a, b]);
    } else if (/^\d+$/.test(part)) {
      const p = parseInt(part, 10);
      if (p >= 1 && p <= maxPage) ranges.push([p, p]);
    }
  }
  return ranges;
}
