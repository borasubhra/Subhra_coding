"use client";

import { useState } from "react";
import { Button, Label } from "@/components/ui";
import { MediaShell, type MediaJob } from "./MediaShell";

const FORMATS = [
  { id: "mp3", label: "MP3", ext: "mp3", outType: "audio/mpeg", args: ["-vn", "-c:a", "libmp3lame", "-q:a", "2"] },
  { id: "wav", label: "WAV (lossless)", ext: "wav", outType: "audio/wav", args: ["-vn", "-c:a", "pcm_s16le"] },
  { id: "m4a", label: "M4A (AAC)", ext: "m4a", outType: "audio/mp4", args: ["-vn", "-c:a", "aac", "-b:a", "192k"] },
] as const;

export default function ExtractAudio() {
  const [file, setFile] = useState<File | null>(null);
  const [format, setFormat] = useState<(typeof FORMATS)[number]>(FORMATS[0]);

  const buildJob = (): MediaJob => ({
    ext: format.ext,
    suffix: "",
    outType: format.outType,
    args: [...format.args],
  });

  return (
    <MediaShell
      accept="video/*,.mkv,.avi,.mov,.webm,.mp4"
      actionLabel={`Extract ${format.label}`}
      file={file}
      setFile={setFile}
      buildJob={buildJob}
    >
      <div className="space-y-1">
        <Label>Audio format</Label>
        <div className="flex flex-wrap gap-2">
          {FORMATS.map((f) => (
            <Button
              key={f.id}
              variant={format.id === f.id ? "primary" : "secondary"}
              onClick={() => setFormat(f)}
            >
              {f.label}
            </Button>
          ))}
        </div>
      </div>
    </MediaShell>
  );
}
