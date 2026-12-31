"use client";

import { useState } from "react";
import { MediaShell, type MediaJob } from "./MediaShell";

export default function MuteVideo() {
  const [file, setFile] = useState<File | null>(null);

  const buildJob = (): MediaJob => {
    const ext = (file?.name.match(/\.([^.]+)$/)?.[1] ?? "mp4").toLowerCase();
    return {
      ext,
      suffix: "-muted",
      outType: ext === "webm" ? "video/webm" : "video/mp4",
      args: ["-c:v", "copy", "-an"],
    };
  };

  return (
    <MediaShell
      accept="video/*,.mkv,.avi,.mov,.webm,.mp4"
      actionLabel="Remove audio"
      file={file}
      setFile={setFile}
      buildJob={buildJob}
    >
      <p className="text-xs text-slate-400">
        The video track is copied unchanged (no quality loss, nearly instant) — only the audio is
        stripped.
      </p>
    </MediaShell>
  );
}
