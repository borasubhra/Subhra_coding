"use client";

import { useEffect, useRef, useState } from "react";
import { Button, ErrorBox } from "@/components/ui";
import { downloadBlob } from "@/lib/download";

type Shot = { id: number; dataUrl: string };

const A4 = { w: 595.28, h: 841.89 };

export default function ScanToPdf() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [cameraOn, setCameraOn] = useState(false);
  const [shots, setShots] = useState<Shot[]>([]);
  const [enhance, setEnhance] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const nextId = useRef(1);

  useEffect(() => {
    return () => streamRef.current?.getTracks().forEach((t) => t.stop());
  }, []);

  const startCamera = async () => {
    setError("");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment", width: { ideal: 2560 }, height: { ideal: 1440 } },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setCameraOn(true);
    } catch {
      setError("Camera not available or permission denied — you can still add photos from your gallery below.");
    }
  };

  const stopCamera = () => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setCameraOn(false);
  };

  const processToDataUrl = (source: CanvasImageSource, w: number, h: number): string => {
    const canvas = document.createElement("canvas");
    const maxSide = 2200;
    const scale = Math.min(1, maxSide / Math.max(w, h));
    canvas.width = Math.round(w * scale);
    canvas.height = Math.round(h * scale);
    const ctx = canvas.getContext("2d")!;
    if (enhance) ctx.filter = "grayscale(1) contrast(1.35) brightness(1.08)";
    ctx.drawImage(source, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL("image/jpeg", 0.85);
  };

  const capture = () => {
    const v = videoRef.current;
    if (!v || !v.videoWidth) return;
    const dataUrl = processToDataUrl(v, v.videoWidth, v.videoHeight);
    setShots((s) => [...s, { id: nextId.current++, dataUrl }]);
  };

  const addFiles = async (files: FileList | null) => {
    if (!files) return;
    setError("");
    for (const f of Array.from(files)) {
      try {
        const bmp = await createImageBitmap(f);
        const dataUrl = processToDataUrl(bmp, bmp.width, bmp.height);
        bmp.close();
        setShots((s) => [...s, { id: nextId.current++, dataUrl }]);
      } catch {
        setError(`Could not read ${f.name}.`);
      }
    }
  };

  const move = (id: number, dir: -1 | 1) =>
    setShots((s) => {
      const i = s.findIndex((x) => x.id === id);
      const j = i + dir;
      if (i < 0 || j < 0 || j >= s.length) return s;
      const copy = [...s];
      [copy[i], copy[j]] = [copy[j], copy[i]];
      return copy;
    });

  const exportPdf = async () => {
    if (shots.length === 0) return;
    setBusy(true);
    setError("");
    try {
      const { PDFDocument } = await import("pdf-lib");
      const doc = await PDFDocument.create();
      for (const shot of shots) {
        const bytes = Uint8Array.from(atob(shot.dataUrl.split(",")[1]), (c) => c.charCodeAt(0));
        const img = await doc.embedJpg(bytes);
        const page = doc.addPage([A4.w, A4.h]);
        const margin = 24;
        const scale = Math.min((A4.w - margin * 2) / img.width, (A4.h - margin * 2) / img.height);
        const w = img.width * scale;
        const h = img.height * scale;
        page.drawImage(img, { x: (A4.w - w) / 2, y: (A4.h - h) / 2, width: w, height: h });
      }
      downloadBlob(await doc.save(), "scan.pdf", "application/pdf");
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-3">
        {!cameraOn ? (
          <Button onClick={startCamera}>📷 Open camera</Button>
        ) : (
          <>
            <Button onClick={capture}>📸 Capture page</Button>
            <Button variant="ghost" onClick={stopCamera}>Stop camera</Button>
          </>
        )}
        <label className="cursor-pointer rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold hover:bg-slate-50 dark:border-slate-600 dark:hover:bg-slate-800">
          🖼️ Add photos
          <input
            type="file"
            accept="image/*"
            multiple
            className="hidden"
            onChange={(e) => { addFiles(e.target.files); e.target.value = ""; }}
            aria-label="Add photos from gallery"
          />
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={enhance} onChange={(e) => setEnhance(e.target.checked)} />
          Document mode (B&amp;W, sharper text)
        </label>
      </div>
      {error && <ErrorBox>{error}</ErrorBox>}

      <video
        ref={videoRef}
        playsInline
        muted
        className={`w-full max-w-xl rounded-xl border border-slate-200 dark:border-slate-700 ${cameraOn ? "" : "hidden"}`}
      />

      {shots.length > 0 && (
        <>
          <div className="flex flex-wrap gap-3">
            {shots.map((s, i) => (
              <div key={s.id} className="w-28">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={s.dataUrl} alt={`Page ${i + 1}`} className="h-36 w-28 rounded-lg border border-slate-200 object-cover dark:border-slate-700" />
                <div className="mt-1 flex items-center justify-between text-xs">
                  <button aria-label={`Move page ${i + 1} earlier`} onClick={() => move(s.id, -1)} className="px-1 text-slate-500 hover:text-indigo-600">←</button>
                  <span className="text-slate-400">p.{i + 1}</span>
                  <button aria-label={`Move page ${i + 1} later`} onClick={() => move(s.id, 1)} className="px-1 text-slate-500 hover:text-indigo-600">→</button>
                  <button aria-label={`Remove page ${i + 1}`} onClick={() => setShots((x) => x.filter((y) => y.id !== s.id))} className="px-1 text-rose-500">✕</button>
                </div>
              </div>
            ))}
          </div>
          <Button onClick={exportPdf} disabled={busy}>
            {busy ? "Building PDF…" : `⬇️ Download PDF (${shots.length} page${shots.length === 1 ? "" : "s"})`}
          </Button>
        </>
      )}
      <p className="text-xs text-slate-400">
        Photos are processed and assembled on your device — nothing is uploaded. Pages are fitted onto A4.
      </p>
    </div>
  );
}
