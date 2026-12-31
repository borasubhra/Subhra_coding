"use client";

import { useEffect, useRef, useState } from "react";
import { Button, CopyButton, ErrorBox, FileDrop } from "@/components/ui";

export default function QrScanner() {
  const [results, setResults] = useState<string[]>([]);
  const [error, setError] = useState("");
  const [scanning, setScanning] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef(0);

  const stopCamera = () => {
    cancelAnimationFrame(rafRef.current);
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setScanning(false);
  };
  useEffect(() => stopCamera, []);

  const addResult = (text: string) =>
    setResults((prev) => (prev.includes(text) ? prev : [text, ...prev]));

  const scanImage = async (files: File[]) => {
    const file = files[0];
    if (!file) return;
    setError("");
    try {
      const jsQR = (await import("jsqr")).default;
      const bmp = await createImageBitmap(file);
      // try a few scales: tiny and huge photos both benefit
      for (const target of [Math.min(1200, bmp.width), 800, 400]) {
        const scale = target / bmp.width;
        const w = Math.round(bmp.width * scale);
        const h = Math.round(bmp.height * scale);
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
        ctx.drawImage(bmp, 0, 0, w, h);
        const code = jsQR(ctx.getImageData(0, 0, w, h).data, w, h);
        if (code?.data) {
          addResult(code.data);
          return;
        }
      }
      setError("No QR code found in that image — try a sharper or closer photo.");
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  };

  const startCamera = async () => {
    setError("");
    try {
      const jsQR = (await import("jsqr")).default;
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
      });
      streamRef.current = stream;
      setScanning(true);
      const video = videoRef.current!;
      video.srcObject = stream;
      await video.play();
      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
      const tick = () => {
        if (!streamRef.current) return;
        if (video.readyState >= 2 && video.videoWidth) {
          canvas.width = video.videoWidth;
          canvas.height = video.videoHeight;
          ctx.drawImage(video, 0, 0);
          const code = jsQR(ctx.getImageData(0, 0, canvas.width, canvas.height).data, canvas.width, canvas.height);
          if (code?.data) addResult(code.data);
        }
        rafRef.current = requestAnimationFrame(tick);
      };
      tick();
    } catch (e) {
      stopCamera();
      const msg = e instanceof Error ? e.message : String(e);
      setError(/denied|NotAllowed|NotFound/i.test(msg) ? "Camera unavailable or blocked — you can still scan by uploading a photo of the code." : msg);
    }
  };

  return (
    <div className="space-y-4">
      <FileDrop accept="image/*" onFiles={scanImage} hint="Upload a photo or screenshot containing a QR code — decoded on your device" />
      <div className="flex items-center gap-3">
        {!scanning ? (
          <Button variant="secondary" onClick={startCamera}>📷 Scan with camera</Button>
        ) : (
          <Button variant="secondary" onClick={stopCamera}>Stop camera</Button>
        )}
      </div>
      <video ref={videoRef} className={scanning ? "w-full max-w-md rounded-lg border border-slate-300 dark:border-slate-700" : "hidden"} muted playsInline />
      <ErrorBox>{error}</ErrorBox>
      {results.length > 0 && (
        <div className="space-y-2">
          {results.map((r, i) => (
            <div key={i} className="flex flex-wrap items-center gap-3 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm dark:border-emerald-900 dark:bg-emerald-950">
              <code className="max-w-full flex-1 break-all">{r}</code>
              <CopyButton text={r} />
              {/^https?:\/\//i.test(r) && (
                <a href={r} target="_blank" rel="noopener noreferrer" className="text-indigo-600 hover:underline">
                  Open link ↗
                </a>
              )}
            </div>
          ))}
        </div>
      )}
      <p className="text-xs text-slate-400">
        Works with QR codes in photos, screenshots and live camera view. Decoding runs entirely in
        your browser.
      </p>
    </div>
  );
}
