"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Button, ErrorBox } from "@/components/ui";
import { downloadBlob, formatBytes } from "@/lib/download";

type Phase = "idle" | "recording" | "done";

function pickMime(): string {
  const candidates = [
    "video/webm;codecs=vp9,opus",
    "video/webm;codecs=vp8,opus",
    "video/webm",
  ];
  for (const m of candidates) {
    if (typeof MediaRecorder !== "undefined" && MediaRecorder.isTypeSupported(m)) return m;
  }
  return "";
}

export default function ScreenRecorder() {
  const [phase, setPhase] = useState<Phase>("idle");
  const [withMic, setWithMic] = useState(false);
  const [withSystemAudio, setWithSystemAudio] = useState(true);
  const [elapsed, setElapsed] = useState(0);
  const [error, setError] = useState("");
  const [result, setResult] = useState<{ blob: Blob; url: string } | null>(null);

  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const streamsRef = useRef<MediaStream[]>([]);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const cleanup = () => {
    streamsRef.current.forEach((s) => s.getTracks().forEach((t) => t.stop()));
    streamsRef.current = [];
    audioCtxRef.current?.close().catch(() => {});
    audioCtxRef.current = null;
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = null;
  };

  useEffect(() => () => { cleanup(); if (result) URL.revokeObjectURL(result.url); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const start = async () => {
    setError("");
    setResult(null);
    try {
      const display = await navigator.mediaDevices.getDisplayMedia({
        video: { frameRate: 30 },
        audio: withSystemAudio,
      });
      streamsRef.current.push(display);

      let micStream: MediaStream | null = null;
      if (withMic) {
        try {
          micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
          streamsRef.current.push(micStream);
        } catch {
          setError("Microphone was blocked — recording screen without mic.");
        }
      }

      // combine video + (mixed) audio
      const tracks: MediaStreamTrack[] = [...display.getVideoTracks()];
      const audioSources = [
        ...display.getAudioTracks().map((t) => new MediaStream([t])),
        ...(micStream ? [micStream] : []),
      ];
      if (audioSources.length === 1) {
        tracks.push(...audioSources[0].getAudioTracks());
      } else if (audioSources.length > 1) {
        const ctx = new AudioContext();
        audioCtxRef.current = ctx;
        const dest = ctx.createMediaStreamDestination();
        for (const s of audioSources) ctx.createMediaStreamSource(s).connect(dest);
        tracks.push(...dest.stream.getAudioTracks());
      }

      const combined = new MediaStream(tracks);
      const mime = pickMime();
      const rec = new MediaRecorder(combined, mime ? { mimeType: mime } : undefined);
      recorderRef.current = rec;
      chunksRef.current = [];
      rec.ondataavailable = (e) => e.data.size > 0 && chunksRef.current.push(e.data);
      rec.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: mime || "video/webm" });
        setResult({ blob, url: URL.createObjectURL(blob) });
        setPhase("done");
        cleanup();
      };
      // stop when the user ends sharing from the browser UI
      display.getVideoTracks()[0].addEventListener("ended", () => {
        if (rec.state !== "inactive") rec.stop();
      });

      rec.start(1000);
      setElapsed(0);
      timerRef.current = setInterval(() => setElapsed((s) => s + 1), 1000);
      setPhase("recording");
    } catch (e) {
      cleanup();
      const msg = e instanceof Error ? e.message : String(e);
      setError(/denied|dismissed|NotAllowed/i.test(msg) ? "Screen sharing was cancelled." : msg);
    }
  };

  const stop = () => {
    const rec = recorderRef.current;
    if (rec && rec.state !== "inactive") rec.stop();
  };

  const mmss = `${String(Math.floor(elapsed / 60)).padStart(2, "0")}:${String(elapsed % 60).padStart(2, "0")}`;

  return (
    <div className="space-y-5">
      {phase === "idle" && (
        <>
          <div className="space-y-2">
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={withSystemAudio} onChange={(e) => setWithSystemAudio(e.target.checked)} />
              Record tab/system audio (where the browser supports it)
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={withMic} onChange={(e) => setWithMic(e.target.checked)} />
              Record my microphone (voice-over)
            </label>
          </div>
          <Button onClick={start}>🔴 Start recording</Button>
          <p className="text-xs text-slate-400">
            Your browser will ask which screen, window or tab to share. The recording happens and
            stays on your device — nothing is streamed anywhere.
          </p>
        </>
      )}

      {phase === "recording" && (
        <div className="flex flex-wrap items-center gap-4">
          <span className="flex items-center gap-2 rounded-full bg-red-100 px-4 py-2 text-sm font-semibold text-red-700 dark:bg-red-950 dark:text-red-300">
            <span className="inline-block h-2.5 w-2.5 animate-pulse rounded-full bg-red-600" />
            Recording {mmss}
          </span>
          <Button onClick={stop}>⏹ Stop recording</Button>
        </div>
      )}

      {phase === "done" && result && (
        <div className="space-y-3">
          {/* eslint-disable-next-line jsx-a11y/media-has-caption */}
          <video src={result.url} controls className="max-h-96 w-full rounded-lg border border-slate-200 bg-black dark:border-slate-700" />
          <div className="flex flex-wrap items-center gap-3">
            <Button onClick={() => downloadBlob(result.blob, `screen-recording-${Date.now()}.webm`)}>
              Download ({formatBytes(result.blob.size)})
            </Button>
            <Button variant="secondary" onClick={() => { URL.revokeObjectURL(result.url); setResult(null); setPhase("idle"); }}>
              Record again
            </Button>
          </div>
          <p className="text-xs text-slate-400">
            Saved as WebM — plays in every modern browser and video player. Need MP4? Run it through
            our{" "}
            <Link href="/convert/webm-to-mp4/" className="text-indigo-500 hover:underline">
              WebM to MP4 converter
            </Link>{" "}
            — also on-device. Trim the start/end with the{" "}
            <Link href="/tools/trim-video/" className="text-indigo-500 hover:underline">
              Trim Video
            </Link>{" "}
            tool.
          </p>
        </div>
      )}

      <ErrorBox>{error}</ErrorBox>
    </div>
  );
}
