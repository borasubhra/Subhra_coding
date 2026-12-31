"use client";

import { useEffect, useRef, useState } from "react";
import { Button, ErrorBox, FileDrop } from "@/components/ui";
import { downloadBlob } from "@/lib/download";
import { canvasToBlob, loadImage } from "./shared";

export default function FlipRotateImage() {
  const [file, setFile] = useState<File | null>(null);
  const [bmp, setBmp] = useState<ImageBitmap | null>(null);
  const [rotation, setRotation] = useState(0); // 0/90/180/270
  const [flipH, setFlipH] = useState(false);
  const [flipV, setFlipV] = useState(false);
  const [error, setError] = useState("");
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const onFiles = async (files: File[]) => {
    const f = files[0];
    if (!f?.type.startsWith("image/")) return;
    setFile(f);
    setError("");
    setRotation(0);
    setFlipH(false);
    setFlipV(false);
    setBmp(await loadImage(f));
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !bmp) return;
    const rotated = rotation % 180 !== 0;
    canvas.width = rotated ? bmp.height : bmp.width;
    canvas.height = rotated ? bmp.width : bmp.height;
    const ctx = canvas.getContext("2d")!;
    ctx.save();
    ctx.translate(canvas.width / 2, canvas.height / 2);
    ctx.rotate((rotation * Math.PI) / 180);
    ctx.scale(flipH ? -1 : 1, flipV ? -1 : 1);
    ctx.drawImage(bmp, -bmp.width / 2, -bmp.height / 2);
    ctx.restore();
  }, [bmp, rotation, flipH, flipV]);

  const save = async () => {
    if (!canvasRef.current || !file) return;
    try {
      const type = file.type === "image/jpeg" ? "image/jpeg" : "image/png";
      const blob = await canvasToBlob(canvasRef.current, type, 0.92);
      const base = file.name.replace(/\.[^.]+$/, "");
      downloadBlob(blob, `${base}-edited.${type === "image/jpeg" ? "jpg" : "png"}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  };

  return (
    <div className="space-y-4">
      <FileDrop accept="image/*" onFiles={onFiles} />
      {bmp && (
        <>
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" onClick={() => setRotation((r) => (r + 90) % 360)}>
              ↻ Rotate 90°
            </Button>
            <Button variant="secondary" onClick={() => setRotation((r) => (r + 270) % 360)}>
              ↺ Rotate −90°
            </Button>
            <Button variant="secondary" onClick={() => setFlipH((v) => !v)}>
              ⇄ Flip horizontal
            </Button>
            <Button variant="secondary" onClick={() => setFlipV((v) => !v)}>
              ⇅ Flip vertical
            </Button>
          </div>
          <div className="overflow-auto rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-950">
            <canvas ref={canvasRef} className="mx-auto max-h-96 max-w-full object-contain" />
          </div>
          <ErrorBox>{error}</ErrorBox>
          <Button onClick={save}>Download result</Button>
        </>
      )}
    </div>
  );
}
