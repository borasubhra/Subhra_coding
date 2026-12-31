"use client";

import { useState } from "react";
import { Label, TextInput } from "@/components/ui";
import { MediaShell, type MediaJob } from "./MediaShell";
import { parseTime } from "@/lib/ffmpeg";

export default function VideoToGif() {
  const [file, setFile] = useState<File | null>(null);
  const [fps, setFps] = useState(10);
  const [width, setWidth] = useState(480);
  const [start, setStart] = useState("");
  const [duration, setDuration] = useState("");

  const buildJob = (): MediaJob | string => {
    const pre: string[] = [];
    if (start.trim()) {
      const s = parseTime(start);
      if (Number.isNaN(s)) return "Start time must be seconds or mm:ss.";
      pre.push("-ss", String(s));
    }
    if (duration.trim()) {
      const d = parseTime(duration);
      if (Number.isNaN(d) || d <= 0) return "Duration must be seconds or mm:ss.";
      pre.push("-t", String(d));
    }
    const filter = `fps=${fps},scale=${width}:-2:flags=lanczos,split[s0][s1];[s0]palettegen[p];[s1][p]paletteuse`;
    return {
      ext: "gif",
      suffix: "",
      outType: "image/gif",
      args: [...pre, "-filter_complex", filter, "-an"],
    };
  };

  return (
    <MediaShell
      accept="video/*,.mkv,.avi,.mov,.webm,.mp4"
      actionLabel="Convert to GIF"
      file={file}
      setFile={setFile}
      buildJob={buildJob}
    >
      <div className="flex flex-wrap items-end gap-4">
        <div className="space-y-1">
          <Label>Frame rate: {fps} fps</Label>
          <input type="range" min={5} max={20} value={fps} onChange={(e) => setFps(Number(e.target.value))} />
        </div>
        <div className="space-y-1">
          <Label>Width</Label>
          <select
            value={width}
            onChange={(e) => setWidth(Number(e.target.value))}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
          >
            <option value={320}>320 px (small)</option>
            <option value={480}>480 px</option>
            <option value={640}>640 px (large)</option>
          </select>
        </div>
        <div className="space-y-1">
          <Label>Start at (optional)</Label>
          <TextInput value={start} onChange={(e) => setStart(e.target.value)} placeholder="0:05" className="w-24" />
        </div>
        <div className="space-y-1">
          <Label>Duration (optional)</Label>
          <TextInput value={duration} onChange={(e) => setDuration(e.target.value)} placeholder="3" className="w-24" />
        </div>
      </div>
      <p className="text-xs text-slate-400">
        Tip: GIFs get huge fast — keep clips short and the width modest.
      </p>
    </MediaShell>
  );
}
