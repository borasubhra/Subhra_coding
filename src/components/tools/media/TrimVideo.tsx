"use client";

import { useState } from "react";
import { Label, TextInput } from "@/components/ui";
import { MediaShell, type MediaJob } from "./MediaShell";
import { parseTime } from "@/lib/ffmpeg";

export default function TrimVideo() {
  const [file, setFile] = useState<File | null>(null);
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  const [reencode, setReencode] = useState(false);

  const buildJob = (): MediaJob | string => {
    const s = start.trim() ? parseTime(start) : 0;
    const e = parseTime(end);
    if (Number.isNaN(s) || s < 0) return "Start time must be seconds, mm:ss or hh:mm:ss.";
    if (Number.isNaN(e) || e <= s) return "End time must be after the start time.";
    const ext = (file?.name.match(/\.([^.]+)$/)?.[1] ?? "mp4").toLowerCase();
    const keepExt = reencode ? "mp4" : ext;
    return {
      ext: keepExt,
      suffix: "-trimmed",
      outType: keepExt === "webm" ? "video/webm" : "video/mp4",
      args: [
        "-ss", String(s),
        "-to", String(e),
        ...(reencode
          ? ["-c:v", "libx264", "-preset", "fast", "-crf", "23", "-pix_fmt", "yuv420p", "-c:a", "aac"]
          : ["-c", "copy"]),
      ],
    };
  };

  return (
    <MediaShell
      accept="video/*,.mkv,.avi,.mov,.webm,.mp4"
      actionLabel="Trim & prepare download"
      file={file}
      setFile={setFile}
      buildJob={buildJob}
    >
      <div className="flex flex-wrap items-end gap-4">
        <div className="space-y-1">
          <Label>Start (e.g. 0:10)</Label>
          <TextInput value={start} onChange={(e) => setStart(e.target.value)} placeholder="0:00" className="w-28" />
        </div>
        <div className="space-y-1">
          <Label>End (e.g. 1:30)</Label>
          <TextInput value={end} onChange={(e) => setEnd(e.target.value)} placeholder="0:30" className="w-28" />
        </div>
        <label className="flex items-center gap-2 pb-2 text-sm">
          <input type="checkbox" checked={reencode} onChange={(e) => setReencode(e.target.checked)} />
          Frame-accurate (re-encode — slower)
        </label>
      </div>
      <p className="text-xs text-slate-400">
        Fast mode copies the video without re-encoding (instant, zero quality loss) but cuts on
        keyframes, so the cut can be off by a second or two. Use frame-accurate mode for exact cuts.
      </p>
    </MediaShell>
  );
}
