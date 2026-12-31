export async function loadImage(file: File): Promise<ImageBitmap> {
  return createImageBitmap(file);
}

export function canvasToBlob(
  canvas: HTMLCanvasElement,
  type: string,
  quality?: number
): Promise<Blob> {
  return new Promise((res, rej) =>
    canvas.toBlob((b) => (b ? res(b) : rej(new Error("Could not encode image"))), type, quality)
  );
}

export function drawToCanvas(
  bmp: ImageBitmap,
  width = bmp.width,
  height = bmp.height
): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d")!;
  ctx.drawImage(bmp, 0, 0, width, height);
  return canvas;
}

export const EXT: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
};

export function renameExt(name: string, type: string): string {
  const base = name.replace(/\.[^.]+$/, "");
  return `${base}.${EXT[type] ?? "img"}`;
}
