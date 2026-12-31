"use client";

import { useState } from "react";
import { Button, Label } from "@/components/ui";
import { MediaShell, type MediaJob } from "./MediaShell";

const PRESETS = [
  { id: "light", label: "Light (best quality)", crf: "24", maxW: 1920 },
  { id: "medium", label: "Medium", crf: "28", maxW: 1280 },
  { id: "strong", label: "Strong (smallest)", crf: "32", maxW: 854 },
] as const;

export default function CompressVideo() {
  const [file, setFile] = useState<File | null>(null);
  const [preset, setPreset] = useState<(typeof PRESETS)[number]>(PRESETS[1]);

  const buildJob = (): MediaJob => ({
    ext: "mp4",
    suffix: "-compressed",
    outType: "video/mp4",
    args: [
      "-c:v", "libx264",
      "-preset", "fast",
      "-crf", preset.crf,
      "-vf", `scale='min(${preset.maxW},iw)':-2`,
      "-pix_fmt", "yuv420p",
      "-c:a", "aac",
      "-b:a", "96k",
    ],
  });

  return (
    <MediaShell
      accept="video/*,.mkv,.avi,.mov,.webm,.mp4"
      actionLabel="Compress video"
      file={file}
      setFile={setFile}
      buildJob={buildJob}
    >
      <div className="space-y-1">
        <Label>Compression level</Label>
        <div className="flex flex-wrap gap-2">
          {PRESETS.map((p) => (
            <Button
              key={p.id}
              variant={preset.id === p.id ? "primary" : "secondary"}
              onClick={() => setPreset(p)}
            >
              {p.label}
            </Button>
          ))}
        </div>
      </div>
      <p className="text-xs text-slate-400">
        Compression runs on your own CPU — a long video takes a while, but it never leaves your
        device.
      </p>
    </MediaShell>
  );
}
