/**
 * Copies client-side processing assets from node_modules into public/
 * so everything is served from our own domain (no third-party CDNs at runtime).
 * Runs on postinstall; copied folders are gitignored.
 */
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readFileSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const pub = join(root, "public");

// 1. pdf.js worker
copyFileSync(
  join(root, "node_modules/pdfjs-dist/build/pdf.worker.min.mjs"),
  join(pub, "pdf.worker.min.mjs")
);

// 2. Tesseract OCR: worker + WASM cores (client picks the right variant)
const tessDir = join(pub, "tesseract");
mkdirSync(tessDir, { recursive: true });
copyFileSync(
  join(root, "node_modules/tesseract.js/dist/worker.min.js"),
  join(tessDir, "worker.min.js")
);
const coreSrc = join(root, "node_modules/tesseract.js-core");
for (const f of [
  "tesseract-core.wasm.js",
  "tesseract-core-simd.wasm.js",
  "tesseract-core-lstm.wasm.js",
  "tesseract-core-simd-lstm.wasm.js",
  "tesseract-core-relaxedsimd.wasm.js",
  "tesseract-core-relaxedsimd-lstm.wasm.js",
]) {
  copyFileSync(join(coreSrc, f), join(tessDir, f));
}

// 3. @imgly/background-removal assets, self-hosted:
//    - the "small" (isnet_quint8) segmentation model from @imgly/background-removal-data
//    - the ONNX runtime (wasm + mjs) from onnxruntime-web, matching the version
//      @imgly/background-removal bundles
//    We generate a resources.json in the schema background-removal@1.7 expects
//    (chunk.name, keyed by /models/isnet_quint8).
const dataDir = join(root, "node_modules/@imgly/background-removal-data/dist");
const ortDir = join(root, "node_modules/onnxruntime-web/dist");
const outDir = join(pub, "imgly-data");
mkdirSync(outDir, { recursive: true });

const manifest = JSON.parse(readFileSync(join(dataDir, "resources.json"), "utf8"));
const resources = {};
let copied = 0;

// Model: the data package keys it "/models/small"; the lib requests "/models/isnet_quint8".
const small = manifest["/models/small"];
resources["/models/isnet_quint8"] = {
  chunks: small.chunks.map((c) => ({ name: c.hash, offsets: c.offsets })),
  size: small.size,
  mime: small.mime ?? "application/octet-stream",
};
for (const chunk of small.chunks) {
  const src = join(dataDir, chunk.hash);
  const dst = join(outDir, chunk.hash);
  if (existsSync(src) && !existsSync(dst)) {
    copyFileSync(src, dst);
    copied++;
  }
}

// ONNX runtime (CPU, SIMD+threads build) — single-chunk entries.
for (const [file, mime] of [
  ["ort-wasm-simd-threaded.wasm", "application/wasm"],
  ["ort-wasm-simd-threaded.mjs", "text/javascript"],
]) {
  copyFileSync(join(ortDir, file), join(outDir, file));
  const size = statSync(join(outDir, file)).size;
  resources[`/onnxruntime-web/${file}`] = {
    chunks: [{ name: file, offsets: [0, size] }],
    size,
    mime,
  };
  copied++;
}

writeFileSync(join(outDir, "resources.json"), JSON.stringify(resources));

// 4. ffmpeg.wasm: core (wasm + loader) and the library's module worker, self-hosted.
const ffDir = join(pub, "ffmpeg");
mkdirSync(ffDir, { recursive: true });
for (const f of ["ffmpeg-core.js", "ffmpeg-core.wasm"]) {
  copyFileSync(join(root, "node_modules/@ffmpeg/core/dist/esm", f), join(ffDir, f));
}
for (const f of ["worker.js", "const.js", "utils.js", "errors.js", "types.js"]) {
  const src = join(root, "node_modules/@ffmpeg/ffmpeg/dist/esm", f);
  if (existsSync(src)) copyFileSync(src, join(ffDir, f));
}

console.log(`copy-assets: ok (imgly files copied: ${copied})`);

// 4. MathJax v3 self-contained tex-svg bundle (LaTeX equation editor)
{
  const src = join(root, "node_modules/mathjax/es5/tex-svg.js");
  const out = join(pub, "mathjax");
  mkdirSync(out, { recursive: true });
  copyFileSync(src, join(out, "tex-svg.js"));
  console.log("copied mathjax/tex-svg.js");
}
