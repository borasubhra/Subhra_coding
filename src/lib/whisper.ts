/**
 * On-device audio-file transcription with Whisper (transformers.js).
 *
 * The model (~45MB, quantized whisper-tiny) and the engine are fetched by
 * the visitor's browser on first use and cached by the browser afterwards;
 * inference runs in a Web Worker so the page stays responsive. The audio
 * itself never leaves the device — only the public model files are fetched.
 */

export type WhisperProgress =
  | { type: "download"; pct: number }
  | { type: "loading" }
  | { type: "transcribing" };

const CDN = "https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1/dist/transformers.web.js";
const MODEL = "onnx-community/whisper-tiny";

const WORKER_CODE = `
let pipePromise = null;
self.onmessage = async (e) => {
  const { audio, language } = e.data;
  try {
    const { pipeline } = await import("${CDN}");
    if (!pipePromise) {
      pipePromise = pipeline("automatic-speech-recognition", "${MODEL}", {
        dtype: "q8",
        progress_callback: (p) => {
          if (p.status === "progress" && p.total && String(p.file || "").endsWith(".onnx")) {
            self.postMessage({ type: "download", pct: Math.round((p.loaded / p.total) * 100) });
          } else if (p.status === "ready") {
            self.postMessage({ type: "loading" });
          }
        },
      });
    }
    const pipe = await pipePromise;
    self.postMessage({ type: "transcribing" });
    const opts = { chunk_length_s: 30, stride_length_s: 5 };
    if (language && language !== "auto") {
      opts.language = language;
      opts.task = "transcribe";
    }
    const out = await pipe(audio, opts);
    self.postMessage({ type: "done", text: (out && out.text ? out.text : "").trim() });
  } catch (err) {
    self.postMessage({ type: "error", message: String((err && err.message) || err) });
  }
};
`;

/** Decode any browser-supported audio file to 16kHz mono Float32 samples. */
export async function decodeTo16kMono(file: File | Blob): Promise<Float32Array> {
  const buf = await file.arrayBuffer();
  const Ctor =
    (globalThis as { AudioContext?: typeof AudioContext; webkitAudioContext?: typeof AudioContext })
      .AudioContext ??
    (globalThis as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) throw new Error("This browser can't decode audio files.");
  const ac = new Ctor({ sampleRate: 16000 });
  try {
    const decoded = await ac.decodeAudioData(buf);
    if (decoded.numberOfChannels === 1) return decoded.getChannelData(0).slice();
    const a = decoded.getChannelData(0);
    const b = decoded.getChannelData(1);
    const mono = new Float32Array(a.length);
    for (let i = 0; i < a.length; i++) mono[i] = (a[i] + b[i]) / 2;
    return mono;
  } finally {
    void ac.close();
  }
}

let worker: Worker | null = null;

/** Transcribe decoded audio in a worker. language: "auto" | "english" | "hindi" | "bengali" | … */
export function transcribeAudio(
  audio: Float32Array,
  language: string,
  onProgress: (p: WhisperProgress) => void,
): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!worker) {
      const blob = new Blob([WORKER_CODE], { type: "text/javascript" });
      worker = new Worker(URL.createObjectURL(blob), { type: "module" });
    }
    const w = worker;
    const onMsg = (e: MessageEvent) => {
      const d = e.data as { type: string; pct?: number; text?: string; message?: string };
      if (d.type === "done") {
        w.removeEventListener("message", onMsg);
        resolve(d.text ?? "");
      } else if (d.type === "error") {
        w.removeEventListener("message", onMsg);
        worker = null;
        w.terminate();
        reject(new Error(d.message || "Transcription failed"));
      } else {
        onProgress(d as WhisperProgress);
      }
    };
    w.addEventListener("message", onMsg);
    w.postMessage({ audio, language }, [audio.buffer]);
  });
}
