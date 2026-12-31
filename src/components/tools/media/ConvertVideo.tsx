"use client";

import { useState } from "react";
import { Button, Label } from "@/components/ui";
import { MediaShell, type MediaJob } from "./MediaShell";

const FORMATS = [
  {
    id: "mp4",
    label: "MP4 (H.264)",
    job: {
      ext: "mp4",
      suffix: "",
      outType: "video/mp4",
      args: ["-c:v", "libx264", "-preset", "fast", "-crf", "23", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "128k"],
    },
  },
  {
    id: "webm",
    label: "WebM (VP8)",
    job: {
      ext: "webm",
      suffix: "",
      outType: "video/webm",
      args: ["-c:v", "libvpx", "-b:v", "1.5M", "-c:a", "libvorbis"],
    },
  },
] as const;

export default function ConvertVideo() {
  const [file, setFile] = useState<File | null>(null);
  const [format, setFormat] = useState<(typeof FORMATS)[number]>(FORMATS[0]);

  return (
    <MediaShell
      accept="video/*,.mkv,.avi,.mov,.wmv,.flv,.webm,.mp4,.m4v,.3gp"
      actionLabel={`Convert to ${format.label}`}
      file={file}
      setFile={setFile}
      buildJob={(): MediaJob => ({ ...format.job, args: [...format.job.args] })}
    >
      <div className="space-y-1">
        <Label>Output format</Label>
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
