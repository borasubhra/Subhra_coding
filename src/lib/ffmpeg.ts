"use client";

import type { FFmpeg } from "@ffmpeg/ffmpeg";

let instance: FFmpeg | null = null;
let loading: Promise<FFmpeg> | null = null;

export type ProgressFn = (ratio: number) => void;
let progressFn: ProgressFn | null = null;

/**
 * Load a shared ffmpeg.wasm instance (~32 MB core, self-hosted; falls back to
 * the jsDelivr CDN if the local copy isn't deployed). Cached after first load.
 */
export async function getFFmpeg(onStatus?: (msg: string) => void): Promise<FFmpeg> {
  if (instance) return instance;
  if (!loading) {
    loading = (async () => {
      onStatus?.("Loading media engine (downloads ~32 MB once, then cached)…");
      const { FFmpeg } = await import("@ffmpeg/ffmpeg");
      const { toBlobURL } = await import("@ffmpeg/util");
      const ffmpeg = new FFmpeg();
      ffmpeg.on("progress", ({ progress }) => {
        if (progressFn && progress >= 0 && progress <= 1) progressFn(progress);
      });
      const bases = [
        `${location.origin}/ffmpeg`,
        "https://cdn.jsdelivr.net/npm/@ffmpeg/core@0.12.10/dist/esm",
      ];
      let lastErr: unknown;
      for (const base of bases) {
        try {
          await ffmpeg.load({
            coreURL: await toBlobURL(`${base}/ffmpeg-core.js`, "text/javascript"),
            wasmURL: await toBlobURL(`${base}/ffmpeg-core.wasm`, "application/wasm"),
            classWorkerURL: `${location.origin}/ffmpeg/worker.js`,
          });
          instance = ffmpeg;
          return ffmpeg;
        } catch (e) {
          lastErr = e;
        }
      }
      throw lastErr instanceof Error ? lastErr : new Error("Could not load the media engine.");
    })();
    loading.catch(() => {
      loading = null;
    });
  }
  return loading;
}

export interface TranscodeOptions {
  file: File;
  outName: string;
  /** ffmpeg args between input and output file names */
  args: string[];
  outType: string;
  onStatus?: (msg: string) => void;
  onProgress?: ProgressFn;
}

export async function transcode({
  file,
  outName,
  args,
  outType,
  onStatus,
  onProgress,
}: TranscodeOptions): Promise<Blob> {
  const ffmpeg = await getFFmpeg(onStatus);
  const { fetchFile } = await import("@ffmpeg/util");
  const ext = file.name.includes(".") ? file.name.split(".").pop()! : "bin";
  const inName = `input.${ext}`;
  onStatus?.("Processing on your device…");
  progressFn = onProgress ?? null;
  try {
    await ffmpeg.writeFile(inName, await fetchFile(file));
    const code = await ffmpeg.exec(["-i", inName, ...args, outName]);
    if (code !== 0) {
      throw new Error(
        "Processing failed — this file's format or codec may not be supported. Try a different input."
      );
    }
    const data = (await ffmpeg.readFile(outName)) as Uint8Array;
    if (!data || data.length === 0) throw new Error("Output was empty — processing failed.");
    const copy = new Uint8Array(data);
    return new Blob([copy.buffer as ArrayBuffer], { type: outType });
  } finally {
    progressFn = null;
    await ffmpeg.deleteFile(inName).catch(() => {});
    await ffmpeg.deleteFile(outName).catch(() => {});
  }
}

/** Parse "mm:ss", "hh:mm:ss" or plain seconds into seconds; NaN when invalid. */
export function parseTime(input: string): number {
  const s = input.trim();
  if (!s) return NaN;
  if (/^\d+(\.\d+)?$/.test(s)) return parseFloat(s);
  const parts = s.split(":").map((p) => parseFloat(p));
  if (parts.some((p) => Number.isNaN(p))) return NaN;
  return parts.reduce((acc, p) => acc * 60 + p, 0);
}
