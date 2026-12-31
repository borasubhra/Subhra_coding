"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Button, ErrorBox } from "@/components/ui";
import { downloadBlob, formatBytes } from "@/lib/download";

type Phase = "idle" | "recording" | "paused" | "done";

export default function VoiceRecorder() {
  const [phase, setPhase] = useState<Phase>("idle");
  const [elapsed, setElapsed] = useState(0);
  const [level, setLevel] = useState(0);
  const [error, setError] = useState("");
  const [result, setResult] = useState<{ blob: Blob; url: string } | null>(null);

  const recRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const streamRef = useRef<MediaStream | null>(null);
  const ctxRef = useRef<AudioContext | null>(null);
  const rafRef = useRef(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const cleanup = () => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    ctxRef.current?.close().catch(() => {});
    ctxRef.current = null;
    cancelAnimationFrame(rafRef.current);
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = null;
    setLevel(0);
  };
  useEffect(() => () => { cleanup(); if (result) URL.revokeObjectURL(result.url); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const start = async () => {
    setError("");
    setResult(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true },
      });
      streamRef.current = stream;

      // live level meter
      const ctx = new AudioContext();
      ctxRef.current = ctx;
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 512;
      ctx.createMediaStreamSource(stream).connect(analyser);
      const buf = new Uint8Array(analyser.frequencyBinCount);
      const tick = () => {
        analyser.getByteTimeDomainData(buf);
        let max = 0;
        for (const v of buf) max = Math.max(max, Math.abs(v - 128));
        setLevel(max / 128);
        rafRef.current = requestAnimationFrame(tick);
      };
      tick();

      const mime = MediaRecorder.isTypeSupported("audio/webm;codecs=opus") ? "audio/webm;codecs=opus" : "";
      const rec = new MediaRecorder(stream, mime ? { mimeType: mime } : undefined);
      recRef.current = rec;
      chunksRef.current = [];
      rec.ondataavailable = (e) => e.data.size > 0 && chunksRef.current.push(e.data);
      rec.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: mime || "audio/webm" });
        setResult({ blob, url: URL.createObjectURL(blob) });
        setPhase("done");
        cleanup();
      };
      rec.start(1000);
      setElapsed(0);
      timerRef.current = setInterval(() => setElapsed((s) => s + 1), 1000);
      setPhase("recording");
    } catch (e) {
      cleanup();
      const msg = e instanceof Error ? e.message : String(e);
      setError(/denied|NotAllowed/i.test(msg) ? "Microphone access was blocked — allow it in the address bar and try again." : msg);
    }
  };

  const mmss = `${String(Math.floor(elapsed / 60)).padStart(2, "0")}:${String(elapsed % 60).padStart(2, "0")}`;

  return (
    <div className="space-y-5">
      {phase === "idle" && (
        <>
          <Button onClick={start}>🎙️ Start recording</Button>
          <p className="text-xs text-slate-400">
            Recorded by your browser, on your device — audio is never uploaded or streamed anywhere.
          </p>
        </>
      )}

      {(phase === "recording" || phase === "paused") && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-4">
            <span className="flex items-center gap-2 rounded-full bg-red-100 px-4 py-2 text-sm font-semibold text-red-700 dark:bg-red-950 dark:text-red-300">
              <span className={`inline-block h-2.5 w-2.5 rounded-full bg-red-600 ${phase === "recording" ? "animate-pulse" : ""}`} />
              {phase === "paused" ? "Paused" : "Recording"} {mmss}
            </span>
            {phase === "recording" ? (
              <Button variant="secondary" onClick={() => { recRef.current?.pause(); setPhase("paused"); if (timerRef.current) clearInterval(timerRef.current); }}>
                ⏸ Pause
              </Button>
            ) : (
              <Button variant="secondary" onClick={() => { recRef.current?.resume(); setPhase("recording"); timerRef.current = setInterval(() => setElapsed((s) => s + 1), 1000); }}>
                ▶ Resume
              </Button>
            )}
            <Button onClick={() => recRef.current?.state !== "inactive" && recRef.current?.stop()}>⏹ Stop</Button>
          </div>
          <div className="h-2 w-full max-w-md overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
            <div className="h-full rounded-full bg-emerald-500 transition-[width] duration-75" style={{ width: `${Math.min(100, level * 130)}%` }} />
          </div>
        </div>
      )}

      {phase === "done" && result && (
        <div className="space-y-3">
          {/* eslint-disable-next-line jsx-a11y/media-has-caption */}
          <audio src={result.url} controls className="w-full max-w-md" />
          <div className="flex flex-wrap items-center gap-3">
            <Button onClick={() => downloadBlob(result.blob, `voice-recording-${Date.now()}.webm`)}>
              Download ({formatBytes(result.blob.size)})
            </Button>
            <Button variant="secondary" onClick={() => { URL.revokeObjectURL(result.url); setResult(null); setPhase("idle"); }}>
              Record again
            </Button>
          </div>
          <p className="text-xs text-slate-400">
            Saved as WebM (Opus). Need MP3 or WAV? Run it through the{" "}
            <Link href="/tools/audio-converter/" className="text-indigo-500 hover:underline">Audio Converter</Link> — also on-device.
          </p>
        </div>
      )}

      <ErrorBox>{error}</ErrorBox>
    </div>
  );
}
